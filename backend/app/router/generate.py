from fastapi import APIRouter, HTTPException
from ..models.schemas import GenerateRequest, GenerateResponse
import os
import json
from openai import AsyncOpenAI
from ..utils.prompt import build_system_prompt, prevent_jailbreak_prompt, sanitizeQuery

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

# Tool definitions for OpenAI function calling
TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "go_to_section",
            "description": "Navigates the portfolio UI to a named section tab. Use this when the user asks to see a specific section like Journey, Projects, or Resume, or when your answer is about something shown in one of those tabs.",
            "parameters": {
                "type": "object",
                "properties": {
                    "section_id": {
                        "type": "string",
                        "enum": ["journey", "projects", "resume"],
                        "description": "The section tab to navigate to."
                    }
                },
                "required": ["section_id"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "go_to_card",
            "description": "Scrolls to and highlights a specific card in the portfolio by its ID. Use this when your answer mentions a specific job, project, study or certification entry.",
            "parameters": {
                "type": "object",
                "properties": {
                    "card_id": {
                        "type": "string",
                        "description": "The unique identifier of the card to scroll to, e.g. 'AI Research Intern — KI-4-KMU' or 'FlashcardsAPI'."
                    }
                },
                "required": ["card_id"]
            }
        }
    }
]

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
            tools=TOOLS,
            tool_choice="auto",
            max_completion_tokens=800,
            reasoning_effort="low"
        )

        message = completion.choices[0].message

        # Parse tool calls if any
        tool_calls = []
        if message.tool_calls:
            for tc in message.tool_calls:
                tool_calls.append({
                    "name": tc.function.name,
                    "args": json.loads(tc.function.arguments)
                })

        response_text = message.content or ""

        return GenerateResponse(response=response_text, tool_calls=tool_calls)

    except Exception as e:
        print(f"Error generating AI response: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Failed to generate AI response. Please try again later."
        )
