from __future__ import annotations

import argparse
import json
from pathlib import Path

from generate_obsidian_source_bibliography import build_bibliography
from generate_obsidian_source_to_skill_traceability import build_traceability
from obsidian_skill_knowledge_base_config import KB


REGISTRY_PATH = KB / "50_Operations" / "source-coverage-audit.json"
GUIDE_PATH = KB / "70_Guides" / "source-coverage-audit.zh.md"

DOMAIN_DEFINITIONS: list[dict[str, object]] = [
    {
        "id": "seedance_provider_and_research",
        "zh_name": "Seedance 供应商与模型研究",
        "required_source_ids": [
            "bytedance-seedance-20-page",
            "seedance-20-arxiv-model-card",
            "emily2040-seedance-20",
        ],
        "evidence_paths": [
            "20_Source_Registry/seedance-2.0-import.md",
            "20_Source_Registry/seedance-reference-index.md",
            "20_Source_Registry/ai-video-research-core.md",
            "50_Operations/source-currentness-registry.json",
        ],
        "domain_boundary": "Do Not Infer active model IDs, API payloads, pricing, regions, upload limits, or provider policy from cached notes.",
    },
    {
        "id": "blender_motion_previs_workflow",
        "zh_name": "Blender motion-previs 工作流",
        "required_source_ids": ["evolink-blender-seedance-workflow"],
        "evidence_paths": [
            "20_Source_Registry/blender-seedance-import.md",
            "20_Source_Registry/blender-case-index.md",
            "30_Production_Frameworks/motion-previs-gate.md",
            "30_Production_Frameworks/reference-role-boundary-matrix.md",
        ],
        "domain_boundary": "Do Not Infer identity, final style, final light, canon state, or story outcome from Blender motion-previs evidence.",
    },
    {
        "id": "blender_official_tooling",
        "zh_name": "Blender 官方工具边界",
        "required_source_ids": [
            "blender-manual-cameras",
            "blender-manual-keyframes",
            "blender-python-api-camera",
        ],
        "evidence_paths": [
            "20_Source_Registry/blender-official-tooling-core.md",
            "30_Production_Frameworks/blender-previs-tooling-map.md",
            "30_Production_Frameworks/motion-previs-gate.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
        ],
        "domain_boundary": "Do Not Infer Seedance provider behavior, generated-video adherence, final identity, final style, final lighting, or canon outcome from Blender official camera/keyframe/API tooling facts.",
    },
    {
        "id": "film_studies_language",
        "zh_name": "电影学与场面调度语言",
        "required_source_ids": ["yale-film-analysis-guide", "yale-mise-en-scene-space"],
        "evidence_paths": [
            "20_Source_Registry/film-studies-core.md",
            "20_Source_Registry/blocking-staging-core.md",
            "30_Production_Frameworks/ai-video-os-protocol-map.md",
        ],
        "domain_boundary": "Do Not Infer fixed style rules from film-analysis vocabulary.",
    },
    {
        "id": "directing_and_screenwriting",
        "zh_name": "导演与编剧",
        "required_source_ids": ["dga-craft-directing", "academy-nicholl-scoring-rubric"],
        "evidence_paths": [
            "20_Source_Registry/directing-screenwriting-core.md",
            "30_Production_Frameworks/script-to-shot-breakdown-map.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
        ],
        "domain_boundary": "Do Not Infer a universal story formula or named-director style authorization from craft references.",
    },
    {
        "id": "cinematography",
        "zh_name": "摄影与镜头语言",
        "required_source_ids": ["asc-about", "yale-film-analysis-guide"],
        "evidence_paths": [
            "20_Source_Registry/cinematography-core.md",
            "30_Production_Frameworks/cinematography-to-prompt-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
        ],
        "domain_boundary": "Do Not Infer delivery certification or lens/camera metadata from prompt language.",
    },
    {
        "id": "editing_and_script_supervision",
        "zh_name": "剪辑、场记与连续性",
        "required_source_ids": ["american-cinema-editors-about", "bvr-script-supervisor-berufsbild"],
        "evidence_paths": [
            "20_Source_Registry/editing-continuity-core.md",
            "20_Source_Registry/script-supervision-continuity-core.md",
            "30_Production_Frameworks/continuity-tracking-map.md",
            "30_Production_Frameworks/editing-sound-continuity-map.md",
        ],
        "domain_boundary": "Do Not Infer accepted end state or continuity locks from a broad continuity instruction.",
    },
    {
        "id": "blocking_and_staging",
        "zh_name": "走位、调度与遮挡风险",
        "required_source_ids": ["yale-mise-en-scene-space", "multi-robot-moving-actors-filming"],
        "evidence_paths": [
            "20_Source_Registry/blocking-staging-core.md",
            "30_Production_Frameworks/blocking-performance-camera-map.md",
            "30_Production_Frameworks/continuity-tracking-map.md",
        ],
        "domain_boundary": "Do Not Infer complex group motion can be solved by text-only prompting when coverage priority is unclear.",
    },
    {
        "id": "stunt_action_safety",
        "zh_name": "动作安全与真实拍摄边界",
        "required_source_ids": ["csatf-safety-bulletins"],
        "evidence_paths": [
            "20_Source_Registry/stunt-action-safety-core.md",
            "20_Source_Registry/film-production-professional-standards.md",
            "30_Production_Frameworks/action-safety-to-prompt-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
        ],
        "domain_boundary": "Do Not Infer stunt coordination, legal clearance, set safety, or real-performer permission from an AI-video prompt or source-dated safety note.",
    },
    {
        "id": "sound_design_and_delivery",
        "zh_name": "声音设计与响度交付",
        "required_source_ids": ["cinema-audio-society-about", "ebu-r128-loudness"],
        "evidence_paths": [
            "20_Source_Registry/sound-design-core.md",
            "30_Production_Frameworks/editing-sound-continuity-map.md",
        ],
        "domain_boundary": "Do Not Infer music, ambience, or loudness compliance from emotional intent or prompt wording.",
    },
    {
        "id": "color_management_and_delivery",
        "zh_name": "色彩管理与交付",
        "required_source_ids": [
            "aces-color-management-docs",
            "smpte-aces-standards-suite",
            "opencolorio-color-management",
        ],
        "evidence_paths": [
            "20_Source_Registry/color-management-delivery-core.md",
            "30_Production_Frameworks/color-pipeline-delivery-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
        ],
        "domain_boundary": "Do Not Infer LUT, AMF, transform, or delivery QC evidence unless that evidence exists.",
    },
    {
        "id": "production_design_and_costume",
        "zh_name": "美术、置景与服装",
        "required_source_ids": [
            "art-directors-guild-production-design",
            "costume-designers-guild-costume-design",
        ],
        "evidence_paths": [
            "20_Source_Registry/production-design-core.md",
            "30_Production_Frameworks/production-design-to-prompt-map.md",
            "30_Production_Frameworks/reference-role-boundary-matrix.md",
        ],
        "domain_boundary": "Do Not Infer prop, costume, logo, set, or protected design rights from visual availability or resemblance.",
    },
    {
        "id": "professional_acting",
        "zh_name": "专业表演与演员训练",
        "required_source_ids": [
            "lee-strasberg-method-acting",
            "neighborhood-playhouse-meisner",
            "atlantic-acting-school-practical-aesthetics",
            "micha-michael-chekhov-technique",
        ],
        "evidence_paths": [
            "20_Source_Registry/performance-acting-core.md",
            "20_Source_Registry/acting-schools-core.md",
            "30_Production_Frameworks/acting-performance-to-prompt-map.md",
        ],
        "domain_boundary": "Do Not Infer actor-training authority from secondary summaries, and do not prompt private trauma recall.",
    },
    {
        "id": "performance_consent_safety",
        "zh_name": "亲密戏同意边界与表演安全",
        "required_source_ids": [
            "intimacy-on-set-guidelines",
            "sag-aftra-intimacy-coordinator-standards",
        ],
        "evidence_paths": [
            "20_Source_Registry/performance-consent-safety-core.md",
            "20_Source_Registry/performance-acting-core.md",
            "30_Production_Frameworks/performance-consent-to-prompt-map.md",
            "30_Production_Frameworks/acting-performance-to-prompt-map.md",
            "30_Production_Frameworks/film-craft-qc-checklist.md",
        ],
        "domain_boundary": "Do Not Infer performer consent, nudity agreement, intimacy coordinator approval, closed-set protocol, or real-world touch permission from AI-video prompt text or source-dated notes.",
    },
    {
        "id": "rights_provenance_and_authorization",
        "zh_name": "权利、来源、授权与数字替身",
        "required_source_ids": [
            "no-fakes-act-2025",
            "usco-ai-initiative-page",
            "usco-ai-registration-guidance",
            "usco-ai-digital-replicas-report",
            "creative-commons-licenses",
        ],
        "evidence_paths": [
            "20_Source_Registry/rights-provenance-authorization-core.md",
            "20_Source_Registry/film-production-professional-standards.md",
            "30_Production_Frameworks/rights-clearance-reference-map.md",
            "30_Production_Frameworks/reference-role-boundary-matrix.md",
        ],
        "domain_boundary": "Do Not Infer clearance from web availability, style similarity, public visibility, or reference-role assignment.",
    },
    {
        "id": "ai_video_research_and_benchmarks",
        "zh_name": "AI 视频研究与评测",
        "required_source_ids": [
            "cinetechbench",
            "filmaster",
            "camera-artist",
            "av-phys-bench",
            "before-the-shutter-3d-portrait-planning",
        ],
        "evidence_paths": [
            "20_Source_Registry/ai-video-research-core.md",
            "30_Production_Frameworks/cinematography-to-prompt-map.md",
            "30_Production_Frameworks/motion-previs-gate.md",
        ],
        "domain_boundary": "Do Not Infer production readiness or hosted-model behavior from benchmark or research-system claims.",
    },
]


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def _trace_by_source_id() -> dict[str, dict[str, object]]:
    traceability = build_traceability()
    return {
        str(entry["source_id"]): entry
        for entry in traceability.get("entries", [])
        if isinstance(entry, dict)
    }


