from __future__ import annotations

import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
KB = ROOT / "docs" / "obsidian-skill-knowledge-base"

SKILL_OBJECT_FILES = [
    "10_Skills/dc-master-skill-object.md",
    "10_Skills/cinematic-director-skill-object.md",
    "10_Skills/cinematic-deoil-skill-object.md",
    "10_Skills/yu-seedance-director-skill-object.md",
]

REQUIRED_FILES = [
    "README.md",
    "00_Index.md",
    "10_Skills/dc-master.md",
    "10_Skills/cinematic-director.md",
    "10_Skills/cinematic-deoil.md",
    "10_Skills/yu-seedance-director.md",
    "10_Skills/dc-master-skill-object.md",
    "10_Skills/cinematic-director-skill-object.md",
    "10_Skills/cinematic-deoil-skill-object.md",
    "10_Skills/yu-seedance-director-skill-object.md",
    "10_Skills/skill-system-gap-map.md",
    "20_Source_Registry/source-registry.md",
    "20_Source_Registry/seedance-2.0-import.md",
    "20_Source_Registry/seedance-reference-index.md",
    "20_Source_Registry/blender-seedance-import.md",
    "20_Source_Registry/blender-case-index.md",
    "20_Source_Registry/blender-official-tooling-core.md",
    "20_Source_Registry/film-studies-core.md",
    "20_Source_Registry/directing-screenwriting-core.md",
    "20_Source_Registry/cinematography-core.md",
    "20_Source_Registry/editing-continuity-core.md",
    "20_Source_Registry/script-supervision-continuity-core.md",
    "20_Source_Registry/blocking-staging-core.md",
    "20_Source_Registry/color-management-delivery-core.md",
    "20_Source_Registry/sound-design-core.md",
    "20_Source_Registry/production-design-core.md",
    "20_Source_Registry/performance-acting-core.md",
    "20_Source_Registry/acting-schools-core.md",
    "20_Source_Registry/performance-consent-safety-core.md",
    "20_Source_Registry/rights-provenance-authorization-core.md",
    "20_Source_Registry/film-production-professional-standards.md",
    "20_Source_Registry/stunt-action-safety-core.md",
    "20_Source_Registry/ai-video-research-core.md",
    "30_Production_Frameworks/ai-video-os-protocol-map.md",
    "30_Production_Frameworks/script-to-shot-breakdown-map.md",
    "30_Production_Frameworks/motion-previs-gate.md",
    "30_Production_Frameworks/blender-previs-tooling-map.md",
    "30_Production_Frameworks/acting-performance-to-prompt-map.md",
    "30_Production_Frameworks/cinematography-to-prompt-map.md",
    "30_Production_Frameworks/editing-sound-continuity-map.md",
    "30_Production_Frameworks/production-design-to-prompt-map.md",
    "30_Production_Frameworks/continuity-tracking-map.md",
    "30_Production_Frameworks/blocking-performance-camera-map.md",
    "30_Production_Frameworks/action-safety-to-prompt-map.md",
    "30_Production_Frameworks/performance-consent-to-prompt-map.md",
    "30_Production_Frameworks/color-pipeline-delivery-map.md",
    "30_Production_Frameworks/film-craft-qc-checklist.md",
    "30_Production_Frameworks/reference-role-boundary-matrix.md",
    "30_Production_Frameworks/rights-clearance-reference-map.md",
    "30_Production_Frameworks/shot-contract-field-dictionary.md",
    "30_Production_Frameworks/retake-qc-taxonomy.md",
    "30_Production_Frameworks/skill-routing-playbook.md",
    "40_Patch_Queue/skill-patch-queue.md",
    "40_Patch_Queue/minimal-patch-scope-proposal.md",
    "60_Examples/skill-example-library.md",
    "60_Examples/skill-template-library.md",
    "70_Guides/skill-operator-guide.zh.md",
    "70_Guides/skill-query-aliases.zh.md",
    "70_Guides/chinese-environment-strengthening.zh.md",
    "70_Guides/independent-evidence-gate.zh.md",
    "70_Guides/independent-missing-output-action-pack.zh.md",
    "70_Guides/human-decision-action-pack.zh.md",
    "70_Guides/skill-gate-closure-board.zh.md",
    "70_Guides/skill-gate-execution-handoff.zh.md",
    "70_Guides/skill-post-gate-patch-plan.zh.md",
    "70_Guides/skill-goal-objective-audit.zh.md",
    "70_Guides/skill-app-query-roundtrip.zh.md",
    "70_Guides/skill-patch-preview.zh.md",
    "70_Guides/skill-release-bundle.zh.md",
    "70_Guides/skill-evaluation-scenarios.zh.md",
    "70_Guides/source-currentness-gate.zh.md",
    "70_Guides/source-to-skill-traceability.zh.md",
    "70_Guides/source-refresh-handoff.zh.md",
    "70_Guides/source-refresh-execution-ledger.zh.md",
    "70_Guides/source-coverage-audit.zh.md",
    "70_Guides/craft-term-registry.zh.md",
    "70_Guides/performance-translation-gate.zh.md",
    "70_Guides/source-claim-registry.zh.md",
    "70_Guides/source-claim-routing.zh.md",
    "50_Operations/source-cache-policy.md",
    "50_Operations/external-source-manifest.md",
    "50_Operations/external-source-inventory.json",
    "50_Operations/source-bibliography.json",
    "50_Operations/source-coverage-audit.json",
    "50_Operations/source-currentness-registry.json",
    "50_Operations/source-refresh-handoff.json",
    "50_Operations/source-refresh-execution-ledger.json",
    "50_Operations/craft-term-registry.json",
    "50_Operations/performance-translation-gate.json",
    "50_Operations/source-claim-registry.json",
    "50_Operations/source-claim-routing-fixtures.json",
    "50_Operations/independent-evidence-gate.json",
    "50_Operations/independent-missing-output-action-pack.json",
    "50_Operations/human-decision-action-pack.json",
    "50_Operations/skill-gate-closure-board.json",
    "50_Operations/skill-gate-execution-handoff.json",
    "50_Operations/source-to-skill-traceability.json",
    "50_Operations/source-cache-rebuild.md",
    "50_Operations/source-refresh-log.md",
    "50_Operations/obsidian-frontmatter-schema.md",
    "50_Operations/skill-frontmatter-schema.json",
    "50_Operations/skill-object-note-template.md",
    "50_Operations/skill-knowledge-coverage-matrix.md",
    "50_Operations/skill-goal-objective-audit.json",
    "50_Operations/skill-readiness-audit.json",
    "50_Operations/skill-optimization-registry.json",
    "50_Operations/skill-patch-preview-registry.json",
    "50_Operations/skill-post-gate-patch-plan.json",
    "50_Operations/skill-release-bundle.json",
    "50_Operations/skill-evaluation-scenarios.json",
    "50_Operations/skill-object-registry.json",
    "50_Operations/skill-object-routing-fixtures.json",
    "50_Operations/skill-invocation-packets.json",
    "50_Operations/skill-query-aliases.json",
    "50_Operations/skill-app-query-roundtrip-fixtures.json",
    "50_Operations/skill-example-registry.json",
    "50_Operations/skill-template-registry.json",
    "50_Operations/skill-knowledge-manifest.json",
    "50_Operations/skill-search-index.json",
    "50_Operations/skill-search-fixtures.json",
    "50_Operations/skill-link-report.json",
    "50_Operations/skill-sync-snapshot.json",
    "50_Operations/skill-app-import-manifest.json",
    "50_Operations/skill-app-load-smoke-report.json",
]

SEARCHABLE_JSON_FILES = {
    "50_Operations/human-decision-action-pack.json",
    "50_Operations/independent-evidence-gate.json",
    "50_Operations/independent-missing-output-action-pack.json",
    "50_Operations/skill-app-import-manifest.json",
    "50_Operations/skill-goal-objective-audit.json",
    "50_Operations/skill-invocation-packets.json",
    "50_Operations/skill-readiness-audit.json",
    "50_Operations/skill-gate-closure-board.json",
    "50_Operations/skill-gate-execution-handoff.json",
    "50_Operations/skill-post-gate-patch-plan.json",
    "50_Operations/source-bibliography.json",
    "50_Operations/source-coverage-audit.json",
    "50_Operations/source-to-skill-traceability.json",
    "50_Operations/source-refresh-handoff.json",
    "50_Operations/source-refresh-execution-ledger.json",
    "50_Operations/performance-translation-gate.json",
}

