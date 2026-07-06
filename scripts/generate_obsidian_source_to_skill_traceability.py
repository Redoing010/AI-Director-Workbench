from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB
from generate_obsidian_source_bibliography import build_bibliography
from generate_obsidian_source_currentness_registry import build_currentness_registry


TRACEABILITY_PATH = KB / "50_Operations" / "source-to-skill-traceability.json"

TRACE_MAP: dict[str, dict[str, object]] = {
    "bytedance-seedance-20-page": {
        "skill_targets": ["yu-seedance-director"],
        "knowledge_targets": [
            "20_Source_Registry/ai-video-research-core.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
            "30_Production_Frameworks/skill-routing-playbook.md",
        ],
        "patch_queue_items": ["PQ-002"],
    },
    "seedance-20-arxiv-model-card": {
        "skill_targets": ["yu-seedance-director", "cinematic-director"],
        "knowledge_targets": [
            "20_Source_Registry/ai-video-research-core.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
            "30_Production_Frameworks/reference-role-boundary-matrix.md",
        ],
        "patch_queue_items": ["PQ-002"],
    },
    "runway-model-list": {
        "skill_targets": ["yu-seedance-director"],
        "knowledge_targets": [
            "20_Source_Registry/source-registry.md",
            "30_Production_Frameworks/skill-routing-playbook.md",
        ],
        "patch_queue_items": ["PQ-002"],
    },
    "emily2040-seedance-20": {
        "skill_targets": ["yu-seedance-director"],
        "knowledge_targets": [
            "20_Source_Registry/seedance-reference-index.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
            "30_Production_Frameworks/retake-qc-taxonomy.md",
            "30_Production_Frameworks/reference-role-boundary-matrix.md",
            "30_Production_Frameworks/skill-routing-playbook.md",
        ],
        "patch_queue_items": ["PQ-002", "PQ-003"],
    },
    "evolink-blender-seedance-workflow": {
        "skill_targets": ["yu-seedance-director", "cinematic-director"],
        "knowledge_targets": [
            "20_Source_Registry/blender-case-index.md",
            "30_Production_Frameworks/motion-previs-gate.md",
            "30_Production_Frameworks/reference-role-boundary-matrix.md",
            "30_Production_Frameworks/skill-routing-playbook.md",
        ],
        "patch_queue_items": ["PQ-001", "PQ-003"],
    },
    "blender-manual-cameras": {
        "skill_targets": ["cinematic-director", "dc-master", "yu-seedance-director"],
        "knowledge_targets": [
            "20_Source_Registry/blender-official-tooling-core.md",
            "30_Production_Frameworks/blender-previs-tooling-map.md",
            "30_Production_Frameworks/motion-previs-gate.md",
            "30_Production_Frameworks/cinematography-to-prompt-map.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
        ],
        "patch_queue_items": ["PQ-001", "PQ-003"],
    },
    "blender-manual-keyframes": {
        "skill_targets": ["cinematic-director", "dc-master", "yu-seedance-director"],
        "knowledge_targets": [
            "20_Source_Registry/blender-official-tooling-core.md",
            "30_Production_Frameworks/blender-previs-tooling-map.md",
            "30_Production_Frameworks/motion-previs-gate.md",
            "30_Production_Frameworks/blocking-performance-camera-map.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
        ],
        "patch_queue_items": ["PQ-001", "PQ-003"],
    },
    "blender-python-api-camera": {
        "skill_targets": ["cinematic-director", "yu-seedance-director"],
        "knowledge_targets": [
            "20_Source_Registry/blender-official-tooling-core.md",
            "30_Production_Frameworks/blender-previs-tooling-map.md",
            "30_Production_Frameworks/motion-previs-gate.md",
            "30_Production_Frameworks/reference-role-boundary-matrix.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
        ],
        "patch_queue_items": ["PQ-003"],
    },
    "yale-film-analysis-guide": {
        "skill_targets": ["cinematic-director", "cinematic-deoil", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/film-studies-core.md",
            "30_Production_Frameworks/cinematography-to-prompt-map.md",
            "30_Production_Frameworks/editing-sound-continuity-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
            "30_Production_Frameworks/ai-video-os-protocol-map.md",
        ],
        "patch_queue_items": ["PQ-004", "PQ-005"],
    },
    "yale-mise-en-scene-space": {
        "skill_targets": ["cinematic-director", "dc-master", "yu-seedance-director"],
        "knowledge_targets": [
            "20_Source_Registry/film-studies-core.md",
            "20_Source_Registry/blocking-staging-core.md",
            "30_Production_Frameworks/blocking-performance-camera-map.md",
            "30_Production_Frameworks/cinematography-to-prompt-map.md",
            "30_Production_Frameworks/production-design-to-prompt-map.md",
            "30_Production_Frameworks/continuity-tracking-map.md",
        ],
        "patch_queue_items": ["PQ-001", "PQ-005"],
    },
    "asc-about": {
        "skill_targets": ["cinematic-director", "cinematic-deoil"],
        "knowledge_targets": [
            "20_Source_Registry/cinematography-core.md",
            "30_Production_Frameworks/cinematography-to-prompt-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
        ],
        "patch_queue_items": ["PQ-004"],
    },
    "american-cinema-editors-about": {
        "skill_targets": ["cinematic-director", "yu-seedance-director"],
        "knowledge_targets": [
            "20_Source_Registry/editing-continuity-core.md",
            "30_Production_Frameworks/editing-sound-continuity-map.md",
            "30_Production_Frameworks/retake-qc-taxonomy.md",
        ],
        "patch_queue_items": ["PQ-001"],
    },
    "art-directors-guild-production-design": {
        "skill_targets": ["cinematic-director", "dc-master", "yu-seedance-director"],
        "knowledge_targets": [
            "20_Source_Registry/production-design-core.md",
            "30_Production_Frameworks/production-design-to-prompt-map.md",
            "30_Production_Frameworks/reference-role-boundary-matrix.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
        ],
        "patch_queue_items": ["PQ-001", "PQ-005"],
    },
    "costume-designers-guild-costume-design": {
        "skill_targets": ["cinematic-director", "dc-master", "yu-seedance-director"],
        "knowledge_targets": [
            "20_Source_Registry/production-design-core.md",
            "30_Production_Frameworks/production-design-to-prompt-map.md",
            "30_Production_Frameworks/reference-role-boundary-matrix.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
        ],
        "patch_queue_items": ["PQ-001", "PQ-005"],
    },
    "dga-craft-directing": {
        "skill_targets": ["cinematic-director", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/directing-screenwriting-core.md",
            "30_Production_Frameworks/script-to-shot-breakdown-map.md",
            "30_Production_Frameworks/ai-video-os-protocol-map.md",
            "30_Production_Frameworks/skill-routing-playbook.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
        ],
        "patch_queue_items": ["PQ-001", "PQ-005"],
    },
    "academy-nicholl-scoring-rubric": {
        "skill_targets": ["cinematic-director", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/directing-screenwriting-core.md",
            "30_Production_Frameworks/script-to-shot-breakdown-map.md",
            "30_Production_Frameworks/ai-video-os-protocol-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
        ],
        "patch_queue_items": ["PQ-001", "PQ-005"],
    },
    "bvr-script-supervisor-berufsbild": {
        "skill_targets": ["cinematic-director", "dc-master", "yu-seedance-director"],
        "knowledge_targets": [
            "20_Source_Registry/script-supervision-continuity-core.md",
            "30_Production_Frameworks/continuity-tracking-map.md",
            "30_Production_Frameworks/editing-sound-continuity-map.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
            "30_Production_Frameworks/retake-qc-taxonomy.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
        ],
        "patch_queue_items": ["PQ-001", "PQ-005"],
    },
    "lee-strasberg-method-acting": {
        "skill_targets": ["cinematic-director", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/performance-acting-core.md",
            "20_Source_Registry/acting-schools-core.md",
            "30_Production_Frameworks/acting-performance-to-prompt-map.md",
            "30_Production_Frameworks/ai-video-os-protocol-map.md",
        ],
        "patch_queue_items": ["PQ-001"],
    },
    "stanislavski-system-overview": {
        "skill_targets": ["cinematic-director", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/performance-acting-core.md",
            "20_Source_Registry/acting-schools-core.md",
            "30_Production_Frameworks/acting-performance-to-prompt-map.md",
        ],
        "patch_queue_items": ["PQ-001"],
    },
    "meisner-technique-overview": {
        "skill_targets": ["cinematic-director", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/performance-acting-core.md",
            "20_Source_Registry/acting-schools-core.md",
            "30_Production_Frameworks/acting-performance-to-prompt-map.md",
        ],
        "patch_queue_items": ["PQ-001"],
    },
    "stella-adler-overview": {
        "skill_targets": ["cinematic-director", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/performance-acting-core.md",
            "20_Source_Registry/acting-schools-core.md",
            "30_Production_Frameworks/acting-performance-to-prompt-map.md",
        ],
        "patch_queue_items": ["PQ-001"],
    },
    "practical-aesthetics-overview": {
        "skill_targets": ["cinematic-director", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/performance-acting-core.md",
            "20_Source_Registry/acting-schools-core.md",
            "30_Production_Frameworks/acting-performance-to-prompt-map.md",
        ],
        "patch_queue_items": ["PQ-001"],
    },
    "michael-chekhov-overview": {
        "skill_targets": ["cinematic-director", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/performance-acting-core.md",
            "20_Source_Registry/acting-schools-core.md",
            "30_Production_Frameworks/acting-performance-to-prompt-map.md",
        ],
        "patch_queue_items": ["PQ-001"],
    },
    "neighborhood-playhouse-meisner": {
        "skill_targets": ["cinematic-director", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/performance-acting-core.md",
            "20_Source_Registry/acting-schools-core.md",
            "30_Production_Frameworks/acting-performance-to-prompt-map.md",
        ],
        "patch_queue_items": ["PQ-001"],
    },
    "atlantic-acting-school-practical-aesthetics": {
        "skill_targets": ["cinematic-director", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/performance-acting-core.md",
            "20_Source_Registry/acting-schools-core.md",
            "30_Production_Frameworks/acting-performance-to-prompt-map.md",
        ],
        "patch_queue_items": ["PQ-001"],
    },
    "micha-michael-chekhov-technique": {
        "skill_targets": ["cinematic-director", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/performance-acting-core.md",
            "20_Source_Registry/acting-schools-core.md",
            "30_Production_Frameworks/acting-performance-to-prompt-map.md",
        ],
        "patch_queue_items": ["PQ-001"],
    },
    "no-fakes-act-2025": {
        "skill_targets": ["cinematic-director", "yu-seedance-director"],
        "knowledge_targets": [
            "20_Source_Registry/film-production-professional-standards.md",
            "20_Source_Registry/rights-provenance-authorization-core.md",
            "30_Production_Frameworks/reference-role-boundary-matrix.md",
            "30_Production_Frameworks/rights-clearance-reference-map.md",
            "30_Production_Frameworks/skill-routing-playbook.md",
        ],
        "patch_queue_items": ["PQ-002", "PQ-003"],
    },
    "usco-ai-initiative-page": {
        "skill_targets": ["cinematic-director", "yu-seedance-director", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/rights-provenance-authorization-core.md",
            "20_Source_Registry/film-production-professional-standards.md",
            "30_Production_Frameworks/rights-clearance-reference-map.md",
            "30_Production_Frameworks/reference-role-boundary-matrix.md",
            "30_Production_Frameworks/skill-routing-playbook.md",
        ],
        "patch_queue_items": ["PQ-002", "PQ-003", "PQ-005"],
    },
    "usco-ai-registration-guidance": {
        "skill_targets": ["cinematic-director", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/rights-provenance-authorization-core.md",
            "30_Production_Frameworks/rights-clearance-reference-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
        ],
        "patch_queue_items": ["PQ-005"],
    },
    "usco-ai-digital-replicas-report": {
        "skill_targets": ["cinematic-director", "yu-seedance-director"],
        "knowledge_targets": [
            "20_Source_Registry/rights-provenance-authorization-core.md",
            "20_Source_Registry/film-production-professional-standards.md",
            "30_Production_Frameworks/rights-clearance-reference-map.md",
            "30_Production_Frameworks/reference-role-boundary-matrix.md",
            "30_Production_Frameworks/skill-routing-playbook.md",
        ],
        "patch_queue_items": ["PQ-002", "PQ-003"],
    },
    "usco-ai-copyrightability-report": {
        "skill_targets": ["cinematic-director", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/rights-provenance-authorization-core.md",
            "30_Production_Frameworks/rights-clearance-reference-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
        ],
        "patch_queue_items": ["PQ-005"],
    },
    "usco-ai-training-report": {
        "skill_targets": ["cinematic-director", "yu-seedance-director"],
        "knowledge_targets": [
            "20_Source_Registry/rights-provenance-authorization-core.md",
            "30_Production_Frameworks/rights-clearance-reference-map.md",
            "30_Production_Frameworks/skill-routing-playbook.md",
        ],
        "patch_queue_items": ["PQ-002", "PQ-005"],
    },
    "usco-derivative-works-circular-14": {
        "skill_targets": ["cinematic-director", "dc-master", "yu-seedance-director"],
        "knowledge_targets": [
            "20_Source_Registry/rights-provenance-authorization-core.md",
            "30_Production_Frameworks/rights-clearance-reference-map.md",
            "30_Production_Frameworks/reference-role-boundary-matrix.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
        ],
        "patch_queue_items": ["PQ-003", "PQ-005"],
    },
    "creative-commons-licenses": {
        "skill_targets": ["cinematic-director", "dc-master", "yu-seedance-director"],
        "knowledge_targets": [
            "20_Source_Registry/rights-provenance-authorization-core.md",
            "30_Production_Frameworks/rights-clearance-reference-map.md",
            "30_Production_Frameworks/reference-role-boundary-matrix.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
        ],
        "patch_queue_items": ["PQ-003", "PQ-005"],
    },
    "aces-color-management-docs": {
        "skill_targets": ["cinematic-director", "cinematic-deoil", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/film-production-professional-standards.md",
            "20_Source_Registry/color-management-delivery-core.md",
            "30_Production_Frameworks/cinematography-to-prompt-map.md",
            "30_Production_Frameworks/color-pipeline-delivery-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
            "30_Production_Frameworks/skill-routing-playbook.md",
        ],
        "patch_queue_items": ["PQ-004", "PQ-005"],
    },
    "smpte-aces-standards-suite": {
        "skill_targets": ["cinematic-director", "cinematic-deoil", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/film-production-professional-standards.md",
            "20_Source_Registry/color-management-delivery-core.md",
            "30_Production_Frameworks/cinematography-to-prompt-map.md",
            "30_Production_Frameworks/color-pipeline-delivery-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
            "30_Production_Frameworks/skill-routing-playbook.md",
        ],
        "patch_queue_items": ["PQ-004", "PQ-005"],
    },
    "aces-amf-specification": {
        "skill_targets": ["cinematic-director", "cinematic-deoil", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/color-management-delivery-core.md",
            "20_Source_Registry/film-production-professional-standards.md",
            "30_Production_Frameworks/color-pipeline-delivery-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
            "30_Production_Frameworks/skill-routing-playbook.md",
        ],
        "patch_queue_items": ["PQ-004", "PQ-005"],
    },
    "aces-common-lut-format": {
        "skill_targets": ["cinematic-director", "cinematic-deoil", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/color-management-delivery-core.md",
            "30_Production_Frameworks/color-pipeline-delivery-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
        ],
        "patch_queue_items": ["PQ-004", "PQ-005"],
    },
    "aces-output-transform-structure": {
        "skill_targets": ["cinematic-director", "cinematic-deoil", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/color-management-delivery-core.md",
            "30_Production_Frameworks/cinematography-to-prompt-map.md",
            "30_Production_Frameworks/color-pipeline-delivery-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
        ],
        "patch_queue_items": ["PQ-004", "PQ-005"],
    },
    "opencolorio-color-management": {
        "skill_targets": ["cinematic-director", "cinematic-deoil", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/color-management-delivery-core.md",
            "30_Production_Frameworks/color-pipeline-delivery-map.md",
            "30_Production_Frameworks/skill-routing-playbook.md",
        ],
        "patch_queue_items": ["PQ-004", "PQ-005"],
    },
    "cinema-audio-society-about": {
        "skill_targets": ["cinematic-director", "yu-seedance-director", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/sound-design-core.md",
            "30_Production_Frameworks/editing-sound-continuity-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
            "30_Production_Frameworks/skill-routing-playbook.md",
        ],
        "patch_queue_items": ["PQ-005"],
    },
    "ebu-r128-loudness": {
        "skill_targets": ["cinematic-director", "yu-seedance-director", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/sound-design-core.md",
            "20_Source_Registry/film-production-professional-standards.md",
            "30_Production_Frameworks/editing-sound-continuity-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
            "30_Production_Frameworks/skill-routing-playbook.md",
        ],
        "patch_queue_items": ["PQ-005"],
    },
    "csatf-safety-bulletins": {
        "skill_targets": ["cinematic-director", "yu-seedance-director", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/stunt-action-safety-core.md",
            "20_Source_Registry/film-production-professional-standards.md",
            "30_Production_Frameworks/action-safety-to-prompt-map.md",
            "30_Production_Frameworks/blocking-performance-camera-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
        ],
        "patch_queue_items": ["PQ-001", "PQ-003", "PQ-005"],
    },
    "intimacy-on-set-guidelines": {
        "skill_targets": ["cinematic-director", "yu-seedance-director", "dc-master", "cinematic-deoil"],
        "knowledge_targets": [
            "20_Source_Registry/performance-consent-safety-core.md",
            "20_Source_Registry/performance-acting-core.md",
            "20_Source_Registry/film-production-professional-standards.md",
            "30_Production_Frameworks/performance-consent-to-prompt-map.md",
            "30_Production_Frameworks/acting-performance-to-prompt-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
        ],
        "patch_queue_items": ["PQ-001", "PQ-003", "PQ-005"],
    },
    "sag-aftra-intimacy-coordinator-standards": {
        "skill_targets": ["cinematic-director", "yu-seedance-director", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/performance-consent-safety-core.md",
            "20_Source_Registry/film-production-professional-standards.md",
            "30_Production_Frameworks/performance-consent-to-prompt-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
            "50_Operations/source-currentness-registry.json",
        ],
        "patch_queue_items": ["PQ-001", "PQ-003", "PQ-005"],
    },
    "cinetechbench": {
        "skill_targets": ["cinematic-director", "cinematic-deoil"],
        "knowledge_targets": [
            "20_Source_Registry/cinematography-core.md",
            "20_Source_Registry/ai-video-research-core.md",
            "30_Production_Frameworks/cinematography-to-prompt-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
        ],
        "patch_queue_items": ["PQ-004"],
    },
    "filmaster": {
        "skill_targets": ["cinematic-director", "yu-seedance-director", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/ai-video-research-core.md",
            "30_Production_Frameworks/ai-video-os-protocol-map.md",
            "30_Production_Frameworks/editing-sound-continuity-map.md",
            "30_Production_Frameworks/skill-routing-playbook.md",
        ],
        "patch_queue_items": ["PQ-005"],
    },
    "camera-artist": {
        "skill_targets": ["cinematic-director", "dc-master", "yu-seedance-director"],
        "knowledge_targets": [
            "20_Source_Registry/ai-video-research-core.md",
            "30_Production_Frameworks/ai-video-os-protocol-map.md",
            "30_Production_Frameworks/skill-routing-playbook.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
        ],
        "patch_queue_items": ["PQ-005"],
    },
    "av-phys-bench": {
        "skill_targets": ["cinematic-director", "cinematic-deoil", "yu-seedance-director"],
        "knowledge_targets": [
            "20_Source_Registry/ai-video-research-core.md",
            "20_Source_Registry/sound-design-core.md",
            "30_Production_Frameworks/editing-sound-continuity-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
            "30_Production_Frameworks/retake-qc-taxonomy.md",
        ],
        "patch_queue_items": ["PQ-002", "PQ-004"],
    },
    "multi-robot-moving-actors-filming": {
        "skill_targets": ["cinematic-director", "yu-seedance-director", "dc-master"],
        "knowledge_targets": [
            "20_Source_Registry/ai-video-research-core.md",
            "20_Source_Registry/blocking-staging-core.md",
            "30_Production_Frameworks/blocking-performance-camera-map.md",
            "30_Production_Frameworks/motion-previs-gate.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
        ],
        "patch_queue_items": ["PQ-003", "PQ-005"],
    },
    "before-the-shutter-3d-portrait-planning": {
        "skill_targets": ["cinematic-director", "cinematic-deoil", "yu-seedance-director"],
        "knowledge_targets": [
            "20_Source_Registry/ai-video-research-core.md",
            "20_Source_Registry/blocking-staging-core.md",
            "30_Production_Frameworks/blocking-performance-camera-map.md",
            "30_Production_Frameworks/cinematography-to-prompt-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
        ],
        "patch_queue_items": ["PQ-004", "PQ-005"],
    },
    "seed20-general-model-card": {
        "skill_targets": ["yu-seedance-director"],
        "knowledge_targets": [
            "20_Source_Registry/ai-video-research-core.md",
            "30_Production_Frameworks/skill-routing-playbook.md",
        ],
        "patch_queue_items": ["PQ-002"],
    },
}


