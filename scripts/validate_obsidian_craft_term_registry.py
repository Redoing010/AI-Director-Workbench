from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB, REQUIRED_FILES


REGISTRY_PATH = KB / "50_Operations" / "craft-term-registry.json"
GUIDE_PATH = KB / "70_Guides" / "craft-term-registry.zh.md"

REQUIRED_TERM_IDS = {
    "mise_en_scene",
    "deep_staging",
    "screen_direction",
    "eyeline_match",
    "match_on_action",
    "diegetic_sound",
    "sync_only_sound",
    "loudness_boundary",
    "given_circumstances",
    "objective",
    "obstacle",
    "playable_action",
    "body_channel",
    "lighting_source_map",
    "camera_actor_coordination",
    "prop_state_continuity",
    "costume_continuity",
    "color_pipeline_contract",
    "rights_clearance_contract",
    "provenance_record",
    "reference_role_boundary",
    "motion_previs_boundary",
    "blender_previs_tool_boundary",
    "source_fact_gate",
    "retake_one_variable",
    "action_safety_boundary",
    "performance_consent_boundary",
}

REQUIRED_CATEGORIES = {
    "film_studies",
    "continuity_editing",
    "sound",
    "performance_acting",
    "cinematography_lighting",
    "production_design",
    "color_delivery",
    "rights_provenance",
    "ai_video_source_gate",
    "blender_official_tooling",
    "stunt_action_safety",
    "performance_consent_safety",
}

TARGET_SKILLS = {
    "dc-master",
    "cinematic-director",
    "cinematic-deoil",
    "yu-seedance-director",
}

REQUIRED_MARKERS = {
    "Do Not Infer",
    "prompt_safe_translation",
    "source-dated",
    "skill_patch_allowed = False",
    "runtime_router_enabled",
}


def _string_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str) and item.strip()]