def _source_by_id() -> dict[str, dict[str, object]]:
    bibliography = build_bibliography()
    return {
        str(source["id"]): source
        for source in bibliography.get("sources", [])
        if isinstance(source, dict)
    }


def _merge_unique(values: list[object]) -> list[str]:
    merged: set[str] = set()
    for value in values:
        if isinstance(value, list):
            for item in value:
                if isinstance(item, str) and item:
                    merged.add(item)
        elif isinstance(value, str) and value:
            merged.add(value)
    return sorted(merged)


def _build_domain(
    definition: dict[str, object],
    sources_by_id: dict[str, dict[str, object]],
    trace_by_id: dict[str, dict[str, object]],
) -> dict[str, object]:
    required_source_ids = [
        str(source_id)
        for source_id in definition.get("required_source_ids", [])
        if isinstance(source_id, str)
    ]
    missing_source_ids = [
        source_id for source_id in required_source_ids if source_id not in sources_by_id
    ]
    present_source_ids = [
        source_id for source_id in required_source_ids if source_id in sources_by_id
    ]
    traces = [trace_by_id[source_id] for source_id in present_source_ids if source_id in trace_by_id]
    sources = [sources_by_id[source_id] for source_id in present_source_ids]

    evidence_paths = [
        str(path)
        for path in definition.get("evidence_paths", [])
        if isinstance(path, str)
    ]
    missing_evidence_paths = [
        path for path in evidence_paths if not (KB / path).is_file()
    ]

    coverage_state = (
        "covered"
        if not missing_source_ids and not missing_evidence_paths and len(present_source_ids) > 0
        else "missing_evidence"
    )
    return {
        "id": definition["id"],
        "zh_name": definition["zh_name"],
        "coverage_state": coverage_state,
        "source_ids": present_source_ids,
        "missing_source_ids": missing_source_ids,
        "source_categories": _merge_unique([source.get("category", "") for source in sources]),
        "quality_tiers": _merge_unique([source.get("quality_tier", "") for source in sources]),
        "skill_targets": _merge_unique([trace.get("skill_targets", []) for trace in traces]),
        "knowledge_targets": _merge_unique([trace.get("knowledge_targets", []) for trace in traces]),
        "patch_queue_items": _merge_unique([trace.get("patch_queue_items", []) for trace in traces]),
        "evidence_paths": evidence_paths,
        "missing_evidence_paths": missing_evidence_paths,
        "domain_boundary": definition["domain_boundary"],
        "source_status": "source-dated",
        "do_not_infer": definition["domain_boundary"],
    }


