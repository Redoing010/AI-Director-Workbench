from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB, ROOT


MANIFEST_PATH = ROOT / "regression" / "independent-runs" / "IFTHEN-S005-live-run-manifest.json"
CONSOLE_PATH = ROOT / "app-interface" / "exports" / "independent-operator-console.current.json"
READINESS_PATH = KB / "50_Operations" / "skill-readiness-audit.json"
GOAL_AUDIT_PATH = KB / "50_Operations" / "skill-goal-objective-audit.json"
REGISTRY_PATH = KB / "50_Operations" / "independent-evidence-gate.json"
GUIDE_PATH = KB / "70_Guides" / "independent-evidence-gate.zh.md"

REQUIRED_MISSING_OUTPUTS = {"REG-010", "REG-011", "REG-012"}
IMPORTED_REFERENCE_OUTPUTS = {"REG-009"}
REQUIRED_VALIDATION_COMMANDS = [
    "python3 scripts/import_independent_capture_outputs.py",
    "python3 scripts/validate_ifthen_s005_independent_results.py",
    "python3 scripts/validate_ifthen_s005_independent_results.py --require-all",
]


def read_json(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def _task_id_map(tasks: object, source_name: str) -> dict[str, dict[str, object]]:
    if not isinstance(tasks, list):
        raise ValueError(f"{source_name}: tasks must be a list")
    mapped: dict[str, dict[str, object]] = {}
    for task in tasks:
        if not isinstance(task, dict):
            raise ValueError(f"{source_name}: task must be an object")
        regression_id = str(task.get("regression_id", ""))
        if not regression_id:
            raise ValueError(f"{source_name}: task missing regression_id")
        mapped[regression_id] = task
    return mapped


def build_task_cards(
    manifest: dict[str, object],
    console: dict[str, object],
) -> list[dict[str, object]]:
    manifest_tasks = _task_id_map(manifest.get("tasks"), "manifest")
    console_tasks = _task_id_map(console.get("tasks"), "operator console")

    if set(manifest_tasks) != set(console_tasks):
        raise ValueError(
            "manifest and operator console task ids differ: "
            f"manifest={sorted(manifest_tasks)} console={sorted(console_tasks)}"
        )

    cards: list[dict[str, object]] = []
    for regression_id in sorted(manifest_tasks):
        manifest_task = manifest_tasks[regression_id]
        console_task = console_tasks[regression_id]
        dispatch = console_task.get("dispatch")
        if not isinstance(dispatch, dict):
            raise ValueError(f"{regression_id}: console dispatch must be an object")
        status = console_task.get("status")
        if not isinstance(status, dict):
            raise ValueError(f"{regression_id}: console status must be an object")
        capture_submission = console_task.get("capture_submission")
        if not isinstance(capture_submission, dict):
            raise ValueError(f"{regression_id}: capture_submission must be an object")
        write_policy = capture_submission.get("write_policy")
        if not isinstance(write_policy, dict):
            raise ValueError(f"{regression_id}: capture_submission.write_policy must be an object")

        capture_path = str(manifest_task.get("capture_path", ""))
        output_path = str(manifest_task.get("output_path", ""))
        if capture_path == output_path:
            raise ValueError(f"{regression_id}: capture_path and output_path must differ")
        if write_policy.get("output_write_method") != REQUIRED_VALIDATION_COMMANDS[0]:
            raise ValueError(f"{regression_id}: output_write_method mismatch")

        cards.append(
            {
                "regression_id": regression_id,
                "skill_name": manifest_task.get("skill_name"),
                "required_for_skill_patch_gate": regression_id in REQUIRED_MISSING_OUTPUTS,
                "imported_reference_output": regression_id in IMPORTED_REFERENCE_OUTPUTS,
                "dispatch_packet_path": manifest_task.get("dispatch_packet_path"),
                "capture_path": capture_path,
                "output_path": output_path,
                "expected_focus": manifest_task.get("expected_focus"),
                "operator_stage": console_task.get("operator_stage"),
                "validation_status": status.get("validation_status"),
                "output_status": status.get("output_status"),
                "capture_raw_output_status": status.get("capture_raw_output_status"),
                "capture_raw_output_bytes": status.get("capture_raw_output_bytes"),
                "capture_first": dispatch.get("capture_first"),
                "hidden_material_attached": dispatch.get("hidden_material_attached"),
                "dispatch_packet_sha256": dispatch.get("dispatch_packet_sha256"),
                "target_capture_path": capture_submission.get("target_capture_path"),
                "target_output_path": capture_submission.get("target_output_path"),
                "output_write_method": write_policy.get("output_write_method"),
                "required_validation_commands": REQUIRED_VALIDATION_COMMANDS,
            }
        )
    return cards


def build_independent_evidence_gate() -> dict[str, object]:
    manifest = read_json(MANIFEST_PATH)
    console = read_json(CONSOLE_PATH)
    readiness = read_json(READINESS_PATH)
    goal_audit = read_json(GOAL_AUDIT_PATH)
    tasks = build_task_cards(manifest, console)

    pending_required = [
        task
        for task in tasks
        if task.get("required_for_skill_patch_gate") is True
        and (
            task.get("output_status") != "imported"
            or task.get("validation_status") != "pass"
        )
    ]

    pending_required_ids = [str(task["regression_id"]) for task in pending_required]
    run_status = (
        "independent_required_outputs_closed"
        if not pending_required_ids
        else manifest.get("status")
    )

    return {
        "id": "ai-director-independent-evidence-gate",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "run_id": manifest.get("run_id"),
        "project_id": manifest.get("project_id"),
        "project_name": manifest.get("project_name"),
        "run_status": run_status,
        "operator_console_status": console.get("overall_status"),
        "required_missing_output_ids": sorted(REQUIRED_MISSING_OUTPUTS),
        "required_missing_output_count": len(REQUIRED_MISSING_OUTPUTS),
        "pending_required_output_ids": pending_required_ids,
        "pending_required_output_count": len(pending_required),
        "imported_reference_output_ids": sorted(IMPORTED_REFERENCE_OUTPUTS),
        "runtime_router_enabled": False,
        "can_apply_installed_skill_patch_now": False,
        "gate_state": {
            "skill_patch_allowed": False,
            "runtime_router_enabled": False,
            "installed_skill_patch_authorized": False,
            "readiness_blockers": readiness.get("gate_state", {}).get("blocked_by", []),
            "goal_completion_claim_allowed": goal_audit.get("completion_claim_allowed"),
            "gate_markers": [
                "skill_patch_allowed = False",
                "runtime_router_enabled = false",
                "REG-010",
                "REG-011",
                "REG-012",
                "REG-001",
                "REG-009",
            ],
        },
        "write_policy": {
            "capture_paths_are_operator_writable": True,
            "independent_results_direct_write_allowed": False,
            "output_write_method": "python3 scripts/import_independent_capture_outputs.py",
            "forbidden_shortcuts": [
                "no hidden rubrics",
                "no golden outputs",
                "no direct writes into independent-results",
                "no sample fixture promotion",
                "no runtime router enablement",
            ],
        },
        "source_paths": {
            "manifest": str(MANIFEST_PATH.relative_to(ROOT)),
            "operator_console": str(CONSOLE_PATH.relative_to(ROOT)),
            "readiness_audit": str(READINESS_PATH.relative_to(KB)),
            "goal_objective_audit": str(GOAL_AUDIT_PATH.relative_to(KB)),
        },
        "tasks": tasks,
    }


def build_guide(registry: dict[str, object] | None = None) -> str:
    if registry is None:
        registry = build_independent_evidence_gate()

    lines = [
        "# 独立证据门禁",
        "",
        "tags: #independent-evidence #gate #zh #skills",
        "",
        "status: independent_evidence_gate_v1",
        "",
        "## 当前状态",
        "",
        "- `skill_patch_allowed = False`",
        "- `runtime_router_enabled = false`",
        "- 不能写 installed skills。",
        "- 不能手写 `regression/independent-results`。",
        f"- 当前缺少独立输出：`{', '.join(registry['pending_required_output_ids']) or '无'}`。",
        f"- 已关闭独立输出：`{', '.join(registry['required_missing_output_ids'])}`。",
        "- 下一步动作包：[[70_Guides/independent-missing-output-action-pack.zh|缺失独立输出动作包]] / [[50_Operations/independent-missing-output-action-pack.json|Independent Missing Output Action Pack]]。",
        "",
        "## 操作顺序",
        "",
        "1. 打开 REG-010、REG-011 或 REG-012 的 dispatch。",
        "2. 只发送 dispatch text 给 tested independent agent。",
        "3. 不发送 no hidden rubrics、no golden outputs、forward-test answer 或 installed-skill simulation。",
        "4. 把 tested agent final answer 粘贴到 capture path。",
        "5. 通过 `scripts/import_independent_capture_outputs.py` 写入 output path。",
        "6. 运行 `python3 scripts/validate_ifthen_s005_independent_results.py --require-all`。",
        "",
        "## Required Outputs",
        "",
        "| regression | skill | operator stage | validation | output |",
        "| --- | --- | --- | --- | --- |",
    ]
    for task in registry.get("tasks", []):
        if not isinstance(task, dict) or task.get("required_for_skill_patch_gate") is not True:
            continue
        lines.append(
            "| "
            f"`{task['regression_id']}` | "
            f"`{task['skill_name']}` | "
            f"`{task['operator_stage']}` | "
            f"`{task['validation_status']}` | "
            f"`{task['output_path']}` |"
        )

    lines.extend(
        [
            "",
            "## 禁止捷径",
            "",
            "- no hidden rubrics",
            "- no golden outputs",
            "- no sample fixture promotion",
            "- no runtime router enablement",
            "- 不要写 independent-results",
            "",
            "## 验证",
            "",
            "```bash",
            "python3 scripts/validate_obsidian_independent_evidence_gate.py",
            "python3 scripts/validate_ifthen_s005_independent_results.py --require-all",
            "```",
        ]
    )
    return "\n".join(lines) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate or check the Obsidian independent evidence gate.")
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated = build_independent_evidence_gate()
    generated_guide = build_guide(generated)

    if args.write:
        REGISTRY_PATH.write_text(normalized_json(generated), encoding="utf-8")
        GUIDE_PATH.write_text(generated_guide, encoding="utf-8")
        print(f"wrote {REGISTRY_PATH.relative_to(KB)}")
        print(f"wrote {GUIDE_PATH.relative_to(KB)}")
        return 0

    if args.check:
        failures: list[str] = []
        if not REGISTRY_PATH.is_file():
            failures.append(f"missing {REGISTRY_PATH.relative_to(KB)}")
        elif json.loads(REGISTRY_PATH.read_text(encoding="utf-8")) != generated:
            failures.append("independent evidence gate registry is out of date")
        if not GUIDE_PATH.is_file():
            failures.append(f"missing {GUIDE_PATH.relative_to(KB)}")
        elif GUIDE_PATH.read_text(encoding="utf-8") != generated_guide:
            failures.append("independent evidence gate guide is out of date")
        if failures:
            for failure in failures:
                print(failure)
            print("run: python3 scripts/generate_obsidian_independent_evidence_gate.py --write")
            return 1
        print(
            "independent evidence gate ok: "
            f"{generated['pending_required_output_count']} pending required outputs"
        )
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
