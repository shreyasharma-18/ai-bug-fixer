"""
Unified Workspace Chat Handler
================================
Routes all /commands and freeform chat to the correct tool engine.
This is the backbone that makes the whole workspace functional.
"""

from fastapi import APIRouter
from app.models.ai_fix import (
    WorkspaceChatRequest, WorkspaceChatResponse
)
# Use the centralized orchestrator
from app.services.ai_orchestrator import handle_ai_command
from app.utils.sqlite_db import get_sqlite_conn
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/workspace/chat", response_model=WorkspaceChatResponse)
async def workspace_chat(request: WorkspaceChatRequest):
    """
    Unified handler for the AI Workspace.
    """
    logger.info(f"Workspace command received: '{request.command}'")
    
    # 1. Pass request entirely to Central AI Orchestrator
    result_data = handle_ai_command(
        command=request.command,
        file_path=request.file_path,
        code=request.code,
        repo_url=request.repo_url
    )
    
    # 2. Return standard structured response
    return WorkspaceChatResponse(
        message=result_data.get("message", "Processed successfully."),
        tool_calls=result_data.get("tool_calls", []),
        original_code=result_data.get("original_code"),
        fixed_code=result_data.get("fixed_code"),
        explanation=result_data.get("explanation"),
        confidence=result_data.get("confidence"),
        index_result=result_data.get("index_result"),
        pr_url=result_data.get("pr_url")
    )


# ── Conversation History ──────────────────────────────────────────

@router.get("/workspace/history")
async def get_chat_history():
    """Get saved conversation history from SQLite"""
    try:
        conn = get_sqlite_conn()
        c = conn.cursor()
        c.execute("""CREATE TABLE IF NOT EXISTS chat_history 
                     (id INTEGER PRIMARY KEY AUTOINCREMENT, 
                      role TEXT, message TEXT, file_path TEXT, 
                      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP)""")
        c.execute("SELECT role, message, file_path, timestamp FROM chat_history ORDER BY id DESC LIMIT 50")
        rows = c.fetchall()
        conn.close()
        return {"history": [{"role": r[0], "message": r[1], "file_path": r[2], "timestamp": r[3]} for r in reversed(rows)]}
    except Exception as e:
        return {"history": [], "error": str(e)}

@router.post("/workspace/history")
async def save_chat_message(payload: dict):
    """Save a chat message to persistent history"""
    try:
        conn = get_sqlite_conn()
        c = conn.cursor()
        c.execute("""CREATE TABLE IF NOT EXISTS chat_history 
                     (id INTEGER PRIMARY KEY AUTOINCREMENT, 
                      role TEXT, message TEXT, file_path TEXT, 
                      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP)""")
        c.execute("INSERT INTO chat_history (role, message, file_path) VALUES (?, ?, ?)",
                  (payload.get("role", "user"), payload.get("message", ""), payload.get("file_path", "")))
        conn.commit()
        conn.close()
        return {"saved": True}
    except Exception as e:
        return {"saved": False, "error": str(e)}
