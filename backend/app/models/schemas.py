from pydantic import BaseModel
from typing import Any


class ToolCall(BaseModel):
    """Schema for a tool call from the AI."""
    name: str
    args: dict[str, Any]


class GenerateRequest(BaseModel):
    """Request schema for AI generation endpoint."""
    query: str


class GenerateResponse(BaseModel):
    """Response schema for AI generation endpoint."""
    response: str
    tool_calls: list[ToolCall] = []
