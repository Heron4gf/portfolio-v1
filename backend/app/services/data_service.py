"""Shared data service for loading and caching portfolio data from YAML files."""
import os
import time
import yaml
from pathlib import Path
from typing import Optional
import httpx
import re


DATA_PATH = Path(os.getenv("DATA_PATH", Path(__file__).parents[2] / "data"))

# Cache for journey and resume data (rarely changes)
_journey_cache: Optional[list] = None
_resume_cache: Optional[dict] = None

# Cache for projects with TTL
_projects_cache: Optional[list] = None
_projects_cache_timestamp: float = 0
_PROJECTS_CACHE_TTL = 3600


def load_journey() -> list[dict]:
    """Load journey data from YAML file."""
    global _journey_cache
    if _journey_cache is not None:
        return _journey_cache
    
    journey_path = DATA_PATH / "journey.yml"
    with open(journey_path, "r", encoding="utf-8") as f:
        _journey_cache = yaml.safe_load(f) or []
    return _journey_cache


def load_resume() -> dict:
    """Load resume data from YAML file."""
    global _resume_cache
    if _resume_cache is not None:
        return _resume_cache
    
    resume_path = DATA_PATH / "resume.yml"
    with open(resume_path, "r", encoding="utf-8") as f:
        _resume_cache = yaml.safe_load(f) or {}
    return _resume_cache


# GitHub API helpers
GITHUB_USERNAME = os.getenv("GITHUB_USERNAME", "Heron4gf")
GITHUB_ACCESS_TOKEN = os.getenv("GITHUB_ACCESS_TOKEN", "")


def _get_github_headers() -> dict:
    """Get headers for GitHub API requests."""
    headers = {"Accept": "application/vnd.github+json"}
    if GITHUB_ACCESS_TOKEN:
        headers["Authorization"] = f"Bearer {GITHUB_ACCESS_TOKEN}"
    return headers


async def _fetch_repos(client: httpx.AsyncClient) -> Optional[list]:
    """Fetch repositories from GitHub API."""
    response = await client.get(
        f"https://api.github.com/users/{GITHUB_USERNAME}/repos",
        params={"sort": "updated", "per_page": 30},
        headers=_get_github_headers(),
    )
    if response.status_code != 200:
        return None
    return response.json()


async def _fetch_commit_count(client: httpx.AsyncClient, repo_name: str) -> int:
    """Fetch commit count for a repository."""
    response = await client.get(
        f"https://api.github.com/repos/{GITHUB_USERNAME}/{repo_name}/commits",
        params={"per_page": 1},
        headers=_get_github_headers(),
    )
    if response.status_code != 200:
        return 0
    
    link = response.headers.get("Link", "")
    if 'rel="last"' in link:
        match = re.search(r'page=(\d+)>; rel="last"', link)
        if match:
            return int(match.group(1))
    return len(response.json())


def _load_projects_yml() -> list:
    """Load projects from YAML file."""
    projects_path = DATA_PATH / "projects.yml"
    if not os.path.exists(projects_path):
        return []
    with open(projects_path, "r", encoding="utf-8") as f:
        return yaml.safe_load(f) or []


def _save_projects_yml(data: list):
    """Save projects to YAML file."""
    projects_path = DATA_PATH / "projects.yml"
    with open(projects_path, "w", encoding="utf-8") as f:
        yaml.safe_dump(data, f, sort_keys=False)


async def _build_project_list(repos: list, existing_projects: dict, client: httpx.AsyncClient) -> list:
    """Build project list from GitHub repos and existing data."""
    projects = []
    for repo in repos:
        commit_count = await _fetch_commit_count(client, repo["name"])
        existing_repo = existing_projects.get(repo["name"], {})
        description = existing_repo.get("description") or repo.get("description", "")
        featured = existing_repo.get("featured", False)
        projects.append({
            "name": repo["name"],
            "description": description,
            "url": repo["html_url"],
            "stars": repo["stargazers_count"],
            "last_updated": repo["updated_at"],
            "commits": commit_count,
            "featured": featured,
        })
    return projects


async def _refresh_projects_cache():
    """Refresh projects cache from GitHub."""
    global _projects_cache, _projects_cache_timestamp
    
    loaded_data = _load_projects_yml()
    existing_projects = {
        p["name"]: p for p in loaded_data
        if isinstance(p, dict) and "name" in p
    }
    
    async with httpx.AsyncClient() as client:
        repos = await _fetch_repos(client)
        if repos is None:
            return
        
        projects = await _build_project_list(repos, existing_projects, client)
        projects.sort(
            key=lambda x: (not x["featured"], x["last_updated"]),
            reverse=True
        )
        
        _save_projects_yml(projects)
        _projects_cache = projects
        _projects_cache_timestamp = time.time()


def get_projects(force_refresh: bool = False) -> list:
    """
    Get projects list with caching.
    
    Args:
        force_refresh: If True, bypass cache and return fresh data.
    
    Returns:
        List of projects.
    """
    global _projects_cache, _projects_cache_timestamp
    
    if force_refresh or _projects_cache is None:
        _projects_cache = _load_projects_yml()
        if _projects_cache:
            _projects_cache_timestamp = os.path.getmtime(DATA_PATH / "projects.yml")
        else:
            _projects_cache = []
    
    return _projects_cache


def get_projects_needs_refresh() -> bool:
    """Check if projects cache needs refresh based on TTL."""
    global _projects_cache, _projects_cache_timestamp
    
    if _projects_cache is None:
        return True
    
    current_time = time.time()
    return current_time - _projects_cache_timestamp >= _PROJECTS_CACHE_TTL