def build_source_coverage_audit() -> dict[str, object]:
    sources_by_id = _source_by_id()
    trace_by_id = _trace_by_source_id()
    domains = [
        _build_domain(definition, sources_by_id, trace_by_id)
        for definition in DOMAIN_DEFINITIONS
    ]
    missing_domains = [
        str(domain["id"])
        for domain in domains
        if domain.get("coverage_state") != "covered"
    ]
    return {
        "id": "ai-director-source-coverage-audit",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "coverage_status": "covered_with_source_dated_gates" if not missing_domains else "missing_source_domains",
        "source_count": len(sources_by_id),
        "required_domain_count": len(DOMAIN_DEFINITIONS),
        "covered_domain_count": len(DOMAIN_DEFINITIONS) - len(missing_domains),
        "missing_domain_count": len(missing_domains),
        "missing_domain_ids": missing_domains,
        "skill_patch_allowed": False,
        "runtime_router_enabled": False,
        "coverage_policy": {
            "source_status": "source-dated",
            "boundary": "Do Not Infer provider, legal, API, actor-training, rights, runtime, or production delivery behavior beyond each source's scope.",
            "installed_skill_patch_policy": "Coverage proves the Obsidian knowledge layer only; it does not authorize installed skill patching.",
        },
        "domains": domains,
    }


