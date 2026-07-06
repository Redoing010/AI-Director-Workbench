from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB, REQUIRED_FILES


PLAN_PATH = KB / "50_Operations" / "skill-post-gate-patch-plan.json"
GUIDE_PATH = KB / "70_Guides" / "skill-post-gate-patch-plan.zh.md"

EXPECTED_TARGET_SKILLS = {
    "dc-master",
    "cinematic-director",
    "cinematic-deoil",
    "yu-seedance-director",
}
EXPECTED_OPTIMIZATION_IDS = {"PQ-001", "PQ-002", "PQ-003", "PQ-004", "PQ-005"}
EXPECTED_SOURCE_PATHS = {
    "50_Operations/skill-patch-preview-registry.json",
    "50_Operations/skill-gate-closure-board.json",
    "50_Operations/skill-optimization-registry.json",
    "40_Patch_Queue/minimal-patch-scope-proposal.md",
}
EXPECTED_REQUIRED_GATES = {
    "REG-010",
    "REG-011",
    "REG-012",
    "REG-001",
    "REG-009",
    "skill_patch_allowed = True",
    "explicit human patch authorization",
}
EXPECTED_PHASE_IDS = {
    "verify_gate_closure",
    "refresh_installed_skill_sources",
    "compose_minimal_patch_diff",
    "run_patch_validation",
    "apply_after_explicit_authorization",
    "post_apply_regression",
}
EXPECTED_FORBIDDEN_SHORTCUTS = {
    "no installed skill write while blocked",
    "no skill-upgrades SKILL.md write while blocked",
    "no anchorless patch",
    "no provider fact patch without source refresh",
    "no completion claim",
}
EXPECTED_GUIDE_MARKERS = {
    "Post-Gate Patch Plan",
    "门禁后最小 patch 计划",
    "Skill Patch Preview Registry",
    "Skill Gate Closure Board",
    "PQ-001",
    "PQ-002",
    "PQ-003",
    "PQ-004",
    "PQ-005",
    "dc-master",
    "cinematic-director",
    "cinematic-deoil",
    "yu-seedance-director",
    "skill_patch_allowed = False",
    "current_write_allowed = false",
    "不要 patch installed skills",
    "不要写 skill-upgrades/*/SKILL.md",
    "python3 scripts/validate_obsidian_skill_post_gate_patch_plan.py",
}


def _string_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str) and item.strip()]


def main() -> int:
    failures: list[str] = []

    if not PLAN_PATH.is_file():
        failures.append("missing post-gate patch plan: 50_Operations/skill-post-gate-patch-plan.json")
    if not GUIDE_PATH.is_file():
        failures.append("missing post-gate patch plan guide: 70_Guides/skill-post-gate-patch-plan.zh.md")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    from generate_obsidian_skill_post_gate_patch_plan import (
        build_post_gate_patch_plan,
        build_post_gate_patch_plan_guide,
    )

    plan = json.loads(PLAN_PATH.read_text(encoding="utf-8"))
    generated = build_post_gate_patch_plan()
    guide_text = GUIDE_PATH.read_text(encoding="utf-8")
    generated_guide = build_post_gate_patch_plan_guide(generated)

    if plan != generated:
        failures.append("post-gate patch plan is out of date")
    if guide_text != generated_guide:
        failures.append("post-gate patch plan guide is out of date")

    if plan.get("id") != "ai-director-skill-post-gate-patch-plan":
        failures.append("post-gate patch plan id mismatch")
    if plan.get("status") != "blocked_until_gate_closure":
        failures.append("post-gate patch plan status mismatch")
    if plan.get("can_apply_now") is not False:
        failures.append("can_apply_now must remain false")
    if plan.get("current_write_allowed") is not False:
        failures.append("current_write_allowed must remain false")
    if plan.get("writes_installed_skills_now") is not False:
        failures.append("writes_installed_skills_now must remain false")
    if plan.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")
    if plan.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")
    if plan.get("installed_skill_patch_authorized") is not False:
        failures.append("installed_skill_patch_authorized must remain false")

    if plan.get("target_skill_count") != 4:
        failures.append("target_skill_count must equal 4")
    if plan.get("candidate_block_count") != 5:
        failures.append("candidate_block_count must equal 5")

    targets = {
        str(target.get("target_skill"))
        for target in plan.get("target_skills", [])
        if isinstance(target, dict)
    }
    for target in sorted(EXPECTED_TARGET_SKILLS - targets):
        failures.append(f"missing target skill: {target}")

    optimization_ids: set[str] = set()
    for target in plan.get("target_skills", []):
        if not isinstance(target, dict):
            failures.append("target skill entry must be an object")
            continue
        skill = str(target.get("target_skill", "<unknown>"))
        if target.get("current_write_allowed") is not False:
            failures.append(f"{skill}: current_write_allowed must remain false")
        if target.get("target_installed_path") and not str(target.get("target_installed_path")).startswith("/Users/yu/.codex/skills/"):
            failures.append(f"{skill}: target installed path must stay under /Users/yu/.codex/skills")
        for block in target.get("candidate_blocks", []):
            if not isinstance(block, dict):
                failures.append(f"{skill}: candidate block must be an object")
                continue
            optimization_id = str(block.get("optimization_id", ""))
            optimization_ids.add(optimization_id)
            if not block.get("insertion_anchor"):
                failures.append(f"{skill}: {optimization_id}: missing insertion_anchor")
            if not block.get("preview_block"):
                failures.append(f"{skill}: {optimization_id}: missing preview_block")
            if block.get("apply_policy") != "post_gate_only":
                failures.append(f"{skill}: {optimization_id}: invalid apply_policy")

    for optimization_id in sorted(EXPECTED_OPTIMIZATION_IDS - optimization_ids):
        failures.append(f"missing optimization id: {optimization_id}")

    source_paths = set(_string_list(plan.get("source_paths")))
    for path in sorted(EXPECTED_SOURCE_PATHS - source_paths):
        failures.append(f"missing source path: {path}")
    for path in sorted(source_paths & EXPECTED_SOURCE_PATHS):
        if not (KB / path).is_file():
            failures.append(f"source path missing on disk: {path}")

    required_gates = set(_string_list(plan.get("required_preconditions")))
    for gate in sorted(EXPECTED_REQUIRED_GATES - required_gates):
        failures.append(f"missing required precondition: {gate}")

    phase_ids = {
        str(phase.get("id"))
        for phase in plan.get("post_gate_phases", [])
        if isinstance(phase, dict)
    }
    for phase_id in sorted(EXPECTED_PHASE_IDS - phase_ids):
        failures.append(f"missing post-gate phase: {phase_id}")

    forbidden_shortcuts = set(_string_list(plan.get("forbidden_shortcuts")))
    for marker in sorted(EXPECTED_FORBIDDEN_SHORTCUTS - forbidden_shortcuts):
        failures.append(f"missing forbidden shortcut: {marker}")

    for path in [
        "50_Operations/skill-post-gate-patch-plan.json",
        "70_Guides/skill-post-gate-patch-plan.zh.md",
    ]:
        if path not in REQUIRED_FILES:
            failures.append(f"{path}: not registered in REQUIRED_FILES")

    for marker in EXPECTED_GUIDE_MARKERS:
        if marker not in guide_text:
            failures.append(f"post-gate patch plan guide missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if "post-gate patch plan is out of date" in failures or "post-gate patch plan guide is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_skill_post_gate_patch_plan.py --write")
        return 1

    print("obsidian skill post-gate patch plan ok: 4 target skills, 5 candidate blocks")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