def build_entry(source: dict[str, object], currentness_policy: dict[str, object]) -> dict[str, object]:
    source_id = str(source["id"])
    trace = TRACE_MAP[source_id]
    usage_gate = currentness_policy.get("usage_gate", {})
    if not isinstance(usage_gate, dict):
        usage_gate = {}
    refresh_policy = currentness_policy.get("refresh_policy", {})
    if not isinstance(refresh_policy, dict):
        refresh_policy = {}
    entry = {
        "source_id": source_id,
        "source_title": source["title"],
        "source_category": source["category"],
        "quality_tier": source["quality_tier"],
        "checked_on": source["checked_on"],
        "source_volatility": source["volatility"],
        "refresh_lane": currentness_policy.get("refresh_lane"),
        "source_gate_route": usage_gate.get("source_gate_route"),
        "blocks_execution_without_refresh": usage_gate.get("blocks_execution_without_refresh"),
        "blocks_installed_skill_patch_without_refresh": usage_gate.get(
            "blocks_installed_skill_patch_without_refresh"
        ),
        "allowed_without_refresh": usage_gate.get("allowed_without_refresh"),
        "max_age_days_for_patch": refresh_policy.get("max_age_days_for_patch"),
        "supports_notes": source["supports_notes"],
        "skill_targets": trace["skill_targets"],
        "knowledge_targets": trace["knowledge_targets"],
        "patch_queue_items": trace["patch_queue_items"],
        "do_not_infer": source["do_not_infer"],
        "local_use": source["local_use"],
    }
    for field in ["web_fetch_status", "web_fetch_attempted_on", "web_fetch_failure_reason"]:
        if field in currentness_policy:
            entry[field] = currentness_policy[field]
    return entry


