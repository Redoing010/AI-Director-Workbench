from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB


REGISTRY_PATH = KB / "50_Operations" / "skill-template-registry.json"


TEMPLATES: list[dict[str, object]] = [
    {
        "id": "TPL-CIN-SHOT-CONTRACT",
        "label": "Project diagnosis and shot-contract output",
        "type": "output_template",
        "owner_skill": "cinematic-director",
        "template_path": "60_Examples/skill-template-library#TPL-CIN-SHOT-CONTRACT",
        "applicable_inputs": [
            "raw_scene_idea",
            "screenplay_fragment",
            "storyboard",
            "generated_take_notes",
        ],
        "required_sections": [
            "Project Diagnosis Card",
            "Shot Existence Test",
            "Shot Contract",
            "Handoff",
        ],
        "required_fields": [
            "visible_change",
            "dramatic_purpose",
            "camera_contract",
            "blocking_contract",
            "sound_policy",
            "handoff_to",
        ],
        "evidence_paths": [
            "10_Skills/cinematic-director-skill-object.md",
            "30_Production_Frameworks/ai-video-os-protocol-map.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
        ],
        "gate_markers": ["skill_patch_allowed = False", "runtime_router_enabled = false"],
    },
    {
        "id": "TPL-SEE-CURRENT-CLIP",
        "label": "Seedance current clip and reference-role package",
        "type": "output_template",
        "owner_skill": "yu-seedance-director",
        "template_path": "60_Examples/skill-template-library#TPL-SEE-CURRENT-CLIP",
        "applicable_inputs": [
            "shot_contract",
            "reference_role_map",
            "generated_take_notes",
            "continuation_request",
        ],
        "required_sections": [
            "Current Clip Contract",
            "Reference Role Map",
            "Seedance Prompt Or Retake",
            "State Update Notes",
        ],
        "required_fields": [
            "current_clip_contract",
            "reference_role_map",
            "prompt_scope",
            "observed_end_state",
            "do_not_infer_provider_facts",
        ],
        "evidence_paths": [
            "10_Skills/yu-seedance-director-skill-object.md",
            "20_Source_Registry/seedance-reference-index.md",
            "30_Production_Frameworks/reference-role-boundary-matrix.md",
        ],
        "gate_markers": ["skill_patch_allowed = False", "runtime_router_enabled = false"],
    },
    {
        "id": "TPL-DEOIL-RETAKE-QC",
        "label": "Photographic realism QC and one-variable retake",
        "type": "output_template",
        "owner_skill": "cinematic-deoil",
        "template_path": "60_Examples/skill-template-library#TPL-DEOIL-RETAKE-QC",
        "applicable_inputs": [
            "generated_take_notes",
            "image_prompt",
            "storyboard_lighting_note",
        ],
        "required_sections": [
            "Lighting Source Map",
            "Photographic Realism QC",
            "Retake Verdict Delta",
            "Route Away If Needed",
        ],
        "required_fields": [
            "lighting_source_map",
            "motivated_highlights",
            "unmotivated_gloss",
            "one_variable_change",
            "canon_unchanged",
        ],
        "evidence_paths": [
            "10_Skills/cinematic-deoil-skill-object.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
            "30_Production_Frameworks/retake-qc-taxonomy.md",
        ],
        "gate_markers": ["skill_patch_allowed = False", "runtime_router_enabled = false"],
    },
    {
        "id": "TPL-DC-STORYBOARD-WORKSHOP",
        "label": "Director workshop and storyboard handoff",
        "type": "output_template",
        "owner_skill": "dc-master",
        "template_path": "60_Examples/skill-template-library#TPL-DC-STORYBOARD-WORKSHOP",
        "applicable_inputs": [
            "screenplay_fragment",
            "story_outline",
            "storyboard_revision",
        ],
        "required_sections": [
            "Director Treatment",
            "Storyboard Table",
            "Continuity Notes",
            "Handoff",
        ],
        "required_fields": [
            "director_treatment",
            "storyboard_table",
            "continuity_notes",
            "handoff_to_cinematic_director",
        ],
        "evidence_paths": [
            "10_Skills/dc-master-skill-object.md",
            "20_Source_Registry/directing-screenwriting-core.md",
            "30_Production_Frameworks/script-to-shot-breakdown-map.md",
        ],
        "gate_markers": ["skill_patch_allowed = False", "runtime_router_enabled = false"],
    },
]


def build_template_registry() -> dict[str, object]:
    return {
        "id": "ai-director-skill-template-registry",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "template_library_path": "60_Examples/skill-template-library.md",
        "template_count": len(TEMPLATES),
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
        "templates": TEMPLATES,
    }


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def read_existing(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian skill output template registry."
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Fail if checked-in template registry differs from generated content.",
    )
    parser.add_argument(
        "--write",
        action="store_true",
        help="Rewrite the template registry with generated content.",
    )
    args = parser.parse_args()

    generated = build_template_registry()

    if args.write:
        REGISTRY_PATH.write_text(normalized_json(generated), encoding="utf-8")
        print(f"wrote {REGISTRY_PATH.relative_to(KB)}")
        return 0

    if args.check:
        existing = read_existing(REGISTRY_PATH)
        if existing != generated:
            print("skill template registry is out of date")
            print("run: python3 scripts/generate_obsidian_skill_template_registry.py --write")
            return 1
        print(f"skill template registry ok: {generated['template_count']} templates")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
