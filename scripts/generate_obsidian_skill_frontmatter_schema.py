from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB


SCHEMA_PATH = KB / "50_Operations" / "skill-frontmatter-schema.json"


BASE_REQUIRED_FIELDS = [
    "id",
    "name",
    "title",
    "type",
    "version",
    "status",
    "tags",
    "owner_skill",
    "source_status",
    "source_checked",
    "app_sync",
]

SKILL_OBJECT_REQUIRED_FIELDS = [
    *BASE_REQUIRED_FIELDS,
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
    "related_notes",
]


def build_frontmatter_schema() -> dict[str, object]:
    return {
        "id": "ai-director-skill-frontmatter-schema",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "schema_format": "json_schema_subset_v1",
        "source_markdown_schema": "50_Operations/obsidian-frontmatter-schema.md",
        "gate_state": {
            "skill_patch_allowed": False,
            "runtime_router_enabled": False,
            "marker": "skill_patch_allowed = False",
        },
        "note_types": [
            "skill_card",
            "skill_object_v1",
            "source_card",
            "production_framework",
            "patch_queue",
            "operations",
            "example_library",
            "template_library",
            "operator_guide",
        ],
        "base_required_fields": BASE_REQUIRED_FIELDS,
        "skill_object_v1": {
            "required_fields": SKILL_OBJECT_REQUIRED_FIELDS,
            "field_types": {
                "id": "string",
                "name": "string",
                "title": "string",
                "type": "string",
                "version": "string",
                "status": "string",
                "tags": "list[string]",
                "owner_skill": "list[string]",
                "source_status": "string",
                "source_checked": "string",
                "app_sync": "object",
                "applicable_input": "list[string]",
                "priority": "integer",
                "applicable_scenarios": "list[string]",
                "input_requirements": "object",
                "analysis_method": "list[string]",
                "output_format": "object",
                "prompt_template": "string",
                "quality_criteria": "list[string]",
                "good_examples": "list[string]",
                "bad_examples": "list[string]",
                "related_notes": "list[string]",
            },
            "app_sync_required": [
                "parse",
                "expose_to_search",
                "expose_to_skill_router",
                "requires_gate",
            ],
            "app_sync_policy": {
                "parse": True,
                "expose_to_search": True,
                "expose_to_skill_router": False,
                "requires_gate": True,
            },
            "input_requirements_required": ["required", "optional"],
            "output_format_required": ["primary", "sections"],
            "prompt_template_prefix": "60_Examples/skill-template-library#",
            "example_prefixes": [
                "60_Examples/skill-example-library#",
            ],
        },
        "consumer_policy": {
            "parse_frontmatter_only_for_machine_contract": True,
            "treat_markdown_body_as_human_editable_context": True,
            "do_not_enable_runtime_router_from_schema": True,
            "do_not_patch_installed_skills_from_schema": True,
        },
    }


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def read_existing(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian skill frontmatter schema."
    )
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated = build_frontmatter_schema()

    if args.write:
        SCHEMA_PATH.write_text(normalized_json(generated), encoding="utf-8")
        print(f"wrote {SCHEMA_PATH.relative_to(KB)}")
        return 0

    if args.check:
        existing = read_existing(SCHEMA_PATH)
        if existing != generated:
            print("skill frontmatter schema is out of date")
            print("run: python3 scripts/generate_obsidian_skill_frontmatter_schema.py --write")
            return 1
        print("skill frontmatter schema ok")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
