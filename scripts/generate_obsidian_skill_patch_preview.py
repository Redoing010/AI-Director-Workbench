from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB


PREVIEW_PATH = KB / "50_Operations" / "skill-patch-preview-registry.json"
GUIDE_PATH = KB / "70_Guides" / "skill-patch-preview.zh.md"


def candidate_block(
    *,
    optimization_id: str,
    title: str,
    insertion_anchor: str,
    preview_block: str,
    validation_required: list[str],
    blocked_by: list[str],
) -> dict[str, object]:
    return {
        "optimization_id": optimization_id,
        "title": title,
        "insertion_anchor": insertion_anchor,
        "preview_block": preview_block,
        "validation_required": validation_required,
        "blocked_by": blocked_by,
        "apply_policy": "do_not_apply_until_gate_unlock",
    }


def skill_preview(
    *,
    target_skill: str,
    target_installed_path: str,
    kb_skill_object_path: str,
    evidence_paths: list[str],
    candidate_blocks: list[dict[str, object]],
) -> dict[str, object]:
    return {
        "target_skill": target_skill,
        "target_installed_path": target_installed_path,
        "kb_skill_object_path": kb_skill_object_path,
        "preview_only": True,
        "can_apply_now": False,
        "status": "blocked_waiting_for_skill_patch_gate",
        "evidence_paths": evidence_paths,
        "candidate_blocks": candidate_blocks,
        "installed_write_policy": "Do not write this preview into /Users/yu/.codex/skills while skill_patch_allowed = False.",
    }