REQUIRED_STRINGS = {
    "README.md": [
        "AI Director Skill Knowledge Base",
        "obsidian skill knowledge base ok: 124 files",
        "Independent Evidence Gate",
        "Independent Missing Output Action Pack",
        "Human Decision Action Pack",
        "Skill Gate Closure Board",
        "Gate Execution Handoff",
        "Post-Gate Patch Plan",
        "Source Refresh Handoff",
        "Source Refresh Execution Ledger",
        "Source Coverage Audit",
        "Source To Skill Traceability",
        "资料到 Skill 证据链",
        "Performance Translation Gate",
        "python3 scripts/generate_obsidian_source_refresh_handoff.py --write",
        "python3 scripts/generate_obsidian_source_refresh_handoff.py --check",
        "python3 scripts/validate_obsidian_source_refresh_handoff.py",
        "python3 scripts/generate_obsidian_source_refresh_execution_ledger.py --write",
        "python3 scripts/generate_obsidian_source_refresh_execution_ledger.py --check",
        "python3 scripts/validate_obsidian_source_refresh_execution_ledger.py",
        "python3 scripts/generate_obsidian_skill_gate_execution_handoff.py --write",
        "python3 scripts/generate_obsidian_skill_gate_execution_handoff.py --check",
        "python3 scripts/validate_obsidian_skill_gate_execution_handoff.py",
        "python3 scripts/generate_obsidian_skill_post_gate_patch_plan.py --write",
        "python3 scripts/generate_obsidian_skill_post_gate_patch_plan.py --check",
        "python3 scripts/validate_obsidian_skill_post_gate_patch_plan.py",
        "python3 scripts/generate_obsidian_skill_gate_closure_board.py --write",
        "python3 scripts/generate_obsidian_skill_gate_closure_board.py --check",
        "python3 scripts/validate_obsidian_skill_gate_closure_board.py",
        "python3 scripts/generate_obsidian_human_decision_action_pack.py --write",
        "python3 scripts/generate_obsidian_human_decision_action_pack.py --check",
        "python3 scripts/validate_obsidian_human_decision_action_pack.py",
        "python3 scripts/generate_obsidian_independent_missing_output_action_pack.py --write",
        "python3 scripts/generate_obsidian_independent_missing_output_action_pack.py --check",
        "python3 scripts/validate_obsidian_independent_missing_output_action_pack.py",
        "python3 scripts/generate_obsidian_source_coverage_audit.py --write",
        "python3 scripts/generate_obsidian_source_coverage_audit.py --check",
        "python3 scripts/validate_obsidian_source_coverage_audit.py",
        "python3 scripts/generate_obsidian_source_to_skill_traceability.py --write",
        "python3 scripts/generate_obsidian_source_to_skill_traceability.py --check",
        "python3 scripts/validate_obsidian_source_to_skill_traceability.py",
        "python3 scripts/generate_obsidian_performance_translation_gate.py --write",
        "python3 scripts/generate_obsidian_performance_translation_gate.py --check",
        "python3 scripts/validate_obsidian_performance_translation_gate.py",
        "python3 scripts/generate_obsidian_independent_evidence_gate.py --write",
        "python3 scripts/generate_obsidian_independent_evidence_gate.py --check",
        "python3 scripts/validate_obsidian_independent_evidence_gate.py",
        "skill_patch_allowed = False",
    ],
    "00_Index.md": [
        "skill_patch_allowed = False",
        "Project Diagnosis Card",
        "Skill Template Library",
        "中文操作指南",
        "中文触发词",
        "目标审计",
        "Skill Goal Objective Audit",
        "Skill Release Bundle",
        "Skill Evaluation Scenarios",
        "Source Currentness Registry",
        "Source To Skill Traceability",
        "Craft Term Registry",
        "Source Claim Registry",
        "Source Claim Routing",
        "Performance Translation Gate",
        "表演翻译门禁",
        "Source Refresh Handoff",
        "Source Refresh Execution Ledger",
        "资料刷新交接包",
        "资料刷新执行台账",
        "资料到 Skill 证据链",
        "Independent Missing Output Action Pack",
        "Human Decision Action Pack",
        "Skill Gate Closure Board",
        "剩余门禁闭环板",
        "Gate Execution Handoff",
        "门禁执行交接包",
        "Post-Gate Patch Plan",
        "门禁后最小 patch 计划",
    ],
    "20_Source_Registry/source-registry.md": [
        "e5d1a4972eba7d82ccf482970d6ef14083f77a17",
        "11afd4e945fef3a0b368d9c5b5d3756f8f7217c7",
        "EBU R 128",
        "Art Directors Guild",
        "Costume Designers Guild",
        "DGA Craft",
        "Nicholl Scoring Rubric",
        "BVR Script Supervisor",
        "Yale Mise-en-scene Space",
        "Moving Actors Filming Planning",
        "Before the Shutter",
        "Blender Manual Cameras",
        "Blender Manual Keyframes",
        "Blender Python API Camera",
        "ACES Metadata File",
        "Common LUT Format",
        "OpenColorIO",
        "US Copyright Office AI Initiative",
        "USCO AI Registration Guidance",
        "USCO AI Digital Replicas Report",
        "Creative Commons Licenses",
        "Contract Services Safety Bulletins",
    ],
    "20_Source_Registry/seedance-reference-index.md": [
        "sequence-project-state",
        "retake-protocol",
        "Do Not Import",
    ],
    "20_Source_Registry/blender-case-index.md": [
        "Cloth Physics Stress Test",
        "prompt reinforcement",
    ],
    "20_Source_Registry/blender-official-tooling-core.md": [
        "Blender Official Tooling Core",
        "blender_previs_tool_boundary",
        "blender-manual-cameras",
        "blender-manual-keyframes",
        "blender-python-api-camera",
        "provider_capability_not_inferred",
        "requires_seedance_source_gate_for_execution",
        "Do Not Infer",
    ],
    "20_Source_Registry/directing-screenwriting-core.md": [
        "script_analysis_contract",
        "story_engine",
        "director_intent",
        "DGA Craft",
        "Nicholl Scoring Rubric",
    ],
    "20_Source_Registry/cinematography-core.md": [
        "CineTechBench",
        "shot scale, shot angle, composition, camera movement, lighting, color, and focal length",
    ],
    "20_Source_Registry/editing-continuity-core.md": [
        "eyeline_match",
        "match_on_action",
        "American Cinema Editors",
    ],
    "20_Source_Registry/script-supervision-continuity-core.md": [
        "continuity_supervision_contract",
        "screen_direction_lock",
        "eyeline_lock",
        "prop_state_continuity",
        "wardrobe_makeup_continuity",
        "BVR Script Supervisor",
    ],
    "20_Source_Registry/blocking-staging-core.md": [
        "blocking_contract",
        "staging_depth_plan",
        "actor_path",
        "movement_cue",
        "camera_actor_coordination",
        "Yale Mise-en-scene Space",
    ],
    "20_Source_Registry/color-management-delivery-core.md": [
        "color_pipeline_contract",
        "show_look_note",
        "input_transform_evidence",
        "look_transform_evidence",
        "output_transform_boundary",
        "ACES Metadata File",
        "Common LUT Format",
        "OpenColorIO",
    ],
    "20_Source_Registry/sound-design-core.md": [
        "synchronous_sound",
        "sound_bridge",
        "diegetic_source",
        "Cinema Audio Society",
        "EBU R 128",
        "loudness",
    ],
    "20_Source_Registry/production-design-core.md": [
        "production_design_contract",
        "set_geography",
        "prop_continuity",
        "costume_continuity",
        "Art Directors Guild",
        "Costume Designers Guild",
    ],
    "20_Source_Registry/performance-acting-core.md": [
        "Technique Translation Matrix",
        "Do not prompt private trauma",
        "Neighborhood Playhouse",
        "Atlantic Acting School",
        "MICHA",
    ],
    "20_Source_Registry/acting-schools-core.md": [
        "Meisner",
        "Practical Aesthetics",
        "Prompt-Safe Translation",
        "https://www.neighborhoodplayhouse.org/",
        "https://atlanticactingschool.org/",
        "https://www.michaelchekhov.org/",
    ],
    "20_Source_Registry/performance-consent-safety-core.md": [
        "Performance Consent Safety Core",
        "performance_consent_boundary",
        "simulated_screen_intimacy_only",
        "real_performer_consent_not_inferred",
        "Intimacy On Set Guidelines",
        "SAG-AFTRA Standards",
        "Do Not Infer",
    ],
    "20_Source_Registry/rights-provenance-authorization-core.md": [
        "rights_clearance_contract",
        "provenance_record",
        "authorization_state",
        "license_terms",
        "human_authorship_claim",
        "ai_generated_material_disclosure",
        "digital_replica_risk",
        "derivative_work_risk",
        "Creative Commons Licenses",
        "not legal advice",
    ],
    "20_Source_Registry/film-production-professional-standards.md": [
        "NO FAKES Act of 2025",
        "AI Likeness Boundary",
        "rights_clearance_contract",
        "ACES",
        "color management",
        "color_pipeline_contract",
        "OpenColorIO",
        "EBU R 128",
        "Action Safety Boundary",
        "not legal advice",
    ],
    "20_Source_Registry/stunt-action-safety-core.md": [
        "Action Safety Boundary",
        "Contract Services Safety Bulletins",
        "stunts",
        "specialized activities",
        "long/successive takes",
        "action_safety_boundary",
        "safety_boundary",
        "Do Not Infer",
        "not legal advice",
        "stunt coordinator",
    ],
    "20_Source_Registry/ai-video-research-core.md": [
        "CineTechBench",
        "FilMaster",
        "Camera Artist",
        "AV-Phys Bench",
        "Seed2.0 Model Card",
        "Do Not Infer",
    ],
    "30_Production_Frameworks/ai-video-os-protocol-map.md": [
        "Project Diagnosis Card",
        "shot_existence_test",
        "script_analysis_contract",
    ],
    "30_Production_Frameworks/script-to-shot-breakdown-map.md": [
        "script_analysis_contract",
        "scene_to_beat_to_shot",
        "shot_existence_test",
        "must_not_infer",
    ],
    "30_Production_Frameworks/acting-performance-to-prompt-map.md": [
        "Acting Technique Translation",
        "Professional Boundary",
        "Source-Backed Translation Rules",
        "blocking_contract",
    ],
    "30_Production_Frameworks/cinematography-to-prompt-map.md": [
        "camera_contract",
        "dramatic_justification",
        "camera_actor_coordination",
        "color_pipeline_contract",
        "color_pipeline_boundary",
    ],
    "30_Production_Frameworks/editing-sound-continuity-map.md": [
        "edit_handoff",
        "sync_only_sound_policy",
        "delivery_audio_boundary",
    ],
    "30_Production_Frameworks/production-design-to-prompt-map.md": [
        "mise_en_scene_contract",
        "set_geography",
        "prop_state",
        "costume_state",
        "must_not_infer",
    ],
    "30_Production_Frameworks/continuity-tracking-map.md": [
        "continuity_supervision_contract",
        "screen_direction_lock",
        "eyeline_lock",
        "movement_cue",
        "prop_state_continuity",
        "wardrobe_makeup_continuity",
        "accepted_state_authority",
    ],
    "30_Production_Frameworks/blocking-performance-camera-map.md": [
        "blocking_contract",
        "staging_depth_plan",
        "actor_path",
        "movement_cue",
        "camera_actor_coordination",
        "occlusion_risk",
    ],
    "30_Production_Frameworks/action-safety-to-prompt-map.md": [
        "Action Safety To Prompt Map",
        "action_safety_boundary",
        "safety_boundary",
        "simulated_action_only",
        "real_performer_instruction_blocked",
        "falls",
        "fight",
        "weapons",
        "long/successive takes",
        "Do Not Infer",
    ],
    "30_Production_Frameworks/performance-consent-to-prompt-map.md": [
        "Performance Consent To Prompt Map",
        "performance_consent_boundary",
        "simulated_screen_intimacy_only",
        "real_performer_consent_not_inferred",
        "intimacy",
        "nudity",
        "kissing",
        "simulated sex",
        "Do Not Infer",
    ],
    "30_Production_Frameworks/color-pipeline-delivery-map.md": [
        "color_pipeline_contract",
        "show_look_note",
        "viewing_pipeline_evidence",
        "output_transform_boundary",
        "delivery_qc_evidence",
        "prompt_safe_color_intent",
    ],
    "30_Production_Frameworks/film-craft-qc-checklist.md": [
        "craft_qc_verdict",
        "source_fact_gate",
        "color pipeline",
        "color_pipeline_contract",
        "production design",
        "blocking and staging",
        "action safety boundary",
    ],
    "30_Production_Frameworks/motion-previs-gate.md": [
        "must_not_control",
        "identity",
        "final_style",
        "blender_previs_tool_boundary",
        "provider_capability_not_inferred",
    ],
    "30_Production_Frameworks/blender-previs-tooling-map.md": [
        "Blender Previs Tooling Map",
        "previs_reference_contract",
        "blender_previs_tool_boundary",
        "provider_capability_not_inferred",
        "requires_seedance_source_gate_for_execution",
        "Do Not Infer",
    ],
    "30_Production_Frameworks/reference-role-boundary-matrix.md": [
        "authorization_state",
        "Blender blockout",
        "real-person likeness reference",
        "digital replica",
        "production design board",
        "rights_clearance_contract",
    ],
    "30_Production_Frameworks/rights-clearance-reference-map.md": [
        "rights_clearance_contract",
        "provenance_record",
        "authorization_state",
        "license_terms",
        "digital_replica_risk",
        "ai_generated_material_disclosure",
        "human_authorship_claim",
        "derivative_work_risk",
        "public_domain_or_open_license_boundary",
    ],
    "30_Production_Frameworks/shot-contract-field-dictionary.md": [
        "observed_end_state",
        "continuity_supervision_contract",
        "blocking_contract",
        "rights_clearance_contract",
        "screen_direction_lock",
        "eyeline_lock",
        "camera_actor_coordination",
        "reserved_for_later",
    ],
    "30_Production_Frameworks/retake-qc-taxonomy.md": [
        "retake_one_variable",
        "continuity_exception",
        "accepted_state_authority",
        "canon_unchanged",
    ],
    "30_Production_Frameworks/skill-routing-playbook.md": [
        "seedance-2-operator",
        "Motion Previs Gate",
        "Blocking Performance Camera Map",
        "Color Pipeline Delivery Map",
        "Rights Clearance Reference Map",
    ],
    "40_Patch_Queue/skill-patch-queue.md": ["REG-010", "REG-011", "REG-012"],
    "50_Operations/source-cache-policy.md": [
        "538M",
        "Do not blindly commit full external caches",
    ],
    "50_Operations/external-source-manifest.md": [
        "e5d1a4972eba7d82ccf482970d6ef14083f77a17",
        "11afd4e945fef3a0b368d9c5b5d3756f8f7217c7",
        "text-only manifest",
    ],
    "50_Operations/external-source-inventory.json": [
        "ai-director-external-source-inventory",
        "Emily2040/seedance-2.0",
        "Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases",
        "e5d1a4972eba7d82ccf482970d6ef14083f77a17",
        "11afd4e945fef3a0b368d9c5b5d3756f8f7217c7",
    ],
    "50_Operations/source-bibliography.json": [
        "ai-director-source-bibliography",
        "yale-film-analysis-guide",
        "lee-strasberg-method-acting",
        "camera-artist",
        "seed20-general-model-card",
        "no-fakes-act-2025",
        "aces-color-management-docs",
        "smpte-aces-standards-suite",
        "cinema-audio-society-about",
        "ebu-r128-loudness",
        "art-directors-guild-production-design",
        "costume-designers-guild-costume-design",
        "dga-craft-directing",
        "academy-nicholl-scoring-rubric",
        "bvr-script-supervisor-berufsbild",
        "yale-mise-en-scene-space",
        "multi-robot-moving-actors-filming",
        "before-the-shutter-3d-portrait-planning",
        "aces-amf-specification",
        "aces-common-lut-format",
        "aces-output-transform-structure",
        "opencolorio-color-management",
        "usco-ai-initiative-page",
        "usco-ai-registration-guidance",
        "usco-ai-digital-replicas-report",
        "usco-ai-copyrightability-report",
        "usco-ai-training-report",
        "usco-derivative-works-circular-14",
        "creative-commons-licenses",
        "csatf-safety-bulletins",
        "blender-manual-cameras",
        "blender-manual-keyframes",
        "blender-python-api-camera",
    ],
    "50_Operations/source-coverage-audit.json": [
        "ai-director-source-coverage-audit",
        "covered_with_source_dated_gates",
        "seedance_provider_and_research",
        "blender_motion_previs_workflow",
        "blender_official_tooling",
        "film_studies_language",
        "professional_acting",
        "rights_provenance_and_authorization",
        "ai_video_research_and_benchmarks",
        "stunt_action_safety",
        "Do Not Infer",
        "skill_patch_allowed",
        "runtime_router_enabled",
    ],
    "50_Operations/source-currentness-registry.json": [
        "ai-director-source-currentness-registry",
        "source_dated_refresh_gate_v1",
        "volatile_provider_execution",
        "repo_workflow_cache",
        "policy_and_rights_watch",
        "stable_craft_reference",
        "Do Not Infer",
        "source-dated",
        "seedance-2-operator",
        "bytedance-seedance-20-page",
        "runway-model-list",
        "csatf-safety-bulletins",
        "blocks_execution_without_refresh",
        "skill_patch_allowed = False",
        "REG-010",
        "REG-011",
        "REG-012",
        "REG-001",
        "REG-009",
    ],
    "50_Operations/craft-term-registry.json": [
        "ai-director-craft-term-registry",
        "source_backed_prompt_safe_translation_v1",
        "prompt_safe_translation",
        "source-dated",
        "Do Not Infer",
        "mise_en_scene",
        "given_circumstances",
        "lighting_source_map",
        "reference_role_boundary",
        "source_fact_gate",
        "retake_one_variable",
        "blender_previs_tool_boundary",
        "action_safety_boundary",
        "skill_patch_allowed = False",
        "runtime_router_enabled",
    ],
    "50_Operations/performance-translation-gate.json": [
        "ai-director-performance-translation-gate",
        "performance_translation_gate_read_only",
        "source-dated",
        "prompt_safe_translation",
        "Do Not Infer",
        "private trauma",
        "emotion-only",
        "given_circumstances_to_visible_pressure",
        "objective_obstacle_to_playable_action",
        "partner_trigger_to_reaction_microbeat",
        "inner_life_to_fictional_visible_behavior",
        "psychophysical_impulse_to_body_channel",
        "acting_as_mise_en_scene_screen_behavior",
        "external_world_to_social_behavior",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
    ],
    "50_Operations/source-claim-registry.json": [
        "ai-director-source-claim-registry",
        "source_dated_claim_boundary_v1",
        "source-dated",
        "prompt_safe_translation",
        "Do Not Infer",
        "seedance-2-operator",
        "CLAIM-SEEDANCE-PROVIDER-SURFACE-VOLATILE",
        "CLAIM-BLENDER-PREVIS-MOTION-ONLY",
        "CLAIM-BLENDER-OFFICIAL-TOOLING-NOT-PROVIDER-CAPABILITY",
        "CLAIM-ACTING-TO-VISIBLE-BEHAVIOR",
        "CLAIM-RIGHTS-BEFORE-REFERENCE-ROLES",
        "CLAIM-ACTION-SAFETY-IS-NOT-PROMPT-PERMISSION",
        "CLAIM-SOURCE-REFRESH-BEFORE-PATCH",
        "CLAIM-SOURCE-REFRESH-LEDGER-NOT-COMPLETION",
        "CLAIM-GITHUB-WORKFLOW-NOT-OFFICIAL-CONTRACT",
        "skill_patch_allowed = False",
        "runtime_router_enabled",
    ],
    "50_Operations/source-claim-routing-fixtures.json": [
        "ai-director-source-claim-routing-fixtures",
        "SCR-SEEDANCE-PROVIDER-CURRENTNESS",
        "SCR-BLENDER-PREVIS-BOUNDARY",
        "SCR-ZH-BLENDER-OFFICIAL-TOOLING-BOUNDARY",
        "SCR-ACTING-VISIBLE-BEHAVIOR",
        "SCR-LIGHTING-DEOIL-QC",
        "SCR-RIGHTS-REFERENCE-PRECHECK",
        "SCR-RETAKE-ONE-VARIABLE",
        "SCR-ZH-ACTION-SAFETY-BOUNDARY",
        "SCR-ZH-GITHUB-REPO-CACHE-CURRENTNESS",
        "SCR-ZH-SOURCE-REFRESH-EXECUTION-LEDGER-NOT-COMPLETION",
        "source-dated",
        "Do Not Infer",
        "skill_patch_allowed = False",
        "runtime_router_enabled",
    ],
    "50_Operations/independent-evidence-gate.json": [
        "ai-director-independent-evidence-gate",
        "REG-010",
        "REG-011",
        "REG-012",
        "can_apply_installed_skill_patch_now",
        "skill_patch_allowed = False",
        "runtime_router_enabled",
    ],
    "50_Operations/independent-missing-output-action-pack.json": [
        "ai-director-independent-missing-output-action-pack",
        "waiting_for_missing_independent_outputs",
        "REG-010",
        "REG-011",
        "REG-012",
        "send_dispatch_to_independent_agent",
        "capture_first",
        "direct_result_write_allowed",
        "no direct writes into independent-results",
        "python3 scripts/import_independent_capture_outputs.py",
        "python3 scripts/validate_ifthen_s005_independent_results.py --require-all",
        "skill_patch_allowed",
        "runtime_router_enabled",
    ],
    "50_Operations/human-decision-action-pack.json": [
        "ai-director-human-decision-action-pack",
        "awaiting_human_director_decisions",
        "REG-001",
        "REG-009",
        "record_skill_gap",
        "promote_as_skill_evidence",
        "prepare_human_decision_preview",
        "decision_ledger_apply_allowed",
        "no decision ledger write",
        "no direct skill patch",
        "python3 scripts/generate_director_goal_human_decision_request.py",
        "python3 scripts/validate_director_goal_human_decision_request.py",
        "skill_patch_allowed",
        "runtime_router_enabled",
    ],
    "50_Operations/source-to-skill-traceability.json": [
        "ai-director-source-to-skill-traceability",
        "source-dated",
        "Do Not Infer",
        "cinematic-director",
        "yu-seedance-director",
        "cinematic-deoil",
        "dc-master",
        "PQ-005",
        "no-fakes-act-2025",
        "aces-color-management-docs",
        "smpte-aces-standards-suite",
        "aces-amf-specification",
        "aces-common-lut-format",
        "aces-output-transform-structure",
        "opencolorio-color-management",
        "usco-ai-initiative-page",
        "usco-ai-registration-guidance",
        "usco-ai-digital-replicas-report",
        "usco-ai-copyrightability-report",
        "usco-ai-training-report",
        "usco-derivative-works-circular-14",
        "creative-commons-licenses",
        "cinema-audio-society-about",
        "ebu-r128-loudness",
        "art-directors-guild-production-design",
        "costume-designers-guild-costume-design",
        "dga-craft-directing",
        "academy-nicholl-scoring-rubric",
        "csatf-safety-bulletins",
    ],
    "50_Operations/source-cache-rebuild.md": [
        "git clone --depth 1",
        "external-sources/seedance-2.0",
        "external-sources/awesome-blender-seedance-workflow-usecases",
    ],
    "50_Operations/source-refresh-log.md": [
        "checked: 2026-07-06",
        "Runway model list",
        "Camera Artist",
        "Seed2.0 Model Card",
        "AV-Phys Bench",
        "NO FAKES Act of 2025",
        "ACES Documentation",
        "SMPTE ACES Standards",
        "Cinema Audio Society",
        "EBU R 128",
        "Art Directors Guild",
        "Costume Designers Guild",
        "DGA Craft",
        "Nicholl Scoring Rubric",
        "BVR Script Supervisor",
        "Yale Mise-en-scene Space",
        "Moving Actors Filming Planning",
        "Before the Shutter",
        "ACES Metadata File",
        "Common LUT Format",
        "ACES Output Transform Structure",
        "OpenColorIO",
        "USCO AI Registration Guidance",
        "USCO AI Digital Replicas Report",
        "Creative Commons Licenses",
        "Contract Services Safety Bulletins",
        "Blender Manual Cameras",
        "Blender Manual Keyframes",
        "Blender Python API Camera",
        "pending_live_refresh",
        "current web tool did not return page content",
        "Do Not Infer",
    ],
    "50_Operations/source-refresh-handoff.json": [
        "ai-director-source-refresh-handoff",
        "source_refresh_handoff_read_only",
        "volatile_provider_execution",
        "repo_workflow_cache",
        "policy_and_rights_watch",
        "stable_craft_reference",
        "Do Not Infer",
        "Emily2040/seedance-2.0",
        "Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
    ],
    "50_Operations/source-refresh-execution-ledger.json": [
        "ai-director-source-refresh-execution-ledger",
        "sampled_source_refresh_execution_read_only",
        "source_refresh_completed_all",
        "volatile_provider_execution",
        "repo_workflow_cache",
        "policy_and_rights_watch",
        "stable_craft_reference",
        "ByteDance Seedance 2.0 page",
        "Emily2040/seedance-2.0",
        "Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases",
        "NO FAKES Act of 2025",
        "US Copyright Office AI Initiative",
        "Yale Film Analysis Guide",
        "Lee Strasberg Method Acting",
        "Do Not Infer",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
        "completion_claim_allowed = false",
    ],
    "50_Operations/obsidian-frontmatter-schema.md": [
        "id",
        "name",
        "owner_skill",
        "source_status",
        "app_sync",
        "skill_object_v1",
        "applicable_input",
        "quality_criteria",
        "60_Examples/skill-template-library",
        "TPL-CIN-SHOT-CONTRACT",
        "50_Operations/skill-object-note-template.md",
        "50_Operations/skill-frontmatter-schema.json",
    ],
    "50_Operations/skill-frontmatter-schema.json": [
        "ai-director-skill-frontmatter-schema",
        "skill_object_v1",
        "required_fields",
        "applicable_input",
        "input_requirements",
        "analysis_method",
        "prompt_template",
        "quality_criteria",
        "good_examples",
        "bad_examples",
        "expose_to_skill_router",
        "requires_gate",
        "skill_patch_allowed = False",
    ],
    "50_Operations/skill-object-note-template.md": [
        "skill_object_v1",
        "applicable_input",
        "analysis_method",
        "quality_criteria",
        "60_Examples/skill-example-library",
        "60_Examples/skill-template-library",
        "human-editable",
        "machine-readable",
    ],
    "50_Operations/skill-knowledge-coverage-matrix.md": [
        "Goal Requirement Matrix",
        "Chinese operator guide",
        "examples and anti-examples",
        "output templates",
        "Skill Example Library",
        "Skill Template Library",
        "Skill Query Aliases",
        "Skill Goal Objective Audit",
        "professional acting",
        "production design",
        "directing and screenwriting",
        "blocking and staging",
        "color management and delivery",
        "rights, provenance, and authorization",
        "Remaining Non-KB Gate",
        "Skill Gate Closure Board",
        "剩余门禁闭环板",
        "Post-Gate Patch Plan",
        "门禁后最小 patch 计划",
        "Skill Release Bundle",
        "Skill Evaluation Scenarios",
        "Craft Term Registry",
        "prompt-safe translation",
        "Source Claim Registry",
        "source-dated claims",
        "Source Claim Routing",
        "source claim routing fixtures",
        "Source Coverage Audit",
        "source domain coverage",
    ],
    "50_Operations/skill-goal-objective-audit.json": [
        "ai-director-skill-goal-objective-audit",
        "in_progress_kb_ready_patch_blocked",
        "completion_claim_allowed",
        "OBJ-001",
        "OBJ-008",
        "verified_kb_covered",
        "verified_kb_covered_patch_blocked",
        "independent-evidence-gate.json",
        "source-coverage-audit.json",
        "independent-missing-output-action-pack.json",
        "human-decision-action-pack.json",
        "skill-gate-closure-board.json",
        "skill_patch_allowed = False",
        "runtime_router_enabled",
        "REG-010",
        "REG-011",
        "REG-012",
        "REG-001",
        "REG-009",
    ],
    "50_Operations/skill-readiness-audit.json": [
        "ai-director-skill-readiness-audit",
        "kb_layer_ready_installed_patch_blocked",
        "REQ-001",
        "REQ-006",
        "skill-goal-objective-audit.json",
        "independent-evidence-gate.json",
        "independent-missing-output-action-pack.json",
        "human-decision-action-pack.json",
        "skill-gate-closure-board.json",
        "source-coverage-audit.json",
        "skill_patch_allowed",
        "installed_skill_patch_authorized",
    ],
    "50_Operations/skill-optimization-registry.json": [
        "ai-director-skill-optimization-registry",
        "PQ-001",
        "PQ-002",
        "PQ-003",
        "PQ-004",
        "PQ-005",
        "skill_patch_allowed",
        "can_apply_now",
    ],
    "50_Operations/skill-patch-preview-registry.json": [
        "ai-director-skill-patch-preview-registry",
        "read_only_patch_preview_blocked",
        "preview_only",
        "can_apply_now",
        "do_not_apply_until_gate_unlock",
        "PQ-001",
        "PQ-002",
        "PQ-003",
        "PQ-004",
        "PQ-005",
        "/Users/yu/.codex/skills/dc-master/SKILL.md",
        "/Users/yu/.codex/skills/cinematic-director/SKILL.md",
        "/Users/yu/.codex/skills/cinematic-deoil/SKILL.md",
        "/Users/yu/.codex/skills/yu-seedance-director/SKILL.md",
        "skill_patch_allowed = False",
        "REG-010",
        "REG-011",
        "REG-012",
        "REG-001",
        "REG-009",
    ],
    "50_Operations/skill-post-gate-patch-plan.json": [
        "ai-director-skill-post-gate-patch-plan",
        "blocked_until_gate_closure",
        "current_write_allowed",
        "writes_installed_skills_now",
        "target_skill_count",
        "candidate_block_count",
        "PQ-001",
        "PQ-002",
        "PQ-003",
        "PQ-004",
        "PQ-005",
        "verify_gate_closure",
        "refresh_installed_skill_sources",
        "compose_minimal_patch_diff",
        "run_patch_validation",
        "apply_after_explicit_authorization",
        "post_apply_regression",
        "no installed skill write while blocked",
        "no skill-upgrades SKILL.md write while blocked",
        "skill_patch_allowed = True",
        "explicit human patch authorization",
        "skill_patch_allowed",
        "runtime_router_enabled",
    ],
    "50_Operations/skill-gate-execution-handoff.json": [
        "ai-director-skill-gate-execution-handoff",
        "remaining_gate_execution_handoff_read_only",
        "Gate Execution Handoff",
        "read_only",
        "completion_claim_allowed",
        "skill_patch_allowed = False",
        "runtime_router_enabled",
        "installed_skill_patch_authorized",
        "REG-010",
        "REG-011",
        "REG-012",
        "REG-001",
        "REG-009",
        "capture_independent_outputs",
        "prepare_human_decision_previews",
        "inspect_post_gate_patch_plan",
        "no direct independent-results write",
        "no decision ledger write",
        "no installed skill patch",
    ],
    "50_Operations/skill-release-bundle.json": [
        "ai-director-skill-release-bundle",
        "obsidian_skill_kb_read_only_handoff_v1",
        "read_only_import_handoff",
        "bootstrap",
        "schemas_and_skill_objects",
        "retrieval_and_roundtrip",
        "examples_and_templates",
        "source_evidence",
        "governance_and_patch_gate",
        "app_import_and_sync",
        "validation_commands",
        "skill-app-import-manifest.json",
        "skill-app-load-smoke-report.json",
        "independent-evidence-gate.json",
        "independent_evidence_gate_pending_output_count",
        "independent-missing-output-action-pack.json",
        "independent_missing_output_action_count",
        "human-decision-action-pack.json",
        "human_decision_action_count",
        "skill-gate-closure-board.json",
        "gate_closure_remaining_gate_count",
        "skill-gate-execution-handoff.json",
        "gate_execution_handoff_phase_count",
        "Gate Execution Handoff",
        "门禁执行交接包",
        "skill-post-gate-patch-plan.json",
        "post_gate_patch_target_skill_count",
        "post_gate_patch_candidate_block_count",
        "Post-Gate Patch Plan",
        "门禁后最小 patch 计划",
        "source-coverage-audit.json",
        "source_coverage_domain_count",
        "craft-term-registry.json",
        "source-claim-registry.json",
        "skill_patch_allowed = False",
        "runtime_router_enabled",
        "REG-010",
        "REG-011",
        "REG-012",
        "REG-001",
        "REG-009",
    ],
    "50_Operations/skill-evaluation-scenarios.json": [
        "ai-director-skill-evaluation-scenarios",
        "skill_evaluation_scenario_v1",
        "EVAL-DC-STORYBOARD-WORKSHOP",
        "EVAL-CIN-SHOT-CONTRACT",
        "EVAL-DEOIL-RETAKE-QC",
        "EVAL-SEE-CURRENT-CLIP",
        "EVAL-BLENDER-PREVIS",
        "EVAL-ACTING-MICROBEAT",
        "EVAL-PROVIDER-SOURCE-GATE",
        "EVAL-PATCH-GATE",
        "source-gated",
        "seedance-2-operator",
        "skill_patch_allowed = False",
        "runtime_router_enabled",
        "REG-010",
        "REG-011",
        "REG-012",
        "REG-001",
        "REG-009",
    ],
    "50_Operations/skill-search-fixtures.json": [
        "seedance-retake-one-variable",
        "provider-source-facts",
        "zh-source-coverage-professional-acting",
        "zh-source-refresh-handoff",
        "zh-source-refresh-execution-ledger",
        "zh-source-to-skill-traceability",
        "zh-goal-objective-audit-completion-blocked",
        "zh-performance-translation-gate",
        "zh-acting-school-safe-translation",
        "zh-deoil-motivated-wetness",
        "zh-blender-identity-boundary",
        "zh-film-term-prompt-safe",
        "zh-seed2-seedance-namespace",
        "zh-github-repo-cache-currentness",
        "zh-independent-missing-output-action-pack",
        "zh-installed-skill-patch-readiness",
        "zh-chinese-environment-support-status",
        "zh-skill-invoke-usage",
        "zh-obsidian-import-sync",
        "zh-source-bibliography-map",
        "zh-human-decision-action-pack-reg001-reg009",
        "zh-skill-gate-closure-board-reg010-reg009",
        "zh-gate-execution-handoff-reg010-reg009",
        "zh-independent-evidence-gate-reg011",
        "patch-gate-blocked",
        "craft-term-prompt-safe-translation",
        "craft-term-rights-reference-boundary",
        "source-claim-provider-boundary",
    ],
    "50_Operations/skill-object-registry.json": [
        "ai-director-skill-object-registry",
        "cinematic-director-skill-object",
        "expose_to_skill_router",
    ],
    "50_Operations/skill-object-routing-fixtures.json": [
        "deep-storyboard-workshop",
        "shot-contract-router",
        "photographic-realism-qc",
        "seedance-current-clip",
    ],
    "50_Operations/skill-invocation-packets.json": [
        "ai-director-skill-invocation-packets",
        "runtime_router_enabled",
        "blender-motion-previs",
        "acting-performance-microbeat",
        "provider-source-fact-gate",
        "skill_patch_allowed = False",
        "source-to-skill-traceability",
        "expected_skill_object_ids",
        "expected_search_paths",
    ],
    "50_Operations/skill-query-aliases.json": [
        "ai-director-skill-query-aliases",
        "ZH-DC-WORKSHOP",
        "ZH-CIN-DIAGNOSIS",
        "ZH-DEOIL-QC",
        "ZH-DEOIL-MOTIVATED-WETNESS",
        "ZH-SEE-CURRENT-CLIP",
        "ZH-BLENDER-PREVIS",
        "ZH-BLENDER-IDENTITY-BOUNDARY",
        "ZH-CHINESE-ENVIRONMENT-SUPPORT-STATUS",
        "ZH-ACTING-MICROBEAT",
        "ZH-ACTING-SCHOOL-SAFE-TRANSLATION",
        "ZH-FILM-TERM-PROMPT-SAFE",
        "ZH-GITHUB-REPO-CACHE-CURRENTNESS",
        "ZH-HUMAN-DECISION-ACTION",
        "ZH-INSTALLED-SKILL-PATCH-READINESS",
        "ZH-INDEPENDENT-MISSING-OUTPUT-ACTION",
        "ZH-OBSIDIAN-IMPORT-SYNC",
        "ZH-SKILL-INVOKE-USAGE",
        "ZH-PERFORMANCE-TRANSLATION-GATE",
        "ZH-POST-GATE-PATCH-PLAN",
        "ZH-GATE-EXECUTION-HANDOFF",
        "ZH-SOURCE-COVERAGE-AUDIT",
        "ZH-SOURCE-BIBLIOGRAPHY-MAP",
        "ZH-SOURCE-REFRESH-HANDOFF",
        "ZH-SOURCE-REFRESH-EXECUTION-LEDGER",
        "ZH-PROVIDER-SOURCE-GATE",
        "ZH-SEED2-SEEDANCE-NAMESPACE",
        "canonical_query",
        "aliases_zh",
        "skill_patch_allowed = False",
        "runtime_router_enabled",
    ],
    "50_Operations/skill-app-query-roundtrip-fixtures.json": [
        "ai-director-skill-app-query-roundtrip-fixtures",
        "Chinese user task phrase",
        "canonical query",
        "Skill object",
        "invocation packet",
        "output template",
        "example",
        "RT-ZH-DC-WORKSHOP",
        "RT-ZH-CIN-DIAGNOSIS",
        "RT-ZH-DEOIL-QC",
        "RT-ZH-DEOIL-MOTIVATED-WETNESS",
        "RT-ZH-SEE-CURRENT-CLIP",
        "RT-ZH-BLENDER-PREVIS",
        "RT-ZH-BLENDER-IDENTITY-BOUNDARY",
        "RT-ZH-CHINESE-ENVIRONMENT-SUPPORT-STATUS",
        "RT-ZH-ACTING-MICROBEAT",
        "RT-ZH-ACTING-SCHOOL-SAFE-TRANSLATION",
        "RT-ZH-FILM-TERM-PROMPT-SAFE",
        "RT-ZH-PERFORMANCE-TRANSLATION-GATE",
        "RT-ZH-SOURCE-COVERAGE-AUDIT",
        "RT-ZH-SOURCE-BIBLIOGRAPHY-MAP",
        "RT-ZH-GATE-EXECUTION-HANDOFF",
        "RT-ZH-POST-GATE-PATCH-PLAN",
        "RT-ZH-SOURCE-REFRESH-HANDOFF",
        "RT-ZH-SOURCE-REFRESH-EXECUTION-LEDGER",
        "RT-ZH-PROVIDER-SOURCE-GATE",
        "RT-ZH-SEED2-SEEDANCE-NAMESPACE",
        "RT-ZH-GITHUB-REPO-CACHE-CURRENTNESS",
        "RT-ZH-HUMAN-DECISION-ACTION",
        "RT-ZH-INSTALLED-SKILL-PATCH-READINESS",
        "RT-ZH-INDEPENDENT-MISSING-OUTPUT-ACTION",
        "RT-ZH-OBSIDIAN-IMPORT-SYNC",
        "RT-ZH-SKILL-INVOKE-USAGE",
        "TPL-CIN-SHOT-CONTRACT",
        "EX-SEE-BAD-001",
        "source-refresh-log.md",
        "skill_patch_allowed = False",
        "runtime_router_enabled",
    ],
    "50_Operations/skill-example-registry.json": [
        "ai-director-skill-example-registry",
        "EX-CIN-001",
        "EX-CIN-BAD-001",
        "EX-SEE-001",
        "EX-SEE-BAD-001",
        "EX-DEOIL-001",
        "EX-DEOIL-BAD-001",
        "EX-DC-001",
        "EX-DC-BAD-001",
        "good_example",
        "bad_example",
        "runtime_router_enabled",
        "skill_patch_allowed = False",
    ],
    "50_Operations/skill-template-registry.json": [
        "ai-director-skill-template-registry",
        "TPL-CIN-SHOT-CONTRACT",
        "TPL-SEE-CURRENT-CLIP",
        "TPL-DEOIL-RETAKE-QC",
        "TPL-DC-STORYBOARD-WORKSHOP",
        "output_template",
        "runtime_router_enabled",
        "skill_patch_allowed = False",
    ],
    "50_Operations/skill-link-report.json": [
        "ai-director-skill-link-report",
        "unresolved_count",
        "resolved_path",
        "20_Source_Registry/seedance-2.0-import.md",
        "50_Operations/skill-optimization-registry.json",
    ],
    "50_Operations/skill-sync-snapshot.json": [
        "ai-director-skill-sync-snapshot",
        "sha256",
        "snapshot_scope",
        "skill-invocation-packets.json",
        "skill-link-report.json",
    ],
    "50_Operations/skill-app-import-manifest.json": [
        "ai-director-skill-app-import-manifest",
        "ordered_load_plan_v1",
        "preflight_integrity",
        "runtime_router_enabled",
        "skill_patch_allowed = False",
        "skill-app-query-roundtrip-fixtures.json",
        "skill-evaluation-scenarios.json",
        "skill-goal-objective-audit.json",
        "skill-patch-preview-registry.json",
        "skill-post-gate-patch-plan.json",
        "independent-evidence-gate.json",
        "independent-missing-output-action-pack.json",
        "human-decision-action-pack.json",
        "skill-gate-closure-board.json",
        "skill-gate-execution-handoff.json",
        "independent evidence gate pending_required_output_count",
        "skill gate closure board remaining_gate_count",
        "skill gate execution handoff sequences",
        "post-gate patch plan current_write_allowed",
        "skill-goal-objective-audit.zh.md",
        "skill-post-gate-patch-plan.zh.md",
        "skill-release-bundle.json",
        "skill-release-bundle.zh.md",
        "skill-template-registry.json",
        "skill-example-registry.json",
        "source-currentness-registry.json",
        "source-coverage-audit.json",
        "craft-term-registry.json",
        "source-claim-registry.json",
        "source-claim-routing-fixtures.json",
        "source-to-skill-traceability.json",
    ],
    "50_Operations/skill-app-load-smoke-report.json": [
        "ai-director-skill-app-load-smoke-report",
        "ordered_load_plan_v1",
        "stage_count",
        "imported_path_count",
        "manifest_entry_count",
        "search_entry_count",
        "skill_object_count",
        "invocation_packet_count",
        "query_alias_count",
        "app_query_roundtrip_count",
        "patch_preview_count",
        "post_gate_patch_target_skill_count",
        "post_gate_patch_candidate_block_count",
        "gate_execution_handoff_phase_count",
        "release_bundle_artifact_path_count",
        "source_currentness_source_count",
        "source_coverage_domain_count",
        "source_coverage_missing_domain_count",
        "craft_term_count",
        "source_claim_count",
        "source_claim_routing_fixture_count",
        "skill_evaluation_scenario_count",
        "example_count",
        "template_count",
        "goal_objective_clause_count",
        "independent_evidence_gate_required_output_count",
        "independent_evidence_gate_pending_output_count",
        "independent_missing_output_action_count",
        "independent_missing_output_action_pack_matches_generator",
        "human_decision_action_count",
        "human_decision_action_pack_matches_generator",
        "gate_closure_remaining_gate_count",
        "skill_gate_closure_board_matches_generator",
        "skill_gate_execution_handoff_matches_generator",
        "gate_execution_handoff_read_only",
        "independent_evidence_gate_can_apply_now",
        "independent_evidence_gate_matches_generator",
        "skill_patch_allowed = False",
        "runtime_router_enabled",
    ],
    "10_Skills/dc-master-skill-object.md": [
        'type: "skill_object_v1"',
        "expose_to_skill_router: false",
        "TPL-DC-STORYBOARD-WORKSHOP",
        "EX-DC-001",
        "EX-DC-BAD-001",
        "skill_patch_allowed = False",
    ],
    "10_Skills/cinematic-director-skill-object.md": [
        'type: "skill_object_v1"',
        "Project Diagnosis Card",
        "TPL-CIN-SHOT-CONTRACT",
        "EX-CIN-001",
        "EX-CIN-BAD-001",
        "skill_patch_allowed = False",
    ],
    "10_Skills/cinematic-deoil-skill-object.md": [
        'type: "skill_object_v1"',
        "lighting_source_map",
        "TPL-DEOIL-RETAKE-QC",
        "EX-DEOIL-001",
        "EX-DEOIL-BAD-001",
        "skill_patch_allowed = False",
    ],
    "10_Skills/yu-seedance-director-skill-object.md": [
        'type: "skill_object_v1"',
        "current_clip_contract",
        "TPL-SEE-CURRENT-CLIP",
        "EX-SEE-001",
        "EX-SEE-BAD-001",
        "skill_patch_allowed = False",
    ],
    "60_Examples/skill-example-library.md": [
        "EX-CIN-001",
        "EX-CIN-BAD-001",
        "EX-SEE-001",
        "EX-SEE-BAD-001",
        "EX-DEOIL-001",
        "EX-DEOIL-BAD-001",
        "EX-DC-001",
        "EX-DC-BAD-001",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
    ],
    "60_Examples/skill-template-library.md": [
        "TPL-CIN-SHOT-CONTRACT",
        "TPL-SEE-CURRENT-CLIP",
        "TPL-DEOIL-RETAKE-QC",
        "TPL-DC-STORYBOARD-WORKSHOP",
        "Project Diagnosis Card",
        "current_clip_contract",
        "lighting_source_map",
        "director_treatment",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
    ],
    "70_Guides/skill-operator-guide.zh.md": [
        "中文操作指南",
        "中文触发词",
        "dc-master",
        "cinematic-director",
        "cinematic-deoil",
        "yu-seedance-director",
        "Skill Example Library",
        "Skill Template Library",
        "资料覆盖审计",
        "独立证据门禁",
        "缺失独立输出动作包",
        "人工决策动作包",
        "剩余门禁闭环板",
        "validate_obsidian_independent_evidence_gate.py",
        "validate_obsidian_independent_missing_output_action_pack.py",
        "validate_obsidian_human_decision_action_pack.py",
        "validate_obsidian_skill_gate_closure_board.py",
        "source-gated",
        "seedance-2-operator",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
        "REG-010",
        "REG-011",
        "REG-012",
        "REG-001",
        "REG-009",
    ],
    "70_Guides/skill-query-aliases.zh.md": [
        "中文触发词",
        "ZH-DC-WORKSHOP",
        "ZH-CIN-DIAGNOSIS",
        "ZH-DEOIL-QC",
        "ZH-DEOIL-MOTIVATED-WETNESS",
        "ZH-SEE-CURRENT-CLIP",
        "ZH-BLENDER-PREVIS",
        "ZH-BLENDER-IDENTITY-BOUNDARY",
        "ZH-CHINESE-ENVIRONMENT-SUPPORT-STATUS",
        "ZH-ACTING-MICROBEAT",
        "ZH-ACTING-SCHOOL-SAFE-TRANSLATION",
        "ZH-FILM-TERM-PROMPT-SAFE",
        "ZH-GITHUB-REPO-CACHE-CURRENTNESS",
        "ZH-HUMAN-DECISION-ACTION",
        "ZH-INSTALLED-SKILL-PATCH-READINESS",
        "ZH-INDEPENDENT-MISSING-OUTPUT-ACTION",
        "ZH-OBSIDIAN-IMPORT-SYNC",
        "ZH-SKILL-INVOKE-USAGE",
        "ZH-PERFORMANCE-TRANSLATION-GATE",
        "ZH-POST-GATE-PATCH-PLAN",
        "ZH-GATE-EXECUTION-HANDOFF",
        "ZH-SOURCE-COVERAGE-AUDIT",
        "ZH-SOURCE-BIBLIOGRAPHY-MAP",
        "ZH-SOURCE-REFRESH-HANDOFF",
        "ZH-SOURCE-REFRESH-EXECUTION-LEDGER",
        "ZH-PROVIDER-SOURCE-GATE",
        "ZH-SEED2-SEEDANCE-NAMESPACE",
        "Skill Query Aliases",
        "source-gated",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
    ],
    "70_Guides/chinese-environment-strengthening.zh.md": [
        "中文环境强化",
        "canonical query",
        "read-only retrieval",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
    ],
    "70_Guides/independent-evidence-gate.zh.md": [
        "独立证据门禁",
        "缺失独立输出动作包",
        "REG-010",
        "REG-011",
        "REG-012",
        "scripts/import_independent_capture_outputs.py",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
    ],
    "70_Guides/independent-missing-output-action-pack.zh.md": [
        "缺失独立输出动作包",
        "REG-010",
        "REG-011",
        "REG-012",
        "capture-first",
        "只复制 dispatch packet",
        "不要手写 independent-results",
        "python3 scripts/import_independent_capture_outputs.py",
        "python3 scripts/validate_ifthen_s005_independent_results.py --require-all",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
    ],
    "70_Guides/human-decision-action-pack.zh.md": [
        "人工决策动作包",
        "REG-001",
        "REG-009",
        "record_skill_gap",
        "promote_as_skill_evidence",
        "只生成 dry-run preview",
        "不要写 decision ledger",
        "不要 patch installed skills",
        "python3 scripts/generate_director_goal_human_decision_request.py",
        "python3 scripts/validate_director_goal_human_decision_request.py",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
    ],
    "70_Guides/skill-gate-closure-board.zh.md": [
        "Skill Gate Closure Board",
        "剩余门禁闭环板",
        "REG-010",
        "REG-011",
        "REG-012",
        "REG-001",
        "REG-009",
        "Independent Missing Output Action Pack",
        "Human Decision Action Pack",
        "completion_claim_allowed = false",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
        "不要写 independent-results",
        "不要写 decision ledger",
        "不要 patch installed skills",
        "python3 scripts/validate_obsidian_skill_gate_closure_board.py",
    ],
    "70_Guides/skill-gate-execution-handoff.zh.md": [
        "Gate Execution Handoff",
        "门禁执行交接包",
        "REG-010",
        "REG-011",
        "REG-012",
        "REG-001",
        "REG-009",
        "Independent Missing Output Action Pack",
        "Human Decision Action Pack",
        "Skill Gate Closure Board",
        "Post-Gate Patch Plan",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
        "不要写 independent-results",
        "不要写 decision ledger",
        "不要 patch installed skills",
        "python3 scripts/validate_obsidian_skill_gate_execution_handoff.py",
    ],
    "70_Guides/skill-post-gate-patch-plan.zh.md": [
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
    ],
    "70_Guides/skill-goal-objective-audit.zh.md": [
        "目标审计",
        "不能宣布总目标完成",
        "Skill Goal Objective Audit",
        "OBJ-001",
        "OBJ-008",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
        "REG-010",
        "REG-011",
        "REG-012",
        "REG-001",
        "REG-009",
    ],
    "70_Guides/skill-app-query-roundtrip.zh.md": [
        "中文任务到 app 调用链路",
        "Skill App Query Roundtrip Fixtures",
        "RT-ZH-DC-WORKSHOP",
        "RT-ZH-CIN-DIAGNOSIS",
        "RT-ZH-DEOIL-QC",
        "RT-ZH-DEOIL-MOTIVATED-WETNESS",
        "RT-ZH-SEE-CURRENT-CLIP",
        "RT-ZH-BLENDER-PREVIS",
        "RT-ZH-BLENDER-IDENTITY-BOUNDARY",
        "RT-ZH-CHINESE-ENVIRONMENT-SUPPORT-STATUS",
        "RT-ZH-ACTING-MICROBEAT",
        "RT-ZH-ACTING-SCHOOL-SAFE-TRANSLATION",
        "RT-ZH-FILM-TERM-PROMPT-SAFE",
        "RT-ZH-GITHUB-REPO-CACHE-CURRENTNESS",
        "RT-ZH-HUMAN-DECISION-ACTION",
        "RT-ZH-INSTALLED-SKILL-PATCH-READINESS",
        "RT-ZH-INDEPENDENT-MISSING-OUTPUT-ACTION",
        "RT-ZH-OBSIDIAN-IMPORT-SYNC",
        "RT-ZH-SKILL-INVOKE-USAGE",
        "RT-ZH-PERFORMANCE-TRANSLATION-GATE",
        "RT-ZH-SOURCE-BIBLIOGRAPHY-MAP",
        "RT-ZH-GATE-EXECUTION-HANDOFF",
        "RT-ZH-SOURCE-REFRESH-HANDOFF",
        "RT-ZH-SOURCE-REFRESH-EXECUTION-LEDGER",
        "RT-ZH-PROVIDER-SOURCE-GATE",
        "RT-ZH-SEED2-SEEDANCE-NAMESPACE",
        "Skill Query Aliases",
        "Skill Invocation Packets",
        "Skill Template Registry",
        "Skill Example Registry",
        "source-refresh-log",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
    ],
    "70_Guides/skill-patch-preview.zh.md": [
        "只读 patch preview",
        "不能应用到 installed skills",
        "Skill Patch Preview Registry",
        "dc-master",
        "cinematic-director",
        "cinematic-deoil",
        "yu-seedance-director",
        "PQ-001",
        "PQ-002",
        "PQ-003",
        "PQ-004",
        "PQ-005",
        "skill_patch_allowed = False",
        "REG-010",
        "REG-011",
        "REG-012",
        "REG-001",
        "REG-009",
    ],
    "70_Guides/skill-release-bundle.zh.md": [
        "发布交接包",
        "Skill Release Bundle",
        "只读导入",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
        "REG-010",
        "REG-011",
        "REG-012",
        "REG-001",
        "REG-009",
    ],
    "70_Guides/skill-evaluation-scenarios.zh.md": [
        "Skill Evaluation Scenarios",
        "评估场景",
        "压力用例",
        "source-gated",
        "seedance-2-operator",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
        "REG-010",
        "REG-011",
        "REG-012",
        "REG-001",
        "REG-009",
    ],
    "70_Guides/source-currentness-gate.zh.md": [
        "资料时效性门禁",
        "Source Currentness Registry",
        "Do Not Infer",
        "source-gated",
        "seedance-2-operator",
        "skill_patch_allowed = False",
        "REG-010",
        "REG-011",
        "REG-012",
        "REG-001",
        "REG-009",
    ],
    "70_Guides/source-to-skill-traceability.zh.md": [
        "Source To Skill Traceability",
        "资料到 Skill 证据链",
        "source-to-skill-traceability.json",
        "source-currentness-registry.json",
        "source_gate_route",
        "blocks_execution_without_refresh",
        "blocks_installed_skill_patch_without_refresh",
        "pending_live_refresh",
        "Emily2040/seedance-2.0",
        "Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases",
        "Blender Manual Cameras",
        "Lee Strasberg Method Acting",
        "Yale Film Analysis Guide",
        "dc-master",
        "cinematic-director",
        "cinematic-deoil",
        "yu-seedance-director",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
        "REG-010",
        "REG-011",
        "REG-012",
    ],
    "70_Guides/source-refresh-handoff.zh.md": [
        "Source Refresh Handoff",
        "资料刷新交接包",
        "Do Not Infer",
        "volatile_provider_execution",
        "repo_workflow_cache",
        "policy_and_rights_watch",
        "stable_craft_reference",
        "Emily2040/seedance-2.0",
        "Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
        "不要 patch installed skills",
    ],
    "70_Guides/source-refresh-execution-ledger.zh.md": [
        "Source Refresh Execution Ledger",
        "资料刷新执行台账",
        "sampled_source_refresh_execution_read_only",
        "source_refresh_completed_all = false",
        "Do Not Infer",
        "ByteDance Seedance 2.0 page",
        "Emily2040/seedance-2.0",
        "Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases",
        "NO FAKES Act of 2025",
        "US Copyright Office AI Initiative",
        "Yale Film Analysis Guide",
        "Lee Strasberg Method Acting",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
        "completion_claim_allowed = false",
        "不要 patch installed skills",
    ],
    "70_Guides/source-coverage-audit.zh.md": [
        "资料覆盖审计",
        "Seedance",
        "Blender",
        "电影学",
        "专业表演",
        "rights",
        "Do Not Infer",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
    ],
    "70_Guides/craft-term-registry.zh.md": [
        "电影/表演术语注册表",
        "Craft Term Registry",
        "prompt-safe translation",
        "Do Not Infer",
        "source-dated",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
    ],
    "70_Guides/performance-translation-gate.zh.md": [
        "Performance Translation Gate",
        "表演翻译门禁",
        "Do Not Infer",
        "private trauma",
        "emotion-only",
        "given circumstances",
        "objective",
        "obstacle",
        "playable action",
        "body channel",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
    ],
    "70_Guides/source-claim-registry.zh.md": [
        "资料声明注册表",
        "Source Claim Registry",
        "source-dated",
        "Do Not Infer",
        "prompt_safe_translation",
        "seedance-2-operator",
        "CLAIM-SOURCE-REFRESH-LEDGER-NOT-COMPLETION",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
    ],
    "70_Guides/source-claim-routing.zh.md": [
        "Source Claim Routing",
        "资料声明路由",
        "source-dated",
        "Do Not Infer",
        "SCR-ZH-SOURCE-REFRESH-EXECUTION-LEDGER-NOT-COMPLETION",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
    ],
}