def build_traceability() -> dict[str, object]:
    bibliography = build_bibliography()
    currentness = build_currentness_registry()
    sources = bibliography["sources"]
    currentness_by_source_id = {
        str(policy["source_id"]): policy
        for policy in currentness.get("source_policies", [])
        if isinstance(policy, dict)
    }
    missing = sorted(
        str(source["id"])
        for source in sources
        if str(source["id"]) not in TRACE_MAP
    )
    if missing:
        raise ValueError(f"missing trace map entries: {', '.join(missing)}")
    missing_currentness = sorted(
        str(source["id"])
        for source in sources
        if str(source["id"]) not in currentness_by_source_id
    )
    if missing_currentness:
        raise ValueError(
            f"missing source currentness entries: {', '.join(missing_currentness)}"
        )

    entries = [
        build_entry(source, currentness_by_source_id[str(source["id"])])
        for source in sources
    ]
    return {
        "id": "ai-director-source-to-skill-traceability",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "trace_policy": {
            "source_status": "source-dated",
            "boundary": "Do Not Infer provider, legal, API, actor-training, or runtime behavior beyond each source's scope.",
            "patch_gate": "skill_patch_allowed = False",
        },
        "source_count": bibliography["source_count"],
        "entry_count": len(entries),
        "entries": entries,
    }


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def read_existing(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check source-to-skill traceability for the Obsidian skill KB."
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Fail if checked-in traceability differs from generated content.",
    )
    parser.add_argument(
        "--write",
        action="store_true",
        help="Rewrite source-to-skill traceability with generated content.",
    )
    args = parser.parse_args()

    generated = build_traceability()

    if args.write:
        TRACEABILITY_PATH.write_text(normalized_json(generated), encoding="utf-8")
        print(f"wrote {TRACEABILITY_PATH.relative_to(KB)}")
        return 0

    if args.check:
        existing = read_existing(TRACEABILITY_PATH)
        if existing != generated:
            print("source-to-skill traceability is out of date")
            print("run: python3 scripts/generate_obsidian_source_to_skill_traceability.py --write")
            return 1
        print(f"source-to-skill traceability ok: {generated['source_count']} sources")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
