import os
from fastapi import APIRouter
from pathlib import Path
import yaml

router = APIRouter(prefix="/api/v1/journey", tags=["journey"])

DATA_PATH = Path(os.getenv("DATA_PATH", Path(__file__).parents[2] / "data")) / "journey.yml"

def load_journey() -> list[dict]:
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        return yaml.safe_load(f)

@router.get("")
def get_journey():
    return load_journey()