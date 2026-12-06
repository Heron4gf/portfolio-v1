from fastapi import APIRouter, BackgroundTasks, HTTPException
from ..models.schemas import GenerateRequest, GenerateResponse, ToolCall
import os
import json
from openai import AsyncOpenAI
from ..utils.prompt import build_index_prompt, resolve_tool_call
from ..models.agent_tools import TOOLS
from ..services.logger_service import logger_service
from ..services.data_service import get_projects_needs_refresh, _refresh_projects_cache

router = APIRouter(prefix="/api/v1", tags=["generation"])

api_key = os.getenv("API_KEY")
base_url = os.getenv("BASE_URL")
model_id = os.getenv("MODEL_ID")

# Retry configuration
MAX_RETRIES = int(os.getenv("MAX_RETRIES", "3"))
RETRY_DELAY = float(os.getenv("RETRY_DELAY", "0.5"))

if not api_key or not base_url or not model_id:
    raise ValueError("API_KEY, BASE_URL, and MODEL_ID environment variables are required")

client = AsyncOpenAI(
    api_key=api_key,
    base_url=base_url
)


async def _generate_with_retry(messages: list, max_tokens: int, retry_count: int = 0) -> tuple[str, int]:
    """
    Generate a response with retry logic.
    Returns (response_text, final_retry_count).
    Retries if the model only returns tool calls without text content.
    """
    import asyncio
    
    completion = await client.chat.completions.create(
        model=model_id,
        messages=messages,
        max_completion_tokens=max_tokens,
        reasoning_effort="low",
        temperature=0.2
    )
    
    response_text = completion.choices[0].message.content or ""
    
    # If response is empty or only whitespace, retry
    if not response_text or not response_text.strip():
        if retry_count < MAX_RETRIES:
            # Add a reminder to the model to provide a text response
            reminder_messages = messages + [{
                "role": "user",
                "content": "Please provide a text response summarizing the information from the tools above."
            }]
            await asyncio.sleep(RETRY_DELAY)
            return await _generate_with_retry(reminder_messages, max_tokens, retry_count + 1)
    
    return response_text, retry_count


@router.post("/generate", response_model=GenerateResponse)
async def generate_ai_response(request: GenerateRequest, background_tasks: BackgroundTasks):
    if not request.query or not request.query.strip():
        raise HTTPException(
            status_code=400,
            detail="Query parameter is required and cannot be empty"
        )

    retry_count = 0

    # Keep the GitHub repo list (used by the assistant) fresh; the page itself no longer requests it.
    if get_projects_needs_refresh():
        background_tasks.add_task(_refresh_projects_cache)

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
            # Use retry logic to ensure we get a text response
            response_text, retry_count = await _generate_with_retry(
                messages, 
                max_tokens=800,
                retry_count=0
            )
        else:
            # Model answered directly without needing a tool
            response_text = first_message.content or ""

        # Log the interaction
        logger_service.log_interaction(
            query=request.query,
            response=response_text,
            tool_calls=tool_calls_made,
            retry_count=retry_count,
            success=True
        )

        return GenerateResponse(response=response_text, tool_calls=tool_calls_made)

    except Exception as e:
        # Log the failed interaction
        logger_service.log_interaction(
            query=request.query,
            response="",
            tool_calls=[],
            retry_count=retry_count,
            success=False,
            error=str(e)
        )
        print(f"Error generating AI response: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Failed to generate AI response. Please try again later."
        )
