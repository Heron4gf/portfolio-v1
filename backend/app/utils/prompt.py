from pathlib import Path
from ..services.data_service import (
    PROFILE_SECTIONS,
    entries_with_skill,
    find_entry,
    get_projects,
    load_profile,
)
import json

PROMPTS_DIR = Path(__file__).parent.parent.parent / "prompts"

with open(PROMPTS_DIR / "journey_teller.md", "r", encoding="utf-8") as f:
    base_system_prompt = f.read()


def _entry_line(entry: dict) -> str:
    org = f" at {entry['org']}" if entry.get("org") else ""
    return f"- {entry['id']} | {entry['title']}{org} ({entry.get('period', '')})"


def build_index_prompt() -> str:
    profile = load_profile()
    sections = "\n\n".join(
        f"### {section.capitalize()}\n" + "\n".join(_entry_line(e) for e in profile.get(section, []))
        for section in PROFILE_SECTIONS
    )
    skills = sorted({s for sec in PROFILE_SECTIONS for e in profile.get(sec, []) for s in e.get("skills", [])})
    about = {k: profile.get(k) for k in ("name", "headline", "intro", "location", "email", "links", "now", "more")}

    return (
        f"{base_system_prompt}\n\n"
        f"## About Aldo\n{json.dumps(about, ensure_ascii=False)}\n\n"
        f"## Entry IDs — use these EXACTLY with go_to_card:\n\n{sections}\n\n"
        f"## Skills — use these EXACTLY with filter_by_skill:\n{', '.join(skills)}\n\n"
        f"Call a tool before answering questions about a specific entry, section or skill. "
        f"Never invent content — only answer after receiving the tool result."
    )


def resolve_tool_call(name: str, args: dict) -> str:
    if name == "go_to_card":
        entry = find_entry(args.get("card_id", ""))
        if entry:
            return json.dumps(entry, ensure_ascii=False)
        return json.dumps({"error": f"Entry '{args.get('card_id')}' not found."})

    if name == "go_to_section":
        section_id = args.get("section_id", "")
        if section_id not in PROFILE_SECTIONS:
            return json.dumps({"error": f"Unknown section '{section_id}'."})
        result = {section_id: load_profile().get(section_id, [])}
        if section_id == "projects":
            # Repositories not curated on the page, so the assistant can still mention them.
            result["other_github_repositories"] = [
                {"name": p["name"], "url": p["url"], "description": (p.get("description") or "")[:200]}
                for p in get_projects()
            ]
        return json.dumps(result, ensure_ascii=False)

    if name == "filter_by_skill":
        skill = args.get("skill", "")
        return json.dumps({"skill": skill, "entries": entries_with_skill(skill)}, ensure_ascii=False)

    return json.dumps({"error": "Unknown tool."})
