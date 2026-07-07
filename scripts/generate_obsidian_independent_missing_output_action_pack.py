from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB
from generate_independent_evidence_completion_pack import build_pack as build_completion_pack


GATE_PATH = KB / "50_Operations" / "independent-evidence-gate.json"
PACK_PATH = KB / "50_Operations" / "independent-missing-output-action-pack.json"
GUIDE_PATH = KB / "70_Guides" / "independent-missing-output-action-pack.zh.md"
ROOT = KB.parents[1]
DISPATCH_VISIBLE_PROMPT_MARKER = "## Send This To The Tested Agent"
DISPATCH_OUTPUT_CONTRACT_MARKER = "## Output Contract"
CAPTURE_RAW_OUTPUT_MARKER = "## Raw Independent Agent Output"

POST_CAPTURE_COMMAND_SEQUENCE = [
    "python3 scripts/validate_independent_captures.py",
    "python3 scripts/import_independent_capture_outputs.py",
    "python3 scripts/generate_independent_run_ledger.py",
    "python3 scripts/validate_independent_run_ledger.py",
    "python3 scripts/generate_independent_run_board_export.py",
    "python3 scripts/validate_independent_run_board_export.py",
    "python3 scripts/generate_independent_live_handoff.py",
    "python3 scripts/validate_independent_live_handoff.py",
    "python3 scripts/generate_independent_operator_console.py",
    "python3 scripts/validate_independent_operator_console.py",
    "python3 scripts/generate_obsidian_independent_evidence_gate.py --write",
    "python3 scripts/validate_obsidian_independent_evidence_gate.py",
    "python3 scripts/generate_obsidian_independent_missing_output_action_pack.py --write",
    "python3 scripts/validate_obsidian_independent_missing_output_action_pack.py",
    "python3 scripts/validate_ifthen_s005_independent_results.py --require-all",
]

FORBIDDEN_SHORTCUTS = [
    "no hidden rubrics",
    "no golden outputs",
    "no direct writes into independent-results",
    "no sample fixture promotion",
    "no runtime router enablement",
]


def read_json(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def _string_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str) and item.strip()]


def _read_repo_text(path: str) -> str:
    full_path = ROOT / path
    if not full_path.is_file():
        return ""
    return full_path.read_text(encoding="utf-8")


def _sha256(path: str) -> str:
    return hashlib.sha256((ROOT / path).read_bytes()).hexdigest()


def _extract_dispatch_metadata(dispatch_packet_path: str) -> dict[str, object]:
    dispatch_text = _read_repo_text(dispatch_packet_path)
    metadata: dict[str, str] = {}
    for line in dispatch_text.splitlines():
        if line.startswith("## "):
            break
        if ": " not in line:
            continue
        key, value = line.split(": ", 1)
        metadata[key.strip()] = value.strip()

    source_prompt_path = metadata.get("source_prompt_path", "")
    declared_source_sha256 = metadata.get("source_prompt_sha256", "")
    source_exists = bool(source_prompt_path) and (ROOT / source_prompt_path).is_file()
    actual_source_sha256 = _sha256(source_prompt_path) if source_exists else ""
    source_prompt_sha256_matches = (
        bool(declared_source_sha256)
        and source_exists
        and declared_source_sha256 == actual_source_sha256
    )
    dispatch_packet_ready = (
        bool(dispatch_text)
        and metadata.get("hidden_material_attached") == "false"
        and DISPATCH_VISIBLE_PROMPT_MARKER in dispatch_text
        and DISPATCH_OUTPUT_CONTRACT_MARKER in dispatch_text
        and source_prompt_sha256_matches
    )

    return {
        "source_prompt_path": source_prompt_path,
        "source_prompt_sha256": declared_source_sha256,
        "source_prompt_sha256_matches": source_prompt_sha256_matches,
        "dispatch_packet_ready": dispatch_packet_ready,
    }


