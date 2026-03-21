from fastapi import APIRouter, HTTPException
from ..models.schemas import GenerateRequest, GenerateResponse, ToolCall
import os
import json
from openai import AsyncOpenAI
from ..utils.prompt import build_index_prompt, resolve_tool_call
from ..models.agent_tools import TOOLS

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
        messages = [
            {"role": "system", "content": build_index_prompt()},
            {"role": "user", "content": request.query}
        ]

        # Step 1 — model decides which tool to call (low token budget)
        first_completion = await client.chat.completions.create(
            model=model_id,
            messages=messages,
            tools=TOOLS,
            tool_choice="auto",
            max_completion_tokens=100,
            reasoning_effort="low",
            temperature=0.2
        )

        first_message = first_completion.choices[0].message
        tool_calls_made = []

        if first_message.tool_calls:
            # Step 2 — resolve tool calls and inject results
            messages.append(first_message)

            for tc in first_message.tool_calls:
                args = json.loads(tc.function.arguments)
                tool_calls_made.append(ToolCall(name=tc.function.name, args=args))
                result = resolve_tool_call(tc.function.name, args)
                messages.append({
                    "role": "tool",
                    "tool_call_id": tc.id,
                    "content": result
                })

                # Step 3 — model generates final answer with real data
                second_completion = await client.chat.completions.create(
                    model=model_id,
                    messages=messages,
                    max_completion_tokens=800,
                    reasoning_effort="low",
                    temperature=0.2
                )
                response_text = second_completion.choices[0].message.content or ""
        else:
            # Model answered directly without needing a tool
            response_text = first_message.content or ""

        return GenerateResponse(response=response_text, tool_calls=tool_calls_made)

    except Exception as e:
        print(f"Error generating AI response: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Failed to generate AI response. Please try again later."
        )