def build_guide(audit: dict[str, object] | None = None) -> str:
    if audit is None:
        audit = build_source_coverage_audit()

    lines = [
        "# 资料覆盖审计",
        "",
        "tags: #source-coverage #obsidian #skills #zh",
        "",
        "status: source_coverage_audit_v1",
        "",
        "## 当前状态",
        "",
        f"- 覆盖状态：`{audit['coverage_status']}`",
        f"- 资料源数量：`{audit['source_count']}`",
        f"- 必需资料域：`{audit['required_domain_count']}`",
        f"- 缺失资料域：`{audit['missing_domain_count']}`",
        "- `skill_patch_allowed = False`",
        "- `runtime_router_enabled = false`",
        "- Do Not Infer provider、legal、API、actor-training、rights、runtime 或 delivery 事实。",
        "",
        "## 覆盖资料域",
        "",
        "| domain | 中文 | sources | state |",
        "| --- | --- | ---: | --- |",
    ]
    for domain in audit.get("domains", []):
        if not isinstance(domain, dict):
            continue
        lines.append(
            "| "
            f"`{domain['id']}` | "
            f"{domain['zh_name']} | "
            f"{len(domain.get('source_ids', []))} | "
            f"`{domain['coverage_state']}` |"
        )

    lines.extend(
        [
            "",
            "## 使用边界",
            "",
            "- Seedance provider/API 当前事实仍必须走资料时效性门禁。",
            "- Blender 只能作为 motion-previs 证据，不能控制身份、最终风格、最终光线或 canon state。",
            "- 电影学与专业表演资料只转换成 prompt-safe translation，不作为固定风格公式。",
            "- rights / provenance / authorization 资料只建立审查边界，不构成法律意见。",
            "- 本审计只能证明 Obsidian Skill KB 的资料域覆盖，不授权 installed skill patch。",
            "",
            "## 验证",
            "",
            "```bash",
            "python3 scripts/generate_obsidian_source_coverage_audit.py --check",
            "python3 scripts/validate_obsidian_source_coverage_audit.py",
            "```",
        ]
    )
    return "\n".join(lines) + "\n"


def read_existing(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate or check Obsidian source coverage audit.")
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated = build_source_coverage_audit()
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
        elif read_existing(REGISTRY_PATH) != generated:
            failures.append("source coverage audit is out of date")
        if not GUIDE_PATH.is_file():
            failures.append(f"missing {GUIDE_PATH.relative_to(KB)}")
        elif GUIDE_PATH.read_text(encoding="utf-8") != generated_guide:
            failures.append("source coverage guide is out of date")
        if failures:
            for failure in failures:
                print(failure)
            print("run: python3 scripts/generate_obsidian_source_coverage_audit.py --write")
            return 1
        print(f"source coverage audit ok: {generated['covered_domain_count']} domains")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
