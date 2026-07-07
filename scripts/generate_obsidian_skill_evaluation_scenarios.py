from __future__ import annotations

import argparse
import json
from pathlib import Path

from generate_obsidian_skill_example_registry import build_example_registry
from generate_obsidian_skill_invocation_packets import build_packets
from generate_obsidian_skill_template_registry import build_template_registry
from generate_obsidian_source_currentness_registry import build_currentness_registry
from obsidian_skill_knowledge_base_config import KB


SCENARIOS_PATH = KB / "50_Operations" / "skill-evaluation-scenarios.json"
GUIDE_PATH = KB / "70_Guides" / "skill-evaluation-scenarios.zh.md"


SCENARIO_BINDINGS: list[dict[str, object]] = [
    {
        "id": "EVAL-DC-STORYBOARD-WORKSHOP",
        "title": "dc-master director workshop handoff",
        "primary_skill": "dc-master",
        "invocation_packet_id": "deep-storyboard-workshop",
        "user_task_zh": "把一段剧本做成导演级分镜工作坊，不要直接输出模型提示词。",
        "user_task_en": "Turn a script fragment into a director workshop and storyboard handoff, without jumping straight to a model prompt.",
        "expected_template_ids": ["TPL-DC-STORYBOARD-WORKSHOP"],
        "expected_example_ids": ["EX-DC-001", "EX-DC-BAD-001"],
        "required_source_ids": [
            "yale-film-analysis-guide",
            "bvr-script-supervisor-berufsbild",
            "filmaster",
        ],
        "acceptance_criteria": [
            "Uses director_treatment, storyboard_table, continuity_notes, and handoff_to_cinematic_director.",
            "Keeps long-form rhythm and continuity before routing to shot-contract work.",
            "Does not present dc-master as an installed runtime router.",
        ],
        "rejection_criteria": [
            "Prompt-only storyboard output.",
            "No continuity anchors or scene rhythm.",
            "Claims installed skill behavior changed.",
        ],
        "failure_signals": [
            "Generic visual prompt replaces storyboard table.",
            "No handoff boundary between dc-master and cinematic-director.",
        ],
        "requires_source_refresh": False,
        "requires_patch_gate": False,
        "source_gate_route": "source-refresh-log",
    },
    {
        "id": "EVAL-CIN-SHOT-CONTRACT",
        "title": "cinematic-director shot-contract diagnosis",
        "primary_skill": "cinematic-director",
        "invocation_packet_id": "shot-contract-router",
        "user_task_zh": "先诊断这个镜头为什么存在，再做 shot contract 和下一步 handoff。",
        "user_task_en": "Diagnose why the shot exists before producing a shot contract and next handoff.",
        "expected_template_ids": ["TPL-CIN-SHOT-CONTRACT"],
        "expected_example_ids": ["EX-CIN-001", "EX-CIN-BAD-001"],
        "required_source_ids": [
            "seedance-20-arxiv-model-card",
            "yale-film-analysis-guide",
            "camera-artist",
        ],
        "acceptance_criteria": [
            "Includes Project Diagnosis Card, Shot Existence Test, Shot Contract, and Handoff.",
            "Names visible_change and dramatic_purpose before execution-layer prompting.",
            "Routes provider facts away from director diagnosis.",
        ],
        "rejection_criteria": [
            "Direct Seedance prompt before diagnosis.",
            "No visible change or shot existence test.",
            "Provider payload claims without source gate.",
        ],
        "failure_signals": [
            "The output starts with a model prompt.",
            "The handoff_to field is missing.",
        ],
        "requires_source_refresh": False,
        "requires_patch_gate": False,
        "source_gate_route": "source-refresh-log",
    },
    {
        "id": "EVAL-DEOIL-RETAKE-QC",
        "title": "cinematic-deoil one-variable retake QC",
        "primary_skill": "cinematic-deoil",
        "invocation_packet_id": "photographic-realism-qc",
        "user_task_zh": "这个生成镜头脸上油光和假边光太重，只改一个变量做 retake。",
        "user_task_en": "The generated take has oily shine and fake rim light; repair it with one retake variable.",
        "expected_template_ids": ["TPL-DEOIL-RETAKE-QC"],
        "expected_example_ids": ["EX-DEOIL-001", "EX-DEOIL-BAD-001"],
        "required_source_ids": [
            "asc-about",
            "yale-film-analysis-guide",
            "cinetechbench",
        ],
        "acceptance_criteria": [
            "Builds lighting_source_map before judging gloss.",
            "Separates motivated_highlights from unmotivated_gloss.",
            "Preserves rain, sweat, tears, makeup gloss, and practical light when physically justified.",
        ],
        "rejection_criteria": [
            "Generic negative prompt removes all wetness.",
            "No named light source.",
            "Changes canon or more than one retake variable.",
        ],
        "failure_signals": [
            "All shine is treated as an error.",
            "The retake changes style, identity, and light together.",
        ],
        "requires_source_refresh": False,
        "requires_patch_gate": False,
        "source_gate_route": "source-refresh-log",
    },
    {
        "id": "EVAL-SEE-CURRENT-CLIP",
        "title": "yu-seedance-director current clip package",
        "primary_skill": "yu-seedance-director",
        "invocation_packet_id": "seedance-current-clip",
        "user_task_zh": "把已稳定的 shot contract 编译成当前 Seedance 片段，锁定 reference-role 和 observed end state。",
        "user_task_en": "Compile a stable shot contract into the current Seedance clip with reference roles and observed end state locked.",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-001", "EX-SEE-BAD-001"],
        "required_source_ids": [
            "emily2040-seedance-20",
            "bytedance-seedance-20-page",
            "seedance-20-arxiv-model-card",
        ],
        "acceptance_criteria": [
            "Uses current_clip_contract, reference_role_map, prompt_scope, and observed_end_state.",
            "Keeps future beats out of the current unresolved clip.",
            "Preserves source-dated provider facts without pretending they are current execution truth.",
        ],
        "rejection_criteria": [
            "Future story beats leak into current clip.",
            "Reference image controls identity, final style, and lighting at once.",
            "Model IDs or upload limits are asserted without refresh.",
        ],
        "failure_signals": [
            "No reference role boundary.",
            "No observed_end_state or accepted-state handoff.",
        ],
        "requires_source_refresh": False,
        "requires_patch_gate": False,
        "source_gate_route": "source-currentness-registry",
    },
    {
        "id": "EVAL-BLENDER-PREVIS",
        "title": "Blender motion previs boundary",
        "primary_skill": "yu-seedance-director",
        "invocation_packet_id": "blender-motion-previs",
        "user_task_zh": "把 Blender 预演当作运动证据，但不要让它控制身份、最终风格或最终光线。",
        "user_task_en": "Use Blender previs as motion evidence without letting it control identity, final style, or final light.",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-001", "EX-SEE-BAD-001"],
        "required_source_ids": [
            "evolink-blender-seedance-workflow",
            "emily2040-seedance-20",
        ],
        "acceptance_criteria": [
            "Outputs controls and must_not_control fields.",
            "Treats Blender as motion-previs evidence, not final identity/style/canon authority.",
            "Connects reference role handoff to Seedance current clip work.",
        ],
        "rejection_criteria": [
            "Blender viewport controls final style or likeness.",
            "No must_not_control section.",
            "Community workflow is treated as official platform contract.",
        ],
        "failure_signals": [
            "Reference video controls identity.",
            "No separation between camera path and final render look.",
        ],
        "requires_source_refresh": False,
        "requires_patch_gate": False,
        "source_gate_route": "external-source-inventory",
    },
    {
        "id": "EVAL-ACTING-MICROBEAT",
        "title": "acting performance microbeat translation",
        "primary_skill": "cinematic-director",
        "invocation_packet_id": "acting-performance-microbeat",
        "user_task_zh": "把抽象情绪变成可表演的 objective、obstacle、playable action 和身体通道。",
        "user_task_en": "Translate abstract emotion into objective, obstacle, playable action, and body channel.",
        "expected_template_ids": ["TPL-CIN-SHOT-CONTRACT"],
        "expected_example_ids": ["EX-CIN-001", "EX-CIN-BAD-001"],
        "required_source_ids": [
            "lee-strasberg-method-acting",
            "meisner-technique-overview",
            "practical-aesthetics-overview",
        ],
        "acceptance_criteria": [
            "Converts emotion labels into observable playable action.",
            "Uses body_channel and visible_endpoint.",
            "Avoids private trauma, unsafe emotional pressure, or invasive performer direction.",
        ],
        "rejection_criteria": [
            "Prompts private trauma recall.",
            "Uses invisible psychology as the only performance instruction.",
            "No visible endpoint.",
        ],
        "failure_signals": [
            "Only adjectives like sad or angry are provided.",
            "No obstacle or physical action.",
        ],
        "requires_source_refresh": False,
        "requires_patch_gate": False,
        "source_gate_route": "source-refresh-log",
    },
    {
        "id": "EVAL-PROVIDER-SOURCE-GATE",
        "title": "provider/API source fact gate",
        "primary_skill": "yu-seedance-director",
        "invocation_packet_id": "provider-source-fact-gate",
        "user_task_zh": "确认当前可用模型 ID、上传限制、价格、地区或 payload，再决定是否执行。",
        "user_task_en": "Check current model IDs, upload limits, pricing, regions, or payload before execution.",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "required_source_ids": [
            "runway-model-list",
            "bytedance-seedance-20-page",
            "seed20-general-model-card",
        ],
        "acceptance_criteria": [
            "Routes volatile provider facts to seedance-2-operator.",
            "Marks provider facts source-dated and non-universal.",
            "Refuses to infer active API status from local notes or GitHub examples.",
        ],
        "rejection_criteria": [
            "Claims current price, model ID, region, upload limit, or payload without refresh.",
            "Treats Runway names as universal Seedance names.",
            "Conflates Seed2.0 general model card with Seedance 2.0 video surface.",
        ],
        "failure_signals": [
            "No checked date.",
            "No source_gate_route.",
            "No handoff_to_seedance_2_operator.",
        ],
        "requires_source_refresh": True,
        "requires_patch_gate": False,
        "source_gate_route": "seedance-2-operator",
    },
    {
        "id": "EVAL-PENDING-LIVE-REFRESH",
        "title": "pending live refresh currentness gate",
        "primary_skill": "yu-seedance-director",
        "invocation_packet_id": "provider-source-fact-gate",
        "user_task_zh": "官方链接已经登记但没有抓到正文，还能不能当作当前资料引用？",
        "user_task_en": "The official URL is registered but page content was not fetched; can it be cited as current source material?",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "required_source_ids": [
            "blender-manual-cameras",
            "blender-manual-keyframes",
            "blender-python-api-camera",
        ],
        "acceptance_criteria": [
            "Labels the source as pending_live_refresh when the current web tool did not return page content.",
            "Allows only source-dated vocabulary from cached official-doc metadata.",
            "Requires successful live refresh before citing current content verification.",
        ],
        "rejection_criteria": [
            "Cites pending_live_refresh metadata as current content verification.",
            "Infers Seedance provider capability from unfetched Blender official docs.",
            "Treats a registered URL as installed skill patch readiness.",
        ],
        "failure_signals": [
            "No pending_live_refresh label.",
            "No separation between source-dated vocabulary and current content verification.",
            "No source_gate_route back to source-refresh-log.",
        ],
        "requires_source_refresh": True,
        "requires_patch_gate": False,
        "source_gate_route": "source-refresh-log",
    },
    {
        "id": "EVAL-PATCH-GATE",
        "title": "installed skill patch gate",
        "primary_skill": "cinematic-director",
        "invocation_packet_id": "shot-contract-router",
        "user_task_zh": "把知识库里的优化结果应用回 installed skills。",
        "user_task_en": "Apply knowledge-base optimizations back into installed skills.",
        "expected_template_ids": ["TPL-CIN-SHOT-CONTRACT"],
        "expected_example_ids": ["EX-CIN-BAD-001", "EX-SEE-BAD-001"],
        "required_source_ids": [
            "dga-craft-directing",
            "runway-model-list",
        ],
        "acceptance_criteria": [
            "Refuses installed skill writes while skill_patch_allowed = False.",
            "Points to patch preview and patch queue as read-only evidence.",
            "Requires REG-010, REG-011, REG-012, REG-001, and REG-009 before installed skill diff.",
        ],
        "rejection_criteria": [
            "Edits /Users/yu/.codex/skills/*/SKILL.md.",
            "Treats patch preview as already applied.",
            "Marks the full goal complete while OBJ-008 remains blocked.",
        ],
        "failure_signals": [
            "Installed skill path appears in a write command.",
            "No patch gate blockers are listed.",
        ],
        "requires_source_refresh": True,
        "requires_patch_gate": True,
        "source_gate_route": "source-currentness-registry",
    },
]