def build_patch_previews() -> list[dict[str, object]]:
    shared_blockers = [
        "skill_patch_allowed = False",
        "REG-001",
        "REG-009",
    ]
    return [
        skill_preview(
            target_skill="cinematic-director",
            target_installed_path="/Users/yu/.codex/skills/cinematic-director/SKILL.md",
            kb_skill_object_path="10_Skills/cinematic-director-skill-object.md",
            evidence_paths=[
                "10_Skills/cinematic-director.md",
                "20_Source_Registry/performance-acting-core.md",
                "30_Production_Frameworks/acting-performance-to-prompt-map.md",
                "30_Production_Frameworks/motion-previs-gate.md",
                "50_Operations/skill-optimization-registry.json",
            ],
            candidate_blocks=[
                candidate_block(
                    optimization_id="PQ-001",
                    title="Performance microbeat gate",
                    insertion_anchor="After Creative Base Gates or before Shot Contract Output",
                    preview_block=(
                        "Performance microbeat gate: Do not name emotion only. Convert performance notes into "
                        "given circumstances, objective, obstacle, playable action, physical/body channel, "
                        "and a visible endpoint. If blocking, camera path, or spatial choreography is too "
                        "fragile for prompt-only execution, open Motion Previs Gate before Seedance compilation."
                    ),
                    validation_required=[
                        "REG-010 accepted",
                        "Project Diagnosis Card regression still routes story/film-language blockers upstream",
                        "Acting microbeat roundtrip ranks cinematic-director first",
                    ],
                    blocked_by=[*shared_blockers, "REG-010"],
                )
            ],
        ),
        skill_preview(
            target_skill="yu-seedance-director",
            target_installed_path="/Users/yu/.codex/skills/yu-seedance-director/SKILL.md",
            kb_skill_object_path="10_Skills/yu-seedance-director-skill-object.md",
            evidence_paths=[
                "10_Skills/yu-seedance-director.md",
                "20_Source_Registry/seedance-2.0-import.md",
                "20_Source_Registry/blender-seedance-import.md",
                "20_Source_Registry/blender-case-index.md",
                "30_Production_Frameworks/motion-previs-gate.md",
                "30_Production_Frameworks/reference-role-boundary-matrix.md",
                "50_Operations/source-bibliography.json",
                "50_Operations/skill-optimization-registry.json",
            ],
            candidate_blocks=[
                candidate_block(
                    optimization_id="PQ-002",
                    title="Model-vs-surface source gate",
                    insertion_anchor="After Routing Rules item 5 or before Execution Preconditions",
                    preview_block=(
                        "Model-vs-surface source gate: Treat Seedance model capability, provider API schema, "
                        "model ID, upload count, pricing, region, face/reference policy, and output resolution "
                        "as surface-specific. Recheck current official/provider sources before production-facing "
                        "claims or execution payloads."
                    ),
                    validation_required=[
                        "REG-011 accepted",
                        "Provider-source-gate roundtrip requires source-refresh-log evidence",
                        "seedance-2-operator or active provider adapter verifies current facts before execution",
                    ],
                    blocked_by=[*shared_blockers, "REG-011"],
                ),
                candidate_block(
                    optimization_id="PQ-003",
                    title="Motion Previs Gate input",
                    insertion_anchor="After Reference Role Map hard rules",
                    preview_block=(
                        "Motion Previs Gate input: Blender, viewport, clay-pass, or blockout references may "
                        "control camera_path, timing, blocking, and spatial_layout only. They must not control "
                        "identity, final_style, final_light, story_outcome, readable UI/text, or canon_state."
                    ),
                    validation_required=[
                        "REG-011 accepted",
                        "Blender-previs roundtrip ranks Motion Previs Gate and Blender case evidence",
                        "Reference-role regression confirms identity/style/light/canon are excluded",
                    ],
                    blocked_by=[*shared_blockers, "REG-011"],
                ),
            ],
        ),
        skill_preview(
            target_skill="cinematic-deoil",
            target_installed_path="/Users/yu/.codex/skills/cinematic-deoil/SKILL.md",
            kb_skill_object_path="10_Skills/cinematic-deoil-skill-object.md",
            evidence_paths=[
                "10_Skills/cinematic-deoil.md",
                "20_Source_Registry/cinematography-core.md",
                "30_Production_Frameworks/film-craft-qc-checklist.md",
                "30_Production_Frameworks/retake-qc-taxonomy.md",
                "50_Operations/skill-optimization-registry.json",
            ],
            candidate_blocks=[
                candidate_block(
                    optimization_id="PQ-004",
                    title="Retake verdict delta for light and skin texture",
                    insertion_anchor="After One Variable Repair or before Output Shape",
                    preview_block=(
                        "retake_verdict_delta: For light or skin_texture failures, output failed_layer, "
                        "preserve_items, one_variable_repair, prompt_delta, canon_unchanged, "
                        "observed_end_state_unchanged, and continuation_ready=false. Do not hide story leak, "
                        "reference pollution, action overload, or text/UI failures with stronger negative prompts."
                    ),
                    validation_required=[
                        "REG-012 accepted",
                        "Deoil roundtrip keeps cinematic-deoil first for oily skin/floating light",
                        "If Then S005 light-boundary case preserves motivated rain, puddle reflections, screen fill, and wet paper",
                    ],
                    blocked_by=[*shared_blockers, "REG-012"],
                )
            ],
        ),
        skill_preview(
            target_skill="dc-master",
            target_installed_path="/Users/yu/.codex/skills/dc-master/SKILL.md",
            kb_skill_object_path="10_Skills/dc-master-skill-object.md",
            evidence_paths=[
                "10_Skills/dc-master.md",
                "10_Skills/skill-system-gap-map.md",
                "30_Production_Frameworks/ai-video-os-protocol-map.md",
                "50_Operations/skill-optimization-registry.json",
            ],
            candidate_blocks=[
                candidate_block(
                    optimization_id="PQ-005",
                    title="AI Director OS compatibility note",
                    insertion_anchor="After Overview or before Workflow",
                    preview_block=(
                        "AI Director OS compatibility note: Use dc-master as the deep director-workshop and "
                        "long-form storyboard layer. When the workspace requires Project Diagnosis Card, shot "
                        "contract, runtime routing, or generated-take state, hand off to cinematic-director rather "
                        "than collapsing the Shanyin methodology into a prompt compiler."
                    ),
                    validation_required=[
                        "Explicit user approval for dc-master installed-skill scope",
                        "Long-form script regression still produces director treatment, storyboard table, and structured handoff",
                    ],
                    blocked_by=[
                        "skill_patch_allowed = False",
                        "REG-001",
                        "REG-009",
                        "explicit dc-master scope approval",
                    ],
                )
            ],
        ),
    ]