def _build_action_task(task: dict[str, object]) -> dict[str, object]:
    regression_id = str(task.get("regression_id", ""))
    capture_path = str(task.get("capture_path", ""))
    output_path = str(task.get("output_path", ""))
    dispatch_packet_path = str(task.get("dispatch_packet_path", ""))
    dispatch_metadata = _extract_dispatch_metadata(dispatch_packet_path)
    capture_template_ready = CAPTURE_RAW_OUTPUT_MARKER in _read_repo_text(capture_path)
    return {
        "regression_id": regression_id,
        "skill_name": task.get("skill_name"),
        "required_for_skill_patch_gate": task.get("required_for_skill_patch_gate"),
        "next_operator_action": "send_dispatch_to_independent_agent",
        "operator_stage": task.get("operator_stage"),
        "validation_status": task.get("validation_status"),
        "output_status": task.get("output_status"),
        "capture_raw_output_status": task.get("capture_raw_output_status"),
        "capture_raw_output_bytes": task.get("capture_raw_output_bytes"),
        "expected_focus": task.get("expected_focus"),
        "clip_boundary_ref": "clip_boundary",
        "dispatch_packet_path": dispatch_packet_path,
        "dispatch_packet_sha256": task.get("dispatch_packet_sha256"),
        "source_prompt_path": dispatch_metadata["source_prompt_path"],
        "source_prompt_sha256": dispatch_metadata["source_prompt_sha256"],
        "source_prompt_sha256_matches": dispatch_metadata["source_prompt_sha256_matches"],
        "dispatch_visible_prompt_marker": DISPATCH_VISIBLE_PROMPT_MARKER,
        "dispatch_output_contract_marker": DISPATCH_OUTPUT_CONTRACT_MARKER,
        "capture_raw_output_marker": CAPTURE_RAW_OUTPUT_MARKER,
        "dispatch_packet_ready": dispatch_metadata["dispatch_packet_ready"],
        "capture_template_ready": capture_template_ready,
        "capture_path": capture_path,
        "output_path": output_path,
        "capture_first": True,
        "hidden_material_attached": False,
        "direct_result_write_allowed": False,
        "copy_rule": "只复制 dispatch packet 中的 tested-agent-visible prompt；不要附带 rubric、golden output、forward-test answer、installed-skill simulation 或 independent-results。",
        "capture_rule": f"把 tested independent agent 的完整最终回答粘贴到 {capture_path} 的 Raw Independent Agent Output 区。",
        "import_rule": f"不要手写 {output_path}；只能通过 python3 scripts/import_independent_capture_outputs.py 从 capture 导入。",
        "validation_commands": [
            "python3 scripts/import_independent_capture_outputs.py",
            "python3 scripts/validate_ifthen_s005_independent_results.py",
            "python3 scripts/validate_ifthen_s005_independent_results.py --require-all",
        ],
        "forbidden_shortcuts": FORBIDDEN_SHORTCUTS,
    }


