from fastapi import APIRouter, HTTPException
from ..models.schemas import GenerateRequest, GenerateResponse
from ..core.ai_service import AIService
import os

router = APIRouter(prefix="/api/v1", tags=["generation"])

api_key = os.getenv("OPENAI_API_KEY")
if not api_key:
    raise ValueError("OPENAI_API_KEY environment variable is required")

with open("./prompts/journey.md", "r", encoding="utf-8") as f:
    system_prompt = f.read()

ai_service = AIService(api_key=api_key, model="gpt-5-nano", system_prompt=system_prompt)

@router.post("/generate", response_model=GenerateResponse)
async def generate_ai_response(request: GenerateRequest):
    if not request.query or not request.query.strip():
        raise HTTPException(
            status_code=400,
            detail="Query parameter is required and cannot be empty"
        )
    
    try:
        return await ai_service.generate_response(request)
            
    except Exception as e:
        print(f"Error generating AI response: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Failed to generate AI response. Please try again later."
        )