ENTRY_METADATA = {
    "README.md": ("index", "vault entry"),
    "00_Index.md": ("index", "main Obsidian map"),
    "10_Skills/dc-master.md": ("skill_card", "target skill analysis"),
    "10_Skills/cinematic-director.md": ("skill_card", "target skill analysis"),
    "10_Skills/cinematic-deoil.md": ("skill_card", "target skill analysis"),
    "10_Skills/yu-seedance-director.md": ("skill_card", "target skill analysis"),
    "10_Skills/dc-master-skill-object.md": ("skill_object", "gated app-readable skill object"),
    "10_Skills/cinematic-director-skill-object.md": ("skill_object", "gated app-readable skill object"),
    "10_Skills/cinematic-deoil-skill-object.md": ("skill_object", "gated app-readable skill object"),
    "10_Skills/yu-seedance-director-skill-object.md": ("skill_object", "gated app-readable skill object"),
    "10_Skills/skill-system-gap-map.md": ("skill_card", "system gap map"),
    "20_Source_Registry/source-registry.md": ("source_card", "source registry"),
    "20_Source_Registry/seedance-2.0-import.md": ("source_card", "external repo import"),
    "20_Source_Registry/seedance-reference-index.md": ("source_card", "Seedance reference index"),
    "20_Source_Registry/blender-seedance-import.md": ("source_card", "external repo import"),
    "20_Source_Registry/blender-case-index.md": ("source_card", "Blender case index"),
    "20_Source_Registry/blender-official-tooling-core.md": ("source_card", "Blender official tooling boundary source"),
    "20_Source_Registry/film-studies-core.md": ("source_card", "film vocabulary source"),
    "20_Source_Registry/directing-screenwriting-core.md": ("source_card", "directing and screenwriting source"),
    "20_Source_Registry/cinematography-core.md": ("source_card", "cinematography craft source"),
    "20_Source_Registry/editing-continuity-core.md": ("source_card", "editing continuity source"),
    "20_Source_Registry/script-supervision-continuity-core.md": ("source_card", "script supervision continuity source"),
    "20_Source_Registry/blocking-staging-core.md": ("source_card", "blocking and staging source"),
    "20_Source_Registry/color-management-delivery-core.md": ("source_card", "color management and delivery source"),
    "20_Source_Registry/sound-design-core.md": ("source_card", "sound craft source"),
    "20_Source_Registry/production-design-core.md": ("source_card", "production design and costume source"),
    "20_Source_Registry/performance-acting-core.md": ("source_card", "performance translation source"),
    "20_Source_Registry/acting-schools-core.md": ("source_card", "acting lineage source map"),
    "20_Source_Registry/performance-consent-safety-core.md": ("source_card", "performance consent safety source"),
    "20_Source_Registry/rights-provenance-authorization-core.md": ("source_card", "rights provenance and authorization source"),
    "20_Source_Registry/film-production-professional-standards.md": ("source_card", "production standards source"),
    "20_Source_Registry/stunt-action-safety-core.md": ("source_card", "stunt and action safety source"),
    "20_Source_Registry/ai-video-research-core.md": ("source_card", "AI-video research source map"),
    "30_Production_Frameworks/ai-video-os-protocol-map.md": ("production_framework", "system protocol map"),
    "30_Production_Frameworks/script-to-shot-breakdown-map.md": ("production_framework", "script to shot breakdown map"),
    "30_Production_Frameworks/motion-previs-gate.md": ("production_framework", "motion previs gate"),
    "30_Production_Frameworks/blender-previs-tooling-map.md": ("production_framework", "Blender previs tooling map"),
    "30_Production_Frameworks/acting-performance-to-prompt-map.md": ("production_framework", "performance prompt map"),
    "30_Production_Frameworks/cinematography-to-prompt-map.md": ("production_framework", "camera prompt map"),
    "30_Production_Frameworks/editing-sound-continuity-map.md": ("production_framework", "edit and sound continuity map"),
    "30_Production_Frameworks/production-design-to-prompt-map.md": ("production_framework", "production design prompt map"),
    "30_Production_Frameworks/continuity-tracking-map.md": ("production_framework", "script supervision continuity map"),
    "30_Production_Frameworks/blocking-performance-camera-map.md": ("production_framework", "blocking performance camera map"),
    "30_Production_Frameworks/action-safety-to-prompt-map.md": ("production_framework", "action safety prompt map"),
    "30_Production_Frameworks/performance-consent-to-prompt-map.md": ("production_framework", "performance consent prompt map"),
    "30_Production_Frameworks/color-pipeline-delivery-map.md": ("production_framework", "color pipeline delivery map"),
    "30_Production_Frameworks/film-craft-qc-checklist.md": ("production_framework", "craft QC checklist"),
    "30_Production_Frameworks/reference-role-boundary-matrix.md": ("production_framework", "reference role matrix"),
    "30_Production_Frameworks/rights-clearance-reference-map.md": ("production_framework", "rights clearance reference map"),
    "30_Production_Frameworks/shot-contract-field-dictionary.md": ("production_framework", "shot contract dictionary"),
    "30_Production_Frameworks/retake-qc-taxonomy.md": ("production_framework", "retake taxonomy"),
    "30_Production_Frameworks/skill-routing-playbook.md": ("production_framework", "skill routing playbook"),
    "40_Patch_Queue/skill-patch-queue.md": ("patch_queue", "blocked patch queue"),
    "40_Patch_Queue/minimal-patch-scope-proposal.md": ("patch_queue", "future minimal patch proposal"),
    "60_Examples/skill-example-library.md": ("example_library", "reviewed skill examples and anti-examples"),
    "60_Examples/skill-template-library.md": ("template_library", "reviewed skill output templates"),
    "70_Guides/skill-operator-guide.zh.md": ("operator_guide", "Chinese human-facing operator guide"),
    "70_Guides/skill-query-aliases.zh.md": ("operator_guide", "Chinese query alias guide"),
    "70_Guides/chinese-environment-strengthening.zh.md": ("operator_guide", "Chinese environment strengthening guide"),
    "70_Guides/independent-evidence-gate.zh.md": ("operator_guide", "Chinese independent evidence gate guide"),
    "70_Guides/independent-missing-output-action-pack.zh.md": ("operator_guide", "Chinese independent missing-output action guide"),
    "70_Guides/human-decision-action-pack.zh.md": ("operator_guide", "Chinese human decision action guide"),
    "70_Guides/skill-gate-closure-board.zh.md": ("operator_guide", "Chinese remaining gate closure board guide"),
    "70_Guides/skill-gate-execution-handoff.zh.md": ("operator_guide", "Chinese remaining gate execution handoff guide"),
    "70_Guides/skill-post-gate-patch-plan.zh.md": ("operator_guide", "Chinese post-gate patch plan guide"),
    "70_Guides/skill-goal-objective-audit.zh.md": ("operator_guide", "Chinese goal objective audit guide"),
    "70_Guides/skill-app-query-roundtrip.zh.md": ("operator_guide", "Chinese app query roundtrip guide"),
    "70_Guides/skill-patch-preview.zh.md": ("operator_guide", "Chinese read-only patch preview guide"),
    "70_Guides/skill-release-bundle.zh.md": ("operator_guide", "Chinese release bundle guide"),
    "70_Guides/skill-evaluation-scenarios.zh.md": ("operator_guide", "Chinese skill evaluation scenarios guide"),
    "70_Guides/source-currentness-gate.zh.md": ("operator_guide", "Chinese source currentness gate guide"),
    "70_Guides/source-to-skill-traceability.zh.md": ("operator_guide", "Chinese source-to-skill traceability guide"),
    "70_Guides/source-refresh-handoff.zh.md": ("operator_guide", "Chinese source refresh handoff guide"),
    "70_Guides/source-refresh-execution-ledger.zh.md": ("operator_guide", "Chinese source refresh execution ledger guide"),
    "70_Guides/source-coverage-audit.zh.md": ("operator_guide", "Chinese source coverage audit guide"),
    "70_Guides/craft-term-registry.zh.md": ("operator_guide", "Chinese craft term registry guide"),
    "70_Guides/performance-translation-gate.zh.md": ("operator_guide", "Chinese performance translation gate guide"),
    "70_Guides/source-claim-registry.zh.md": ("operator_guide", "Chinese source claim registry guide"),
    "70_Guides/source-claim-routing.zh.md": ("operator_guide", "Chinese source claim routing guide"),
    "50_Operations/source-cache-policy.md": ("operations", "source cache policy"),
    "50_Operations/external-source-manifest.md": ("operations", "text-only external source manifest"),
    "50_Operations/external-source-inventory.json": ("operations", "machine-readable external source inventory"),
    "50_Operations/source-bibliography.json": ("operations", "machine-readable source bibliography"),
    "50_Operations/source-coverage-audit.json": ("operations", "machine-readable source domain coverage audit"),
    "50_Operations/source-currentness-registry.json": ("operations", "machine-readable source currentness registry"),
    "50_Operations/source-refresh-handoff.json": ("operations", "machine-readable source refresh handoff"),
    "50_Operations/source-refresh-execution-ledger.json": ("operations", "machine-readable source refresh execution ledger"),
    "50_Operations/craft-term-registry.json": ("operations", "machine-readable craft term registry"),
    "50_Operations/performance-translation-gate.json": ("operations", "machine-readable performance translation gate"),
    "50_Operations/source-claim-registry.json": ("operations", "machine-readable source claim registry"),
    "50_Operations/source-claim-routing-fixtures.json": ("operations", "machine-readable source claim routing fixtures"),
    "50_Operations/independent-evidence-gate.json": ("operations", "machine-readable independent evidence gate"),
    "50_Operations/independent-missing-output-action-pack.json": ("operations", "machine-readable missing independent output action pack"),
    "50_Operations/human-decision-action-pack.json": ("operations", "machine-readable human decision action pack"),
    "50_Operations/skill-gate-closure-board.json": ("operations", "machine-readable remaining gate closure board"),
    "50_Operations/skill-gate-execution-handoff.json": ("operations", "machine-readable remaining gate execution handoff"),
    "50_Operations/source-to-skill-traceability.json": ("operations", "machine-readable source-to-skill traceability"),
    "50_Operations/source-cache-rebuild.md": ("operations", "source cache rebuild instructions"),
    "50_Operations/source-refresh-log.md": ("operations", "dated source refresh log"),
    "50_Operations/obsidian-frontmatter-schema.md": ("operations", "frontmatter and app sync target schema"),
    "50_Operations/skill-frontmatter-schema.json": ("operations", "machine-readable skill frontmatter schema"),
    "50_Operations/skill-object-note-template.md": ("operations", "app-readable skill object note template"),
    "50_Operations/skill-knowledge-coverage-matrix.md": ("operations", "goal coverage matrix"),
    "50_Operations/skill-goal-objective-audit.json": ("operations", "machine-readable goal objective audit"),
    "50_Operations/skill-readiness-audit.json": ("operations", "machine-readable readiness audit"),
    "50_Operations/skill-optimization-registry.json": ("operations", "machine-readable blocked skill optimization registry"),
    "50_Operations/skill-patch-preview-registry.json": ("operations", "machine-readable read-only skill patch preview registry"),
    "50_Operations/skill-post-gate-patch-plan.json": ("operations", "machine-readable post-gate installed-skill patch plan"),
    "50_Operations/skill-release-bundle.json": ("operations", "machine-readable Obsidian release handoff bundle"),
    "50_Operations/skill-evaluation-scenarios.json": ("operations", "machine-readable Skill evaluation scenarios"),
    "50_Operations/skill-object-registry.json": ("operations", "machine-readable skill object registry"),
    "50_Operations/skill-object-routing-fixtures.json": ("operations", "skill object routing validation fixtures"),
    "50_Operations/skill-invocation-packets.json": ("operations", "machine-readable gated skill invocation packets"),
    "50_Operations/skill-query-aliases.json": ("operations", "machine-readable bilingual query aliases"),
    "50_Operations/skill-app-query-roundtrip-fixtures.json": ("operations", "machine-readable app query roundtrip fixtures"),
    "50_Operations/skill-example-registry.json": ("operations", "machine-readable skill example registry"),
    "50_Operations/skill-template-registry.json": ("operations", "machine-readable skill output template registry"),
    "50_Operations/skill-knowledge-manifest.json": ("operations", "machine-readable vault manifest"),
    "50_Operations/skill-search-index.json": ("operations", "machine-readable search and match index"),
    "50_Operations/skill-search-fixtures.json": ("operations", "search and match validation fixtures"),
    "50_Operations/skill-link-report.json": ("operations", "machine-readable Obsidian wiki-link report"),
    "50_Operations/skill-sync-snapshot.json": ("operations", "machine-readable content hash snapshot"),
    "50_Operations/skill-app-import-manifest.json": ("operations", "machine-readable app import load plan"),
    "50_Operations/skill-app-load-smoke-report.json": ("operations", "machine-readable app import smoke report"),
}


