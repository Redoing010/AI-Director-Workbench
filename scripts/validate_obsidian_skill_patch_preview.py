from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB


PREVIEW_PATH = KB / "50_Operations" / "skill-patch-preview-registry.json"
GUIDE_PATH = KB / "70_Guides" / "skill-patch-preview.zh.md"

EXPECTED_TARGETS = {
    "dc-master",
    "cinematic-director",
    "cinematic-deoil",
    "yu-seedance-director",
}

EXPECTED_OPTIMIZATION_IDS = {
    "PQ-001",
    "PQ-002",
    "PQ-003",
    "PQ-004",
    "PQ-005",
}

EXPECTED_TARGET_PATHS = {
    "/Users/yu/.codex/skills/dc-master/SKILL.md",
    "/Users/yu/.codex/skills/cinematic-director/SKILL.md",
    "/Users/yu/.codex/skills/cinematic-deoil/SKILL.md",
    "/Users/yu/.codex/skills/yu-seedance-director/SKILL.md",
}

EXPECTED_BLOCKERS = {
    "skill_patch_allowed = False",
    "REG-010",
    "REG-011",
    "REG-012",
    "REG-001",
    "REG-009",
}


def main() -> int:
    failures: list[str] = []

    if not PREVIEW_PATH.is_file():
        print(f"missing skill patch preview registry: {PREVIEW_PATH.relative_to(KB)}")
        return 1
    if not GUIDE_PATH.is_file():
        print(f"missing skill patch preview guide: {GUIDE_PATH.relative_to(KB)}")
        return 1

    from generate_obsidian_skill_patch_preview import build_patch_preview_registry

    preview = json.loads(PREVIEW_PATH.read_text(encoding="utf-8"))
    generated = build_patch_preview_registry()
    guide_text = GUIDE_PATH.read_text(encoding="utf-8")

    if preview != generated:
        failures.append("skill patch preview registry is out of date")

    if preview.get("id") != "ai-director-skill-patch-preview-registry":
        failures.append("patch preview registry id mismatch")

    if preview.get("status") != "read_only_patch_preview_blocked":
        failures.append("patch preview status must remain read_only_patch_preview_blocked")

    if preview.get("can_apply_now") is not False:
        failures.append("patch preview can_apply_now must remain false")

    gate_state = preview.get("gate_state")
    if not isinstance(gate_state, dict):
        failures.append("gate_state must be an object")
        gate_state = {}

    if gate_state.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")
    if gate_state.get("installed_skill_patch_authorized") is not False:
        failures.append("installed_skill_patch_authorized must remain false")

    blocked_by = {str(item) for item in gate_state.get("blocked_by", [])}
    for blocker in sorted(EXPECTED_BLOCKERS - blocked_by):
        failures.append(f"missing patch preview blocker: {blocker}")

    previews = preview.get("previews")
    if not isinstance(previews, list):
        failures.append("previews must be a list")
        previews = []

    if preview.get("preview_count") != len(previews):
        failures.append("preview_count must equal previews length")

    target_skills = {
        str(entry.get("target_skill"))
        for entry in previews
        if isinstance(entry, dict)
    }
    for target in sorted(EXPECTED_TARGETS - target_skills):
        failures.append(f"missing target skill preview: {target}")

    optimization_ids: set[str] = set()
    target_paths: set[str] = set()
    for entry in previews:
        if not isinstance(entry, dict):
            failures.append("preview entry must be an object")
            continue

        target = str(entry.get("target_skill", "<unknown>"))
        target_path = str(entry.get("target_installed_path", ""))
        target_paths.add(target_path)

        if entry.get("preview_only") is not True:
            failures.append(f"{target}: preview_only must be true")
        if entry.get("can_apply_now") is not False:
            failures.append(f"{target}: can_apply_now must be false")
        if not target_path.startswith("/Users/yu/.codex/skills/"):
            failures.append(f"{target}: target_installed_path must stay under installed skills")
        if not entry.get("evidence_paths"):
            failures.append(f"{target}: missing evidence_paths")

        blocks = entry.get("candidate_blocks")
        if not isinstance(blocks, list) or not blocks:
            failures.append(f"{target}: candidate_blocks must be a non-empty list")
            blocks = []

        for block in blocks:
            if not isinstance(block, dict):
                failures.append(f"{target}: candidate block must be an object")
                continue
            optimization_id = str(block.get("optimization_id", ""))
            optimization_ids.add(optimization_id)
            if not block.get("insertion_anchor"):
                failures.append(f"{target}: {optimization_id}: missing insertion_anchor")
            if not block.get("preview_block"):
                failures.append(f"{target}: {optimization_id}: missing preview_block")
            if block.get("apply_policy") != "do_not_apply_until_gate_unlock":
                failures.append(f"{target}: {optimization_id}: invalid apply_policy")
            if "skill_patch_allowed = False" not in str(block.get("blocked_by", [])):
                failures.append(f"{target}: {optimization_id}: missing skill_patch_allowed blocker")

    for optimization_id in sorted(EXPECTED_OPTIMIZATION_IDS - optimization_ids):
        failures.append(f"missing patch preview optimization id: {optimization_id}")

    for path in sorted(EXPECTED_TARGET_PATHS - target_paths):
        failures.append(f"missing patch preview target path: {path}")

    for marker in [
        "只读 patch preview",
        "不能应用到 installed skills",
        "skill_patch_allowed = False",
        "REG-010",
        "REG-011",
        "REG-012",
        "REG-001",
        "REG-009",
    ]:
        if marker not in guide_text:
            failures.append(f"patch preview guide missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if "skill patch preview registry is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_skill_patch_preview.py --write")
        return 1

    print(f"obsidian skill patch preview ok: {len(previews)} skill previews")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
