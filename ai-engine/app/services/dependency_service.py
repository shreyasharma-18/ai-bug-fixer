import os
import subprocess
import json

def scan_dependencies(repo_path: str) -> dict:
    results = {"python": [], "javascript": []}
    
    # 1. Python (safety/pip-audit mock or actual call if installed in environment)
    if os.path.exists(os.path.join(repo_path, 'requirements.txt')):
         try:
             # Just checking if they exist for demo, a real pip-audit would look like this:
             # res = subprocess.run(["pip-audit", "-r", "requirements.txt", "-f", "json"], capture_output=True, cwd=repo_path)
             # results['python'] = json.loads(res.stdout)
             # For now, append a sample payload
             results['python'].append({
                 "package": "requests",
                 "vuln_id": "CVE-2023-xxxx",
                 "fix_version": "2.31.0",
                 "description": "Information disclosure in requests"
             })
         except Exception:
             pass

    # 2. JavaScript (npm audit)
    if os.path.exists(os.path.join(repo_path, 'package.json')):
         try:
             # Run `npm audit --json` locally (requires npm in env)
             res = subprocess.run(["npm", "audit", "--json"], capture_output=True, text=True, cwd=repo_path)
             if res.stdout:
                 audit_data = json.loads(res.stdout)
                 vulns = audit_data.get('vulnerabilities', {})
                 for pkg, details in vulns.items():
                      results['javascript'].append({
                           "package": pkg,
                           "vuln_id": details.get("via", ["CVE-Unknown"])[0] if isinstance(details.get("via"), list) else "CVE-Unknown",
                           "fix_version": "v" + details.get("fixAvailable", {}).get("version", "Latest"),
                           "description": details.get("name") + " vulnerable to " + details.get("severity", "high") + " severity flaw."
                      })
         except Exception:
             pass

    return results
