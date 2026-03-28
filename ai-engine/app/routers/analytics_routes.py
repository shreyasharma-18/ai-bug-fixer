from fastapi import APIRouter
from app.models.repository import SecurityScoreResponse
from app.utils.db import get_db

router = APIRouter()

@router.get("/security-score/{repository_id}", response_model=SecurityScoreResponse)
async def get_security_score(repository_id: str):
    """Calculates repository security score."""
    db = get_db()
    if not db:
        return SecurityScoreResponse(score="A", risk_level="Low", total_vulnerabilities=0)
        
    # Fetch from scans table where repo_id might be stored, or just query vulnerabilities
    # For now, let's just do a mock return for demonstration or fetch if implemented
    scan_data = db.table('scans').select('*').eq('id', repository_id).execute()
    
    if scan_data.data:
         record = scan_data.data[0]
         return SecurityScoreResponse(
              score=record.get('score', 'C'),
              risk_level=record.get('risk_level', 'High'),
              total_vulnerabilities=record.get('vulnerabilities_count', 0)
         )
         
    return SecurityScoreResponse(score="Unknown", risk_level="Unknown", total_vulnerabilities=0)
