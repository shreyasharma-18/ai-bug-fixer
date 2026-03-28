# code_parser.py
from typing import Dict, List
import json

def parse_semgrep_results(raw_json_str: str) -> List[Dict]:
    try:
        data = json.loads(raw_json_str)
        results = data.get("results", [])
        return results
    except Exception:
        return []

def parse_bandit_results(raw_json_str: str) -> List[Dict]:
    try:
        data = json.loads(raw_json_str)
        results = data.get("results", [])
        return results
    except Exception:
        return []
