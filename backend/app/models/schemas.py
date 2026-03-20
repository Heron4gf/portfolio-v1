from pydantic import BaseModel


class GenerateRequest(BaseModel):
    """Request schema for AI generation endpoint."""
    query: str


class GenerateResponse(BaseModel):
    """Response schema for AI generation endpoint."""
    response: str