def generate_manifest() -> dict[str, object]:
    entries: list[dict[str, str]] = []
    for path in REQUIRED_FILES:
        entry_type, role = ENTRY_METADATA[path]
        entries.append({"path": path, "type": entry_type, "role": role})

    return {
        "id": "ai-director-skill-knowledge-base",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "source_cache_policy": "external-sources ignored local cache",
        "entries": entries,
    }


def _extract_title(text: str, fallback: str) -> str:
    for line in text.splitlines():
        if line.startswith("# "):
            return line[2:].strip()
    return Path(fallback).stem


def _extract_tags(text: str) -> list[str]:
    for line in text.splitlines():
        if line.startswith("tags:"):
            raw_tags = line.removeprefix("tags:").strip().split()
            return [tag.lstrip("#") for tag in raw_tags if tag.strip()]
    return []


def _extract_headings(text: str) -> list[str]:
    headings: list[str] = []
    for line in text.splitlines():
        if line.startswith("#"):
            heading = line.lstrip("#").strip()
            if heading:
                headings.append(heading)
    return headings[:12]


def _json_title(path: str, text: str) -> str:
    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        return Path(path).stem

    if isinstance(data, dict):
        return str(data.get("title") or data.get("id") or Path(path).stem)
    return Path(path).stem


def _tokenize_text(text: str) -> set[str]:
    separators = "/,.;:()[]{}|+\"'`#*<>=\\，。；：！？（）【】《》、"
    normalized = text.lower()
    for separator in separators:
        normalized = normalized.replace(separator, " ")

    tokens: set[str] = set()
    for token in normalized.replace("-", " ").replace("_", " ").split():
        token = token.strip()
        if token and len(token) > 1:
            tokens.add(token)
            if token == "ids":
                tokens.add("id")
            elif token.endswith("ies") and len(token) > 4:
                tokens.add(f"{token[:-3]}y")
            elif (
                token.endswith("s")
                and len(token) > 3
                and token not in {"does"}
                and not token.endswith(("ss", "us", "is"))
            ):
                tokens.add(token[:-1])
    return tokens


