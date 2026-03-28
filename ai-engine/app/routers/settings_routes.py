from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from app.utils.sqlite_db import get_sqlite_conn

router = APIRouter()

class SettingsResponse(BaseModel):
    github_connected: bool
    gitlab_connected: bool
    gitlab_token: str

class UpdateSettingsRequest(BaseModel):
    github_connected: Optional[bool] = None
    gitlab_connected: Optional[bool] = None
    gitlab_token: Optional[str] = None

@router.get("/settings", response_model=SettingsResponse)
async def get_settings():
    conn = get_sqlite_conn()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM settings LIMIT 1")
    row = cursor.fetchone()
    conn.close()
    if row:
        return SettingsResponse(
            github_connected=bool(row["github_connected"]),
            gitlab_connected=bool(row["gitlab_connected"]),
            gitlab_token=row["gitlab_token"]
        )
    return SettingsResponse(github_connected=False, gitlab_connected=False, gitlab_token="")

@router.post("/settings", response_model=SettingsResponse)
async def update_settings(request: UpdateSettingsRequest):
    conn = get_sqlite_conn()
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM settings LIMIT 1")
    row = cursor.fetchone()
    
    if not row:
        cursor.execute("INSERT INTO settings (github_connected, gitlab_connected, gitlab_token) VALUES (0, 0, '')")
        conn.commit()
        cursor.execute("SELECT * FROM settings LIMIT 1")
        row = cursor.fetchone()
        
    new_github = request.github_connected if request.github_connected is not None else bool(row["github_connected"])
    new_gitlab = request.gitlab_connected if request.gitlab_connected is not None else bool(row["gitlab_connected"])
    new_token = request.gitlab_token if request.gitlab_token is not None else row["gitlab_token"]

    cursor.execute(
        "UPDATE settings SET github_connected = ?, gitlab_connected = ?, gitlab_token = ?",
        (1 if new_github else 0, 1 if new_gitlab else 0, new_token)
    )
    conn.commit()
    conn.close()
    
    return SettingsResponse(
        github_connected=new_github,
        gitlab_connected=new_gitlab,
        gitlab_token=new_token
    )

@router.post("/settings/reset")
async def reset_workspace():
    conn = get_sqlite_conn()
    cursor = conn.cursor()
    cursor.execute("UPDATE settings SET github_connected = 0, gitlab_connected = 0, gitlab_token = ''")
    conn.commit()
    conn.close()
    return {"message": "Workspace reset successfully"}
