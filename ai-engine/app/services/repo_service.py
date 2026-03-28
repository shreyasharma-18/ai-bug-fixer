from app.models.repository import SecurityScoreResponse
from typing import List
from app.models.vulnerability import Vulnerability

def calculate_security_score(vulnerabilities: List[Vulnerability], dependency_issues: dict) -> SecurityScoreResponse:
    # 1. Base Score 100
    score = 100
    total_vuln = len(vulnerabilities)

    severity_counts = {"CRITICAL": 0, "HIGH": 0, "MEDIUM": 0, "LOW": 0}
    for v in vulnerabilities:
        sev = v.severity.upper()
        if sev in severity_counts:
             severity_counts[sev] += 1
        else:
             severity_counts["MEDIUM"] += 1
             
    # Weights for codebase bugs
    score -= (severity_counts["CRITICAL"] * 10)
    score -= (severity_counts["HIGH"] * 5)
    score -= (severity_counts["MEDIUM"] * 2)
    score -= (severity_counts["LOW"] * 0.5)
    
    # Dep weights
    dep_count = len(dependency_issues.get("python", [])) + len(dependency_issues.get("javascript", []))
    score -= (dep_count * 2)

    score = max(0, min(100, score))

    if score >= 90:
        grade = "A"
        risk = "Low"
    elif score >= 75:
        grade = "B"
        risk = "Moderate"
    elif score >= 50:
        grade = "C"
        risk = "High"
    else:
        grade = "D"
        risk = "Critical"

    return SecurityScoreResponse(score=grade, risk_level=risk, total_vulnerabilities=total_vuln + dep_count)
