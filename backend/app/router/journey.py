from fastapi import APIRouter
from ..services.data_service import load_journey

router = APIRouter(prefix="/api/v1/journey", tags=["journey"])


@router.get("")
def get_journey():
    return load_journey()
