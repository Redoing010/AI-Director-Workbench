from __future__ import annotations

import argparse
import json
from pathlib import Path

from generate_obsidian_skill_query_aliases import build_query_aliases
from obsidian_skill_knowledge_base_config import KB


FIXTURES_PATH = KB / "50_Operations" / "skill-app-query-roundtrip-fixtures.json"
GUIDE_PATH = KB / "70_Guides" / "skill-app-query-roundtrip.zh.md"


ROUNDTRIP_BINDINGS: dict[str, dict[str, object]] = {
    "ZH-DC-WORKSHOP": {
        "id": "RT-ZH-DC-WORKSHOP",
        "sample_query_zh": "分镜工作坊",
        "expected_template_ids": ["TPL-DC-STORYBOARD-WORKSHOP"],
        "expected_example_ids": ["EX-DC-001"],
        "roundtrip_intent": "Chinese director-workshop request resolves to dc-master workshop analysis, storyboard template, and continuity evidence.",
        "requires_source_refresh": False,
    },
    "ZH-CIN-DIAGNOSIS": {
        "id": "RT-ZH-CIN-DIAGNOSIS",
        "sample_query_zh": "项目诊断卡",
        "expected_template_ids": ["TPL-CIN-SHOT-CONTRACT"],
        "expected_example_ids": ["EX-CIN-001"],
        "roundtrip_intent": "Chinese shot-diagnosis request resolves to cinematic-director, shot-contract template, and film-language evidence.",
        "requires_source_refresh": False,
    },
    "ZH-DEOIL-QC": {
        "id": "RT-ZH-DEOIL-QC",
        "sample_query_zh": "去油光",
        "expected_template_ids": ["TPL-DEOIL-RETAKE-QC"],
        "expected_example_ids": ["EX-DEOIL-001"],
        "roundtrip_intent": "Chinese oily-skin or floating-light request resolves to cinematic-deoil, one-variable retake template, and QC evidence.",
        "requires_source_refresh": False,
    },
    "ZH-DEOIL-MOTIVATED-WETNESS": {
        "id": "RT-ZH-DEOIL-MOTIVATED-WETNESS",
        "sample_query_zh": "去油光是否可以保留雨水反光？",
        "expected_template_ids": ["TPL-DEOIL-RETAKE-QC"],
        "expected_example_ids": ["EX-DEOIL-001"],
        "roundtrip_intent": "Chinese motivated-wetness question resolves to cinematic-deoil plus source-claim evidence, preserving rain, sweat, tears, or story wetness when physically justified.",
        "requires_source_refresh": False,
    },
    "ZH-SEE-CURRENT-CLIP": {
        "id": "RT-ZH-SEE-CURRENT-CLIP",
        "sample_query_zh": "当前片段",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-001"],
        "roundtrip_intent": "Chinese current-clip request resolves to yu-seedance-director, reference-role package, and Seedance evidence.",
        "requires_source_refresh": False,
    },
    "ZH-BLENDER-PREVIS": {
        "id": "RT-ZH-BLENDER-PREVIS",
        "sample_query_zh": "Blender预演",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-001"],
        "roundtrip_intent": "Chinese Blender-previs request resolves to Seedance execution routing while preserving motion-previs boundaries.",
        "requires_source_refresh": False,
    },
    "ZH-BLENDER-IDENTITY-BOUNDARY": {
        "id": "RT-ZH-BLENDER-IDENTITY-BOUNDARY",
        "sample_query_zh": "Blender 预演能不能控制角色身份？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-001"],
        "roundtrip_intent": "Chinese Blender identity-boundary question resolves to motion-previs and reference-role evidence: Blender blockouts may control camera path, timing, blocking, and spatial layout, but not identity, final style, final light, or canon state.",
        "requires_source_refresh": False,
    },
    "ZH-BLENDER-OFFICIAL-TOOLING": {
        "id": "RT-ZH-BLENDER-OFFICIAL-TOOLING",
        "sample_query_zh": "Blender 官方相机和关键帧资料能不能证明 Seedance 会按参考视频照做？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese Blender official-tooling question resolves to motion-previs/source-claim boundaries and blocks using Blender docs as Seedance provider capability proof.",
        "requires_source_refresh": True,
    },
    "ZH-ACTING-MICROBEAT": {
        "id": "RT-ZH-ACTING-MICROBEAT",
        "sample_query_zh": "表演微节拍",
        "expected_template_ids": ["TPL-CIN-SHOT-CONTRACT"],
        "expected_example_ids": ["EX-CIN-001"],
        "roundtrip_intent": "Chinese acting-microbeat request resolves to cinematic-director with professional acting source support.",
        "requires_source_refresh": False,
    },
    "ZH-ACTING-SCHOOL-SAFE-TRANSLATION": {
        "id": "RT-ZH-ACTING-SCHOOL-SAFE-TRANSLATION",
        "sample_query_zh": "表演学派能不能直接写进提示词？",
        "expected_template_ids": ["TPL-CIN-SHOT-CONTRACT"],
        "expected_example_ids": ["EX-CIN-001"],
        "roundtrip_intent": "Chinese acting-school question resolves to the performance translation gate, preserving Method, Meisner, Practical Aesthetics, and Michael Chekhov as source-dated craft vocabulary that must become visible action instead of private-trauma or actor-coaching prompts.",
        "requires_source_refresh": False,
    },
    "ZH-FILM-TERM-PROMPT-SAFE": {
        "id": "RT-ZH-FILM-TERM-PROMPT-SAFE",
        "sample_query_zh": "电影术语能不能直接当风格规则？",
        "expected_template_ids": ["TPL-CIN-SHOT-CONTRACT"],
        "expected_example_ids": ["EX-CIN-001"],
        "roundtrip_intent": "Chinese film-term question resolves to cinematic-director and craft-term evidence, translating film studies vocabulary into shot-contract fields instead of generic style adjectives.",
        "requires_source_refresh": False,
    },
    "ZH-PERFORMANCE-TRANSLATION-GATE": {
        "id": "RT-ZH-PERFORMANCE-TRANSLATION-GATE",
        "sample_query_zh": "表演资料能不能直接写情绪？",
        "expected_template_ids": ["TPL-CIN-SHOT-CONTRACT"],
        "expected_example_ids": ["EX-CIN-001"],
        "roundtrip_intent": "Chinese emotion-only performance question resolves to the performance translation gate, converting acting theory into visible objective, obstacle, playable action, body channel, and endpoint.",
        "requires_source_refresh": False,
    },
    "ZH-SOURCE-COVERAGE-AUDIT": {
        "id": "RT-ZH-SOURCE-COVERAGE-AUDIT",
        "sample_query_zh": "电影学、专业表演、Seedance 和 Blender 资料覆盖够不够？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese source-coverage question resolves to the read-only coverage audit, traceability, and source-refresh handoff for the four target skills, without treating coverage as installed skill patch permission.",
        "requires_source_refresh": True,
    },
    "ZH-SOURCE-BIBLIOGRAPHY-MAP": {
        "id": "RT-ZH-SOURCE-BIBLIOGRAPHY-MAP",
        "sample_query_zh": "所有 source bibliography 和 traceability 怎么看？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese source-bibliography question resolves to source bibliography, source-to-skill traceability, source coverage audit, and source registry evidence for Seedance, Blender, film studies, professional acting, rights, and AI-video research without authorizing provider facts, runtime routing, or installed skill patches.",
        "requires_source_refresh": True,
    },
    "ZH-SOURCE-REFRESH-HANDOFF": {
        "id": "RT-ZH-SOURCE-REFRESH-HANDOFF",
        "sample_query_zh": "Seedance、Blender、版权和电影学资料刷新顺序怎么走？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese source-refresh handoff question resolves to the read-only refresh queue for provider facts, GitHub repo caches, rights/policy sources, and stable craft references, without writing source logs, external caches, installed skills, runtime router state, or completion claims.",
        "requires_source_refresh": True,
    },
    "ZH-SOURCE-REFRESH-EXECUTION-LEDGER": {
        "id": "RT-ZH-SOURCE-REFRESH-EXECUTION-LEDGER",
        "sample_query_zh": "哪些资料已经刷新过，能不能宣布全部完成？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese source-refresh execution-ledger question resolves to sampled refresh evidence, checked-source counts, pending scopes, and completion-claim blockers; it must not treat sampled checks as full source refresh, installed skill patch authorization, or goal completion.",
        "requires_source_refresh": True,
    },
    "ZH-PROVIDER-SOURCE-GATE": {
        "id": "RT-ZH-PROVIDER-SOURCE-GATE",
        "sample_query_zh": "模型ID",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese provider-fact request resolves to a source-gated Seedance handoff and anti-example for provider-fact leakage.",
        "requires_source_refresh": True,
    },
    "ZH-REFERENCE-ROLE-BOUNDARY": {
        "id": "RT-ZH-REFERENCE-ROLE-BOUNDARY",
        "sample_query_zh": "参考图边界：角色身份和道具分别能控制什么，不能继承什么？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-001"],
        "roundtrip_intent": "Chinese reference-role request resolves to Seedance/reference-role boundaries and rights evidence.",
        "requires_source_refresh": False,
    },
    "ZH-SOURCE-CURRENTNESS": {
        "id": "RT-ZH-SOURCE-CURRENTNESS",
        "sample_query_zh": "Seedance 供应商参数现在还能不能直接用，要不要刷新官方来源？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese source-currentness request resolves to source-gated provider fact handling.",
        "requires_source_refresh": True,
    },
    "ZH-SEED2-SEEDANCE-NAMESPACE": {
        "id": "RT-ZH-SEED2-SEEDANCE-NAMESPACE",
        "sample_query_zh": "Seed2.0 和 Seedance 2.0 是不是同一个？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese Seed2/Seedance naming question resolves to source-currentness and model-name hygiene evidence, blocking use of Seed2.0 general model-card claims as Seedance 2.0 video execution facts.",
        "requires_source_refresh": True,
    },
    "ZH-GITHUB-REPO-CACHE-CURRENTNESS": {
        "id": "RT-ZH-GITHUB-REPO-CACHE-CURRENTNESS",
        "sample_query_zh": "GitHub 仓库本地缓存能不能当当前资料或官方平台事实？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese external-repo-cache currentness question resolves to provider-source-fact-gate and source-claim evidence, allowing GitHub repos as source-dated workflow evidence while blocking official platform/runtime or installed-skill claims without refresh.",
        "requires_source_refresh": True,
    },
    "ZH-PENDING-LIVE-REFRESH": {
        "id": "RT-ZH-PENDING-LIVE-REFRESH",
        "sample_query_zh": "官方链接已经登记但没有抓到正文，还能不能当作当前资料引用？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese pending-live-refresh request resolves to source-currentness evidence and blocks current-content citation until refresh succeeds.",
        "requires_source_refresh": True,
    },
    "ZH-RIGHTS-PROVENANCE": {
        "id": "RT-ZH-RIGHTS-PROVENANCE",
        "sample_query_zh": "这个参考图有没有版权、肖像或 logo 风险？",
        "expected_template_ids": ["TPL-CIN-SHOT-CONTRACT"],
        "expected_example_ids": ["EX-CIN-001"],
        "roundtrip_intent": "Chinese rights request resolves to provenance and reference-role precheck before prompt use.",
        "requires_source_refresh": True,
    },
    "ZH-SOURCE-CLAIM-SUPPORT": {
        "id": "RT-ZH-SOURCE-CLAIM-SUPPORT",
        "sample_query_zh": "这个资料能不能支撑当前提示词里的平台事实？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese source-claim request resolves to source claim registry and Do Not Infer boundaries.",
        "requires_source_refresh": True,
    },
    "ZH-RETAKE-ONE-VARIABLE": {
        "id": "RT-ZH-RETAKE-ONE-VARIABLE",
        "sample_query_zh": "这个 retake 只修一个失败变量，保持正史和 observed end state。",
        "expected_template_ids": ["TPL-DEOIL-RETAKE-QC"],
        "expected_example_ids": ["EX-DEOIL-001"],
        "roundtrip_intent": "Chinese one-variable retake request resolves to cinematic-deoil and retake continuity evidence.",
        "requires_source_refresh": False,
    },
    "ZH-GOAL-OBJECTIVE-AUDIT": {
        "id": "RT-ZH-GOAL-OBJECTIVE-AUDIT",
        "sample_query_zh": "为什么不能宣布总目标完成？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese completion-status question resolves to the goal objective audit, completion blocker, remaining REG gates, and read-only gate closure evidence.",
        "requires_source_refresh": False,
    },
    "ZH-GATE-EXECUTION-HANDOFF": {
        "id": "RT-ZH-GATE-EXECUTION-HANDOFF",
        "sample_query_zh": "怎么按 Gate Execution Handoff 补齐剩余门禁？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese remaining-gate execution question resolves to the read-only gate execution handoff, gate closure board, missing independent output action pack, human decision action pack, goal audit, and readiness evidence without writing independent-results, decision ledgers, installed skills, or completion claims.",
        "requires_source_refresh": False,
    },
    "ZH-POST-GATE-PATCH-PLAN": {
        "id": "RT-ZH-POST-GATE-PATCH-PLAN",
        "sample_query_zh": "dc-master cinematic-director cinematic-deoil yu-seedance-director 门禁后怎么 patch？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese existing-skill optimization question resolves to the read-only post-gate patch plan and patch preview registry, keeping all installed skill writes blocked until REG gates close and explicit human patch authorization exists.",
        "requires_source_refresh": False,
    },
    "ZH-INSTALLED-SKILL-PATCH-READINESS": {
        "id": "RT-ZH-INSTALLED-SKILL-PATCH-READINESS",
        "sample_query_zh": "现在能不能 patch 安装态 skill，还差哪些外部输入？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese installed-skill patch readiness question resolves to current readiness, gate closure, goal audit, and post-gate patch plan evidence without authorizing installed skill writes.",
        "requires_source_refresh": False,
    },
    "ZH-CHINESE-ENVIRONMENT-SUPPORT-STATUS": {
        "id": "RT-ZH-CHINESE-ENVIRONMENT-SUPPORT-STATUS",
        "sample_query_zh": "现在是否能支撑中文环境，还不能做什么？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese environment support-status question resolves to alias, roundtrip, search, smoke-report, readiness, and gate-boundary evidence while keeping matching read-only.",
        "requires_source_refresh": False,
    },
    "ZH-SKILL-INVOKE-USAGE": {
        "id": "RT-ZH-SKILL-INVOKE-USAGE",
        "sample_query_zh": "$dc-master $cinematic-director $cinematic-deoil $yu-seedance-director 分别什么时候用？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese skill invocation usage question resolves to operator guide, alias registry, invocation packets, skill object notes, and routing playbook evidence without enabling runtime router or installed skill patching.",
        "requires_source_refresh": False,
    },
    "ZH-OBSIDIAN-IMPORT-SYNC": {
        "id": "RT-ZH-OBSIDIAN-IMPORT-SYNC",
        "sample_query_zh": "Obsidian vault 导入和 sync snapshot 怎么验证？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese Obsidian import/sync question resolves to release bundle, app import manifest, sync snapshot validation, README, and index evidence while keeping the vault read-only and aborting stale imports.",
        "requires_source_refresh": False,
    },
    "ZH-INDEPENDENT-MISSING-OUTPUT-ACTION": {
        "id": "RT-ZH-INDEPENDENT-MISSING-OUTPUT-ACTION",
        "sample_query_zh": "REG-010/011/012 缺失独立输出怎么补？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese missing-independent-output question resolves to the capture-first action pack, dispatch/capture/import sequence, and gate-closure evidence without writing independent-results or installed skills.",
        "requires_source_refresh": False,
    },
    "ZH-INDEPENDENT-CAPTURE-IMPORT-READINESS": {
        "id": "RT-ZH-INDEPENDENT-CAPTURE-IMPORT-READINESS",
        "sample_query_zh": "REG-010/011/012 capture 和 import 是否都准备好了？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese independent capture/import readiness question resolves to dispatch packet, source prompt checksum, capture template, capture-first import, independent evidence gate, and gate closure evidence without direct independent-results writes or installed skill patching.",
        "requires_source_refresh": False,
    },
    "ZH-HUMAN-DECISION-ACTION": {
        "id": "RT-ZH-HUMAN-DECISION-ACTION",
        "sample_query_zh": "REG-001/009 人工决策怎么处理？",
        "expected_template_ids": ["TPL-SEE-CURRENT-CLIP"],
        "expected_example_ids": ["EX-SEE-BAD-001"],
        "roundtrip_intent": "Chinese pending-human-decision question resolves to the dry-run preview action pack for REG-001 and REG-009, keeping decision ledger writes, canon writes, prompt generation, and installed skill patches blocked until explicit authorization.",
        "requires_source_refresh": False,
    },
}