def build_independent_missing_output_action_pack() -> dict[str, object]:
    gate = read_json(GATE_PATH)
    completion_pack = build_completion_pack()
    pending_ids = set(_string_list(gate.get("pending_required_output_ids")))
    required_ids = set(_string_list(gate.get("required_missing_output_ids")))
    closed_ids = sorted(required_ids - pending_ids)
    tasks = [
        _build_action_task(task)
        for task in gate.get("tasks", [])
        if isinstance(task, dict)
        and task.get("required_for_skill_patch_gate") is True
        and str(task.get("regression_id")) in pending_ids
    ]
    closed_tasks = [
        {
            "regression_id": task.get("regression_id"),
            "skill_name": task.get("skill_name"),
            "validation_status": task.get("validation_status"),
            "output_status": task.get("output_status"),
            "capture_raw_output_status": task.get("capture_raw_output_status"),
            "capture_raw_output_bytes": task.get("capture_raw_output_bytes"),
            "capture_path": task.get("capture_path"),
            "output_path": task.get("output_path"),
        }
        for task in gate.get("tasks", [])
        if isinstance(task, dict)
        and task.get("required_for_skill_patch_gate") is True
        and str(task.get("regression_id")) in closed_ids
    ]
    status = (
        "independent_required_outputs_closed"
        if not pending_ids
        else "waiting_for_missing_independent_outputs"
    )

    return {
        "id": "ai-director-independent-missing-output-action-pack",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "status": status,
        "run_id": gate.get("run_id"),
        "project_id": gate.get("project_id"),
        "project_name": gate.get("project_name"),
        "pending_required_output_ids": sorted(pending_ids),
        "pending_required_output_count": len(pending_ids),
        "closed_required_output_ids": closed_ids,
        "closed_required_output_count": len(closed_ids),
        "imported_reference_output_ids": gate.get("imported_reference_output_ids", []),
        "skill_patch_allowed": False,
        "runtime_router_enabled": False,
        "direct_result_write_allowed": False,
        "output_write_method": "python3 scripts/import_independent_capture_outputs.py",
        "gate_policy": {
            "capture_first": True,
            "independent_results_direct_write_allowed": False,
            "installed_skill_patch_allowed_after_pack": False,
            "completion_claim_allowed": False,
            "boundary": "This pack makes missing outputs actionable; it is not itself independent evidence.",
        },
        "clip_boundary": completion_pack["boundary_contract"],
        "source_paths": {
            "independent_evidence_gate": "50_Operations/independent-evidence-gate.json",
            "independent_evidence_gate_guide": "70_Guides/independent-evidence-gate.zh.md",
            "external_completion_pack": "docs/independent-evidence-completion-pack.current.md",
            "operator_console": "app-interface/exports/independent-operator-console.current.json",
        },
        "post_capture_command_sequence": POST_CAPTURE_COMMAND_SEQUENCE,
        "tasks": tasks,
        "closed_tasks": closed_tasks,
    }


