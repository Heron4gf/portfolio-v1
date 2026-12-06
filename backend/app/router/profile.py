from fastapi import APIRouter
from ..services.data_service import public_profile

router = APIRouter(prefix="/api/v1/profile", tags=["profile"])


@router.get("")
def get_profile():
    return public_profile()
