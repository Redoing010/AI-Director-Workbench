from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB, REQUIRED_FILES


GATE_PATH = KB / "50_Operations" / "performance-translation-gate.json"
GUIDE_PATH = KB / "70_Guides" / "performance-translation-gate.zh.md"

REQUIRED_RULE_IDS = {
    "given_circumstances_to_visible_pressure",
    "objective_obstacle_to_playable_action",
    "partner_trigger_to_reaction_microbeat",
    "inner_life_to_fictional_visible_behavior",
    "psychophysical_impulse_to_body_channel",
    "acting_as_mise_en_scene_screen_behavior",
    "external_world_to_social_behavior",
}

REQUIRED_SOURCE_IDS = {
    "yale-film-analysis-guide",
    "lee-strasberg-method-acting",
    "neighborhood-playhouse-meisner",
    "atlantic-acting-school-practical-aesthetics",
    "micha-michael-chekhov-technique",
    "stella-adler-overview",
}

TARGET_SKILLS = {
    "dc-master",
    "cinematic-director",
    "cinematic-deoil",
    "yu-seedance-director",
}

REQUIRED_MARKERS = {
    "Do Not Infer",
    "private trauma",
    "emotion-only",
    "prompt_safe_translation",
    "skill_patch_allowed = False",
    "runtime_router_enabled = false",
}


def _string_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str) and item.strip()]


def _contains_any(text: str, needles: set[str]) -> bool:
    lowered = text.lower()
    return any(needle.lower() in lowered for needle in needles)


