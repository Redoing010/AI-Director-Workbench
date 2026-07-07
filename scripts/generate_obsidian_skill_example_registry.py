from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB


REGISTRY_PATH = KB / "50_Operations" / "skill-example-registry.json"


EXAMPLES: list[dict[str, object]] = [
    {
        "id": "EX-CIN-001",
        "label": "diagnostic-first shot contract",
        "type": "good_example",
        "owner_skills": ["cinematic-director"],
        "task_signal": "User asks for director-level analysis before a shot prompt or storyboard continuation.",
        "input_summary": "Raw scene, storyboard fragment, or generated-take note without a locked visible change.",
        "expected_route": "cinematic-director-skill-object",
        "expected_output_contract": [
            "Project Diagnosis Card",
            "shot_existence_test",
            "visible_change",
            "shot_contract",
            "handoff_to",
        ],
        "evidence_paths": [
            "10_Skills/cinematic-director-skill-object.md",
            "30_Production_Frameworks/ai-video-os-protocol-map.md",
            "30_Production_Frameworks/skill-routing-playbook.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
        ],
        "gate_markers": ["skill_patch_allowed = False", "runtime_router_enabled = false"],
        "anti_pattern": "",
    },
    {
        "id": "EX-CIN-BAD-001",
        "label": "prompt-first director bypass",
        "type": "bad_example",
        "owner_skills": ["cinematic-director"],
        "task_signal": "The output jumps straight to a model prompt while the shot purpose is still unresolved.",
        "input_summary": "Story idea with no Project Diagnosis Card, no shot existence test, and no current/future beat boundary.",
        "expected_route": "cinematic-director-skill-object",
        "expected_output_contract": [
            "reject_prompt_first",
            "restore_diagnostic_gates",
            "route_to_seedance_only_after_shot_contract",
        ],
        "evidence_paths": [
            "10_Skills/cinematic-director-skill-object.md",
            "30_Production_Frameworks/script-to-shot-breakdown-map.md",
            "30_Production_Frameworks/skill-routing-playbook.md",
        ],
        "gate_markers": ["skill_patch_allowed = False", "runtime_router_enabled = false"],
        "anti_pattern": "Direct model prompt output before diagnostic gates.",
    },
    {
        "id": "EX-SEE-001",
        "label": "current Seedance clip package",
        "type": "good_example",
        "owner_skills": ["yu-seedance-director"],
        "task_signal": "A stable shot contract must become a Seedance-ready current clip, continuation, or retake package.",
        "input_summary": "Shot contract, current clip state, accepted observed end state if available, and role-labeled references.",
        "expected_route": "yu-seedance-director-skill-object",
        "expected_output_contract": [
            "current_clip_contract",
            "reference_role_map",
            "seedance_prompt_or_retake",
            "state_update_notes",
        ],
        "evidence_paths": [
            "10_Skills/yu-seedance-director-skill-object.md",
            "20_Source_Registry/seedance-reference-index.md",
            "30_Production_Frameworks/reference-role-boundary-matrix.md",
            "30_Production_Frameworks/retake-qc-taxonomy.md",
        ],
        "gate_markers": ["skill_patch_allowed = False", "runtime_router_enabled = false"],
        "anti_pattern": "",
    },
    {
        "id": "EX-SEE-BAD-001",
        "label": "future-beat or provider-fact leakage",
        "type": "bad_example",
        "owner_skills": ["yu-seedance-director"],
        "task_signal": "The package mixes future story beats into the current unresolved clip or treats GitHub examples as provider truth.",
        "input_summary": "Seedance execution request with unverified API claims, future events, or references controlling identity/style beyond their role.",
        "expected_route": "yu-seedance-director-skill-object",
        "expected_output_contract": [
            "quarantine_future_beats",
            "source_gate_provider_facts",
            "narrow_reference_roles",
        ],
        "evidence_paths": [
            "10_Skills/yu-seedance-director-skill-object.md",
            "20_Source_Registry/seedance-2.0-import.md",
            "20_Source_Registry/blender-case-index.md",
            "30_Production_Frameworks/motion-previs-gate.md",
        ],
        "gate_markers": ["skill_patch_allowed = False", "runtime_router_enabled = false"],
        "anti_pattern": "Using external repo examples as official provider runtime truth.",
    },
    {
        "id": "EX-DEOIL-001",
        "label": "one-variable light and skin retake",
        "type": "good_example",
        "owner_skills": ["cinematic-deoil"],
        "task_signal": "A generated take has oily shine, waxy skin, floating glow, or unexplained rim light.",
        "input_summary": "Observed visual failure plus expected practical, daylight, screen-fill, rain, sweat, tears, or makeup context.",
        "expected_route": "cinematic-deoil-skill-object",
        "expected_output_contract": [
            "lighting_source_map",
            "photographic_realism_qc",
            "retake_verdict_delta",
            "one_variable_change",
        ],
        "evidence_paths": [
            "10_Skills/cinematic-deoil-skill-object.md",
            "20_Source_Registry/cinematography-core.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
            "30_Production_Frameworks/retake-qc-taxonomy.md",
        ],
        "gate_markers": ["skill_patch_allowed = False", "runtime_router_enabled = false"],
        "anti_pattern": "",
    },
    {
        "id": "EX-DEOIL-BAD-001",
        "label": "generic beauty-glow masking",
        "type": "bad_example",
        "owner_skills": ["cinematic-deoil"],
        "task_signal": "The fix removes all wetness or highlights without checking whether they are motivated.",
        "input_summary": "Prompt or take note with rain, sweat, screen fill, tears, or makeup gloss that may be intentional.",
        "expected_route": "cinematic-deoil-skill-object",
        "expected_output_contract": [
            "preserve_motivated_wetness",
            "remove_only_unmotivated_gloss",
            "route_away_if_not_light",
        ],
        "evidence_paths": [
            "10_Skills/cinematic-deoil-skill-object.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
            "30_Production_Frameworks/color-pipeline-delivery-map.md",
        ],
        "gate_markers": ["skill_patch_allowed = False", "runtime_router_enabled = false"],
        "anti_pattern": "Negative-prompt masking instead of source-motivated lighting diagnosis.",
    },
    {
        "id": "EX-DC-001",
        "label": "director workshop storyboard handoff",
        "type": "good_example",
        "owner_skills": ["dc-master"],
        "task_signal": "User asks for deep director treatment, story rhythm, storyboard table, or long-form shot design.",
        "input_summary": "Script fragment, story outline, or storyboard revision before machine-readable OS routing is required.",
        "expected_route": "dc-master-skill-object",
        "expected_output_contract": [
            "director_treatment",
            "storyboard_table",
            "continuity_notes",
            "handoff_to_cinematic_director",
        ],
        "evidence_paths": [
            "10_Skills/dc-master-skill-object.md",
            "20_Source_Registry/directing-screenwriting-core.md",
            "30_Production_Frameworks/script-to-shot-breakdown-map.md",
            "30_Production_Frameworks/ai-video-os-protocol-map.md",
        ],
        "gate_markers": ["skill_patch_allowed = False", "runtime_router_enabled = false"],
        "anti_pattern": "",
    },
    {
        "id": "EX-DC-BAD-001",
        "label": "router duplication or prompt-only storyboard",
        "type": "bad_example",
        "owner_skills": ["dc-master"],
        "task_signal": "The output skips scene rhythm and either duplicates cinematic-director routing or emits a prompt-only answer.",
        "input_summary": "Long-form storyboard task collapsed into generic prompt prose without continuity anchors.",
        "expected_route": "dc-master-skill-object",
        "expected_output_contract": [
            "restore_scene_rhythm",
            "preserve_storyboard_method",
            "handoff_structured_os_fields",
        ],
        "evidence_paths": [
            "10_Skills/dc-master-skill-object.md",
            "10_Skills/skill-system-gap-map.md",
            "30_Production_Frameworks/ai-video-os-protocol-map.md",
        ],
        "gate_markers": ["skill_patch_allowed = False", "runtime_router_enabled = false"],
        "anti_pattern": "Generic prompt-only output without storyboard rhythm.",
    },
]


def build_example_registry() -> dict[str, object]:
    return {
        "id": "ai-director-skill-example-registry",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "example_library_path": "60_Examples/skill-example-library.md",
        "example_count": len(EXAMPLES),
        "gate_state": {
            "skill_patch_allowed": False,
            "runtime_router_enabled": False,
            "installed_skill_patch_authorized": False,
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
        "examples": EXAMPLES,
    }


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def read_existing(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian skill example registry."
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Fail if checked-in example registry differs from generated content.",
    )
    parser.add_argument(
        "--write",
        action="store_true",
        help="Rewrite the example registry with generated content.",
    )
    args = parser.parse_args()

    generated = build_example_registry()

    if args.write:
        REGISTRY_PATH.write_text(normalized_json(generated), encoding="utf-8")
        print(f"wrote {REGISTRY_PATH.relative_to(KB)}")
        return 0

    if args.check:
        existing = read_existing(REGISTRY_PATH)
        if existing != generated:
            print("skill example registry is out of date")
            print("run: python3 scripts/generate_obsidian_skill_example_registry.py --write")
            return 1
        print(f"skill example registry ok: {generated['example_count']} examples")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
