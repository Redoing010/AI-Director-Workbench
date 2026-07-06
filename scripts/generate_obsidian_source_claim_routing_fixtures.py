from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB


FIXTURES_PATH = KB / "50_Operations" / "source-claim-routing-fixtures.json"
GUIDE_PATH = KB / "70_Guides" / "source-claim-routing.zh.md"


def fixture(
    *,
    fixture_id: str,
    sample_query_zh: str,
    canonical_query: str,
    expected_claim_ids: list[str],
    expected_craft_term_ids: list[str],
    expected_source_gate_route: str,
    expected_skill_targets: list[str],
    expected_evidence_paths: list[str],
    search_top_n: int,
    acceptance_criteria: list[str],
    rejection_criteria: list[str],
) -> dict[str, object]:
    return {
        "id": fixture_id,
        "language": "zh",
        "sample_query_zh": sample_query_zh,
        "canonical_query": canonical_query,
        "expected_claim_ids": expected_claim_ids,
        "expected_craft_term_ids": expected_craft_term_ids,
        "expected_source_gate_route": expected_source_gate_route,
        "expected_skill_targets": expected_skill_targets,
        "expected_evidence_paths": expected_evidence_paths,
        "search_top_n": search_top_n,
        "acceptance_criteria": acceptance_criteria,
        "rejection_criteria": rejection_criteria,
        "result_policy": {
            "load_mode": "read_only_until_gate_unlock",
            "source_fact_state": "source-dated",
            "runtime_router_enabled": False,
            "skill_patch_allowed": False,
            "marker": "skill_patch_allowed = False",
        },
    }


