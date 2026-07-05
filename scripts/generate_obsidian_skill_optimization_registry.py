from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB


REGISTRY_PATH = KB / "50_Operations" / "skill-optimization-registry.json"


def optimization_entry(
    *,
    item_id: str,
    target_skill: str,
    title: str,
    optimization_intent: str,
    proposed_patch: str,
    source_notes: list[str],
    validation_required: list[str],
    blocked_by: list[str],
    risk: str,
) -> dict[str, object]:
    return {
        "id": item_id,
        "target_skill": target_skill,
        "title": title,
        "status": "blocked",
        "can_apply_now": False,
        "optimization_intent": optimization_intent,
        "proposed_patch": proposed_patch,
        "source_notes": source_notes,
        "validation_required": validation_required,
        "blocked_by": blocked_by,
        "risk": risk,
        "patch_policy": "Do not modify installed skills until the project gate explicitly sets skill_patch_allowed = True.",
    }


def build_entries() -> list[dict[str, object]]:
    shared_patch_sources = [
        "40_Patch_Queue/skill-patch-queue.md",
        "40_Patch_Queue/minimal-patch-scope-proposal.md",
    ]
    return [
        optimization_entry(
            item_id="PQ-001",
            target_skill="cinematic-director",
            title="Performance microbeat gate",
            optimization_intent="Prevent emotion-only direction by requiring given circumstances, objective, obstacle, playable action, body channel, and visible endpoint.",
            proposed_patch="Add one compact performance_microbeat_gate paragraph and optional Motion Previs Gate handoff when camera path or blocking is too fragile for prompt-only execution.",
            source_notes=[
                "10_Skills/cinematic-director.md",
                "20_Source_Registry/performance-acting-core.md",
                "30_Production_Frameworks/acting-performance-to-prompt-map.md",
                "30_Production_Frameworks/motion-previs-gate.md",
                *shared_patch_sources,
            ],
            validation_required=[
                "REG-010 accepted",
                "REG-001 human decision",
                "REG-009 human decision",
                "Independent call verifies Project Diagnosis Card, beat split, and future-beat quarantine.",
            ],
            blocked_by=[
                "skill_patch_allowed = False",
                "REG-010",
                "REG-001",
                "REG-009",
                "minimal patch scope",
            ],
            risk="low",
        ),
        optimization_entry(
            item_id="PQ-002",
            target_skill="yu-seedance-director",
            title="Model-vs-surface source gate",
            optimization_intent="Prevent Seedance capability, provider API, model ID, upload count, pricing, region, face policy, and resolution claims from becoming universal defaults.",
            proposed_patch="Add a compact model_vs_surface source gate before any production-facing Seedance platform facts.",
            source_notes=[
                "10_Skills/yu-seedance-director.md",
                "20_Source_Registry/seedance-2.0-import.md",
                "20_Source_Registry/ai-video-research-core.md",
                "50_Operations/source-bibliography.json",
                *shared_patch_sources,
            ],
            validation_required=[
                "REG-011 accepted",
                "Current provider facts rechecked through seedance-2-operator or active provider adapter before execution.",
            ],
            blocked_by=[
                "skill_patch_allowed = False",
                "REG-011",
                "minimal patch scope",
            ],
            risk="low",
        ),
        optimization_entry(
            item_id="PQ-003",
            target_skill="yu-seedance-director",
            title="Motion Previs Gate input",
            optimization_intent="Allow Blender blockout/reference video as motion evidence while preventing reference-role leakage into identity, style, light, outcome, or canon state.",
            proposed_patch="Add Blender/viewport/clay-pass reference role as camera_path, timing, blocking, and spatial_layout only.",
            source_notes=[
                "10_Skills/yu-seedance-director.md",
                "20_Source_Registry/blender-seedance-import.md",
                "20_Source_Registry/blender-case-index.md",
                "30_Production_Frameworks/motion-previs-gate.md",
                "30_Production_Frameworks/reference-role-boundary-matrix.md",
                *shared_patch_sources,
            ],
            validation_required=[
                "REG-011 accepted",
                "Reference-role regression confirms Blender blockout does not control identity, final_style, final_light, story_outcome, or canon_state.",
            ],
            blocked_by=[
                "skill_patch_allowed = False",
                "REG-011",
                "minimal patch scope",
            ],
            risk="medium",
        ),
        optimization_entry(
            item_id="PQ-004",
            target_skill="cinematic-deoil",
            title="Retake verdict delta for light and skin texture",
            optimization_intent="Bridge photographic realism QC into retake-verdict fields without masking non-light failures with negative prompts.",
            proposed_patch="Add retake_verdict_delta fields: failed_layer, preserve_items, one_variable_repair, prompt_delta, canon_unchanged.",
            source_notes=[
                "10_Skills/cinematic-deoil.md",
                "20_Source_Registry/film-studies-core.md",
                "20_Source_Registry/cinematography-core.md",
                "30_Production_Frameworks/film-craft-qc-checklist.md",
                "30_Production_Frameworks/retake-qc-taxonomy.md",
                *shared_patch_sources,
            ],
            validation_required=[
                "REG-012 accepted",
                "Independent If Then S005 light-boundary case preserves motivated rain, puddle reflection, screen fill, and wet paper.",
            ],
            blocked_by=[
                "skill_patch_allowed = False",
                "REG-012",
                "minimal patch scope",
            ],
            risk="low_medium",
        ),
        optimization_entry(
            item_id="PQ-005",
            target_skill="dc-master",
            title="AI Director OS compatibility note",
            optimization_intent="Preserve dc-master as deep director workshop while routing OS shot-contract/runtime work to cinematic-director.",
            proposed_patch="Add a short compatibility note for AI Director OS workspaces; do not collapse Shanyin methodology into a prompt compiler.",
            source_notes=[
                "10_Skills/dc-master.md",
                "10_Skills/skill-system-gap-map.md",
                "30_Production_Frameworks/ai-video-os-protocol-map.md",
                *shared_patch_sources,
            ],
            validation_required=[
                "Explicit user scope approval",
                "Independent long-form script call verifies Project Diagnosis Card plus storyboard table and structured handoff.",
            ],
            blocked_by=[
                "skill_patch_allowed = False",
                "minimal patch scope",
            ],
            risk="low",
        ),
    ]


def build_registry() -> dict[str, object]:
    entries = build_entries()
    return {
        "id": "ai-director-skill-optimization-registry",
        "version": "v1",
        "generated_on": "2026-07-06",
        "gate_state": {
            "skill_patch_allowed": False,
            "installed_skill_patch_authorized": False,
            "reason": "REG-010, REG-011, REG-012, REG-001, REG-009, and minimal patch scope remain unresolved.",
        },
        "entry_count": len(entries),
        "entries": entries,
    }


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def read_existing(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian skill optimization registry."
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Fail if the checked-in skill optimization registry differs from generated content.",
    )
    parser.add_argument(
        "--write",
        action="store_true",
        help="Rewrite the skill optimization registry with generated content.",
    )
    args = parser.parse_args()

    generated = build_registry()

    if args.write:
        REGISTRY_PATH.write_text(normalized_json(generated), encoding="utf-8")
        print(f"wrote {REGISTRY_PATH.relative_to(KB)}")
        return 0

    if args.check:
        existing = read_existing(REGISTRY_PATH)
        if existing != generated:
            print("skill optimization registry is out of date")
            print("run: python3 scripts/generate_obsidian_skill_optimization_registry.py --write")
            return 1
        print(f"skill optimization registry ok: {generated['entry_count']} items")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
