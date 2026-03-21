import os
import re
import time
import httpx
import yaml
from fastapi import APIRouter, BackgroundTasks
from pathlib import Path

router = APIRouter(prefix="/api/v1/projects", tags=["projects"])

GITHUB_USERNAME = os.getenv("GITHUB_USERNAME", "Heron4gf")
GITHUB_ACCESS_TOKEN = os.getenv("GITHUB_ACCESS_TOKEN", "")

DATA_PATH = Path(os.getenv("DATA_PATH", Path(__file__).parents[2] / "data")) / "projects.yml"

cache = {
    "data": None,
    "timestamp": 0
}
CACHE_TTL = 3600

def load_projects() -> list:
    if os.path.exists(DATA_PATH):
        with open(DATA_PATH, "r", encoding="utf-8") as f:
            return yaml.safe_load(f) or []
    return []

def save_projects(data: list):
    with open(DATA_PATH, "w", encoding="utf-8") as f:
        yaml.safe_dump(data, f, sort_keys=False)

def github_headers():
    h = {"Accept": "application/vnd.github+json"}
    if GITHUB_ACCESS_TOKEN:
        h["Authorization"] = f"Bearer {GITHUB_ACCESS_TOKEN}"
    return h

async def fetch_and_update_cache():
    loaded_data = load_projects()
    existing_projects = {p["name"]: p for p in loaded_data if isinstance(p, dict) and "name" in p}

    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"https://api.github.com/users/{GITHUB_USERNAME}/repos",
            params={"sort": "updated", "per_page": 30},
            headers=github_headers(),
        )
        if resp.status_code != 200:
            return

        repos = resp.json()
        projects = []
        for repo in repos:
            commit_resp = await client.get(
                f"https://api.github.com/repos/{GITHUB_USERNAME}/{repo['name']}/commits",
                params={"per_page": 1},
                headers=github_headers(),
            )
            commit_count = 0
            link = commit_resp.headers.get("Link", "")
            if 'rel="last"' in link:
                match = re.search(r'page=(\d+)>; rel="last"', link)
                if match:
                    commit_count = int(match.group(1))
            elif commit_resp.status_code == 200:
                commit_count = len(commit_resp.json())

            existing_repo = existing_projects.get(repo["name"], {})
            description = existing_repo.get("description") or repo["description"]

            projects.append({
                "name": repo["name"],
                "description": description,
                "url": repo["html_url"],
                "stars": repo["stargazers_count"],
                "last_updated": repo["updated_at"],
                "commits": commit_count,
            })
        
        sorted_projects = sorted(projects, key=lambda x: x["last_updated"], reverse=True)
        
        save_projects(sorted_projects)
        cache["data"] = sorted_projects
        cache["timestamp"] = time.time()

@router.get("")
async def get_projects(background_tasks: BackgroundTasks):
    current_time = time.time()
    
    if not cache["data"]:
        cache["data"] = load_projects()
        if cache["data"]:
            cache["timestamp"] = os.path.getmtime(DATA_PATH)

    if not cache["data"]:
        await fetch_and_update_cache()
        return cache["data"]

    if current_time - cache["timestamp"] >= CACHE_TTL:
        background_tasks.add_task(fetch_and_update_cache)

    return cache["data"]