import os
from fastapi import APIRouter
from pathlib import Path
import yaml

router = APIRouter(prefix="/journey", tags=["journey"])

DATA_PATH = Path(os.getenv("DATA_PATH", Path(__file__).parents[4] / "data")) / "journey.yaml"

def load_journey() -> list[dict]:
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        return yaml.safe_load(f)

@router.get("")
def get_journey():
    return load_journey()