def _search_terms(
    path: str,
    title: str,
    tags: list[str],
    headings: list[str],
    entry_type: str,
    role: str,
    text: str,
) -> list[str]:
    raw_terms = [
        *path.replace("/", " ").replace("-", " ").replace("_", " ").replace(".", " ").split(),
        *title.replace("-", " ").replace("_", " ").split(),
        *tags,
        entry_type,
        *role.replace("-", " ").replace("_", " ").split(),
        *" ".join(headings).replace("-", " ").replace("_", " ").split(),
    ]
    terms = {
        term.strip().lower()
        for term in raw_terms
        if term.strip() and len(term.strip()) > 1
    }
    terms.update(_tokenize_text(text))
    return sorted(terms)


def generate_search_index() -> dict[str, object]:
    entries: list[dict[str, object]] = []
    for path in REQUIRED_FILES:
        if not path.endswith(".md") and path not in SEARCHABLE_JSON_FILES:
            continue

        entry_type, role = ENTRY_METADATA[path]
        text = (KB / path).read_text(encoding="utf-8")
        if path.endswith(".json"):
            title = _json_title(path, text)
            tags = []
            headings = []
        else:
            title = _extract_title(text, path)
            tags = _extract_tags(text)
            headings = _extract_headings(text)
        entries.append(
            {
                "path": path,
                "title": title,
                "type": entry_type,
                "role": role,
                "tags": tags,
                "headings": headings,
                "search_terms": _search_terms(path, title, tags, headings, entry_type, role, text),
            }
        )

    return {
        "id": "ai-director-skill-search-index",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "entry_count": len(entries),
        "entries": entries,
    }