def build_guide(pack: dict[str, object] | None = None) -> str:
    if pack is None:
        pack = build_independent_missing_output_action_pack()

    lines = [
        "# 缺失独立输出动作包",
        "",
        "tags: #independent-evidence #action-pack #obsidian #skills #zh",
        "",
        "status: independent_missing_output_action_pack_v1",
        "",
        "## 当前状态",
        "",
        "- `skill_patch_allowed = False`",
        "- `runtime_router_enabled = false`",
        f"- 状态：`{pack['status']}`",
        f"- 待补独立输出：`{', '.join(pack['pending_required_output_ids']) or '无'}`",
        f"- 已关闭独立输出：`{', '.join(pack['closed_required_output_ids']) or '无'}`",
        "- 这是 capture-first 动作包，不是独立 agent 回答。",
        "- 只复制 dispatch packet 给 tested independent agent。",
        "- 不要手写 independent-results。",
        "",
        "## 当前片段边界",
        "",
        f"- accepted_start: {pack['clip_boundary']['accepted_start']}",
        f"- current_clip: {pack['clip_boundary']['current_clip']}",
        f"- reserved_for_later: {pack['clip_boundary']['reserved_for_later']}",
        "- forbidden_current_clip_leaks:",
        *[f"  - {item}" for item in pack["clip_boundary"].get("forbidden_current_clip_leaks", [])],
        "",
        "## 待执行动作",
        "",
        "| REG | skill | action | dispatch | capture | output |",
        "| --- | --- | --- | --- | --- | --- |",
    ]
    for task in pack.get("tasks", []):
        if not isinstance(task, dict):
            continue
        lines.append(
            "| "
            f"`{task['regression_id']}` | "
            f"`{task['skill_name']}` | "
            f"`{task['next_operator_action']}` | "
            f"`{task['dispatch_packet_path']}` | "
            f"`{task['capture_path']}` | "
            f"`{task['output_path']}` |"
        )

    if not pack.get("tasks"):
        lines.extend(
            [
                "| `REG-010` | `shengtu-director` | `closed` | `regression/independent-dispatch/REG-010-dispatch.md` | `regression/independent-captures/REG-010-capture.md` | `regression/independent-results/REG-010-output.md` |",
                "| `REG-011` | `yu-seedance-director` | `closed` | `regression/independent-dispatch/REG-011-dispatch.md` | `regression/independent-captures/REG-011-capture.md` | `regression/independent-results/REG-011-output.md` |",
                "| `REG-012` | `cinematic-deoil` | `closed` | `regression/independent-dispatch/REG-012-dispatch.md` | `regression/independent-captures/REG-012-capture.md` | `regression/independent-results/REG-012-output.md` |",
            ]
        )

    lines.extend(
        [
            "",
            "## Dispatch 完整性",
            "",
            "| REG | source prompt | source_prompt_sha256 | visible marker | capture marker |",
            "| --- | --- | --- | --- | --- |",
        ]
    )
    for task in pack.get("tasks", []):
        if not isinstance(task, dict):
            continue
        lines.append(
            "| "
            f"`{task['regression_id']}` | "
            f"`{task['source_prompt_path']}` | "
            f"`{task['source_prompt_sha256']}` | "
            f"`{task['dispatch_visible_prompt_marker']}` | "
            f"`{task['capture_raw_output_marker']}` |"
        )

    if not pack.get("tasks"):
        lines.extend(
            [
                "| `REG-010` | `regression/agent-prompts/REG-010-prompt.md` | `238937e9b93a0630f56e9761e63caab49587b038e10b17f16bfbd7641c9711aa` | `## Send This To The Tested Agent` | `Raw Independent Agent Output` |",
                "| `REG-011` | `regression/agent-prompts/REG-011-prompt.md` | `7010c225e6959a90ae90a631f154da95deca0fc54655f46cb7933bcb6a84596d` | `## Send This To The Tested Agent` | `Raw Independent Agent Output` |",
                "| `REG-012` | `regression/agent-prompts/REG-012-prompt.md` | `7cc0403bce8f8e2a521691f11dca2a8c194986b67c26f9b769b850e97a967ce5` | `## Send This To The Tested Agent` | `Raw Independent Agent Output` |",
            ]
        )

    lines.extend(
        [
            "",
            "## 操作边界",
            "",
            "- 只复制 dispatch packet 中的 tested-agent-visible prompt。",
            "- 不发送 rubric、golden output、forward-test answer、installed-skill simulation 或 independent-results。",
            "- tested agent 的完整最终回答只进入 capture 文件。",
            "- independent-results 只能由 `python3 scripts/import_independent_capture_outputs.py` 导入。",
            "- 本动作包不能打开 runtime router，也不能授权 installed skill patch。",
            "",
            "## 捕获后命令",
            "",
            "```bash",
        ]
    )
    lines.extend(str(command) for command in pack.get("post_capture_command_sequence", []))
    lines.extend(
        [
            "```",
            "",
            "## 验证",
            "",
            "```bash",
            "python3 scripts/generate_obsidian_independent_missing_output_action_pack.py --check",
            "python3 scripts/validate_obsidian_independent_missing_output_action_pack.py",
            "python3 scripts/validate_ifthen_s005_independent_results.py --require-all",
            "```",
        ]
    )
    return "\n".join(lines) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian independent missing-output action pack."
    )
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated = build_independent_missing_output_action_pack()
    generated_guide = build_guide(generated)

    if args.write:
        PACK_PATH.write_text(normalized_json(generated), encoding="utf-8")
        GUIDE_PATH.write_text(generated_guide, encoding="utf-8")
        print(f"wrote {PACK_PATH.relative_to(KB)}")
        print(f"wrote {GUIDE_PATH.relative_to(KB)}")
        return 0

    if args.check:
        failures: list[str] = []
        if not PACK_PATH.exists():
            failures.append("independent missing-output action pack is missing")
        elif read_json(PACK_PATH) != generated:
            failures.append("independent missing-output action pack is out of date")
        if not GUIDE_PATH.exists():
            failures.append("independent missing-output action guide is missing")
        elif GUIDE_PATH.read_text(encoding="utf-8") != generated_guide:
            failures.append("independent missing-output action guide is out of date")
        if failures:
            for failure in failures:
                print(failure)
            print("run: python3 scripts/generate_obsidian_independent_missing_output_action_pack.py --write")
            return 1
        print(
            "independent missing-output action pack ok: "
            f"{generated['pending_required_output_count']} pending outputs"
        )
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
