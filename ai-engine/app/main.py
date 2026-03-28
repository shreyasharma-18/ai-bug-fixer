from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging

from app.routers import scan_routes, vulnerability_routes, ai_routes, analytics_routes, settings_routes
from app.routers import github_routes, indexing_routes, workspace_routes
from app.utils.sqlite_db import init_sqlite_db

logging.basicConfig(level=logging.INFO)

app = FastAPI(
    title="Fixer AI - Autonomous Engine",
    description="Python backend service using FastAPI for AI Autonomous Bug Fixing Platform",
    version="2.0.0"
)

# CORS configured for React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(scan_routes.router)
app.include_router(vulnerability_routes.router)
app.include_router(ai_routes.router)
app.include_router(analytics_routes.router)
app.include_router(settings_routes.router)
app.include_router(github_routes.router)
app.include_router(indexing_routes.router)
app.include_router(workspace_routes.router)

@app.on_event("startup")
def on_startup():
    init_sqlite_db()

@app.get("/")
def read_root():
    return {"message": "Fixer AI Python Engine is running."}

# To run the dev server: uvicorn app.main:app --reload
