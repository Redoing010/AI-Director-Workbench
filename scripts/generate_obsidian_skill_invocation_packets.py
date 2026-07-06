from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB


PACKETS_PATH = KB / "50_Operations" / "skill-invocation-packets.json"


def packet(
    *,
    packet_id: str,
    query: str,
    primary_skill: str,
    secondary_skills: list[str],
    routing_reason: str,
    required_inputs: list[str],
    output_contract: list[str],
    evidence_paths: list[str],
    source_ids: list[str],
    expected_skill_object_ids: list[str],
    expected_search_paths: list[str],
    do_not_infer: str,
    skill_object_top_n: int = 3,
    search_top_n: int = 12,
) -> dict[str, object]:
    return {
        "id": packet_id,
        "query": query,
        "primary_skill": primary_skill,
        "secondary_skills": secondary_skills,
        "routing_reason": routing_reason,
        "required_inputs": required_inputs,
        "output_contract": output_contract,
        "evidence_paths": evidence_paths,
        "source_ids": source_ids,
        "expected_skill_object_ids": expected_skill_object_ids,
        "skill_object_top_n": skill_object_top_n,
        "expected_search_paths": expected_search_paths,
        "search_top_n": search_top_n,
        "do_not_infer": do_not_infer,
        "app_sync": {
            "expose_to_search": True,
            "expose_to_skill_router": False,
            "requires_gate": True,
            "source_trace": "50_Operations/source-to-skill-traceability.json",
        },
        "gate_state": {
            "skill_patch_allowed": False,
            "reason": "skill_patch_allowed = False; use this as a retrieval packet, not an installed runtime route.",
        },
    }


