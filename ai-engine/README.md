# Fixer AI Engine - Python Backend

This is the Python-based AI Engine powering the Fixer AI Autonomous Bug Fixing platform.

## Architecture

*   **FastAPI** - High-performance REST API routing.
*   **Celery + Redis** - Distributed background task queuing for repository scans.
*   **OpenAI GPT-4o** - Autonomous logic reasoning for AI patch generation.
*   **Supabase (PostgreSQL)** - Cloud database connection for storing scan state/vulnerabilities.
*   **PyGithub** - Interfacing with Git protocols securely.
*   **Semgrep / Bandit** - Local static analysis security testing (SAST).

## Setup & Running

1. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

2. **Configure Environment**
   * Copy `.env.example` to `.env`
   * Add your API Keys (GitHub, Supabase, OpenAI, Redis URL).

3. **Start Redis Server** (Required for Celery background scans)
   ```bash
   # Use Docker or local installation
   docker run -p 6379:6379 -d redis
   ```

4. **Launch the Celery Action Worker**
   ```bash
   celery -A app.workers.celery_worker.celery_app worker --loglevel=info
   ```

5. **Start FastAPI Uvicorn Server**
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

## API Features
* `POST /scan-repository`: Initiates the Celery cloning/scanning workflow.
* `GET /scan-status/{scan_id}`: Retrieves the progress percentage/logs from the Redis broker backend.
* `POST /generate-fix`: Uses the AI agent context to format a patch.
* `POST /ai-chat`: Embedded developer DevSecOps copilot assistant router.
