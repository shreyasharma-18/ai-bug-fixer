import os
import subprocess
import json
import uuid
import logging
from typing import List
from app.models.vulnerability import Vulnerability
from app.utils.db import get_db
from app.utils.code_parser import parse_semgrep_results, parse_bandit_results

def run_bandit(repo_path: str) -> List[dict]:
    try:
        result = subprocess.run(["bandit", "-r", repo_path, "-f", "json"], capture_output=True, text=True)
        # Bandit exits with 1 if it finds vulnerabilities, so don't check=True strictly
        return parse_bandit_results(result.stdout)
    except FileNotFoundError:
        logging.warning("Bandit is not installed.")
        return []

def run_semgrep(repo_path: str) -> List[dict]:
    try:
        # Simplistic default ruleset scan
        result = subprocess.run(["semgrep", "scan", "--config", "auto", "--json", repo_path], capture_output=True, text=True)
        return parse_semgrep_results(result.stdout)
    except FileNotFoundError:
        logging.warning("Semgrep is not installed.")
        return []

def extract_snippet(filepath: str, line_number: int, context: int = 5) -> str:
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            lines = f.readlines()
        
        start = max(0, line_number - 1 - context)
        end = min(len(lines), line_number - 1 + context)
        return "".join(lines[start:end])
    except Exception:
        return "Code snippet unavailable"

def store_vulnerability(vuln: Vulnerability):
    """Stores the vulnerability in Supabase if DB exists"""
    db = get_db()
    if db:
        try:
            vuln_dict = vuln.model_dump()
            if not vuln_dict.get('id'):
                vuln_dict['id'] = str(uuid.uuid4())
            db.table('vulnerabilities').insert(vuln_dict).execute()
        except Exception as e:
            logging.error(f"Failed to insert to Supabase: {e}")

def execute_scan(repo_path: str, repo_id: str) -> List[Vulnerability]:
    vulnerabilities = []
    
    # 1. Bandit (Python)
    bandit_results = run_bandit(repo_path)
    for res in bandit_results:
        line_num = res.get('line_number', 0)
        file_path = res.get('filename', '').replace(repo_path, '').lstrip('/')
        vuln = Vulnerability(
            id=str(uuid.uuid4()),
            repository_id=repo_id,
            file_path=file_path,
            line_number=line_num,
            severity=res.get('issue_severity', 'MEDIUM').upper(),
            vulnerability_type=res.get('issue_text', 'Python Security Issue'),
            rule_id=res.get('test_id', ''),
            message=res.get('issue_text', ''),
            code_snippet=extract_snippet(os.path.join(repo_path, file_path), line_num)
        )
        vulnerabilities.append(vuln)
        store_vulnerability(vuln)

    # 2. Semgrep (Polyglot)
    semgrep_results = run_semgrep(repo_path)
    for res in semgrep_results:
        extra = res.get('extra', {})
        line_num = res.get('start', {}).get('line', 0)
        file_path = res.get('path', '').replace(repo_path, '').lstrip('/')
        vuln = Vulnerability(
            id=str(uuid.uuid4()),
            repository_id=repo_id,
            file_path=file_path,
            line_number=line_num,
            severity=extra.get('severity', 'WARNING').upper(),
            vulnerability_type=extra.get('message', 'General Security Issue'),
            rule_id=res.get('check_id', ''),
            message=extra.get('message', ''),
            code_snippet=extract_snippet(os.path.join(repo_path, file_path), line_num)
        )
        vulnerabilities.append(vuln)
        store_vulnerability(vuln)
        
    return vulnerabilities
