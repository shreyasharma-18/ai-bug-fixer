from celery import Celery
import uuid
import logging
import shutil
from app.config import settings
from app.utils.github_utils import clone_repository
from app.services.scan_service import execute_scan
from app.services.dependency_service import scan_dependencies
from app.services.repo_service import calculate_security_score
from app.utils.db import get_db

celery_app = Celery("tasks", broker=settings.REDIS_URL, backend=settings.REDIS_URL)

@celery_app.task(bind=True)
def run_full_scan(self, repo_url: str):
    """Background task to run whole pipeline."""
    task_id = self.request.id
    repo_id = str(uuid.uuid4())
    db = get_db()
    
    # 1. Update status to 'cloning'
    if db: db.table("scans").upsert({"id": task_id, "status": "cloning", "repo_url": repo_url}).execute()
    
    repo_path = ""
    try:
        # Clone
        repo_path = clone_repository(repo_url)
        
        # 2. Scanning Code
        if db: db.table("scans").update({"status": "analyzing_code"}).eq("id", task_id).execute()
        vulnerabilities = execute_scan(repo_path, repo_id)
        
        # 3. Scanning Deps
        if db: db.table("scans").update({"status": "analyzing_dependencies"}).eq("id", task_id).execute()
        deps = scan_dependencies(repo_path)
        
        # 4. Calculate Score
        score_res = calculate_security_score(vulnerabilities, deps)
        
        # 5. Finish
        if db:
            db.table("scans").update({
                "status": "completed",
                "score": score_res.score,
                "risk_level": score_res.risk_level,
                "vulnerabilities_count": score_res.total_vulnerabilities
            }).eq("id", task_id).execute()
            
    except Exception as e:
        logging.error(f"Scan failed: {str(e)}")
        if db:
             db.table("scans").update({"status": "failed", "error": str(e)}).eq("id", task_id).execute()
    finally:
        # Cleanup
        if repo_path:
             shutil.rmtree(repo_path, ignore_errors=True)

    return {"status": "completed", "repo_id": repo_id}
