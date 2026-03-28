import os, re, tempfile, subprocess
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Any, Dict, List
from bug_fixer import fix_code

# Global in-memory storage for scan history (for /report)
# In production, this would be a real SQL database (e.g., SQLite/Postgres)
scans_history = []

app = FastAPI(title="Fixer AI", description="AI-powered bug detection and fixing engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────────────────────────
# Models
# ─────────────────────────────────────────────
class CodeRequest(BaseModel):
    code: str

class GenerateFixRequest(BaseModel):
    code: str
    vulnerability_type: Optional[str] = "bug"

class ScanRepoRequest(BaseModel):
    repository_url: Optional[str] = ""
    code: Optional[str] = ""   # Also accept raw code for scanning

class ExplainVulnerabilityRequest(BaseModel):
    code_snippet: str
    vulnerability_type: str
    message: str

class AiChatRequest(BaseModel):
    question: str
    context: Optional[str] = None

class WorkspaceChatRequest(BaseModel):
    command: str
    file_path: Optional[str] = ""
    code: Optional[str] = ""
    repo_url: Optional[str] = ""

# ─────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────
def run_pylint_on_code(code: str) -> List[Dict]:
    """Write code to a temp file, run pylint, parse output into structured findings."""
    findings = []
    with tempfile.NamedTemporaryFile(mode="w", suffix=".py", delete=False, encoding="utf-8") as f:
        f.write(code)
        tmp_path = f.name

    try:
        result = subprocess.run(
            ["pylint", tmp_path, "--output-format=text", "--score=no"],
            capture_output=True,
            text=True,
            timeout=30
        )
        raw = result.stdout + result.stderr
        # Parse pylint lines: filename:line:col: E/W/C/R (code) Message
        pattern = re.compile(r".+:(\d+):\d+: ([EWCR])\d+ \(([^)]+)\) (.+)")
        severity_map = {"E": "error", "W": "warning", "C": "convention", "R": "refactor"}
        for line in raw.splitlines():
            m = pattern.match(line)
            if m:
                line_no, sev_code, symbol, message = m.groups()
                findings.append({
                    "line": int(line_no),
                    "severity": severity_map.get(sev_code, sev_code),
                    "symbol": symbol,
                    "message": message.strip(),
                    "raw": line.strip()
                })
    finally:
        try:
            os.unlink(tmp_path)
        except OSError:
            pass

    return findings

def clone_repository(repo_url: str) -> str:
    """Clones a remote repository to a temporary directory and returns the path."""
    temp_dir = tempfile.mkdtemp()
    try:
        subprocess.run(
            ["git", "clone", "--depth", "1", repo_url, temp_dir],
            check=True,
            capture_output=True,
            timeout=60
        )
        return temp_dir
    except Exception as e:
        # Cleanup if clone fails
        if os.path.exists(temp_dir):
            import shutil
            shutil.rmtree(temp_dir)
        raise e

# ─────────────────────────────────────────────
# CORE: Analyze endpoint (original)
# ─────────────────────────────────────────────
@app.post("/analyze/")
async def analyze_code(req: CodeRequest):
    bugs = run_pylint_on_code(req.code)
    result = fix_code(req.code)
    return {
        "bugs": bugs,
        "bug_count": len(bugs),
        "fixed_code":  result["fixed_code"],
        "explanation": result["explanation"],
        "confidence":  result["confidence"],
        "changes":     result["changes"]
    }

# ─────────────────────────────────────────────
# CORE: Scan Repository (accepts raw code too)
# ─────────────────────────────────────────────
@app.post("/scan-repository")
async def scan_repository(req: ScanRepoRequest):
    if req.code:
        # Handle direct code scan as before
        bugs = run_pylint_on_code(req.code)
        scan_data = {
            "scan_id": f"scan-{len(scans_history)+1}",
            "status": "completed",
            "repository_url": "inline-code",
            "findings": bugs,
            "bug_count": len(bugs),
            "errors":      [b for b in bugs if b["severity"] == "error"],
            "warnings":    [b for b in bugs if b["severity"] == "warning"],
            "conventions": [b for b in bugs if b["severity"] in ("convention", "refactor")],
            "timestamp": "2026-03-28T19:10:00Z"
        }
        scans_history.append(scan_data)
        return scan_data

    elif req.repository_url:
        import shutil
        repo_path = None
        all_bugs = []
        try:
            repo_path = clone_repository(req.repository_url)
            # Find all .py files and scan them
            for root, dirs, files in os.walk(repo_path):
                for file in files:
                    if file.endswith(".py"):
                        fpath = os.path.join(root, file)
                        with open(fpath, "r", encoding="utf-8") as f:
                            content = f.read()
                            findings = run_pylint_on_code(content)
                            for bug in findings:
                                bug["file"] = os.path.relpath(fpath, repo_path)
                                all_bugs.append(bug)
            
            scan_data = {
                "scan_id": f"scan-repo-{len(scans_history)+1}",
                "status": "completed",
                "repository_url": req.repository_url,
                "findings": all_bugs,
                "bug_count": len(all_bugs),
                "errors":      [b for b in all_bugs if b["severity"] == "error"],
                "warnings":    [b for b in all_bugs if b["severity"] == "warning"],
                "conventions": [b for b in all_bugs if b["severity"] in ("convention", "refactor")],
                "timestamp": "2026-03-28T19:15:00Z"
            }
            scans_history.append(scan_data)
            return scan_data

        except Exception as e:
            return {"status": "error", "message": f"Scan failed: {str(e)}"}
        finally:
            if repo_path and os.path.exists(repo_path):
                shutil.rmtree(repo_path)

    return {"status": "error", "message": "Provide either repository_url or code to scan."}

@app.get("/report")
async def get_report():
    """Returns the history of recent security scans and detections."""
    return {
        "total_scans": len(scans_history),
        "total_bugs": sum(s["bug_count"] for s in scans_history),
        "history": scans_history
    }

@app.get("/scan-status/{scan_id}")
async def get_scan_status(scan_id: str):
    return {"percent": 100, "status": "completed"}

@app.get("/scans")
async def get_scans():
    return []

# ─────────────────────────────────────────────
# CORE: Generate Fix (real AI)
# ─────────────────────────────────────────────
@app.post("/generate-fix")
async def generate_fix(req: GenerateFixRequest):
    result = fix_code(req.code)
    return {
        "original_code":    req.code,
        "fixed_code":       result["fixed_code"],
        "explanation":      result["explanation"],
        "confidence":       result["confidence"],
        "changes":          result["changes"],
        "vulnerability_type": req.vulnerability_type
    }

# ─────────────────────────────────────────────
# REPOSITORIES
# ─────────────────────────────────────────────
@app.get("/repositories")
async def get_repositories():
    return [{"id": "1", "name": "example-repo", "url": "https://github.com/example/repo"}]

@app.get("/repositories/{repo_id}")
async def get_repository(repo_id: str):
    return {"id": repo_id, "name": "example-repo", "url": "https://github.com/example/repo"}

@app.get("/repositories/{repo_id}/files")
async def get_repository_files(repo_id: str):
    return [{"name": "main.py", "type": "file"}, {"name": "src", "type": "dir"}]

# ─────────────────────────────────────────────
# VULNERABILITIES
# ─────────────────────────────────────────────
@app.get("/vulnerabilities/{repo_id}")
async def get_vulnerabilities(repo_id: str):
    return []

# ─────────────────────────────────────────────
# AI EXPLANATIONS / CHAT
# ─────────────────────────────────────────────
@app.post("/explain-vulnerability")
async def explain_vulnerability(req: ExplainVulnerabilityRequest):
    result = fix_code(f"# Explain and fix: {req.vulnerability_type}\n{req.code_snippet}")
    return {"explanation": result["explanation"], "fixed_code": result["fixed_code"]}

@app.post("/ai-chat")
async def ai_chat(req: AiChatRequest):
    result = fix_code(req.question)
    return {"response": result["explanation"] or result["fixed_code"]}

# ─────────────────────────────────────────────
# ANALYTICS / SECURITY
# ─────────────────────────────────────────────
@app.get("/security-score/{repo_id}")
async def get_security_score(repo_id: str):
    return {"score": 85, "risk_level": "Medium"}

@app.post("/scan-dependencies")
async def scan_dependencies(req: ScanRepoRequest):
    return {"status": "success", "dependencies": []}

# ─────────────────────────────────────────────
# SETTINGS
# ─────────────────────────────────────────────
@app.get("/settings")
async def get_settings():
    return {"theme": "dark", "notifications": True}

@app.post("/settings")
async def update_settings(data: Dict[str, Any]):
    return {"status": "success", "updated": data}

@app.post("/settings/reset")
async def reset_workspace():
    return {"status": "success", "message": "Workspace reset"}

# ─────────────────────────────────────────────
# GITHUB / PR
# ─────────────────────────────────────────────
@app.post("/create-pr")
async def create_pr(data: Dict[str, Any]):
    return {"status": "success", "pr_url": "https://github.com/example/repo/pull/1"}

# ─────────────────────────────────────────────
# INDEXING (vector store placeholder)
# ─────────────────────────────────────────────
class IndexRepoRequest(BaseModel):
    repo_path: str
    collection_name: str

class SearchCodebaseRequest(BaseModel):
    query: str
    collection_name: str

@app.post("/index-repository")
async def index_repository(req: IndexRepoRequest):
    return {"status": "success", "path": req.repo_path}

@app.post("/search-codebase")
async def search_codebase(req: SearchCodebaseRequest):
    return {"results": []}

# ─────────────────────────────────────────────
# TOOLS
# ─────────────────────────────────────────────
class ReadFileRequest(BaseModel):
    file_path: str

class WriteFileRequest(BaseModel):
    file_path: str
    content: str

class RunCommandRequest(BaseModel):
    command: str

@app.post("/tools/read-file")
async def read_file(req: ReadFileRequest):
    return {"content": f"mock content for {req.file_path}"}

@app.post("/tools/write-file")
async def write_file(req: WriteFileRequest):
    return {"status": "success"}

@app.post("/tools/run-command")
async def run_command_api(req: RunCommandRequest):
    return {"output": f"mock output for {req.command}"}

# ─────────────────────────────────────────────
# WORKSPACE
# ─────────────────────────────────────────────
@app.post("/workspace/chat")
async def workspace_chat(req: WorkspaceChatRequest):
    response = fix_code(req.command) if req.code else f"Received: {req.command}"
    return {"message": response}

@app.get("/workspace/history")
async def get_workspace_history():
    return []

@app.post("/workspace/history")
async def save_workspace_message(data: Dict[str, Any]):
    return {"status": "success"}

# ─────────────────────────────────────────────
# HEALTH
# ─────────────────────────────────────────────
@app.get("/health")
async def health():
    return {"status": "healthy", "engine": "Fixer AI FastAPI"}