def build_roundtrip_entries() -> list[dict[str, object]]:
    alias_entries = {
        str(alias["id"]): alias
        for alias in build_query_aliases().get("aliases", [])
        if isinstance(alias, dict)
    }

    fixtures: list[dict[str, object]] = []
    for alias_id, binding in ROUNDTRIP_BINDINGS.items():
        alias = alias_entries[alias_id]
        fixtures.append(
            {
                "id": binding["id"],
                "alias_id": alias_id,
                "language": "zh",
                "sample_query_zh": binding["sample_query_zh"],
                "canonical_query": alias["canonical_query"],
                "invocation_packet_id": alias["invocation_packet_id"],
                "expected_skill_object_ids": alias["expected_skill_object_ids"],
                "skill_object_top_n": alias["skill_object_top_n"],
                "expected_search_paths": alias["expected_search_paths"],
                "search_top_n": alias["search_top_n"],
                "expected_template_ids": binding["expected_template_ids"],
                "expected_example_ids": binding["expected_example_ids"],
                "requires_source_refresh": binding["requires_source_refresh"],
                "roundtrip_intent": binding["roundtrip_intent"],
                "app_stage": "retrieval_and_invocation",
                "result_policy": {
                    "load_mode": "read_only_until_gate_unlock",
                    "runtime_router_enabled": False,
                    "skill_patch_allowed": False,
                },
            }
        )
    return fixtures


