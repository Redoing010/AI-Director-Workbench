from __future__ import annotations

from obsidian_skill_knowledge_base_config import KB


SCHEMA_PATH = KB / "50_Operations" / "obsidian-frontmatter-schema.md"
TEMPLATE_PATH = KB / "50_Operations" / "skill-object-note-template.md"

SKILL_OBJECT_PATHS = [
    "10_Skills/dc-master-skill-object.md",
    "10_Skills/cinematic-director-skill-object.md",
    "10_Skills/cinematic-deoil-skill-object.md",
    "10_Skills/yu-seedance-director-skill-object.md",
]

EXPECTED_PROMPT_TEMPLATES = {
    "10_Skills/dc-master-skill-object.md": 'prompt_template: "60_Examples/skill-template-library#TPL-DC-STORYBOARD-WORKSHOP"',
    "10_Skills/cinematic-director-skill-object.md": 'prompt_template: "60_Examples/skill-template-library#TPL-CIN-SHOT-CONTRACT"',
    "10_Skills/cinematic-deoil-skill-object.md": 'prompt_template: "60_Examples/skill-template-library#TPL-DEOIL-RETAKE-QC"',
    "10_Skills/yu-seedance-director-skill-object.md": 'prompt_template: "60_Examples/skill-template-library#TPL-SEE-CURRENT-CLIP"',
}

REQUIRED_SKILL_FIELDS = [
    "name",
    "applicable_input",
    "priority",
    "applicable_scenarios",
    "input_requirements",
    "analysis_method",
    "output_format",
    "prompt_template",
    "quality_criteria",
    "good_examples",
    "bad_examples",
]

REQUIRED_MARKERS = [
    "## Skill Object Extension",
    "## Skill Markdown Body Template",
    "## Parser Boundary",
    "skill_object_v1",
    "human-editable",
    "machine-readable",
]


def main() -> int:
    text = SCHEMA_PATH.read_text(encoding="utf-8")
    failures: list[str] = []

    for marker in REQUIRED_MARKERS:
        if marker not in text:
            failures.append(f"schema missing marker: {marker}")

    for field in REQUIRED_SKILL_FIELDS:
        if field not in text:
            failures.append(f"schema missing skill field: {field}")

    for template_reference in [
        "50_Operations/skill-object-note-template.md",
        "60_Examples/skill-template-library",
        "TPL-CIN-SHOT-CONTRACT",
    ]:
        if template_reference not in text:
            failures.append(f"schema missing template reference: {template_reference}")

    if not TEMPLATE_PATH.is_file():
        failures.append(f"missing skill object template: {TEMPLATE_PATH.relative_to(KB)}")
    else:
        template_text = TEMPLATE_PATH.read_text(encoding="utf-8")
        for marker in REQUIRED_MARKERS:
            if marker == "## Parser Boundary":
                continue
            if marker not in template_text:
                failures.append(f"template missing marker: {marker}")
        for field in REQUIRED_SKILL_FIELDS:
            if field not in template_text:
                failures.append(f"template missing skill field: {field}")

    for relative_path in SKILL_OBJECT_PATHS:
        path = KB / relative_path
        if not path.is_file():
            failures.append(f"missing skill object note: {relative_path}")
            continue

        object_text = path.read_text(encoding="utf-8")
        for field in REQUIRED_SKILL_FIELDS:
            if field not in object_text:
                failures.append(f"{relative_path}: missing skill field {field}")
        for marker in [
            'type: "skill_object_v1"',
            "expose_to_skill_router: false",
            "requires_gate: true",
            "skill_patch_allowed = False",
        ]:
            if marker not in object_text:
                failures.append(f"{relative_path}: missing marker {marker}")
        expected_prompt_template = EXPECTED_PROMPT_TEMPLATES[relative_path]
        if expected_prompt_template not in object_text:
            failures.append(f"{relative_path}: missing marker {expected_prompt_template}")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    print("obsidian skill app-sync schema ok")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
