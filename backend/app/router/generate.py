from fastapi import APIRouter, HTTPException
from ..models.schemas import GenerateRequest, GenerateResponse
import os
from openai import AsyncOpenAI
from .journey import load_journey
from pathlib import Path

router = APIRouter(prefix="/api/v1", tags=["generation"])

api_key = os.getenv("API_KEY")
base_url = os.getenv("BASE_URL")
model_id = os.getenv("MODEL_ID")

if not api_key or not base_url or not model_id:
    raise ValueError("API_KEY, BASE_URL, and MODEL_ID environment variables are required")

PROMPTS_DIR = Path(__file__).parent.parent / "prompts"

# Lazy load inside the function, or load once correctly at module level:
with open(PROMPTS_DIR / "journey_teller.md", "r", encoding="utf-8") as f:
    base_system_prompt = f.read()


def build_system_prompt() -> str:
    entries = load_journey()
    journey_text = "\n\n".join(
        f"**{e['title']}** at {e['organization']} ({e['period']})\n{e['description']}"
        for e in entries
    )
    return f"{base_system_prompt}\n\n--- JOURNEY ---\n{journey_text}"

client = AsyncOpenAI(
    api_key=api_key,
    base_url=base_url
)

@router.post("/generate", response_model=GenerateResponse)
async def generate_ai_response(request: GenerateRequest):
    if not request.query or not request.query.strip():
        raise HTTPException(
            status_code=400,
            detail="Query parameter is required and cannot be empty"
        )
    
    try:
        full_system_prompt = build_system_prompt()
        
        completion = await client.chat.completions.create(
            model=model_id,
            messages=[
                {"role": "system", "content": full_system_prompt},
                {"role": "user", "content": request.query}
            ],
            max_tokens=300
        )
        
        return GenerateResponse(response=completion.choices[0].message.content)
            
    except Exception as e:
        print(f"Error generating AI response: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Failed to generate AI response. Please try again later."
        )