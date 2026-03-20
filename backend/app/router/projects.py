import os
import httpx
from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/api/v1/projects", tags=["projects"])

GITHUB_USERNAME = os.getenv("GITHUB_USERNAME", "Heron4gf")
GITHUB_TOKEN = os.getenv("GITHUB_TOKEN", "")

def github_headers():
    h = {"Accept": "application/vnd.github+json"}
    if GITHUB_TOKEN:
        h["Authorization"] = f"Bearer {GITHUB_TOKEN}"
    return h

@router.get("")
async def get_projects():
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"https://api.github.com/users/{GITHUB_USERNAME}/repos",
            params={"sort": "updated", "per_page": 30},
            headers=github_headers(),
        )
        if resp.status_code != 200:
            raise HTTPException(status_code=502, detail="GitHub API error")
        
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
                import re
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
        
        return sorted(projects, key=lambda x: x["last_updated"], reverse=True)
