"""Shared data service for loading and caching portfolio data from YAML files."""
import os
import time
import yaml
from pathlib import Path
from typing import Optional
import httpx
import re


DATA_PATH = Path(os.getenv("DATA_PATH", Path(__file__).parents[2] / "data"))

# Profile cache, reloaded whenever profile.yml changes on disk
_profile_cache: Optional[dict] = None
_profile_mtime: float = 0

# Cache for projects with TTL
_projects_cache: Optional[list] = None
_projects_cache_timestamp: float = 0
_PROJECTS_CACHE_TTL = 3600

PROFILE_SECTIONS = ["experience", "projects", "highlights", "education"]


def load_profile() -> dict:
    """Load profile.yml, the single source for the page and the AI assistant."""
    global _profile_cache, _profile_mtime
    profile_path = DATA_PATH / "profile.yml"
    mtime = os.path.getmtime(profile_path)
    if _profile_cache is None or mtime != _profile_mtime:
        with open(profile_path, "r", encoding="utf-8") as f:
            _profile_cache = yaml.safe_load(f) or {}
        _profile_mtime = mtime
    return _profile_cache


def public_profile() -> dict:
    """Profile as served to the browser: `notes` are for the AI assistant only."""
    profile = dict(load_profile())
    for section in PROFILE_SECTIONS:
        profile[section] = [
            {k: v for k, v in entry.items() if k != "notes"}
            for entry in profile.get(section, [])
        ]
    return profile


def find_entry(entry_id: str) -> Optional[dict]:
    profile = load_profile()
    for section in PROFILE_SECTIONS:
        for entry in profile.get(section, []):
            if entry.get("id") == entry_id:
                return {"section": section, **entry}
    return None


def entries_with_skill(skill: str) -> list[dict]:
    profile = load_profile()
    wanted = skill.strip().lower()
    return [
        {"section": section, **entry}
        for section in PROFILE_SECTIONS
        for entry in profile.get(section, [])
        if any(s.lower() == wanted for s in entry.get("skills", []))
    ]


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