def build_packet_entries() -> list[dict[str, object]]:
    return [
        packet(
            packet_id="deep-storyboard-workshop",
            query="long screenplay director workshop storyboard rhythm continuity",
            primary_skill="dc-master",
            secondary_skills=["cinematic-director"],
            routing_reason="Use when the task needs broad director-methodology reasoning before OS shot-contract handoff.",
            required_inputs=["project_context", "source_script_or_story", "continuity_constraints"],
            output_contract=[
                "director_treatment",
                "storyboard_table",
                "continuity_notes",
                "handoff_to_cinematic_director",
            ],
            evidence_paths=[
                "10_Skills/dc-master-skill-object.md",
                "10_Skills/dc-master.md",
                "30_Production_Frameworks/ai-video-os-protocol-map.md",
                "30_Production_Frameworks/continuity-tracking-map.md",
                "30_Production_Frameworks/skill-routing-playbook.md",
            ],
            source_ids=[
                "yale-film-analysis-guide",
                "bvr-script-supervisor-berufsbild",
                "filmaster",
                "camera-artist",
            ],
            expected_skill_object_ids=["dc-master-skill-object"],
            expected_search_paths=[
                "10_Skills/dc-master.md",
                "10_Skills/dc-master-skill-object.md",
                "30_Production_Frameworks/continuity-tracking-map.md",
            ],
            do_not_infer="Do Not Infer that dc-master is the runtime router; it remains a workshop layer until an explicit patch gate changes.",
        ),
        packet(
            packet_id="shot-contract-router",
            query="project diagnosis visible change shot contract film language next handoff",
            primary_skill="cinematic-director",
            secondary_skills=["dc-master", "yu-seedance-director"],
            routing_reason="Use when the blocker is shot existence, visible change, film-language choice, or next skill handoff.",
            required_inputs=["project_context", "current_scene_or_shot", "accepted_observed_end_state_optional"],
            output_contract=[
                "project_diagnosis_card",
                "shot_contract",
                "visible_change_required",
                "next_skill_handoff",
            ],
            evidence_paths=[
                "10_Skills/cinematic-director-skill-object.md",
                "10_Skills/cinematic-director.md",
                "30_Production_Frameworks/shot-contract-field-dictionary.md",
                "30_Production_Frameworks/skill-routing-playbook.md",
            ],
            source_ids=[
                "seedance-20-arxiv-model-card",
                "yale-film-analysis-guide",
                "camera-artist",
            ],
            expected_skill_object_ids=["cinematic-director-skill-object"],
            expected_search_paths=[
                "30_Production_Frameworks/shot-contract-field-dictionary.md",
                "10_Skills/cinematic-director-skill-object.md",
                "10_Skills/cinematic-director.md",
            ],
            do_not_infer="Do Not Infer provider execution payloads from director diagnosis; route platform facts through source-gated operators.",
        ),
        packet(
            packet_id="photographic-realism-qc",
            query="oily skin waxy skin unmotivated gloss floating light one variable retake",
            primary_skill="cinematic-deoil",
            secondary_skills=["cinematic-director", "yu-seedance-director"],
            routing_reason="Use when the failure is light-source motivation, skin texture, gloss, or one-variable visual retake repair.",
            required_inputs=["current_visual_description", "expected_light_sources", "generated_take_notes_optional"],
            output_contract=[
                "lighting_source_map",
                "photographic_realism_qc",
                "retake_verdict_delta",
                "one_variable_repair",
            ],
            evidence_paths=[
                "10_Skills/cinematic-deoil-skill-object.md",
                "10_Skills/cinematic-deoil.md",
                "30_Production_Frameworks/film-craft-qc-checklist.md",
                "30_Production_Frameworks/retake-qc-taxonomy.md",
            ],
            source_ids=[
                "asc-about",
                "yale-film-analysis-guide",
                "cinetechbench",
            ],
            expected_skill_object_ids=["cinematic-deoil-skill-object"],
            expected_search_paths=[
                "30_Production_Frameworks/retake-qc-taxonomy.md",
                "10_Skills/cinematic-deoil-skill-object.md",
                "10_Skills/cinematic-deoil.md",
            ],
            do_not_infer="Do Not Infer that all wetness or shine is wrong; preserve physically motivated rain, sweat, tears, makeup, and practical light.",
        ),
        packet(
            packet_id="seedance-current-clip",
            query="seedance current clip continuation reference role map observed end state retake prompt package",
            primary_skill="yu-seedance-director",
            secondary_skills=["cinematic-director", "cinematic-deoil"],
            routing_reason="Use after upstream director decisions are stable and the task is current-clip compilation, continuation, reference-role control, or retake packaging.",
            required_inputs=["current_clip_contract", "reference_role_map", "continuity_locks", "observed_end_state_optional"],
            output_contract=[
                "current_clip_contract",
                "seedance_prompt",
                "reference_role_map",
                "clip_state_update",
                "retake_delta_optional",
            ],
            evidence_paths=[
                "10_Skills/yu-seedance-director-skill-object.md",
                "10_Skills/yu-seedance-director.md",
                "20_Source_Registry/seedance-reference-index.md",
                "30_Production_Frameworks/reference-role-boundary-matrix.md",
                "30_Production_Frameworks/retake-qc-taxonomy.md",
            ],
            source_ids=[
                "emily2040-seedance-20",
                "bytedance-seedance-20-page",
                "seedance-20-arxiv-model-card",
            ],
            expected_skill_object_ids=["yu-seedance-director-skill-object"],
            expected_search_paths=[
                "20_Source_Registry/seedance-reference-index.md",
                "10_Skills/yu-seedance-director.md",
                "30_Production_Frameworks/reference-role-boundary-matrix.md",
            ],
            do_not_infer="Do Not Infer live model IDs, pricing, upload limits, or provider payloads from this packet.",
        ),
        packet(
            packet_id="blender-motion-previs",
            query="blender previs camera path timing blocking spatial layout reference video must not control identity style light",
            primary_skill="yu-seedance-director",
            secondary_skills=["cinematic-director"],
            routing_reason="Use when Blender or viewport reference material should constrain motion evidence without leaking identity, final style, lighting, or canon outcome.",
            required_inputs=["previs_reference", "camera_path", "blocking_intent", "reference_role_limits"],
            output_contract=[
                "previs_reference_contract",
                "controls",
                "must_not_control",
                "seedance_reference_role_handoff",
            ],
            evidence_paths=[
                "20_Source_Registry/blender-seedance-import.md",
                "20_Source_Registry/blender-case-index.md",
                "30_Production_Frameworks/motion-previs-gate.md",
                "30_Production_Frameworks/reference-role-boundary-matrix.md",
            ],
            source_ids=[
                "evolink-blender-seedance-workflow",
                "emily2040-seedance-20",
            ],
            expected_skill_object_ids=["yu-seedance-director-skill-object"],
            expected_search_paths=[
                "30_Production_Frameworks/motion-previs-gate.md",
                "20_Source_Registry/blender-case-index.md",
                "20_Source_Registry/blender-seedance-import.md",
            ],
            do_not_infer="Do Not Infer final identity, final style, final light, story outcome, or canon state from Blender blockout evidence.",
        ),
        packet(
            packet_id="acting-performance-microbeat",
            query="acting performance microbeat objective obstacle playable action body channel visible endpoint",
            primary_skill="cinematic-director",
            secondary_skills=["dc-master"],
            routing_reason="Use when a scene has emotion-only performance direction and needs playable action, obstacle, physical channel, and visible endpoint.",
            required_inputs=["scene_context", "character_objective", "obstacle", "visible_endpoint"],
            output_contract=[
                "given_circumstances",
                "objective",
                "obstacle",
                "playable_action",
                "body_channel",
                "visible_endpoint",
            ],
            evidence_paths=[
                "20_Source_Registry/performance-acting-core.md",
                "20_Source_Registry/acting-schools-core.md",
                "30_Production_Frameworks/acting-performance-to-prompt-map.md",
                "10_Skills/cinematic-director-skill-object.md",
            ],
            source_ids=[
                "lee-strasberg-method-acting",
                "stanislavski-system-overview",
                "meisner-technique-overview",
                "practical-aesthetics-overview",
            ],
            expected_skill_object_ids=["cinematic-director-skill-object"],
            expected_search_paths=[
                "20_Source_Registry/performance-acting-core.md",
                "30_Production_Frameworks/acting-performance-to-prompt-map.md",
                "20_Source_Registry/acting-schools-core.md",
            ],
            do_not_infer="Do Not Infer permission to prompt private trauma, unsafe emotional pressure, or invasive performer direction.",
        ),
        packet(
            packet_id="provider-source-fact-gate",
            query="seedance provider api model id upload limit pricing region source fact gate",
            primary_skill="yu-seedance-director",
            secondary_skills=["cinematic-director"],
            routing_reason="Use when a task needs volatile provider facts before execution; this packet keeps model-vs-surface claims source-dated and non-universal.",
            required_inputs=["provider_surface", "execution_intent", "checked_date_required"],
            output_contract=[
                "source_fact_gate",
                "provider_surface_scope",
                "do_not_infer",
                "handoff_to_seedance_2_operator",
            ],
            evidence_paths=[
                "50_Operations/source-refresh-execution-ledger.json",
                "50_Operations/source-refresh-handoff.json",
                "20_Source_Registry/ai-video-research-core.md",
                "30_Production_Frameworks/skill-routing-playbook.md",
                "50_Operations/source-to-skill-traceability.json",
            ],
            source_ids=[
                "runway-model-list",
                "bytedance-seedance-20-page",
                "seed20-general-model-card",
            ],
            expected_skill_object_ids=["yu-seedance-director-skill-object"],
            expected_search_paths=[
                "50_Operations/source-refresh-execution-ledger.json",
                "50_Operations/source-refresh-handoff.json",
                "20_Source_Registry/ai-video-research-core.md",
                "50_Operations/source-refresh-log.md",
            ],
            search_top_n=20,
            do_not_infer="Do Not Infer API status, model IDs, upload limits, pricing, regions, rights policy, or execution payloads beyond the active provider surface.",
        ),
        packet(
            packet_id="goal-objective-audit-gate",
            query="yu-seedance-director goal objective audit completion claim blocked OBJ-008 installed skill patch gate REG-010 REG-011 REG-012 skill-goal-objective-audit.json independent evidence gate closure board",
            primary_skill="yu-seedance-director",
            secondary_skills=["cinematic-director", "dc-master", "cinematic-deoil"],
            routing_reason="Use when the user asks whether the full Obsidian Skill KB goal can be declared complete, why completion is blocked, or which gate evidence remains missing.",
            required_inputs=["current_goal_objective", "gate_state", "requested_completion_claim_optional"],
            output_contract=[
                "goal_objective_audit",
                "clause_status_map",
                "completion_claim_blocker",
                "next_gate_evidence_needed",
            ],
            evidence_paths=[
                "50_Operations/skill-goal-objective-audit.json",
                "70_Guides/skill-goal-objective-audit.zh.md",
                "50_Operations/skill-gate-closure-board.json",
                "50_Operations/independent-evidence-gate.json",
                "50_Operations/human-decision-action-pack.json",
                "50_Operations/skill-readiness-audit.json",
            ],
            source_ids=[],
            expected_skill_object_ids=["yu-seedance-director-skill-object"],
            expected_search_paths=[
                "50_Operations/skill-goal-objective-audit.json",
                "70_Guides/skill-goal-objective-audit.zh.md",
                "50_Operations/skill-gate-closure-board.json",
                "50_Operations/independent-evidence-gate.json",
            ],
            search_top_n=12,
            do_not_infer="Do Not Infer completion from KB readiness, patch queues, or passing search fixtures; OBJ-008 remains blocked until installed-skill patch gates are explicitly unlocked.",
        ),
    ]


def build_packets() -> dict[str, object]:
    entries = build_packet_entries()
    return {
        "id": "ai-director-skill-invocation-packets",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "runtime_router_enabled": False,
        "policy": "Invocation packets are retrieval and handoff aids only; installed skill routing remains disabled until gate approval.",
        "packet_count": len(entries),
        "packets": entries,
    }


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def read_existing(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check Obsidian skill invocation packets."
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Fail if checked-in invocation packets differ from generated content.",
    )
    parser.add_argument(
        "--write",
        action="store_true",
        help="Rewrite invocation packets with generated content.",
    )
    args = parser.parse_args()

    generated = build_packets()

    if args.write:
        PACKETS_PATH.write_text(normalized_json(generated), encoding="utf-8")
        print(f"wrote {PACKETS_PATH.relative_to(KB)}")
        return 0

    if args.check:
        existing = read_existing(PACKETS_PATH)
        if existing != generated:
            print("skill invocation packets are out of date")
            print("run: python3 scripts/generate_obsidian_skill_invocation_packets.py --write")
            return 1
        print(f"skill invocation packets ok: {generated['packet_count']} packets")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
