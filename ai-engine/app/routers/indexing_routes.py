from fastapi import APIRouter, BackgroundTasks, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.services.indexing_service import index_repository, search_codebase

router = APIRouter()

class IndexRequest(BaseModel):
    repo_path: str
    collection_name: Optional[str] = "fixer-ai-repo"

class SearchRequest(BaseModel):
    query: str
    collection_name: Optional[str] = "fixer-ai-repo"
    n_results: Optional[int] = 5

@router.post("/index-repository")
async def index_repo(request: IndexRequest, background_tasks: BackgroundTasks):
    """Start codebase indexing as a background task (non-blocking)"""
    result = index_repository(request.repo_path, request.collection_name)
    return result

@router.post("/search-codebase")
async def search_repo(request: SearchRequest):
    """Semantic search across indexed codebase"""
    results = search_codebase(request.query, request.collection_name, request.n_results)
    if not results:
        raise HTTPException(status_code=404, detail="No indexed codebase found. Run /index-repository first.")
    return {"query": request.query, "results": results}
