from pydantic import BaseModel, Field
from typing import Literal

class GoToSectionSchema(BaseModel):
    section_id: Literal["journey", "projects", "resume"] = Field(
        ...,
        description="The section tab to navigate to."
    )

class GoToCardSchema(BaseModel):
    card_id: str = Field(
        ...,
        description="The exact card ID from the index in the system prompt."
    )

TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "go_to_section",
            "description": "Navigates the portfolio UI to a named section tab and retrieves its full content so you can answer the user. Use this when the user asks about a whole section.",
            "parameters": GoToSectionSchema.model_json_schema()
        }
    },
    {
        "type": "function",
        "function": {
            "name": "go_to_card",
            "description": "Scrolls to a specific card and retrieves its full content so you can answer the user. Use this when the user asks about a specific entry. Use the exact card ID from the index.",
            "parameters": GoToCardSchema.model_json_schema()
        }
    }
]