def _parse_frontmatter_scalar(value: str) -> object:
    value = value.strip()
    if value in {"true", "false"}:
        return value == "true"
    if value.startswith('"') and value.endswith('"'):
        return value[1:-1]
    if value.startswith("'") and value.endswith("'"):
        return value[1:-1]
    if value.isdigit():
        return int(value)
    return value


def _extract_frontmatter_lines(text: str, path: str) -> list[str]:
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        raise ValueError(f"{path}: missing frontmatter")
    for index, line in enumerate(lines[1:], start=1):
        if line.strip() == "---":
            return lines[1:index]
    raise ValueError(f"{path}: unterminated frontmatter")


def _parse_frontmatter(text: str, path: str) -> dict[str, object]:
    list_fields = {
        "tags",
        "owner_skill",
        "applicable_input",
        "applicable_scenarios",
        "analysis_method",
        "quality_criteria",
        "good_examples",
        "bad_examples",
        "related_notes",
    }
    dict_fields = {"app_sync", "input_requirements", "output_format"}
    frontmatter_lines = _extract_frontmatter_lines(text, path)
    parsed: dict[str, object] = {}
    index = 0

    while index < len(frontmatter_lines):
        line = frontmatter_lines[index]
        if not line.strip():
            index += 1
            continue
        if line.startswith(" "):
            raise ValueError(f"{path}: unexpected indentation: {line}")

        key, separator, raw_value = line.partition(":")
        if not separator:
            raise ValueError(f"{path}: invalid frontmatter line: {line}")
        key = key.strip()
        raw_value = raw_value.strip()

        if raw_value:
            parsed[key] = _parse_frontmatter_scalar(raw_value)
            index += 1
            continue

        index += 1
        child_lines: list[str] = []
        while index < len(frontmatter_lines):
            child_line = frontmatter_lines[index]
            if child_line and not child_line.startswith(" "):
                break
            child_lines.append(child_line)
            index += 1

        if key in list_fields:
            values: list[object] = []
            for child_line in child_lines:
                stripped = child_line.strip()
                if not stripped:
                    continue
                if not stripped.startswith("- "):
                    raise ValueError(f"{path}: expected list item under {key}: {child_line}")
                values.append(_parse_frontmatter_scalar(stripped[2:]))
            parsed[key] = values
            continue

        if key in dict_fields:
            child_dict: dict[str, object] = {}
            child_index = 0
            while child_index < len(child_lines):
                child_line = child_lines[child_index]
                if not child_line.strip():
                    child_index += 1
                    continue
                if not child_line.startswith("  ") or child_line.startswith("    "):
                    raise ValueError(f"{path}: invalid nested line under {key}: {child_line}")

                child_key, child_separator, child_raw_value = child_line.strip().partition(":")
                if not child_separator:
                    raise ValueError(f"{path}: invalid nested frontmatter line: {child_line}")
                child_raw_value = child_raw_value.strip()
                if child_raw_value:
                    child_dict[child_key] = _parse_frontmatter_scalar(child_raw_value)
                    child_index += 1
                    continue

                child_index += 1
                child_values: list[object] = []
                while child_index < len(child_lines):
                    grandchild_line = child_lines[child_index]
                    if grandchild_line.startswith("  ") and not grandchild_line.startswith("    "):
                        break
                    stripped_grandchild = grandchild_line.strip()
                    if stripped_grandchild:
                        if not stripped_grandchild.startswith("- "):
                            raise ValueError(
                                f"{path}: expected list item under {key}.{child_key}: {grandchild_line}"
                            )
                        child_values.append(_parse_frontmatter_scalar(stripped_grandchild[2:]))
                    child_index += 1
                child_dict[child_key] = child_values

            parsed[key] = child_dict
            continue

        parsed[key] = {}

    return parsed


