from fastapi import APIRouter, BackgroundTasks
from ..services.data_service import (
    get_projects,
    get_projects_needs_refresh,
    _refresh_projects_cache,
)

router = APIRouter(prefix="/api/v1/projects", tags=["projects"])


@router.get("")
async def get_projects_endpoint(background_tasks: BackgroundTasks):
    """Get projects with optional background refresh."""
    projects = get_projects()
    
    if get_projects_needs_refresh():
        background_tasks.add_task(_refresh_projects_cache)
    
    return projects
