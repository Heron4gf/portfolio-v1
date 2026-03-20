import os
import re
import time
import httpx
from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/api/v1/projects", tags=["projects"])

GITHUB_USERNAME = os.getenv("GITHUB_USERNAME", "Heron4gf")
GITHUB_ACCESS_TOKEN = os.getenv("GITHUB_ACCESS_TOKEN", "")

cache = {
    "data": None,
    "timestamp": 0
}
CACHE_TTL = 3600

def github_headers():
    h = {"Accept": "application/vnd.github+json"}
    if GITHUB_ACCESS_TOKEN:
        print("Using GitHub access token")
        h["Authorization"] = f"Bearer {GITHUB_ACCESS_TOKEN}"
    else:
        print("Not using GitHub access token")
    return h

@router.get("")
async def get_projects():
    current_time = time.time()
    if cache["data"] and (current_time - cache["timestamp"] < CACHE_TTL):
        return cache["data"]

    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"https://api.github.com/users/{GITHUB_USERNAME}/repos",
            params={"sort": "updated", "per_page": 30},
            headers=github_headers(),
        )
        if resp.status_code != 200:
            raise HTTPException(status_code=resp.status_code, detail=f"GitHub API error: {resp.text}")
        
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

            projects.append({
                "name": repo["name"],
                "description": repo["description"],
                "url": repo["html_url"],
                "stars": repo["stargazers_count"],
                "last_updated": repo["updated_at"],
                "commits": commit_count,
            })
        
        sorted_projects = sorted(projects, key=lambda x: x["last_updated"], reverse=True)
        
        cache["data"] = sorted_projects
        cache["timestamp"] = current_time
        
        return sorted_projects