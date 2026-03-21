from pathlib import Path
from ..router.journey import load_journey
from ..router.projects import load_projects
from ..router.resume import load_resume
import html

PROMPTS_DIR = Path(__file__).parent.parent.parent / "prompts"

with open(PROMPTS_DIR / "journey_teller.md", "r", encoding="utf-8") as f:
    base_system_prompt = f.read()

with open(PROMPTS_DIR / "prevent_jailbreak.md", "r", encoding="utf-8") as f:
    prevent_jailbreak_prompt = f.read()

def sanitizeQuery(query: str):
    sanitized_query = html.escape(query)
    return sanitized_query


def build_system_prompt() -> str:
    journey_entries = load_journey()
    journey_text = "\n\n".join(
        f"**{e['title']}** at {e['organization']} ({e['period']})\n{e['description']}"
        for e in journey_entries
    )

    project_entries = load_projects()
    projects_text = "\n\n".join(
        f"**{p['title']}**\n{p['description']}"
        for p in project_entries
    )

    resume_data = load_resume()
    resume_text = str(resume_data)

    return f"{base_system_prompt}\n\n--- JOURNEY ---\n{journey_text}\n\n--- PROJECTS ---\n{projects_text}\n\n--- RESUME ---\n{resume_text}"