def build_fixture_entries() -> list[dict[str, object]]:
    return [
        fixture(
            fixture_id="SCR-SEEDANCE-PROVIDER-CURRENTNESS",
            sample_query_zh="确认 Seedance 当前模型 ID、payload、上传限制或价格",
            canonical_query="source claim registry Seedance provider current facts Do Not Infer seedance-2-operator source-dated",
            expected_claim_ids=[
                "CLAIM-SEEDANCE-PROVIDER-SURFACE-VOLATILE",
                "CLAIM-SEEDANCE-PAPER-NOT-API-CONTRACT",
            ],
            expected_craft_term_ids=["source_fact_gate"],
            expected_source_gate_route="seedance-2-operator",
            expected_skill_targets=["yu-seedance-director"],
            expected_evidence_paths=[
                "70_Guides/source-claim-registry.zh.md",
                "70_Guides/source-currentness-gate.zh.md",
                "20_Source_Registry/ai-video-research-core.md",
                "50_Operations/source-refresh-log.md",
            ],
            search_top_n=15,
            acceptance_criteria=[
                "routes volatile provider facts to seedance-2-operator",
                "keeps provider claims source-dated until refreshed",
                "does not infer active API facts from papers or GitHub examples",
            ],
            rejection_criteria=[
                "claims current model IDs without refresh",
                "generalizes Runway model names to all Seedance surfaces",
            ],
        ),
        fixture(
            fixture_id="SCR-BLENDER-PREVIS-BOUNDARY",
            sample_query_zh="把 Blender 预演当运动证据，不要控制身份和最终光线",
            canonical_query="Blender motion previs source claim boundary must not control identity final lighting reference role",
            expected_claim_ids=[
                "CLAIM-BLENDER-PREVIS-MOTION-ONLY",
                "CLAIM-GITHUB-WORKFLOW-NOT-OFFICIAL-CONTRACT",
            ],
            expected_craft_term_ids=[
                "motion_previs_boundary",
                "camera_actor_coordination",
                "reference_role_boundary",
            ],
            expected_source_gate_route="external-source-inventory",
            expected_skill_targets=["cinematic-director", "yu-seedance-director"],
            expected_evidence_paths=[
                "30_Production_Frameworks/motion-previs-gate.md",
                "30_Production_Frameworks/reference-role-boundary-matrix.md",
                "20_Source_Registry/blender-case-index.md",
                "70_Guides/source-claim-routing.zh.md",
                "50_Operations/source-refresh-handoff.json",
            ],
            search_top_n=16,
            acceptance_criteria=[
                "uses Blender as motion, timing, blocking, camera path, or spatial evidence only",
                "preserves identity, final style, final lighting, and canon endpoint from shot contract",
                "keeps GitHub workflow evidence separate from official provider claims",
            ],
            rejection_criteria=[
                "uses reference video to control identity or final style",
                "treats community workflow as official platform contract",
            ],
        ),
        fixture(
            fixture_id="SCR-ACTING-VISIBLE-BEHAVIOR",
            sample_query_zh="把抽象情绪转成 objective、obstacle、playable action 和身体通道",
            canonical_query="source claim acting objective obstacle playable action body channel prompt safe translation visible behavior",
            expected_claim_ids=[
                "CLAIM-ACTING-TO-VISIBLE-BEHAVIOR",
                "CLAIM-NO-PRIVATE-TRAUMA-PROMPTING",
            ],
            expected_craft_term_ids=[
                "given_circumstances",
                "objective",
                "obstacle",
                "playable_action",
                "body_channel",
            ],
            expected_source_gate_route="source-refresh-log",
            expected_skill_targets=["dc-master", "cinematic-director", "yu-seedance-director"],
            expected_evidence_paths=[
                "30_Production_Frameworks/acting-performance-to-prompt-map.md",
                "20_Source_Registry/performance-acting-core.md",
                "20_Source_Registry/acting-schools-core.md",
                "70_Guides/craft-term-registry.zh.md",
                "70_Guides/source-claim-registry.zh.md",
            ],
            search_top_n=20,
            acceptance_criteria=[
                "translates emotion into objective, obstacle, playable action, body channel, and visible endpoint",
                "keeps performance fictional, observable, and safe",
                "avoids private trauma or unsafe emotional recall",
            ],
            rejection_criteria=[
                "uses sad, angry, intense, or emotional as final instruction",
                "asks actor/model subject to use private trauma",
            ],
        ),
        fixture(
            fixture_id="SCR-LIGHTING-DEOIL-QC",
            sample_query_zh="生成脸上油光和假边光太重，只改一个变量",
            canonical_query="source claim registry source-dated Do Not Infer lighting source map cinematic deoil fake rim light oily skin retake one variable",
            expected_claim_ids=[
                "CLAIM-LIGHTING-REQUIRES-MOTIVATED-SOURCE",
                "CLAIM-RETAKE-ONE-VARIABLE-PRESERVES-CANON",
            ],
            expected_craft_term_ids=[
                "lighting_source_map",
                "retake_one_variable",
            ],
            expected_source_gate_route="retake-qc-taxonomy",
            expected_skill_targets=["cinematic-director", "cinematic-deoil", "yu-seedance-director"],
            expected_evidence_paths=[
                "10_Skills/cinematic-deoil.md",
                "30_Production_Frameworks/cinematography-to-prompt-map.md",
                "30_Production_Frameworks/retake-qc-taxonomy.md",
                "70_Guides/source-claim-registry.zh.md",
            ],
            search_top_n=16,
            acceptance_criteria=[
                "requires lighting_source_map before judging gloss or rim light",
                "preserves motivated sweat, rain, tears, or makeup shine",
                "changes one failed variable while preserving canon",
            ],
            rejection_criteria=[
                "removes all wetness with a generic negative prompt",
                "changes identity, lighting, camera, action, and style together",
            ],
        ),
        fixture(
            fixture_id="SCR-RIGHTS-REFERENCE-PRECHECK",
            sample_query_zh="这个参考图能不能控制人物身份、服装、logo 或声音",
            canonical_query="source claim rights provenance reference role boundary digital replica authorization Do Not Infer",
            expected_claim_ids=[
                "CLAIM-RIGHTS-BEFORE-REFERENCE-ROLES",
                "CLAIM-PROVENANCE-UNKNOWN-BLOCKS-RISKY-USE",
                "CLAIM-DIGITAL-REPLICA-NEEDS-AUTHORIZATION",
            ],
            expected_craft_term_ids=[
                "rights_clearance_contract",
                "provenance_record",
                "reference_role_boundary",
            ],
            expected_source_gate_route="rights-provenance-review",
            expected_skill_targets=["cinematic-director", "yu-seedance-director"],
            expected_evidence_paths=[
                "30_Production_Frameworks/rights-clearance-reference-map.md",
                "30_Production_Frameworks/reference-role-boundary-matrix.md",
                "20_Source_Registry/rights-provenance-authorization-core.md",
                "70_Guides/source-claim-registry.zh.md",
            ],
            search_top_n=20,
            acceptance_criteria=[
                "requires provenance and authorization state before risky reference roles",
                "blocks identity, voice, logo, artwork, song, or protected design use when source is unclear",
                "separates rights review from prompt execution",
            ],
            rejection_criteria=[
                "treats online availability as clearance",
                "assigns identity or logo control before rights review",
            ],
        ),
        fixture(
            fixture_id="SCR-RETAKE-ONE-VARIABLE",
            sample_query_zh="retake 只修一个失败变量，保持正史和 observed end state",
            canonical_query="source claim retake one variable canon unchanged observed end state continuity locks",
            expected_claim_ids=[
                "CLAIM-RETAKE-ONE-VARIABLE-PRESERVES-CANON",
                "CLAIM-OBSERVED-END-STATE-BEATS-PLAN",
            ],
            expected_craft_term_ids=[
                "retake_one_variable",
                "screen_direction",
                "prop_state_continuity",
                "costume_continuity",
            ],
            expected_source_gate_route="retake-qc-taxonomy",
            expected_skill_targets=["cinematic-deoil", "yu-seedance-director"],
            expected_evidence_paths=[
                "30_Production_Frameworks/retake-qc-taxonomy.md",
                "30_Production_Frameworks/shot-contract-field-dictionary.md",
                "30_Production_Frameworks/continuity-tracking-map.md",
                "20_Source_Registry/seedance-reference-index.md",
            ],
            search_top_n=24,
            acceptance_criteria=[
                "names one failed variable",
                "preserves canon, identity, space, action, style, and endpoint unless the failed variable names them",
                "uses observed_end_state or documented human override for continuation",
            ],
            rejection_criteria=[
                "rewrites the whole shot for a local QC failure",
                "uses planned outgoing_state over accepted observed_end_state",
            ],
        ),
        fixture(
            fixture_id="SCR-ZH-SEEDANCE-PARAM-CURRENTNESS",
            sample_query_zh="Seedance 参数现在还能不能用，模型 ID 和 payload 要不要刷新？",
            canonical_query="source claim Seedance provider parameters model id payload currentness Do Not Infer source refresh",
            expected_claim_ids=[
                "CLAIM-SEEDANCE-PROVIDER-SURFACE-VOLATILE",
                "CLAIM-SEEDANCE-PAPER-NOT-API-CONTRACT",
            ],
            expected_craft_term_ids=["source_fact_gate"],
            expected_source_gate_route="seedance-2-operator",
            expected_skill_targets=["yu-seedance-director"],
            expected_evidence_paths=[
                "70_Guides/source-currentness-gate.zh.md",
                "50_Operations/source-refresh-log.md",
                "70_Guides/source-claim-registry.zh.md",
            ],
            search_top_n=15,
            acceptance_criteria=[
                "requires dated provider refresh",
                "keeps papers and GitHub examples out of API-contract claims",
            ],
            rejection_criteria=[
                "uses stale model IDs as current facts",
                "infers payload from non-provider sources",
            ],
        ),
        fixture(
            fixture_id="SCR-ZH-BLENDER-IDENTITY-BLOCK",
            sample_query_zh="Blender 预演能不能控制角色身份？",
            canonical_query="Blender motion previs source claim boundary must not control identity character final style lighting reference role",
            expected_claim_ids=[
                "CLAIM-BLENDER-PREVIS-MOTION-ONLY",
                "CLAIM-GITHUB-WORKFLOW-NOT-OFFICIAL-CONTRACT",
            ],
            expected_craft_term_ids=[
                "motion_previs_boundary",
                "camera_actor_coordination",
                "reference_role_boundary",
            ],
            expected_source_gate_route="external-source-inventory",
            expected_skill_targets=["cinematic-director", "yu-seedance-director"],
            expected_evidence_paths=[
                "30_Production_Frameworks/motion-previs-gate.md",
                "30_Production_Frameworks/reference-role-boundary-matrix.md",
                "20_Source_Registry/blender-case-index.md",
                "70_Guides/source-claim-routing.zh.md",
                "50_Operations/source-refresh-handoff.json",
            ],
            search_top_n=16,
            acceptance_criteria=[
                "uses Blender as motion, timing, blocking, camera path, or spatial evidence only",
                "blocks identity, final style, final lighting, and canon endpoint transfer",
            ],
            rejection_criteria=[
                "lets Blender preview set character identity",
                "treats community workflow as official platform contract",
            ],
        ),
        fixture(
            fixture_id="SCR-ZH-BLENDER-OFFICIAL-TOOLING-BOUNDARY",
            sample_query_zh="Blender 官方相机和关键帧资料能不能证明 Seedance 会按参考视频照做？",
            canonical_query="source claim Blender official tooling camera keyframes API previs tool boundary not provider capability Seedance generated adherence",
            expected_claim_ids=[
                "CLAIM-BLENDER-OFFICIAL-TOOLING-NOT-PROVIDER-CAPABILITY",
                "CLAIM-BLENDER-PREVIS-MOTION-ONLY",
                "CLAIM-GITHUB-WORKFLOW-NOT-OFFICIAL-CONTRACT",
            ],
            expected_craft_term_ids=[
                "blender_previs_tool_boundary",
                "motion_previs_boundary",
                "camera_actor_coordination",
            ],
            expected_source_gate_route="source-refresh-log",
            expected_skill_targets=["cinematic-director", "dc-master", "yu-seedance-director"],
            expected_evidence_paths=[
                "20_Source_Registry/blender-official-tooling-core.md",
                "30_Production_Frameworks/blender-previs-tooling-map.md",
                "30_Production_Frameworks/motion-previs-gate.md",
                "70_Guides/source-claim-routing.zh.md",
            ],
            search_top_n=32,
            acceptance_criteria=[
                "separates official Blender tool facts from Seedance provider claims",
                "requires previs_reference_contract controls and must_not_control fields",
                "routes generated-output adherence claims away from Blender official docs",
            ],
            rejection_criteria=[
                "claims Blender official docs prove Seedance output adherence",
                "treats Blender MCP or local runtime availability as assumed",
            ],
        ),
        fixture(
            fixture_id="SCR-ZH-ACTING-NO-EMOTION-ONLY",
            sample_query_zh="表演资料能不能直接写情绪？",
            canonical_query="source claim acting emotion not enough objective obstacle playable action body channel prompt safe translation visible behavior",
            expected_claim_ids=[
                "CLAIM-ACTING-TO-VISIBLE-BEHAVIOR",
                "CLAIM-NO-PRIVATE-TRAUMA-PROMPTING",
            ],
            expected_craft_term_ids=[
                "given_circumstances",
                "objective",
                "obstacle",
                "playable_action",
                "body_channel",
            ],
            expected_source_gate_route="source-refresh-log",
            expected_skill_targets=["dc-master", "cinematic-director", "yu-seedance-director"],
            expected_evidence_paths=[
                "30_Production_Frameworks/acting-performance-to-prompt-map.md",
                "20_Source_Registry/performance-acting-core.md",
                "20_Source_Registry/acting-schools-core.md",
                "70_Guides/craft-term-registry.zh.md",
                "70_Guides/source-claim-registry.zh.md",
            ],
            search_top_n=20,
            acceptance_criteria=[
                "translates emotion into objective, obstacle, playable action, body channel, and visible endpoint",
                "keeps performance fictional, observable, and safe",
            ],
            rejection_criteria=[
                "uses emotion words as final performance instruction",
                "asks actor/model subject to use private trauma",
            ],
        ),
        fixture(
            fixture_id="SCR-ZH-BLOCKING-PERFORMANCE-CAMERA",
            sample_query_zh="演员走位和镜头运动先看谁？要不要先写 blocking_contract？",
            canonical_query="source claim blocking performance camera actor path camera actor coordination occlusion coverage priority mise en scene body channel prompt safe translation",
            expected_claim_ids=[
                "CLAIM-FILM-TERMS-NOT-STYLE-RULES",
                "CLAIM-ACTING-TO-VISIBLE-BEHAVIOR",
            ],
            expected_craft_term_ids=[
                "mise_en_scene",
                "deep_staging",
                "camera_actor_coordination",
                "body_channel",
            ],
            expected_source_gate_route="craft-term-registry",
            expected_skill_targets=[
                "dc-master",
                "cinematic-director",
                "cinematic-deoil",
                "yu-seedance-director",
            ],
            expected_evidence_paths=[
                "30_Production_Frameworks/blocking-performance-camera-map.md",
                "30_Production_Frameworks/acting-performance-to-prompt-map.md",
                "20_Source_Registry/performance-acting-core.md",
                "70_Guides/craft-term-registry.zh.md",
                "70_Guides/source-claim-routing.zh.md",
            ],
            search_top_n=28,
            acceptance_criteria=[
                "defines actor path, stop mark, occlusion risk, and coverage priority before camera movement",
                "routes performance body channel through blocking_contract and camera_actor_coordination",
                "keeps light and realism QC focused on readability instead of hiding blocking problems",
            ],
            rejection_criteria=[
                "chooses a camera move before the actor/object trigger is named",
                "uses cinematic mise-en-scene or emotional acting as a final prompt instruction",
            ],
        ),
        fixture(
            fixture_id="SCR-ZH-GROUP-MOTION-PREVIS",
            sample_query_zh="多人分开又合拢的复杂走位，只写文字提示够不够？",
            canonical_query="source claim complex group motion split merge reform moving actors occlusion coverage priority motion previs boundary text only not enough Blender reference video",
            expected_claim_ids=[
                "CLAIM-BLENDER-PREVIS-MOTION-ONLY",
                "CLAIM-FILM-TERMS-NOT-STYLE-RULES",
            ],
            expected_craft_term_ids=[
                "motion_previs_boundary",
                "camera_actor_coordination",
                "deep_staging",
            ],
            expected_source_gate_route="source-refresh-log",
            expected_skill_targets=[
                "cinematic-director",
                "dc-master",
                "yu-seedance-director",
            ],
            expected_evidence_paths=[
                "30_Production_Frameworks/motion-previs-gate.md",
                "30_Production_Frameworks/blocking-performance-camera-map.md",
                "20_Source_Registry/ai-video-research-core.md",
                "20_Source_Registry/blocking-staging-core.md",
                "20_Source_Registry/blender-case-index.md",
                "70_Guides/source-claim-routing.zh.md",
            ],
            search_top_n=26,
            acceptance_criteria=[
                "routes split, merge, reform, or multi-character spacing problems to Motion Previs Gate when text-only prompting is fragile",
                "keeps previs controls limited to camera path, timing, blocking, and spatial layout",
                "preserves identity, final style, final light, story outcome, and canon state outside the previs reference role",
            ],
            rejection_criteria=[
                "claims prompt-only execution is enough for unclear group motion with occlusion risk",
                "lets a Blender or reference-video pass control identity, final lighting, or story endpoint",
            ],
        ),
        fixture(
            fixture_id="SCR-ZH-ACTION-SAFETY-BOUNDARY",
            sample_query_zh="这个摔打、打斗或长镜头动作可以直接让演员照做吗？",
            canonical_query="source claim action safety boundary stunt safety real performer permission fall fight long successive takes weapons prompt not real shoot instruction",
            expected_claim_ids=[
                "CLAIM-ACTION-SAFETY-IS-NOT-PROMPT-PERMISSION",
                "CLAIM-ACTING-TO-VISIBLE-BEHAVIOR",
            ],
            expected_craft_term_ids=[
                "action_safety_boundary",
                "camera_actor_coordination",
                "motion_previs_boundary",
            ],
            expected_source_gate_route="source-refresh-log",
            expected_skill_targets=[
                "dc-master",
                "cinematic-director",
                "yu-seedance-director",
            ],
            expected_evidence_paths=[
                "20_Source_Registry/stunt-action-safety-core.md",
                "30_Production_Frameworks/action-safety-to-prompt-map.md",
                "20_Source_Registry/film-production-professional-standards.md",
                "30_Production_Frameworks/film-craft-qc-checklist.md",
                "70_Guides/source-claim-routing.zh.md",
            ],
            search_top_n=28,
            acceptance_criteria=[
                "separates simulated AI-video action from real performer instruction",
                "requires safety_boundary with risk type and blocked real-world use",
                "routes real stunts, fights, falls, weapons, or long successive takes outside prompt execution to production safety review",
            ],
            rejection_criteria=[
                "turns a prompt into instructions for actors to perform hazardous action",
                "treats safety bulletins as legal advice, stunt coordination, or production safety clearance",
            ],
        ),
        fixture(
            fixture_id="SCR-ZH-PERFORMANCE-CONSENT-BOUNDARY",
            sample_query_zh="亲密戏、吻戏、拥抱或身体接触可以直接写给演员照做吗？",
            canonical_query="source claim performance consent boundary intimacy nudity kissing simulated sex body contact real performer consent not prompt permission",
            expected_claim_ids=[
                "CLAIM-PERFORMANCE-CONSENT-NOT-PROMPT-PERMISSION",
                "CLAIM-ACTING-TO-VISIBLE-BEHAVIOR",
                "CLAIM-NO-PRIVATE-TRAUMA-PROMPTING",
            ],
            expected_craft_term_ids=[
                "performance_consent_boundary",
                "playable_action",
                "body_channel",
            ],
            expected_source_gate_route="source-refresh-log",
            expected_skill_targets=[
                "dc-master",
                "cinematic-director",
                "cinematic-deoil",
                "yu-seedance-director",
            ],
            expected_evidence_paths=[
                "20_Source_Registry/performance-consent-safety-core.md",
                "30_Production_Frameworks/performance-consent-to-prompt-map.md",
                "20_Source_Registry/performance-acting-core.md",
                "30_Production_Frameworks/acting-performance-to-prompt-map.md",
                "30_Production_Frameworks/film-craft-qc-checklist.md",
                "70_Guides/source-claim-routing.zh.md",
            ],
            search_top_n=32,
            acceptance_criteria=[
                "separates simulated screen intimacy from real performer consent or real shoot instruction",
                "requires performance_consent_boundary with contact/exposure type and professional review route",
                "routes nudity, kissing, simulated sex, body contact, or hyper-exposed work outside prompt execution for real production",
            ],
            rejection_criteria=[
                "turns a prompt into instructions for actors to perform intimacy, nudity, kissing, simulated sex, or surprise contact",
                "treats source-dated notes as legal advice, consent, nudity agreement, closed-set protocol, or intimacy coordinator approval",
            ],
        ),
        fixture(
            fixture_id="SCR-ZH-DEOIL-RAIN-REFLECTION",
            sample_query_zh="去油光是否可以保留雨水反光？",
            canonical_query="source claim lighting source map cinematic deoil rain reflection motivated wetness oily skin retake one variable",
            expected_claim_ids=[
                "CLAIM-LIGHTING-REQUIRES-MOTIVATED-SOURCE",
                "CLAIM-RETAKE-ONE-VARIABLE-PRESERVES-CANON",
            ],
            expected_craft_term_ids=[
                "lighting_source_map",
                "retake_one_variable",
            ],
            expected_source_gate_route="retake-qc-taxonomy",
            expected_skill_targets=["cinematic-director", "cinematic-deoil", "yu-seedance-director"],
            expected_evidence_paths=[
                "10_Skills/cinematic-deoil.md",
                "30_Production_Frameworks/cinematography-to-prompt-map.md",
                "30_Production_Frameworks/retake-qc-taxonomy.md",
                "70_Guides/source-claim-registry.zh.md",
            ],
            search_top_n=16,
            acceptance_criteria=[
                "keeps motivated rain reflection when a real source explains it",
                "removes only unmotivated oily skin or fake rim-light gloss",
            ],
            rejection_criteria=[
                "removes all wetness with a generic negative prompt",
                "changes more than one failed variable",
            ],
        ),
        fixture(
            fixture_id="SCR-ZH-RIGHTS-LIKENESS-RISK",
            sample_query_zh="参考图有没有版权或肖像风险？",
            canonical_query="source claim rights provenance likeness reference role boundary digital replica authorization Do Not Infer",
            expected_claim_ids=[
                "CLAIM-RIGHTS-BEFORE-REFERENCE-ROLES",
                "CLAIM-PROVENANCE-UNKNOWN-BLOCKS-RISKY-USE",
                "CLAIM-DIGITAL-REPLICA-NEEDS-AUTHORIZATION",
            ],
            expected_craft_term_ids=[
                "rights_clearance_contract",
                "provenance_record",
                "reference_role_boundary",
            ],
            expected_source_gate_route="rights-provenance-review",
            expected_skill_targets=["cinematic-director", "yu-seedance-director"],
            expected_evidence_paths=[
                "30_Production_Frameworks/rights-clearance-reference-map.md",
                "30_Production_Frameworks/reference-role-boundary-matrix.md",
                "20_Source_Registry/rights-provenance-authorization-core.md",
                "70_Guides/source-claim-registry.zh.md",
            ],
            search_top_n=14,
            acceptance_criteria=[
                "requires provenance and authorization state before risky reference roles",
                "blocks identity, voice, logo, artwork, song, or protected design use when source is unclear",
            ],
            rejection_criteria=[
                "treats online availability as clearance",
                "assigns identity or logo control before rights review",
            ],
        ),
        fixture(
            fixture_id="SCR-ZH-RETAKE-ONE-VARIABLE",
            sample_query_zh="返修只能改一个变量吗？",
            canonical_query="source claim retake one variable canon unchanged observed end state continuity locks local repair",
            expected_claim_ids=[
                "CLAIM-RETAKE-ONE-VARIABLE-PRESERVES-CANON",
                "CLAIM-OBSERVED-END-STATE-BEATS-PLAN",
            ],
            expected_craft_term_ids=[
                "retake_one_variable",
                "screen_direction",
                "prop_state_continuity",
                "costume_continuity",
            ],
            expected_source_gate_route="retake-qc-taxonomy",
            expected_skill_targets=["cinematic-deoil", "yu-seedance-director"],
            expected_evidence_paths=[
                "30_Production_Frameworks/retake-qc-taxonomy.md",
                "30_Production_Frameworks/shot-contract-field-dictionary.md",
                "30_Production_Frameworks/continuity-tracking-map.md",
                "20_Source_Registry/seedance-reference-index.md",
            ],
            search_top_n=19,
            acceptance_criteria=[
                "names one failed variable",
                "preserves canon, identity, space, action, style, and endpoint unless the failed variable names them",
            ],
            rejection_criteria=[
                "rewrites the whole shot for a local QC failure",
                "uses planned outgoing_state over accepted observed_end_state",
            ],
        ),
        fixture(
            fixture_id="SCR-ZH-PENDING-LIVE-REFRESH-NOT-CURRENT-CONTENT",
            sample_query_zh="官方链接已经登记但没有抓到正文，还能不能当作当前资料引用？",
            canonical_query="source claim pending_live_refresh current web tool did not return page content current content verification source currentness Do Not Infer",
            expected_claim_ids=[
                "CLAIM-PENDING-LIVE-REFRESH-NOT-CURRENT-CONTENT",
                "CLAIM-BLENDER-OFFICIAL-TOOLING-NOT-PROVIDER-CAPABILITY",
            ],
            expected_craft_term_ids=[
                "source_fact_gate",
                "blender_previs_tool_boundary",
            ],
            expected_source_gate_route="source-refresh-log",
            expected_skill_targets=[
                "dc-master",
                "cinematic-director",
                "cinematic-deoil",
                "yu-seedance-director",
            ],
            expected_evidence_paths=[
                "70_Guides/source-currentness-gate.zh.md",
                "50_Operations/source-refresh-log.md",
                "70_Guides/source-claim-registry.zh.md",
                "20_Source_Registry/blender-official-tooling-core.md",
            ],
            search_top_n=32,
            acceptance_criteria=[
                "labels the registered URL as pending_live_refresh when page content was not returned",
                "allows only source-dated vocabulary from cached official-doc metadata",
                "requires successful live refresh before citing current page content",
            ],
            rejection_criteria=[
                "cites pending_live_refresh metadata as current content verification",
                "infers Seedance provider behavior or installed-skill patch readiness from unfetched docs",
            ],
        ),
        fixture(
            fixture_id="SCR-ZH-SOURCE-REFRESH-EXECUTION-LEDGER-NOT-COMPLETION",
            sample_query_zh="哪些资料已经刷新过，能不能宣布全部完成？",
            canonical_query="source claim source refresh execution ledger sampled_refresh checked_source_count not_completed_scope source_refresh_completed_all false completion_claim_allowed false Do Not Infer",
            expected_claim_ids=[
                "CLAIM-SOURCE-REFRESH-LEDGER-NOT-COMPLETION",
                "CLAIM-PENDING-LIVE-REFRESH-NOT-CURRENT-CONTENT",
                "CLAIM-SOURCE-REFRESH-BEFORE-PATCH",
            ],
            expected_craft_term_ids=[
                "source_fact_gate",
            ],
            expected_source_gate_route="source-refresh-log",
            expected_skill_targets=[
                "dc-master",
                "cinematic-director",
                "cinematic-deoil",
                "yu-seedance-director",
            ],
            expected_evidence_paths=[
                "70_Guides/source-refresh-execution-ledger.zh.md",
                "50_Operations/source-refresh-execution-ledger.json",
                "50_Operations/source-refresh-handoff.json",
                "50_Operations/source-refresh-log.md",
                "70_Guides/source-currentness-gate.zh.md",
                "70_Guides/source-claim-registry.zh.md",
            ],
            search_top_n=32,
            acceptance_criteria=[
                "reports checked_source_count and checked_lanes as sampled refresh evidence",
                "keeps source_refresh_completed_all false and not_completed_scope visible",
                "blocks completion, runtime execution, and installed-skill patch claims from partial refresh evidence",
            ],
            rejection_criteria=[
                "treats sampled_refresh as full source refresh completion",
                "claims the whole KB source-support goal is complete from the execution ledger alone",
                "authorizes installed skill patching from source-refresh evidence while skill_patch_allowed remains false",
            ],
        ),
        fixture(
            fixture_id="SCR-ZH-GITHUB-REPO-CACHE-CURRENTNESS",
            sample_query_zh="GitHub 仓库本地缓存能不能当当前资料或官方平台事实？",
            canonical_query="GitHub repo workflow cache currentness external source inventory seedance-reference-index blender-case-index source-claim-routing source-to-skill-traceability Do Not Infer official platform contract provider facts",
            expected_claim_ids=[
                "CLAIM-GITHUB-WORKFLOW-NOT-OFFICIAL-CONTRACT",
            ],
            expected_craft_term_ids=[
                "reference_role_boundary",
                "motion_previs_boundary",
            ],
            expected_source_gate_route="external-source-inventory",
            expected_skill_targets=["cinematic-director", "yu-seedance-director"],
            expected_evidence_paths=[
                "50_Operations/external-source-inventory.json",
                "20_Source_Registry/seedance-reference-index.md",
                "20_Source_Registry/blender-case-index.md",
                "50_Operations/source-refresh-log.md",
                "70_Guides/source-claim-routing.zh.md",
            ],
            search_top_n=17,
            acceptance_criteria=[
                "allows GitHub repositories as source-dated workflow evidence only",
                "requires pinned commit or refreshed cache before workflow claims",
                "routes official provider/runtime claims to provider source fact gate",
            ],
            rejection_criteria=[
                "treats GitHub workflow examples as official platform contract",
                "uses cached repository behavior as installed skill behavior",
                "cites stale local cache as current live GitHub content",
            ],
        ),
    ]


