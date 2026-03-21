from fastapi import APIRouter
from ..services.data_service import load_resume

router = APIRouter(prefix="/api/v1/resume", tags=["resume"])


@router.get("")
def get_resume():
    return load_resume()
