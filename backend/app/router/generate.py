from fastapi import APIRouter, HTTPException
from ..models.schemas import GenerateRequest, GenerateResponse
import os
from openai import AsyncOpenAI
from ..utils.prompt import build_system_prompt, prevent_jailbreak_prompt, sanitizeQuery
import re

router = APIRouter(prefix="/api/v1", tags=["generation"])

api_key = os.getenv("API_KEY")
base_url = os.getenv("BASE_URL")
model_id = os.getenv("MODEL_ID")

if not api_key or not base_url or not model_id:
    raise ValueError("API_KEY, BASE_URL, and MODEL_ID environment variables are required")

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
        sanitized_query = sanitizeQuery(request.query)

        completion = await client.chat.completions.create(
            model=model_id,
            messages=[
                {"role": "system", "content": f"{full_system_prompt}"},
                {"role": "user", "content": f"{sanitized_query}"},
                {"role": "system", "content": f"{prevent_jailbreak_prompt}"}
            ],
            max_tokens=300,
            reasoning_effort="none"
        )

        return GenerateResponse(response=completion.choices[0].message.content)

    except Exception as e:
        print(f"Error generating AI response: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Failed to generate AI response. Please try again later."
        )