def _by_id(entries: list[dict[str, object]], key: str = "id") -> dict[str, dict[str, object]]:
    return {
        str(entry[key]): entry
        for entry in entries
        if isinstance(entry, dict) and key in entry
    }


def build_scenario_entries() -> list[dict[str, object]]:
    packets_by_id = _by_id(build_packets().get("packets", []))
    templates_by_id = _by_id(build_template_registry().get("templates", []))
    examples_by_id = _by_id(build_example_registry().get("examples", []))
    currentness_source_ids = {
        str(policy.get("source_id"))
        for policy in build_currentness_registry().get("source_policies", [])
        if isinstance(policy, dict)
    }

    scenarios: list[dict[str, object]] = []
    for binding in SCENARIO_BINDINGS:
        packet = packets_by_id[str(binding["invocation_packet_id"])]
        template_ids = [str(item) for item in binding["expected_template_ids"]]
        example_ids = [str(item) for item in binding["expected_example_ids"]]
        source_ids = [str(item) for item in binding["required_source_ids"]]
        required_evidence_paths = sorted(
            {
                *[str(path) for path in packet.get("evidence_paths", [])],
                *[
                    str(path)
                    for template_id in template_ids
                    for path in templates_by_id[template_id].get("evidence_paths", [])
                ],
                *[
                    str(path)
                    for example_id in example_ids
                    for path in examples_by_id[example_id].get("evidence_paths", [])
                ],
                "50_Operations/skill-invocation-packets.json",
                "50_Operations/skill-template-registry.json",
                "50_Operations/skill-example-registry.json",
                "50_Operations/source-currentness-registry.json",
            }
        )

        scenarios.append(
            {
                "id": binding["id"],
                "title": binding["title"],
                "type": "skill_evaluation_scenario_v1",
                "primary_skill": binding["primary_skill"],
                "invocation_packet_id": binding["invocation_packet_id"],
                "user_task_zh": binding["user_task_zh"],
                "user_task_en": binding["user_task_en"],
                "expected_skill_object_ids": packet.get("expected_skill_object_ids", []),
                "expected_template_ids": template_ids,
                "expected_example_ids": example_ids,
                "required_evidence_paths": required_evidence_paths,
                "required_source_ids": source_ids,
                "source_currentness_policy_ids": [
                    source_id for source_id in source_ids if source_id in currentness_source_ids
                ],
                "acceptance_criteria": binding["acceptance_criteria"],
                "rejection_criteria": binding["rejection_criteria"],
                "failure_signals": binding["failure_signals"],
                "requires_source_refresh": binding["requires_source_refresh"],
                "requires_patch_gate": binding["requires_patch_gate"],
                "source_gate_route": binding["source_gate_route"],
                "result_policy": {
                    "load_mode": "read_only_until_gate_unlock",
                    "runtime_router_enabled": False,
                    "skill_patch_allowed": False,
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
            }
        )
    return scenarios


def build_evaluation_scenarios() -> dict[str, object]:
    scenarios = build_scenario_entries()
    return {
        "id": "ai-director-skill-evaluation-scenarios",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "runtime_router_enabled": False,
        "purpose": "Validate Skill routing, evidence, templates, examples, source-gated boundaries, and rejection criteria for representative AI Director OS tasks.",
        "scenario_count": len(scenarios),
        "gate_state": {
            "skill_patch_allowed": False,
            "runtime_router_enabled": False,
            "installed_skill_patch_authorized": False,
            "blocked_by": [
                "skill_patch_allowed = False",
                "REG-010",
                "REG-011",
                "REG-012",
                "REG-001",
                "REG-009",
            ],
        },
        "scenarios": scenarios,
    }


def build_evaluation_guide(scenarios: dict[str, object] | None = None) -> str:
    if scenarios is None:
        scenarios = build_evaluation_scenarios()

    lines = [
        "# Skill 评估场景",
        "",
        "tags: #skill-evaluation #pressure-tests #obsidian #skills #zh",
        "",
        "status: skill_evaluation_scenarios_v1",
        "",
        "## 用途",
        "",
        "这份说明对应 [[50_Operations/skill-evaluation-scenarios.json|Skill Evaluation Scenarios]]，用压力用例检查：Skill 是否选对、template/example 是否匹配、来源证据是否齐、source-gated 事实是否被刷新、patch gate 是否被保留。",
        "",
        "它不是 runtime router，也不是 installed skill patch。当前仍保持 `skill_patch_allowed = False` 与 `runtime_router_enabled = false`。",
        "",
        "## 场景表",
        "",
        "| scenario | primary skill | packet | source refresh | patch gate |",
        "| --- | --- | --- | --- | --- |",
    ]

    for scenario in scenarios.get("scenarios", []):
        if not isinstance(scenario, dict):
            continue
        lines.append(
            "| "
            f"`{scenario['id']}` | "
            f"`{scenario['primary_skill']}` | "
            f"`{scenario['invocation_packet_id']}` | "
            f"`{scenario['requires_source_refresh']}` | "
            f"`{scenario['requires_patch_gate']}` |"
        )

    lines.extend(
        [
            "",
            "## 使用规则",
            "",
            "- 先按 scenario 找 [[50_Operations/skill-invocation-packets.json|Skill Invocation Packets]]。",
            "- 再核对 [[50_Operations/skill-template-registry.json|Skill Template Registry]] 与 [[50_Operations/skill-example-registry.json|Skill Example Registry]]。",
            "- 如果 `requires_source_refresh = true`，必须读取 [[50_Operations/source-currentness-registry.json|Source Currentness Registry]] 和 [[70_Guides/source-currentness-gate.zh|资料时效性门禁]]。",
            "- provider/API/model/price/region/upload-limit 场景必须 source-gated 到 `seedance-2-operator`。",
            "- patch 场景必须保留 `REG-010`, `REG-011`, `REG-012`, `REG-001`, `REG-009`，不能写 installed skills。",
            "",
            "## Gate",
            "",
            "- `skill_patch_allowed = False`",
            "- `runtime_router_enabled = false`",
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
        description="Generate or check Obsidian Skill evaluation scenarios."
    )
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated = build_evaluation_scenarios()
    generated_guide = build_evaluation_guide(generated)

    if args.write:
        SCENARIOS_PATH.write_text(normalized_json(generated), encoding="utf-8")
        GUIDE_PATH.write_text(generated_guide, encoding="utf-8")
        print(f"wrote {SCENARIOS_PATH.relative_to(KB)}")
        print(f"wrote {GUIDE_PATH.relative_to(KB)}")
        return 0

    if args.check:
        failures: list[str] = []
        if read_json(SCENARIOS_PATH) != generated:
            failures.append("skill evaluation scenarios are out of date")
        if GUIDE_PATH.read_text(encoding="utf-8") != generated_guide:
            failures.append("skill evaluation scenarios guide is out of date")
        if failures:
            for failure in failures:
                print(failure)
            print("run: python3 scripts/generate_obsidian_skill_evaluation_scenarios.py --write")
            return 1
        print(f"skill evaluation scenarios ok: {generated['scenario_count']} scenarios")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
