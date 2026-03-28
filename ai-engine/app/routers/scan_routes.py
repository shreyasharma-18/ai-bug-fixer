from fastapi import APIRouter
from app.models.repository import ScanRepositoryRequest
from app.workers.celery_worker import run_full_scan
import uuid

router = APIRouter()

@router.post("/scan-repository")
async def start_scan(request: ScanRepositoryRequest):
    """Starts scanning a repository URL."""
    # Send directly to celery worker
    task = run_full_scan.delay(request.repository_url)
    return {"message": "Scan initiated successfully", "scan_id": task.id}

@router.get("/scan-status/{scan_id}")
async def get_scan_status(scan_id: str):
    """Returns scan progress and results."""
    from app.workers.celery_worker import celery_app
    task_result = celery_app.AsyncResult(scan_id)
    return {
        "scan_id": scan_id,
        "status": task_result.status,
        "result": task_result.result
    }
