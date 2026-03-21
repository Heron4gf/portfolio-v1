from pathlib import Path
from ..services.data_service import load_journey, get_projects, load_resume
import json

PROMPTS_DIR = Path(__file__).parent.parent.parent / "prompts"

with open(PROMPTS_DIR / "journey_teller.md", "r", encoding="utf-8") as f:
    base_system_prompt = f.read()


def build_index_prompt() -> str:
    journey_entries = load_journey()
    journey_index = "\n".join(
        f"- {e['id']} | {e['title']} at {e['organization']} ({e['period']})"
        for e in journey_entries
    )

    project_entries = get_projects()
    projects_index = "\n".join(
        f"- {p['name']} | {p['name']}"
        for p in project_entries
    )

    resume_data = load_resume() or {}
    resume_index = "\n".join(
        f"- {item.get('id', item.get('title', ''))} | {item.get('title', '')} at {item.get('organization', '')}"
        for section in ["work_experience", "studies", "certifications"]
        for item in resume_data.get(section, [])
    )

    return (
        f"{base_system_prompt}\n\n"
        f"## Card IDs — use these EXACTLY with go_to_card:\n\n"
        f"### Journey\n{journey_index}\n\n"
        f"### Projects\n{projects_index}\n\n"
        f"### Resume\n{resume_index}\n\n"
        f"Always call go_to_card or go_to_section before answering questions about a specific entry. "
        f"Never invent content — only answer after receiving the tool result."
    )

def resolve_tool_call(name: str, args: dict) -> str:
    if name == "go_to_card":
        card_id = args.get("card_id", "")
        for entry in load_journey():
            if entry.get("id") == card_id:
                return json.dumps(entry, ensure_ascii=False)
        for project in get_projects():
            if project.get("name") == card_id:
                return json.dumps(project, ensure_ascii=False)
        resume_data = load_resume() or {}
        for section in ["work_experience", "studies", "certifications"]:
            for item in resume_data.get(section, []):
                if item.get("id") == card_id:
                    return json.dumps(item, ensure_ascii=False)
        return json.dumps({"error": f"Card '{card_id}' not found."})

    elif name == "go_to_section":
        section_id = args.get("section_id", "")
        if section_id == "journey":
            return json.dumps(load_journey(), ensure_ascii=False)
        elif section_id == "projects":
            return json.dumps(get_projects(), ensure_ascii=False)
        elif section_id == "resume":
            return json.dumps(load_resume(), ensure_ascii=False)
        return json.dumps({"error": f"Unknown section '{section_id}'."})

    return json.dumps({"error": "Unknown tool."})