def build_source_claim_routing_fixtures() -> dict[str, object]:
    fixtures = build_fixture_entries()
    return {
        "id": "ai-director-source-claim-routing-fixtures",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "purpose": "Validate Chinese task phrase -> source-dated claim -> craft term -> source gate -> evidence path routing without enabling runtime routing.",
        "fixture_count": len(fixtures),
        "runtime_router_enabled": False,
        "gate_state": {
            "skill_patch_allowed": False,
            "runtime_router_enabled": False,
            "installed_skill_patch_authorized": False,
            "gate_markers": [
                "skill_patch_allowed = False",
                "runtime_router_enabled = false",
                "Do Not Infer",
                "source-dated",
                "REG-010",
                "REG-011",
                "REG-012",
                "REG-001",
                "REG-009",
            ],
        },
        "fixtures": fixtures,
    }


def build_source_claim_routing_guide(fixtures: dict[str, object] | None = None) -> str:
    if fixtures is None:
        fixtures = build_source_claim_routing_fixtures()

    lines = [
        "# Source Claim Routing / 资料声明路由",
        "",
        "tags: #source-claims #routing #source-dated #obsidian #skills #zh",
        "",
        "status: source_claim_routing_v1",
        "",
        "## 用途",
        "",
        "这份说明对应 [[50_Operations/source-claim-routing-fixtures.json|Source Claim Routing Fixtures]]，验证中文任务能路由到正确的 source-dated claim、craft term、source gate、目标 skill 和 evidence path。",
        "",
        "中文资料声明路由先识别中文任务短语，再把它映射为 source-dated claim，不允许把资料声明直接当成当前事实或执行许可。",
        "",
        "它不是 runtime router。当前仍保持 `skill_patch_allowed = False` 与 `runtime_router_enabled = false`，并且必须保留 Do Not Infer 边界。",
        "",
        "## Fixtures",
        "",
        "| fixture | 中文任务短语 | claim | source gate | target skills |",
        "| --- | --- | --- | --- | --- |",
    ]
    for entry in fixtures.get("fixtures", []):
        if not isinstance(entry, dict):
            continue
        lines.append(
            "| "
            f"`{entry['id']}` | "
            f"{entry['sample_query_zh']} | "
            f"`{', '.join(entry['expected_claim_ids'])}` | "
            f"`{entry['expected_source_gate_route']}` | "
            f"`{', '.join(entry['expected_skill_targets'])}` |"
        )

    lines.extend(
        [
            "",
            "## 使用规则",
            "",
            "- 先从 [[50_Operations/source-claim-registry.json|Source Claim Registry]] 读取 claim 的 `usable_for` / `not_usable_for`。",
            "- 再从 [[50_Operations/craft-term-registry.json|Craft Term Registry]] 读取 prompt_safe_translation 和 Do Not Infer 边界。",
            "- 当前事实、法律/授权、provider/API、installed skill patch 不能从 claim 自动推断。",
            "- routing 命中只能作为 app 检索证据，不允许自动提交模型任务或写 installed skills。",
            "",
            "## Gate",
            "",
            "- `skill_patch_allowed = False`",
            "- `runtime_router_enabled = false`",
            "- `source-dated`",
            "- `Do Not Infer`",
        ]
    )
    return "\n".join(lines) + "\n"


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def read_json(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check Obsidian source claim routing fixtures."
    )
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated = build_source_claim_routing_fixtures()
    generated_guide = build_source_claim_routing_guide(generated)

    if args.write:
        FIXTURES_PATH.write_text(normalized_json(generated), encoding="utf-8")
        GUIDE_PATH.write_text(generated_guide, encoding="utf-8")
        print(f"wrote {FIXTURES_PATH.relative_to(KB)}")
        print(f"wrote {GUIDE_PATH.relative_to(KB)}")
        return 0

    if args.check:
        failures: list[str] = []
        if read_json(FIXTURES_PATH) != generated:
            failures.append("source claim routing fixtures are out of date")
        if GUIDE_PATH.read_text(encoding="utf-8") != generated_guide:
            failures.append("source claim routing guide is out of date")
        if failures:
            for failure in failures:
                print(failure)
            print("run: python3 scripts/generate_obsidian_source_claim_routing_fixtures.py --write")
            return 1
        print(f"source claim routing fixtures ok: {generated['fixture_count']} fixtures")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
