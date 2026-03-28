import os
import tempfile
import subprocess
from github import Github
from app.config import settings

def clone_repository(repo_url: str) -> str:
    """Clones a repository to a temporary directory."""
    temp_dir = tempfile.mkdtemp(prefix="fixer_ai_scan_")
    
    # Simple validation (ensure it looks like a github URL or generic git)
    if "://" not in repo_url:
        raise ValueError("Invalid repository URL")

    # Add token for private repos if available
    auth_url = repo_url
    if settings.GITHUB_TOKEN and "github.com" in repo_url:
        auth_url = repo_url.replace("https://", f"https://{settings.GITHUB_TOKEN}@")
        
    try:
        subprocess.run(["git", "clone", "--depth", "1", auth_url, temp_dir], check=True, capture_output=True, text=True)
    except subprocess.CalledProcessError as e:
        raise RuntimeError(f"Failed to clone repository: {e.stderr}")
    
    return temp_dir

def get_repo_files(repo_path: str):
    """Recursively fetch files from local repository"""
    files = []
    for root, _, filenames in os.walk(repo_path):
        if '.git' in root:
            continue
        for filename in filenames:
            files.append(os.path.join(root, filename))
    return files
