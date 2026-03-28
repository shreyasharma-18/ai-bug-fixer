from pydantic import BaseModel
from typing import Optional, List

class ScanRepositoryRequest(BaseModel):
    repository_url: str

class SecurityScoreResponse(BaseModel):
    score: str
    risk_level: str
    total_vulnerabilities: int
