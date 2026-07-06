from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB


PATCH_PREVIEW_PATH = KB / "50_Operations" / "skill-patch-preview-registry.json"
GATE_CLOSURE_BOARD_PATH = KB / "50_Operations" / "skill-gate-closure-board.json"
PLAN_PATH = KB / "50_Operations" / "skill-post-gate-patch-plan.json"
GUIDE_PATH = KB / "70_Guides" / "skill-post-gate-patch-plan.zh.md"


SOURCE_PATHS = [
    "50_Operations/skill-patch-preview-registry.json",
    "50_Operations/skill-gate-closure-board.json",
    "50_Operations/skill-optimization-registry.json",
    "40_Patch_Queue/minimal-patch-scope-proposal.md",
]

REQUIRED_PRECONDITIONS = [
    "REG-010",
    "REG-011",
    "REG-012",
    "REG-001",
    "REG-009",
    "skill_patch_allowed = True",
    "explicit human patch authorization",
]

FORBIDDEN_SHORTCUTS = [
    "no installed skill write while blocked",
    "no skill-upgrades SKILL.md write while blocked",
    "no anchorless patch",
    "no provider fact patch without source refresh",
    "no completion claim",
]


def read_json(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def _candidate_count(targets: list[dict[str, object]]) -> int:
    count = 0
    for target in targets:
        blocks = target.get("candidate_blocks", [])
        if isinstance(blocks, list):
            count += len(blocks)
    return count


def _target_entry(preview: dict[str, object]) -> dict[str, object]:
    blocks: list[dict[str, object]] = []
    for block in preview.get("candidate_blocks", []):
        if not isinstance(block, dict):
            continue
        blocks.append(
            {
                "optimization_id": block.get("optimization_id"),
                "title": block.get("title"),
                "insertion_anchor": block.get("insertion_anchor"),
                "preview_block": block.get("preview_block"),
                "validation_required": block.get("validation_required", []),
                "blocked_by": block.get("blocked_by", []),
                "apply_policy": "post_gate_only",
            }
        )

    return {
        "target_skill": preview.get("target_skill"),
        "target_installed_path": preview.get("target_installed_path"),
        "kb_skill_object_path": preview.get("kb_skill_object_path"),
        "current_write_allowed": False,
        "post_gate_write_target": "installed_skill_SKILL_md_after_explicit_authorization",
        "evidence_paths": preview.get("evidence_paths", []),
        "candidate_blocks": blocks,
    }


def build_post_gate_phases() -> list[dict[str, object]]:
    return [
        {
            "id": "verify_gate_closure",
            "title": "Verify every upstream gate is actually closed before composing a diff.",
            "allowed_before_gate_closure": False,
            "validation_commands": [
                "python3 scripts/validate_obsidian_skill_gate_closure_board.py",
                "python3 scripts/validate_obsidian_skill_readiness_audit.py",
                "python3 scripts/validate_obsidian_skill_goal_objective_audit.py",
            ],
            "exit_criteria": [
                "skill_patch_allowed = True is present in the refreshed readiness evidence",
                "REG-010 REG-011 REG-012 independent outputs are accepted",
                "REG-001 REG-009 human decisions are recorded",
                "explicit human patch authorization is recorded for installed skill writes",
            ],
        },
        {
            "id": "refresh_installed_skill_sources",
            "title": "Read current installed SKILL.md files and verify anchors before diff composition.",
            "allowed_before_gate_closure": False,
            "validation_commands": [
                "test -f /Users/yu/.codex/skills/dc-master/SKILL.md",
                "test -f /Users/yu/.codex/skills/cinematic-director/SKILL.md",
                "test -f /Users/yu/.codex/skills/cinematic-deoil/SKILL.md",
                "test -f /Users/yu/.codex/skills/yu-seedance-director/SKILL.md",
            ],
            "exit_criteria": [
                "every target installed skill exists",
                "every insertion_anchor can be mapped to current text or explicitly rerouted",
                "provider/runtime claims are refreshed before adding source-sensitive text",
            ],
        },
        {
            "id": "compose_minimal_patch_diff",
            "title": "Compose a minimal anchored diff from preview blocks.",
            "allowed_before_gate_closure": False,
            "validation_commands": [
                "python3 scripts/validate_obsidian_skill_patch_preview.py",
                "python3 scripts/validate_obsidian_skill_post_gate_patch_plan.py",
            ],
            "exit_criteria": [
                "only PQ-001 through PQ-005 scoped blocks are included",
                "each block has a verified anchor",
                "dc-master patch remains separately approved because its preview requires explicit dc-master scope approval",
            ],
        },
        {
            "id": "run_patch_validation",
            "title": "Run package and regression validators before any installed write.",
            "allowed_before_gate_closure": False,
            "validation_commands": [
                "python3 scripts/validate_installed_skill_simulations.py",
                "python3 scripts/validate_obsidian_skill_knowledge_base.py",
            ],
            "exit_criteria": [
                "installed-skill simulations pass against the proposed diff",
                "Obsidian KB validators remain green",
                "no generated provider fact is asserted without dated source evidence",
            ],
        },
        {
            "id": "apply_after_explicit_authorization",
            "title": "Apply to installed skills only after explicit authorization.",
            "allowed_before_gate_closure": False,
            "validation_commands": [
                "git diff --check",
                "python3 scripts/validate_installed_skill_simulations.py",
            ],
            "exit_criteria": [
                "human authorization names the exact installed skill targets",
                "patch writes only /Users/yu/.codex/skills/*/SKILL.md targets approved in the authorization",
                "skill-upgrades/*/SKILL.md remains untouched unless separately authorized",
            ],
        },
        {
            "id": "post_apply_regression",
            "title": "Regenerate audits and run no-regression checks after any authorized installed patch.",
            "allowed_before_gate_closure": False,
            "validation_commands": [
                "python3 scripts/validate_installed_skill_simulations.py",
                "python3 scripts/validate_obsidian_skill_knowledge_base.py",
                "find skill-upgrades -path '*/SKILL.md' -mtime -1 -print",
            ],
            "exit_criteria": [
                "installed simulation coverage passes",
                "knowledge-base gates and manifests are regenerated from current evidence",
                "goal completion is reconsidered only after every objective clause is proven",
            ],
        },
    ]


def build_post_gate_patch_plan() -> dict[str, object]:
    patch_preview = read_json(PATCH_PREVIEW_PATH)
    gate_board = read_json(GATE_CLOSURE_BOARD_PATH)
    target_skills = [
        _target_entry(preview)
        for preview in patch_preview.get("previews", [])
        if isinstance(preview, dict)
    ]

    return {
        "id": "ai-director-skill-post-gate-patch-plan",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "status": "blocked_until_gate_closure",
        "can_apply_now": False,
        "current_write_allowed": False,
        "writes_installed_skills_now": False,
        "skill_patch_allowed": False,
        "runtime_router_enabled": False,
        "installed_skill_patch_authorized": False,
        "source_paths": SOURCE_PATHS,
        "source_state": {
            "patch_preview_status": patch_preview.get("status"),
            "patch_preview_can_apply_now": patch_preview.get("can_apply_now"),
            "gate_closure_status": gate_board.get("status"),
            "remaining_gate_count": gate_board.get("remaining_gate_count"),
        },
        "target_skill_count": len(target_skills),
        "candidate_block_count": _candidate_count(target_skills),
        "required_preconditions": REQUIRED_PRECONDITIONS,
        "target_skills": target_skills,
        "post_gate_phases": build_post_gate_phases(),
        "forbidden_shortcuts": FORBIDDEN_SHORTCUTS,
        "current_policy": {
            "read_only": True,
            "do_not_patch_installed_skills": True,
            "do_not_write_skill_upgrades_skill_md": True,
            "boundary": "This package describes future patch execution after gate closure; it does not close gates or apply patches.",
        },
    }


def build_post_gate_patch_plan_guide(plan: dict[str, object] | None = None) -> str:
    if plan is None:
        plan = build_post_gate_patch_plan()

    lines = [
        "# Post-Gate Patch Plan",
        "",
        "tags: #post-gate-patch #skill-upgrade #blocked #zh",
        "",
        "status: blocked_until_gate_closure",
        "",
        "## 门禁后最小 patch 计划",
        "",
        "这份说明对应 [[50_Operations/skill-post-gate-patch-plan.json|Skill Post-Gate Patch Plan]]，把 [[50_Operations/skill-patch-preview-registry.json|Skill Patch Preview Registry]] 和 [[50_Operations/skill-gate-closure-board.json|Skill Gate Closure Board]] 连接成未来门禁解除后的最小执行顺序。",
        "",
        "当前 `skill_patch_allowed = False`，`current_write_allowed = false`。不要 patch installed skills，不要写 skill-upgrades/*/SKILL.md。",
        "",
        "## 当前边界",
        "",
        "- 这是 read-only execution plan，不是 installed skill patch。",
        "- 它不能关闭 `REG-010`, `REG-011`, `REG-012`, `REG-001`, `REG-009`。",
        "- 它不能启用 runtime router。",
        "- 它不能替代 explicit human patch authorization。",
        "",
        "## Target Skills",
        "",
        "| target skill | installed path | PQ ids | current write |",
        "| --- | --- | --- | --- |",
    ]

    for target in plan.get("target_skills", []):
        if not isinstance(target, dict):
            continue
        pq_ids = [
            str(block.get("optimization_id"))
            for block in target.get("candidate_blocks", [])
            if isinstance(block, dict)
        ]
        lines.append(
            "| "
            f"`{target.get('target_skill')}` | "
            f"`{target.get('target_installed_path')}` | "
            f"`{', '.join(pq_ids)}` | "
            f"`{str(target.get('current_write_allowed')).lower()}` |"
        )

    lines.extend(
        [
            "",
            "## Required Preconditions",
            "",
        ]
    )
    for precondition in plan.get("required_preconditions", []):
        lines.append(f"- `{precondition}`")

    lines.extend(
        [
            "",
            "## Post-Gate Phases",
            "",
            "| phase | purpose |",
            "| --- | --- |",
        ]
    )
    for phase in plan.get("post_gate_phases", []):
        if not isinstance(phase, dict):
            continue
        lines.append(f"| `{phase.get('id')}` | {phase.get('title')} |")

    lines.extend(
        [
            "",
            "## Forbidden Shortcuts",
            "",
        ]
    )
    for shortcut in plan.get("forbidden_shortcuts", []):
        lines.append(f"- `{shortcut}`")

    lines.extend(
        [
            "",
            "## Validation",
            "",
            "- `python3 scripts/generate_obsidian_skill_post_gate_patch_plan.py --check`",
            "- `python3 scripts/validate_obsidian_skill_post_gate_patch_plan.py`",
            "- `python3 scripts/validate_obsidian_skill_patch_preview.py`",
            "- `python3 scripts/validate_obsidian_skill_gate_closure_board.py`",
        ]
    )

    return "\n".join(lines) + "\n"


def read_existing(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian Skill post-gate patch plan."
    )
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated = build_post_gate_patch_plan()
    generated_json = normalized_json(generated)
    generated_guide = build_post_gate_patch_plan_guide(generated)

    if args.write:
        PLAN_PATH.write_text(generated_json, encoding="utf-8")
        GUIDE_PATH.write_text(generated_guide, encoding="utf-8")
        print(f"wrote {PLAN_PATH.relative_to(KB)}")
        print(f"wrote {GUIDE_PATH.relative_to(KB)}")
        return 0

    if args.check:
        if read_existing(PLAN_PATH) != generated_json:
            print("post-gate patch plan is out of date")
            print("run: python3 scripts/generate_obsidian_skill_post_gate_patch_plan.py --write")
            return 1
        if read_existing(GUIDE_PATH) != generated_guide:
            print("post-gate patch plan guide is out of date")
            print("run: python3 scripts/generate_obsidian_skill_post_gate_patch_plan.py --write")
            return 1
        print("post-gate patch plan ok: 4 target skills, 5 candidate blocks")
        return 0

    print(generated_json, end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