def main() -> int:
    failures: list[str] = []

    if not GATE_PATH.is_file():
        failures.append("missing performance translation gate: 50_Operations/performance-translation-gate.json")
    if not GUIDE_PATH.is_file():
        failures.append("missing performance translation guide: 70_Guides/performance-translation-gate.zh.md")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    from generate_obsidian_performance_translation_gate import build_performance_translation_gate

    gate = json.loads(GATE_PATH.read_text(encoding="utf-8"))
    generated = build_performance_translation_gate()
    guide_text = GUIDE_PATH.read_text(encoding="utf-8")

    if gate != generated:
        failures.append("performance translation gate is out of date")

    if gate.get("id") != "ai-director-performance-translation-gate":
        failures.append("performance translation gate id mismatch")
    if gate.get("status") != "performance_translation_gate_read_only":
        failures.append("performance translation gate status mismatch")
    if gate.get("generated_on") != "2026-07-06":
        failures.append("generated_on must be 2026-07-06")
    if gate.get("vault_root") != "docs/obsidian-skill-knowledge-base":
        failures.append("vault_root mismatch")

    for key in [
        "read_only",
        "skill_patch_allowed",
        "runtime_router_enabled",
        "installed_skill_patch_authorized",
        "completion_claim_allowed",
    ]:
        expected = False if key != "read_only" else True
        if gate.get(key) is not expected:
            failures.append(f"{key} must be {expected}")

    bibliography = json.loads((KB / "50_Operations/source-bibliography.json").read_text(encoding="utf-8"))
    bibliography_ids = {
        str(source.get("id"))
        for source in bibliography.get("sources", [])
        if isinstance(source, dict)
    }

    rules = gate.get("rules")
    if not isinstance(rules, list):
        failures.append("rules must be a list")
        rules = []

    if gate.get("rule_count") != len(rules):
        failures.append("rule_count must match rules length")
    if len(rules) < len(REQUIRED_RULE_IDS):
        failures.append(f"expected at least {len(REQUIRED_RULE_IDS)} performance rules; got {len(rules)}")

    observed_rule_ids = {str(rule.get("id")) for rule in rules if isinstance(rule, dict)}
    for rule_id in sorted(REQUIRED_RULE_IDS - observed_rule_ids):
        failures.append(f"missing performance translation rule: {rule_id}")

    observed_source_ids: set[str] = set()
    covered_skills: set[str] = set()
    for rule in rules:
        if not isinstance(rule, dict):
            failures.append("rule entry must be an object")
            continue

        rule_id = str(rule.get("id", "<unknown>"))
        for field in [
            "id",
            "title",
            "source_ids",
            "target_skills",
            "field_targets",
            "translation_chain",
            "prompt_safe_translation",
            "bad_translation",
            "do_not_infer",
            "quality_checks",
        ]:
            if field not in rule:
                failures.append(f"{rule_id}: missing field {field}")

        source_ids = _string_list(rule.get("source_ids"))
        if not source_ids:
            failures.append(f"{rule_id}: source_ids must be non-empty")
        for source_id in source_ids:
            observed_source_ids.add(source_id)
            if source_id not in bibliography_ids:
                failures.append(f"{rule_id}: unknown source id {source_id}")

        target_skills = set(_string_list(rule.get("target_skills")))
        if not target_skills:
            failures.append(f"{rule_id}: target_skills must be non-empty")
        for skill in sorted(target_skills - TARGET_SKILLS):
            failures.append(f"{rule_id}: unsupported target skill {skill}")
        covered_skills.update(target_skills & TARGET_SKILLS)

        field_targets = _string_list(rule.get("field_targets"))
        if not field_targets:
            failures.append(f"{rule_id}: field_targets must be non-empty")
        if not any("performance_contract" in field for field in field_targets):
            failures.append(f"{rule_id}: field_targets must include performance_contract")

        for field in ["translation_chain", "do_not_infer", "quality_checks"]:
            if not _string_list(rule.get(field)):
                failures.append(f"{rule_id}: {field} must be a non-empty string list")

        prompt_safe_translation = str(rule.get("prompt_safe_translation", ""))
        bad_translation = str(rule.get("bad_translation", ""))
        if not prompt_safe_translation.strip():
            failures.append(f"{rule_id}: prompt_safe_translation must be non-empty")
        if not bad_translation.strip():
            failures.append(f"{rule_id}: bad_translation must be non-empty")
        if not _contains_any(prompt_safe_translation, {"visible", "observable", "body", "endpoint", "behavior"}):
            failures.append(f"{rule_id}: prompt_safe_translation must name observable behavior")
        if not _contains_any(bad_translation, {"sad", "emotional", "emotion", "deeply", "private trauma"}):
            failures.append(f"{rule_id}: bad_translation must show the unsafe/abstract pattern")

    for source_id in sorted(REQUIRED_SOURCE_IDS - observed_source_ids):
        failures.append(f"missing required performance source id: {source_id}")
    for skill in sorted(TARGET_SKILLS - covered_skills):
        failures.append(f"missing performance gate coverage for skill: {skill}")

    source_checks = gate.get("source_checks")
    if not isinstance(source_checks, list) or len(source_checks) < 6:
        failures.append("source_checks must include at least six dated source checks")
        source_checks = []
    for check in source_checks:
        if not isinstance(check, dict):
            failures.append("source check must be an object")
            continue
        for field in ["source_id", "url", "checked_on", "source_role"]:
            value = check.get(field)
            if not isinstance(value, str) or not value.strip():
                failures.append(f"source check missing {field}")
        if check.get("checked_on") != "2026-07-06":
            failures.append(f"{check.get('source_id')}: source check date must be 2026-07-06")

    serialized = json.dumps(gate, ensure_ascii=False)
    for marker in REQUIRED_MARKERS:
        if marker not in serialized:
            failures.append(f"performance translation gate missing marker: {marker}")

    for path in [
        "50_Operations/performance-translation-gate.json",
        "70_Guides/performance-translation-gate.zh.md",
    ]:
        if path not in REQUIRED_FILES:
            failures.append(f"{path}: not registered in REQUIRED_FILES")

    for marker in [
        "Performance Translation Gate",
        "表演翻译门禁",
        "Do Not Infer",
        "private trauma",
        "emotion-only",
        "given circumstances",
        "objective",
        "obstacle",
        "playable action",
        "body channel",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
    ]:
        if marker not in guide_text:
            failures.append(f"performance translation guide missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if "performance translation gate is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_performance_translation_gate.py --write")
        return 1

    print(f"obsidian performance translation gate ok: {gate.get('rule_count')} rules")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
