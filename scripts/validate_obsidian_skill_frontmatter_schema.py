from __future__ import annotations

import json

from generate_obsidian_skill_frontmatter_schema import (
    SKILL_OBJECT_REQUIRED_FIELDS,
    build_frontmatter_schema,
)
from obsidian_skill_knowledge_base_config import KB, generate_skill_object_registry


SCHEMA_PATH = KB / "50_Operations" / "skill-frontmatter-schema.json"


def expect_type(value: object, expected_type: str) -> bool:
    if expected_type == "string":
        return isinstance(value, str) and bool(value)
    if expected_type == "integer":
        return isinstance(value, int)
    if expected_type == "object":
        return isinstance(value, dict)
    if expected_type == "list[string]":
        return isinstance(value, list) and bool(value) and all(
            isinstance(item, str) and bool(item) for item in value
        )
    return False


def main() -> int:
    if not SCHEMA_PATH.is_file():
        print(f"missing skill frontmatter schema: {SCHEMA_PATH.relative_to(KB)}")
        return 1

    schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
    generated = build_frontmatter_schema()
    failures: list[str] = []

    if schema != generated:
        failures.append("skill frontmatter schema is out of date")

    if schema.get("id") != "ai-director-skill-frontmatter-schema":
        failures.append("frontmatter schema id mismatch")

    if schema.get("gate_state", {}).get("skill_patch_allowed") is not False:
        failures.append("schema skill_patch_allowed must remain false")

    if schema.get("gate_state", {}).get("runtime_router_enabled") is not False:
        failures.append("schema runtime_router_enabled must remain false")

    skill_schema = schema.get("skill_object_v1")
    if not isinstance(skill_schema, dict):
        failures.append("skill_object_v1 schema must be an object")
        skill_schema = {}

    required_fields = skill_schema.get("required_fields")
    if required_fields != SKILL_OBJECT_REQUIRED_FIELDS:
        failures.append("skill_object_v1 required_fields mismatch")

    field_types = skill_schema.get("field_types", {})
    if not isinstance(field_types, dict):
        failures.append("field_types must be an object")
        field_types = {}

    for field in SKILL_OBJECT_REQUIRED_FIELDS:
        if field not in field_types:
            failures.append(f"field_types missing {field}")

    app_sync_policy = skill_schema.get("app_sync_policy", {})
    if app_sync_policy.get("expose_to_skill_router") is not False:
        failures.append("app_sync_policy.expose_to_skill_router must stay false")
    if app_sync_policy.get("requires_gate") is not True:
        failures.append("app_sync_policy.requires_gate must stay true")

    registry = generate_skill_object_registry()
    template_prefix = str(skill_schema.get("prompt_template_prefix", ""))
    example_prefixes = [
        str(prefix) for prefix in skill_schema.get("example_prefixes", [])
    ]

    for entry in registry.get("entries", []):
        path = str(entry.get("path", ""))
        for field in SKILL_OBJECT_REQUIRED_FIELDS:
            if field not in entry:
                failures.append(f"{path}: missing required field {field}")
                continue
            expected_type = str(field_types.get(field, ""))
            if expected_type and not expect_type(entry.get(field), expected_type):
                failures.append(f"{path}: field {field} does not match {expected_type}")

        app_sync = entry.get("app_sync", {})
        if not isinstance(app_sync, dict):
            failures.append(f"{path}: app_sync must be an object")
            app_sync = {}

        for field in skill_schema.get("app_sync_required", []):
            if field not in app_sync:
                failures.append(f"{path}: app_sync missing {field}")

        for field, expected_value in app_sync_policy.items():
            if app_sync.get(field) is not expected_value:
                failures.append(f"{path}: app_sync.{field} must be {expected_value}")

        input_requirements = entry.get("input_requirements", {})
        if not isinstance(input_requirements, dict):
            input_requirements = {}
        for field in skill_schema.get("input_requirements_required", []):
            if field not in input_requirements:
                failures.append(f"{path}: input_requirements missing {field}")

        output_format = entry.get("output_format", {})
        if not isinstance(output_format, dict):
            output_format = {}
        for field in skill_schema.get("output_format_required", []):
            if field not in output_format:
                failures.append(f"{path}: output_format missing {field}")

        prompt_template = str(entry.get("prompt_template", ""))
        if not prompt_template.startswith(template_prefix):
            failures.append(f"{path}: prompt_template must start with {template_prefix}")

        for field in ["good_examples", "bad_examples"]:
            examples = entry.get(field, [])
            if not isinstance(examples, list):
                failures.append(f"{path}: {field} must be a list")
                continue
            for example in examples:
                if not any(str(example).startswith(prefix) for prefix in example_prefixes):
                    failures.append(f"{path}: {field} value has unsupported prefix: {example}")

    if failures:
        for failure in failures:
            print(failure)
        if "skill frontmatter schema is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_skill_frontmatter_schema.py --write")
        return 1

    print(f"obsidian skill frontmatter schema ok: {len(registry.get('entries', []))} skill objects")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