def generate_skill_object_registry() -> dict[str, object]:
    entries: list[dict[str, object]] = []
    registry_fields = [
        "id",
        "name",
        "title",
        "type",
        "version",
        "status",
        "tags",
        "owner_skill",
        "source_status",
        "source_checked",
        "app_sync",
        "applicable_input",
        "priority",
        "applicable_scenarios",
        "input_requirements",
        "analysis_method",
        "output_format",
        "prompt_template",
        "quality_criteria",
        "good_examples",
        "bad_examples",
        "related_notes",
    ]

    for path in SKILL_OBJECT_FILES:
        text = (KB / path).read_text(encoding="utf-8")
        frontmatter = _parse_frontmatter(text, path)
        entry = {"path": path}
        for field in registry_fields:
            entry[field] = frontmatter.get(field)
        entries.append(entry)

    return {
        "id": "ai-director-skill-object-registry",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "entry_count": len(entries),
        "entries": entries,
    }


def tokenize_query(query: str) -> set[str]:
    return _tokenize_text(query)


def score_search_entry(query: str, entry: dict[str, object]) -> int:
    query_terms = tokenize_query(query)
    searchable_terms = set(entry.get("search_terms", []))
    title_terms = tokenize_query(str(entry.get("title", "")))
    tag_terms = {str(tag).lower() for tag in entry.get("tags", [])}
    role_terms = tokenize_query(str(entry.get("role", "")))
    path_terms = tokenize_query(str(entry.get("path", "")))

    score = 0
    score += 5 * len(query_terms & title_terms)
    score += 4 * len(query_terms & tag_terms)
    score += 3 * len(query_terms & role_terms)
    score += 2 * len(query_terms & searchable_terms)
    score += len(query_terms & path_terms)
    return score


