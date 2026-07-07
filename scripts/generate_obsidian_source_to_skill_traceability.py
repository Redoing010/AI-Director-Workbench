from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB
from generate_obsidian_source_bibliography import build_bibliography
from generate_obsidian_source_currentness_registry import build_currentness_registry


TRACEABILITY_PATH = KB / "50_Operations" / "source-to-skill-traceability.json"
GUIDE_PATH = KB / "70_Guides" / "source-to-skill-traceability.zh.md"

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


def build_traceability_guide(traceability: dict[str, object] | None = None) -> str:
    if traceability is None:
        traceability = build_traceability()

    entries = [
        entry
        for entry in traceability.get("entries", [])
        if isinstance(entry, dict)
    ]
    skill_counts: dict[str, int] = {}
    route_counts: dict[str, int] = {}
    pending_live_refresh_entries: list[dict[str, object]] = []
    for entry in entries:
        for skill in entry.get("skill_targets", []):
            skill_counts[str(skill)] = skill_counts.get(str(skill), 0) + 1
        route = str(entry.get("source_gate_route", ""))
        route_counts[route] = route_counts.get(route, 0) + 1
        if entry.get("web_fetch_status") == "pending_live_refresh":
            pending_live_refresh_entries.append(entry)

    lines = [
        "# Source To Skill Traceability",
        "",
        "tags: #source-traceability #source-currentness #obsidian #skills #zh #read-only",
        "",
        "status: source_to_skill_traceability_v1",
        "",
        "## 资料到 Skill 证据链",
        "",
        "这份说明对应 [[50_Operations/source-to-skill-traceability.json|source-to-skill-traceability.json]]，把每一条 source-dated 资料连接到它能支撑的 Skill、知识框架、patch queue 条目和资料时效门禁。",
        "",
        "它必须和 [[50_Operations/source-currentness-registry.json|source-currentness-registry.json]] 一起使用：`source_gate_route`、`blocks_execution_without_refresh`、`blocks_installed_skill_patch_without_refresh`、`allowed_without_refresh` 和 `max_age_days_for_patch` 才是判断资料能否进入执行或 installed skill patch 的硬边界。",
        "",
        "## 当前硬约束",
        "",
        "- `skill_patch_allowed = False`",
        "- `runtime_router_enabled = false`",
        "- 缺少独立输出：`REG-010`, `REG-011`, `REG-012`",
        "- 等待人工决定：`REG-001`, `REG-009`",
        "- 所有 provider、legal、API、actor-training、runtime、delivery 事实都只能按 source-dated 范围使用；Do Not Infer。",
        "",
        "## Skill 覆盖",
        "",
        "| skill | source count | 使用方式 |",
        "| --- | ---: | --- |",
    ]

    for skill in ["dc-master", "cinematic-director", "cinematic-deoil", "yu-seedance-director"]:
        lines.append(
            f"| `{skill}` | {skill_counts.get(skill, 0)} | 只作为 Obsidian 检索、证据链和未来 patch 候选支撑；当前不写入 installed skill。 |"
        )

    lines.extend(
        [
            "",
            "## Source Gate Route 汇总",
            "",
            "| source_gate_route | source count |",
            "| --- | ---: |",
        ]
    )
    for route, count in sorted(route_counts.items()):
        lines.append(f"| `{route}` | {count} |")

    lines.extend(
        [
            "",
            "## 重点来源锚点",
            "",
            "- `Emily2040/seedance-2.0`：只能作为本地 workflow/cache 证据，支撑 `yu-seedance-director` 的 sequence state、retake、reference-role、prompt package 设计，不能当成官方 provider API 合同。",
            "- `Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases`：只能作为 Blender motion-previs / camera path / blocking / timing 证据，不能控制角色身份、最终光线、最终风格或 canon state。",
            "- `Blender Manual Cameras`、`Blender Manual Keyframes`、`Blender Python API Camera`：官方工具边界资料；当前为 `pending_live_refresh`，不能证明 Seedance 会按参考视频照做。",
            "- `Yale Film Analysis Guide` 与 `Yale Mise-en-scene Space`：支撑电影学、场面调度、空间、构图与视听分析词汇。",
            "- `Lee Strasberg Method Acting`、Stanislavski、Meisner、Stella Adler、Practical Aesthetics、Michael Chekhov：支撑专业表演词汇，但必须转成 visible behavior / objective / obstacle / playable action，不能直接写私密创伤或 emotion-only 指令。",
            "",
            "## Pending Live Refresh",
            "",
            "`pending_live_refresh` 表示 URL 和来源元数据已经登记，但当前 Codex 环境没有抓到页面正文。它可以作为 source-dated vocabulary，不能作为 current content verification。",
            "",
            "| source | attempted on | failure reason |",
            "| --- | --- | --- |",
        ]
    )
    for entry in pending_live_refresh_entries:
        title = str(entry.get("source_title", ""))
        attempted_on = str(entry.get("web_fetch_attempted_on", ""))
        failure_reason = str(entry.get("web_fetch_failure_reason", ""))
        lines.append(f"| {title} | {attempted_on} | {failure_reason} |")

    lines.extend(
        [
            "",
            "## Source To Skill Matrix",
            "",
            "| source | target skills | refresh lane | source_gate_route | blocks execution | blocks skill patch | allowed without refresh |",
            "| --- | --- | --- | --- | --- | --- | --- |",
        ]
    )
    for entry in entries:
        lines.append(
            "| "
            f"{entry['source_title']} | "
            f"`{', '.join(entry.get('skill_targets', []))}` | "
            f"`{entry.get('refresh_lane')}` | "
            f"`{entry.get('source_gate_route')}` | "
            f"`{entry.get('blocks_execution_without_refresh')}` | "
            f"`{entry.get('blocks_installed_skill_patch_without_refresh')}` | "
            f"{entry.get('allowed_without_refresh')} |"
        )

    lines.extend(
        [
            "",
            "## 使用规则",
            "",
            "- 先看 source 是否支持目标 Skill，再看 `source_gate_route` 决定交给 `seedance-2-operator`、`source-refresh-log`、rights review、external-source inventory 还是 craft-term registry。",
            "- 当 `blocks_execution_without_refresh = true` 时，不要把该资料用于执行 payload、模型 ID、上传限制、价格、地区可用性或 provider 当前事实。",
            "- 当 `blocks_installed_skill_patch_without_refresh = true` 时，不要把该资料写入 `/Users/yu/.codex/skills/*/SKILL.md` 或 `skill-upgrades/*/SKILL.md`。",
            "- 当 `allowed_without_refresh` 只允许 vocabulary / source-dated context 时，只能用于 Obsidian 检索、术语翻译、证据边界或人工审查。",
            "- 如果中文任务问“这个资料能不能支撑当前提示词/Skill/平台事实”，先查本指南，再查 [[70_Guides/source-claim-routing.zh|资料声明路由]] 和 [[70_Guides/source-currentness-gate.zh|资料时效性门禁]]。",
        ]
    )
    return "\n".join(lines) + "\n"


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
    generated_guide = build_traceability_guide(generated)

    if args.write:
        TRACEABILITY_PATH.write_text(normalized_json(generated), encoding="utf-8")
        GUIDE_PATH.write_text(generated_guide, encoding="utf-8")
        print(f"wrote {TRACEABILITY_PATH.relative_to(KB)}")
        print(f"wrote {GUIDE_PATH.relative_to(KB)}")
        return 0

    if args.check:
        failures: list[str] = []
        existing = read_existing(TRACEABILITY_PATH)
        if existing != generated:
            failures.append("source-to-skill traceability is out of date")
        if not GUIDE_PATH.is_file() or GUIDE_PATH.read_text(encoding="utf-8") != generated_guide:
            failures.append("source-to-skill traceability guide is out of date")
        if failures:
            for failure in failures:
                print(failure)
            print("run: python3 scripts/generate_obsidian_source_to_skill_traceability.py --write")
            return 1
        print(f"source-to-skill traceability ok: {generated['source_count']} sources")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