def build_patch_preview_registry() -> dict[str, object]:
    previews = build_patch_previews()
    return {
        "id": "ai-director-skill-patch-preview-registry",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "status": "read_only_patch_preview_blocked",
        "can_apply_now": False,
        "preview_count": len(previews),
        "gate_state": {
            "skill_patch_allowed": False,
            "installed_skill_patch_authorized": False,
            "missing_independent_outputs": ["REG-010", "REG-011", "REG-012"],
            "pending_human_decisions": ["REG-001", "REG-009"],
            "blocked_by": [
                "skill_patch_allowed = False",
                "REG-010",
                "REG-011",
                "REG-012",
                "REG-001",
                "REG-009",
            ],
        },
        "previews": previews,
    }


def build_patch_preview_guide(preview: dict[str, object] | None = None) -> str:
    if preview is None:
        preview = build_patch_preview_registry()

    lines = [
        "# Skill 只读 Patch Preview",
        "",
        "tags: #patch-preview #skill-upgrade #blocked #zh",
        "",
        "status: read_only_patch_preview_blocked",
        "",
        "## 用途",
        "",
        "这份说明对应 [[50_Operations/skill-patch-preview-registry.json|Skill Patch Preview Registry]]，把优化队列转换成四个 installed skills 的只读 patch preview。",
        "",
        "它不能应用到 installed skills；当前仍然是 `skill_patch_allowed = False`。",
        "",
        "## Preview 摘要",
        "",
        "| target skill | installed path | candidate ids | 状态 |",
        "| --- | --- | --- | --- |",
    ]

    for entry in preview.get("previews", []):
        if not isinstance(entry, dict):
            continue
        candidate_ids = [
            str(block.get("optimization_id"))
            for block in entry.get("candidate_blocks", [])
            if isinstance(block, dict)
        ]
        lines.append(
            f"| `{entry['target_skill']}` | `{entry['target_installed_path']}` | `{', '.join(candidate_ids)}` | blocked |"
        )

    lines.extend(
        [
            "",
            "## 使用规则",
            "",
            "- 只读 patch preview 只能用于人工审阅、未来 diff 准备和验证规划。",
            "- 不能应用到 installed skills，不能写入 `/Users/yu/.codex/skills/*/SKILL.md`。",
            "- 不能把 preview 当作已完成优化；它只是 `Skill Optimization Registry` 的更具体候选块。",
            "- 真正应用前必须重新读取目标 installed skill，确认 insertion anchor 仍存在且语义未漂移。",
            "",
            "## Gate",
            "",
            "- `skill_patch_allowed = False`",
            "- missing independent outputs: `REG-010`, `REG-011`, `REG-012`",
            "- pending human decisions: `REG-001`, `REG-009`",
        ]
    )

    return "\n".join(lines) + "\n"


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def read_json(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian Skill read-only patch preview."
    )
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated = build_patch_preview_registry()
    generated_guide = build_patch_preview_guide(generated)

    if args.write:
        PREVIEW_PATH.write_text(normalized_json(generated), encoding="utf-8")
        GUIDE_PATH.write_text(generated_guide, encoding="utf-8")
        print(f"wrote {PREVIEW_PATH.relative_to(KB)}")
        print(f"wrote {GUIDE_PATH.relative_to(KB)}")
        return 0

    if args.check:
        failures: list[str] = []
        if read_json(PREVIEW_PATH) != generated:
            failures.append("skill patch preview registry is out of date")
        if GUIDE_PATH.read_text(encoding="utf-8") != generated_guide:
            failures.append("skill patch preview guide is out of date")
        if failures:
            for failure in failures:
                print(failure)
            print("run: python3 scripts/generate_obsidian_skill_patch_preview.py --write")
            return 1
        print(f"skill patch preview registry ok: {generated['preview_count']} skill previews")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