def main() -> int:
    failures: list[str] = []

    if not REGISTRY_PATH.is_file():
        print(f"missing craft term registry: {REGISTRY_PATH.relative_to(KB)}")
        return 1

    if not GUIDE_PATH.is_file():
        print(f"missing craft term registry guide: {GUIDE_PATH.relative_to(KB)}")
        return 1

    from generate_obsidian_craft_term_registry import build_craft_term_registry

    registry = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
    generated = build_craft_term_registry()

    if registry != generated:
        failures.append("craft term registry is out of date")

    if registry.get("id") != "ai-director-craft-term-registry":
        failures.append("craft term registry id mismatch")

    if registry.get("vault_root") != "docs/obsidian-skill-knowledge-base":
        failures.append("vault_root mismatch")

    if registry.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")

    gate_state = registry.get("gate_state")
    if not isinstance(gate_state, dict):
        failures.append("gate_state must be an object")
        gate_state = {}
    if gate_state.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")

    bibliography = json.loads(
        (KB / "50_Operations/source-bibliography.json").read_text(encoding="utf-8")
    )
    bibliography_ids = {
        str(source.get("id"))
        for source in bibliography.get("sources", [])
        if isinstance(source, dict)
    }

    currentness = json.loads(
        (KB / "50_Operations/source-currentness-registry.json").read_text(encoding="utf-8")
    )
    currentness_source_ids = {
        str(policy.get("source_id"))
        for policy in currentness.get("source_policies", [])
        if isinstance(policy, dict)
    }

    terms = registry.get("terms")
    if not isinstance(terms, list):
        failures.append("terms must be a list")
        terms = []

    if registry.get("term_count") != len(terms):
        failures.append("term_count must match terms length")
    if len(terms) < 20:
        failures.append("term_count must be at least 20")

    term_ids = {
        str(term.get("id"))
        for term in terms
        if isinstance(term, dict)
    }
    for term_id in sorted(REQUIRED_TERM_IDS - term_ids):
        failures.append(f"missing craft term: {term_id}")

    categories = {
        str(term.get("category"))
        for term in terms
        if isinstance(term, dict)
    }
    for category in sorted(REQUIRED_CATEGORIES - categories):
        failures.append(f"missing craft category: {category}")

    covered_skills: set[str] = set()

    for term in terms:
        if not isinstance(term, dict):
            failures.append("term entry must be an object")
            continue

        term_id = str(term.get("id", "<unknown>"))
        for field in [
            "id",
            "term",
            "zh_label",
            "category",
            "source_ids",
            "source_paths",
            "framework_paths",
            "skill_targets",
            "field_targets",
            "prompt_safe_translation",
            "bad_translation",
            "do_not_infer",
            "quality_checks",
        ]:
            if field not in term:
                failures.append(f"{term_id}: missing field {field}")

        source_ids = _string_list(term.get("source_ids"))
        if not source_ids:
            failures.append(f"{term_id}: source_ids must be non-empty")
        for source_id in source_ids:
            if source_id not in bibliography_ids:
                failures.append(f"{term_id}: unknown source id {source_id}")
            if source_id not in currentness_source_ids:
                failures.append(f"{term_id}: source missing currentness policy {source_id}")

        for field in ["source_paths", "framework_paths"]:
            paths = _string_list(term.get(field))
            if not paths:
                failures.append(f"{term_id}: {field} must be non-empty")
            for path in paths:
                if not (KB / path).is_file():
                    failures.append(f"{term_id}: {field} path does not exist: {path}")

        skill_targets = set(_string_list(term.get("skill_targets")))
        if not skill_targets:
            failures.append(f"{term_id}: skill_targets must be non-empty")
        unsupported_skills = skill_targets - TARGET_SKILLS
        for skill in sorted(unsupported_skills):
            failures.append(f"{term_id}: unsupported skill target {skill}")
        covered_skills.update(skill_targets & TARGET_SKILLS)

        if not _string_list(term.get("field_targets")):
            failures.append(f"{term_id}: field_targets must be non-empty")
        if not _string_list(term.get("do_not_infer")):
            failures.append(f"{term_id}: do_not_infer must be non-empty")
        if not _string_list(term.get("quality_checks")):
            failures.append(f"{term_id}: quality_checks must be non-empty")
        if not _string_list(term.get("bad_translation")):
            failures.append(f"{term_id}: bad_translation must be non-empty")

        prompt_safe_translation = term.get("prompt_safe_translation")
        if not isinstance(prompt_safe_translation, dict):
            failures.append(f"{term_id}: prompt_safe_translation must be an object")
            prompt_safe_translation = {}
        for field in ["prompt_instruction", "observable_output", "avoid"]:
            value = prompt_safe_translation.get(field)
            if not isinstance(value, str) or not value.strip():
                failures.append(f"{term_id}: prompt_safe_translation.{field} must be non-empty")

    for skill in sorted(TARGET_SKILLS - covered_skills):
        failures.append(f"missing craft term coverage for skill: {skill}")

    serialized = json.dumps(registry, ensure_ascii=False)
    for marker in REQUIRED_MARKERS:
        if marker not in serialized:
            failures.append(f"craft term registry missing marker: {marker}")

    for path in [
        "50_Operations/craft-term-registry.json",
        "70_Guides/craft-term-registry.zh.md",
    ]:
        if path not in REQUIRED_FILES:
            failures.append(f"{path}: not registered in REQUIRED_FILES")

    guide_text = GUIDE_PATH.read_text(encoding="utf-8")
    for marker in [
        "电影/表演术语注册表",
        "Craft Term Registry",
        "prompt-safe translation",
        "表演微动作 目标 障碍 visible endpoint objective obstacle playable action body_channel",
        "参考图 角色身份 道具 reference role boundary rights provenance Do Not Infer prompt safe translation",
        "Do Not Infer",
        "source-dated",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
    ]:
        if marker not in guide_text:
            failures.append(f"craft term registry guide missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if "craft term registry is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_craft_term_registry.py --write")
        return 1

    print(f"obsidian craft term registry ok: {registry.get('term_count')} terms")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