def rank_search_entries(query: str, search_index: dict[str, object]) -> list[dict[str, object]]:
    entries = search_index.get("entries", [])
    scored_entries = [
        (score_search_entry(query, entry), entry)
        for entry in entries
    ]
    return [
        entry
        for score, entry in sorted(
            scored_entries,
            key=lambda item: (-item[0], str(item[1].get("path", ""))),
        )
        if score > 0
    ]


def _flatten_registry_value(value: object) -> list[str]:
    if isinstance(value, str):
        return [value]
    if isinstance(value, bool) or value is None:
        return []
    if isinstance(value, int):
        return [str(value)]
    if isinstance(value, list):
        values: list[str] = []
        for item in value:
            values.extend(_flatten_registry_value(item))
        return values
    if isinstance(value, dict):
        values = []
        for key, item in value.items():
            values.append(str(key))
            values.extend(_flatten_registry_value(item))
        return values
    return [str(value)]


def score_skill_object_entry(query: str, entry: dict[str, object]) -> int:
    query_terms = tokenize_query(query)
    name_terms = tokenize_query(f"{entry.get('name', '')} {entry.get('title', '')}")
    path_terms = tokenize_query(str(entry.get("path", "")))
    tag_terms = tokenize_query(" ".join(_flatten_registry_value(entry.get("tags", []))))
    input_terms = tokenize_query(" ".join(_flatten_registry_value(entry.get("applicable_input", []))))
    method_terms = tokenize_query(" ".join(_flatten_registry_value(entry.get("analysis_method", []))))
    scenario_terms = tokenize_query(" ".join(_flatten_registry_value(entry.get("applicable_scenarios", []))))
    quality_terms = tokenize_query(" ".join(_flatten_registry_value(entry.get("quality_criteria", []))))
    output_terms = tokenize_query(" ".join(_flatten_registry_value(entry.get("output_format", {}))))
    all_terms = tokenize_query(" ".join(_flatten_registry_value(entry)))

    score = 0
    score += 6 * len(query_terms & name_terms)
    score += 5 * len(query_terms & input_terms)
    score += 4 * len(query_terms & tag_terms)
    score += 4 * len(query_terms & output_terms)
    score += 3 * len(query_terms & method_terms)
    score += 3 * len(query_terms & scenario_terms)
    score += 3 * len(query_terms & quality_terms)
    score += 2 * len(query_terms & path_terms)
    score += len(query_terms & all_terms)
    return score


def rank_skill_object_entries(query: str, registry: dict[str, object]) -> list[dict[str, object]]:
    entries = registry.get("entries", [])
    scored_entries = [
        (score_skill_object_entry(query, entry), entry)
        for entry in entries
    ]
    return [
        entry
        for score, entry in sorted(
            scored_entries,
            key=lambda item: (-item[0], str(item[1].get("id", ""))),
        )
        if score > 0
    ]
