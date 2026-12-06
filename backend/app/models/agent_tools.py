from pydantic import BaseModel, Field
from typing import Literal

class GoToSectionSchema(BaseModel):
    section_id: Literal["experience", "projects", "highlights", "education"] = Field(
        ...,
        description="The page section to point the user to."
    )

class GoToCardSchema(BaseModel):
    card_id: str = Field(
        ...,
        description="The exact entry ID from the index in the system prompt."
    )

class FilterBySkillSchema(BaseModel):
    skill: str = Field(
        ...,
        description="A skill exactly as written in the skills list of the system prompt."
    )

TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "go_to_section",
            "description": "Retrieves the full content of a page section and gives the user a link to it. Use this when the user asks about a whole section.",
            "parameters": GoToSectionSchema.model_json_schema()
        }
    },
    {
        "type": "function",
        "function": {
            "name": "go_to_card",
            "description": "Retrieves the full content of one entry and gives the user a link to it. Use this when the user asks about a specific job, project, achievement or degree. Use the exact ID from the index.",
            "parameters": GoToCardSchema.model_json_schema()
        }
    },
    {
        "type": "function",
        "function": {
            "name": "filter_by_skill",
            "description": "Filters the page to the entries that use one skill and retrieves them. Use this when the user asks what Aldo has done with a technology or skill (e.g. Python, RAG, Java).",
            "parameters": FilterBySkillSchema.model_json_schema()
        }
    }
]