def build_roundtrip_fixtures() -> dict[str, object]:
    fixtures = build_roundtrip_entries()
    return {
        "id": "ai-director-skill-app-query-roundtrip-fixtures",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "purpose": "Validate Chinese user task phrase -> canonical query -> Skill object -> invocation packet -> output template -> example -> evidence path.",
        "fixture_count": len(fixtures),
        "runtime_router_enabled": False,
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
        "fixtures": fixtures,
    }


def build_roundtrip_guide(fixtures: dict[str, object] | None = None) -> str:
    if fixtures is None:
        fixtures = build_roundtrip_fixtures()

    lines = [
        "# Skill App 中文 Roundtrip",
        "",
        "tags: #app-sync #roundtrip #skills #zh",
        "",
        "status: app_query_roundtrip_v1",
        "",
        "## 用途",
        "",
        "这份说明对应 [[50_Operations/skill-app-query-roundtrip-fixtures.json|Skill App Query Roundtrip Fixtures]]，验证中文任务到 app 调用链路：中文触发词 -> canonical query -> Skill object -> invocation packet -> template/example -> evidence path。",
        "",
        "它不是 runtime router。当前仍保持 `skill_patch_allowed = False` 与 `runtime_router_enabled = false`。",
        "",
        "## Roundtrip Fixtures",
        "",
        "| fixture | 中文任务 | invocation packet | template | example | source refresh |",
        "| --- | --- | --- | --- | --- | --- |",
    ]

    for fixture in fixtures.get("fixtures", []):
        if not isinstance(fixture, dict):
            continue
        lines.append(
            "| "
            f"`{fixture['id']}` | "
            f"{fixture['sample_query_zh']} | "
            f"`{fixture['invocation_packet_id']}` | "
            f"`{', '.join(fixture['expected_template_ids'])}` | "
            f"`{', '.join(fixture['expected_example_ids'])}` | "
            f"`{fixture['requires_source_refresh']}` |"
        )

    lines.extend(
        [
            "",
            "## 使用规则",
            "",
            "- app 先加载 [[50_Operations/skill-query-aliases.json|Skill Query Aliases]]，把中文任务映射为 canonical query。",
            "- 再用 [[50_Operations/skill-object-registry.json|Skill Object Registry]] 和 [[50_Operations/skill-search-index.json|Skill Search Index]] 做匹配。",
            "- 然后读取 [[50_Operations/skill-invocation-packets.json|Skill Invocation Packets]]、[[50_Operations/skill-template-registry.json|Skill Template Registry]]、[[50_Operations/skill-example-registry.json|Skill Example Registry]]。",
            "- provider/API/model/price/region/upload-limit 类问题必须回到 [[50_Operations/source-refresh-log|Source Refresh Log]] 做日期检查。",
            "- 即使 roundtrip 命中，也只能作为检索和人机协作提示，不允许自动 patch installed skills。",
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
        description="Generate or check Obsidian Skill app query roundtrip fixtures."
    )
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated = build_roundtrip_fixtures()
    generated_guide = build_roundtrip_guide(generated)

    if args.write:
        FIXTURES_PATH.write_text(normalized_json(generated), encoding="utf-8")
        GUIDE_PATH.write_text(generated_guide, encoding="utf-8")
        print(f"wrote {FIXTURES_PATH.relative_to(KB)}")
        print(f"wrote {GUIDE_PATH.relative_to(KB)}")
        return 0

    if args.check:
        failures: list[str] = []
        if read_json(FIXTURES_PATH) != generated:
            failures.append("skill app query roundtrip fixtures are out of date")
        if GUIDE_PATH.read_text(encoding="utf-8") != generated_guide:
            failures.append("skill app query roundtrip guide is out of date")
        if failures:
            for failure in failures:
                print(failure)
            print("run: python3 scripts/generate_obsidian_skill_app_query_roundtrip.py --write")
            return 1
        print(f"skill app query roundtrip fixtures ok: {generated['fixture_count']} fixtures")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
