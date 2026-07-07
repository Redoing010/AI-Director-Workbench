from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB


ALIASES_PATH = KB / "50_Operations" / "skill-query-aliases.json"
GUIDE_PATH = KB / "70_Guides" / "skill-query-aliases.zh.md"


ALIASES: list[dict[str, object]] = [
    {
        "id": "ZH-DC-WORKSHOP",
        "language": "zh",
        "aliases_zh": ["分镜工作坊", "导演阐述", "长分镜", "故事节奏", "分镜表"],
        "aliases_en": ["director workshop", "storyboard rhythm", "long form treatment"],
        "canonical_query": "deep director workshop long form storyboard rhythm script treatment continuity",
        "invocation_packet_id": "deep-storyboard-workshop",
        "expected_skill_object_ids": ["dc-master-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "10_Skills/dc-master-skill-object.md",
            "30_Production_Frameworks/continuity-tracking-map.md",
        ],
        "search_top_n": 12,
    },
    {
        "id": "ZH-CIN-DIAGNOSIS",
        "language": "zh",
        "aliases_zh": ["项目诊断卡", "镜头是否成立", "可见变化", "镜头合同", "下一步交接"],
        "aliases_en": ["project diagnosis card", "shot existence", "visible change", "shot contract"],
        "canonical_query": "project diagnosis card visible change shot contract route next handoff film language",
        "invocation_packet_id": "shot-contract-router",
        "expected_skill_object_ids": ["cinematic-director-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "10_Skills/cinematic-director-skill-object.md",
            "30_Production_Frameworks/shot-contract-field-dictionary.md",
        ],
        "search_top_n": 12,
    },
    {
        "id": "ZH-DEOIL-QC",
        "language": "zh",
        "aliases_zh": ["去油光", "蜡感皮肤", "浮光", "假轮廓光", "皮肤质感返修"],
        "aliases_en": ["oily skin", "waxy skin", "floating light", "one variable retake"],
        "canonical_query": "oily skin waxy ai skin unmotivated gloss floating rim light one variable retake",
        "invocation_packet_id": "photographic-realism-qc",
        "expected_skill_object_ids": ["cinematic-deoil-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "10_Skills/cinematic-deoil-skill-object.md",
            "30_Production_Frameworks/retake-qc-taxonomy.md",
        ],
        "search_top_n": 12,
    },
    {
        "id": "ZH-DEOIL-MOTIVATED-WETNESS",
        "language": "zh",
        "aliases_zh": [
            "去油光是否可以保留雨水反光",
            "保留雨水反光",
            "保留汗水眼泪",
            "动机化湿润反光",
            "雨水反光不是油光",
            "去油光是否可以保留雨水反光？",
        ],
        "aliases_en": [
            "motivated wetness",
            "story wetness boundary",
            "preserve rain reflection",
        ],
        "canonical_query": "cinematic-deoil motivated wetness story_wetness rain reflection sweat tears lighting_source_map source claim registry retake one variable preserve justified gloss no beauty shine",
        "invocation_packet_id": "photographic-realism-qc",
        "expected_skill_object_ids": ["cinematic-deoil-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "70_Guides/source-claim-routing.zh.md",
            "70_Guides/source-claim-registry.zh.md",
            "30_Production_Frameworks/retake-qc-taxonomy.md",
            "10_Skills/cinematic-deoil-skill-object.md",
        ],
        "search_top_n": 12,
    },
    {
        "id": "ZH-SEE-CURRENT-CLIP",
        "language": "zh",
        "aliases_zh": ["当前片段", "续写", "参考图角色映射", "Seedance提示词包", "观测结尾状态"],
        "aliases_en": ["current clip", "continuation", "reference role map", "observed end state"],
        "canonical_query": "seedance current clip reference role map continuation observed end state retake prompt package",
        "invocation_packet_id": "seedance-current-clip",
        "expected_skill_object_ids": ["yu-seedance-director-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "10_Skills/yu-seedance-director-skill-object.md",
            "20_Source_Registry/seedance-reference-index.md",
            "30_Production_Frameworks/reference-role-boundary-matrix.md",
        ],
        "search_top_n": 12,
    },
    {
        "id": "ZH-BLENDER-PREVIS",
        "language": "zh",
        "aliases_zh": ["Blender预演", "运动预演", "走位参考", "摄影机路径", "空间布局参考"],
        "aliases_en": ["Blender previs", "motion previs", "camera path", "blocking layout"],
        "canonical_query": "blender previs camera path timing blocking spatial layout reference video must not control identity style light",
        "invocation_packet_id": "blender-motion-previs",
        "expected_skill_object_ids": ["yu-seedance-director-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "30_Production_Frameworks/motion-previs-gate.md",
            "20_Source_Registry/blender-case-index.md",
        ],
        "search_top_n": 12,
    },
    {
        "id": "ZH-BLENDER-IDENTITY-BOUNDARY",
        "language": "zh",
        "aliases_zh": [
            "Blender预演能不能控制角色身份",
            "Blender预演不能控制身份",
            "灰盒预演只控制运动",
            "预演参考不能改脸",
            "Blender 预演能不能控制角色身份？",
        ],
        "aliases_en": [
            "Blender identity boundary",
            "previs motion only",
            "blockout must not control identity",
        ],
        "canonical_query": "Blender previs identity boundary motion only camera path timing blocking spatial layout must_not_control identity final style final light source claim routing reference role boundary",
        "invocation_packet_id": "blender-motion-previs",
        "expected_skill_object_ids": ["yu-seedance-director-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "30_Production_Frameworks/motion-previs-gate.md",
            "30_Production_Frameworks/reference-role-boundary-matrix.md",
            "70_Guides/source-claim-routing.zh.md",
            "20_Source_Registry/blender-seedance-import.md",
        ],
        "search_top_n": 14,
    },
    {
        "id": "ZH-BLENDER-OFFICIAL-TOOLING",
        "language": "zh",
        "aliases_zh": [
            "Blender官方相机和关键帧",
            "Blender官方工具边界",
            "相机关键帧资料",
            "官方文档能不能证明Seedance照做",
            "Blender 官方相机和关键帧资料能不能证明 Seedance 会按参考视频照做？",
        ],
        "aliases_en": [
            "Blender official tooling",
            "camera keyframe API boundary",
            "not provider capability",
        ],
        "canonical_query": "Blender official tooling camera keyframes API previs tool boundary not provider capability Seedance generated adherence source claim routing Do Not Infer source refresh log",
        "invocation_packet_id": "blender-motion-previs",
        "expected_skill_object_ids": ["yu-seedance-director-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "20_Source_Registry/blender-official-tooling-core.md",
            "30_Production_Frameworks/blender-previs-tooling-map.md",
            "30_Production_Frameworks/motion-previs-gate.md",
            "70_Guides/source-claim-routing.zh.md",
            "50_Operations/source-refresh-log.md",
        ],
        "search_top_n": 32,
    },
    {
        "id": "ZH-ACTING-MICROBEAT",
        "language": "zh",
        "aliases_zh": ["表演微节拍", "可表演动作", "人物目标障碍", "表演动机", "身体通道"],
        "aliases_en": ["acting microbeat", "playable action", "objective obstacle", "body channel"],
        "canonical_query": "acting performance microbeat objective obstacle playable action body channel",
        "invocation_packet_id": "acting-performance-microbeat",
        "expected_skill_object_ids": ["cinematic-director-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "30_Production_Frameworks/acting-performance-to-prompt-map.md",
            "20_Source_Registry/performance-acting-core.md",
        ],
        "search_top_n": 12,
    },
    {
        "id": "ZH-ACTING-SCHOOL-SAFE-TRANSLATION",
        "language": "zh",
        "aliases_zh": [
            "表演学派能不能直接写进提示词",
            "Method和Meisner怎么转提示词",
            "斯坦尼和契诃夫表演法怎么安全使用",
            "不要要求演员私人创伤",
            "表演学派能不能直接写进提示词？",
        ],
        "aliases_en": [
            "acting school prompt-safe translation",
            "Method Meisner Practical Aesthetics Michael Chekhov",
            "no private trauma visible action",
        ],
        "canonical_query": "cinematic-director acting performance schools Method Meisner Practical Aesthetics Michael Chekhov prompt safe translation no private trauma visible action objective obstacle body_channel performance translation gate source claim routing professional acting source",
        "invocation_packet_id": "acting-performance-microbeat",
        "expected_skill_object_ids": ["cinematic-director-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "70_Guides/performance-translation-gate.zh.md",
            "20_Source_Registry/performance-acting-core.md",
            "30_Production_Frameworks/acting-performance-to-prompt-map.md",
            "70_Guides/source-claim-routing.zh.md",
        ],
        "search_top_n": 12,
    },
    {
        "id": "ZH-FILM-TERM-PROMPT-SAFE",
        "language": "zh",
        "aliases_zh": [
            "电影术语能不能直接当风格规则",
            "电影术语转提示词",
            "不要只写电影感",
            "把电影学术语落到镜头合同",
            "电影术语能不能直接当风格规则？",
        ],
        "aliases_en": [
            "film term prompt-safe translation",
            "film language is not style rule",
            "shot contract field translation",
        ],
        "canonical_query": "cinematic-director film language film terms not style rules craft term registry source claim routing film studies core cinematography camera_contract shot contract field dictionary dramatic justification",
        "invocation_packet_id": "shot-contract-router",
        "expected_skill_object_ids": ["cinematic-director-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "70_Guides/craft-term-registry.zh.md",
            "20_Source_Registry/film-studies-core.md",
            "30_Production_Frameworks/cinematography-to-prompt-map.md",
            "70_Guides/source-claim-routing.zh.md",
        ],
        "search_top_n": 13,
    },
    {
        "id": "ZH-PERFORMANCE-TRANSLATION-GATE",
        "language": "zh",
        "aliases_zh": [
            "表演翻译门禁",
            "表演资料能不能直接写情绪",
            "不要只写情绪",
            "把抽象情绪转成可见动作",
            "目标障碍身体通道",
            "表演资料能不能直接写情绪？",
        ],
        "aliases_en": [
            "performance translation gate",
            "prompt-safe acting translation",
            "visible action not emotion-only",
        ],
        "canonical_query": "performance translation gate prompt safe visible action objective obstacle playable action body_channel no private trauma emotion only professional acting source",
        "invocation_packet_id": "acting-performance-microbeat",
        "expected_skill_object_ids": ["cinematic-director-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "70_Guides/performance-translation-gate.zh.md",
            "50_Operations/performance-translation-gate.json",
            "30_Production_Frameworks/acting-performance-to-prompt-map.md",
            "20_Source_Registry/performance-acting-core.md",
        ],
        "search_top_n": 8,
    },
    {
        "id": "ZH-SOURCE-COVERAGE-AUDIT",
        "language": "zh",
        "aliases_zh": [
            "资料覆盖审计",
            "电影学和专业表演资料覆盖够不够",
            "Seedance Blender 电影学 专业表演 资料支撑",
            "哪些来源支撑四个目标 skill",
            "电影学、专业表演、Seedance 和 Blender 资料覆盖够不够？",
        ],
        "aliases_en": [
            "source coverage audit",
            "film studies professional acting coverage",
            "source support for four target skills",
        ],
        "canonical_query": "source coverage audit film studies professional acting Seedance Blender rights Do Not Infer source-coverage-audit source-refresh-handoff source-to-skill-traceability skill knowledge coverage matrix all target skills dc-master cinematic-director cinematic-deoil yu-seedance-director skill_patch_allowed False runtime_router_enabled false",
        "invocation_packet_id": "goal-objective-audit-gate",
        "expected_skill_object_ids": [
            "cinematic-director-skill-object",
            "dc-master-skill-object",
            "yu-seedance-director-skill-object",
            "cinematic-deoil-skill-object",
        ],
        "skill_object_top_n": 4,
        "expected_search_paths": [
            "50_Operations/source-coverage-audit.json",
            "70_Guides/source-coverage-audit.zh.md",
            "50_Operations/source-to-skill-traceability.json",
            "70_Guides/source-to-skill-traceability.zh.md",
            "50_Operations/source-refresh-handoff.json",
            "50_Operations/source-refresh-log.md",
            "50_Operations/skill-knowledge-coverage-matrix.md",
        ],
        "search_top_n": 30,
    },
    {
        "id": "ZH-SOURCE-BIBLIOGRAPHY-MAP",
        "language": "zh",
        "aliases_zh": [
            "资料清单在哪里",
            "参考文献和证据怎么查",
            "哪些资料支撑四个 skill",
            "电影学 表演 Seedance Blender 资料支撑表",
            "所有 source bibliography 和 traceability 怎么看？",
        ],
        "aliases_en": [
            "source bibliography map",
            "source evidence support map",
            "which sources support which skills",
        ],
        "canonical_query": "source bibliography evidence support map source-to-skill traceability source coverage audit source registry Seedance Blender film studies professional acting rights AI-video research Do Not Infer source-dated skill support dc-master cinematic-director cinematic-deoil yu-seedance-director skill_patch_allowed False runtime_router_enabled false",
        "invocation_packet_id": "provider-source-fact-gate",
        "expected_skill_object_ids": [
            "yu-seedance-director-skill-object",
            "cinematic-director-skill-object",
            "cinematic-deoil-skill-object",
            "dc-master-skill-object",
        ],
        "skill_object_top_n": 4,
        "expected_search_paths": [
            "50_Operations/source-bibliography.json",
            "50_Operations/source-to-skill-traceability.json",
            "70_Guides/source-to-skill-traceability.zh.md",
            "50_Operations/source-coverage-audit.json",
            "70_Guides/source-coverage-audit.zh.md",
            "20_Source_Registry/source-registry.md",
            "50_Operations/source-refresh-log.md",
        ],
        "search_top_n": 28,
    },
    {
        "id": "ZH-SOURCE-REFRESH-HANDOFF",
        "language": "zh",
        "aliases_zh": [
            "资料刷新交接包",
            "哪些资料需要刷新",
            "外部 repo 缓存刷新顺序",
            "电影学表演资料 patch 前要不要刷新",
            "Seedance、Blender、版权和电影学资料刷新顺序怎么走？",
        ],
        "aliases_en": [
            "source refresh handoff",
            "source currentness refresh queue",
            "provider repo rights craft refresh lanes",
        ],
        "canonical_query": "source refresh handoff source currentness external repo cache policy rights stable craft reference provider execution Do Not Infer source-refresh-handoff source-refresh-log source-to-skill-traceability source-bibliography external-source-inventory skill_patch_allowed False runtime_router_enabled false completion_claim_allowed false",
        "invocation_packet_id": "provider-source-fact-gate",
        "expected_skill_object_ids": [
            "yu-seedance-director-skill-object",
            "cinematic-director-skill-object",
            "cinematic-deoil-skill-object",
            "dc-master-skill-object",
        ],
        "skill_object_top_n": 4,
        "expected_search_paths": [
            "50_Operations/source-refresh-handoff.json",
            "70_Guides/source-refresh-handoff.zh.md",
            "50_Operations/source-refresh-execution-ledger.json",
            "50_Operations/source-refresh-log.md",
            "50_Operations/source-to-skill-traceability.json",
            "70_Guides/source-currentness-gate.zh.md",
        ],
        "search_top_n": 30,
    },
    {
        "id": "ZH-SOURCE-REFRESH-EXECUTION-LEDGER",
        "language": "zh",
        "aliases_zh": [
            "资料刷新执行台账",
            "哪些资料已经刷新过",
            "哪些来源还没有完成刷新",
            "抽样刷新能不能当全部完成",
            "哪些资料已经刷新过，能不能宣布全部完成？",
        ],
        "aliases_en": [
            "source refresh execution ledger",
            "sampled refresh is not completion",
            "checked sources and unfinished refresh scope",
        ],
        "canonical_query": "source refresh execution ledger sampled_refresh checked_source_count not_completed_scope source_refresh_completed_all false completion_claim_allowed false source-refresh-execution-ledger source-refresh-handoff source-refresh-log source currentness Do Not Infer installed skill patch blocked",
        "invocation_packet_id": "provider-source-fact-gate",
        "expected_skill_object_ids": [
            "yu-seedance-director-skill-object",
            "cinematic-director-skill-object",
            "cinematic-deoil-skill-object",
            "dc-master-skill-object",
        ],
        "skill_object_top_n": 4,
        "expected_search_paths": [
            "50_Operations/source-refresh-execution-ledger.json",
            "70_Guides/source-refresh-execution-ledger.zh.md",
            "50_Operations/source-refresh-handoff.json",
            "70_Guides/source-refresh-handoff.zh.md",
            "50_Operations/source-refresh-log.md",
            "70_Guides/source-currentness-gate.zh.md",
        ],
        "search_top_n": 30,
    },
    {
        "id": "ZH-PROVIDER-SOURCE-GATE",
        "language": "zh",
        "aliases_zh": ["模型ID", "API状态", "上传限制", "价格地区", "平台事实核验"],
        "aliases_en": ["model id", "api status", "upload limit", "pricing region", "source fact gate"],
        "canonical_query": "seedance provider api model id upload limit pricing region source fact gate",
        "invocation_packet_id": "provider-source-fact-gate",
        "expected_skill_object_ids": ["yu-seedance-director-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "50_Operations/source-refresh-execution-ledger.json",
            "50_Operations/source-refresh-handoff.json",
            "20_Source_Registry/ai-video-research-core.md",
            "50_Operations/source-refresh-log.md",
        ],
        "search_top_n": 20,
    },
    {
        "id": "ZH-REFERENCE-ROLE-BOUNDARY",
        "language": "zh",
        "aliases_zh": [
            "参考图边界",
            "角色身份",
            "道具控制什么",
            "不能继承什么",
            "reference role",
            "参考图边界：角色身份和道具分别能控制什么，不能继承什么？",
        ],
        "aliases_en": ["reference role boundary", "identity control", "must not inherit"],
        "canonical_query": "reference role boundary identity prop must_not_control controls source claim rights",
        "invocation_packet_id": "seedance-current-clip",
        "expected_skill_object_ids": ["yu-seedance-director-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "30_Production_Frameworks/reference-role-boundary-matrix.md",
            "30_Production_Frameworks/rights-clearance-reference-map.md",
        ],
        "search_top_n": 14,
    },
    {
        "id": "ZH-SOURCE-CURRENTNESS",
        "language": "zh",
        "aliases_zh": [
            "资料时效",
            "官方来源",
            "供应商参数",
            "不要推断",
            "source gate",
            "Seedance 供应商参数现在还能不能直接用，要不要刷新官方来源？",
        ],
        "aliases_en": ["source currentness", "official source", "provider parameter", "do not infer"],
        "canonical_query": "source currentness official provider facts Do Not Infer source refresh log source-dated",
        "invocation_packet_id": "provider-source-fact-gate",
        "expected_skill_object_ids": ["yu-seedance-director-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "50_Operations/source-refresh-execution-ledger.json",
            "70_Guides/source-currentness-gate.zh.md",
            "50_Operations/source-refresh-log.md",
            "50_Operations/source-refresh-handoff.json",
        ],
        "search_top_n": 20,
    },
    {
        "id": "ZH-SEED2-SEEDANCE-NAMESPACE",
        "language": "zh",
        "aliases_zh": [
            "Seed2.0和Seedance 2.0是不是同一个",
            "Seed2.0能不能当Seedance资料用",
            "Seed2.0命名混淆",
            "不要把Seed2.0当视频模型事实",
            "Seed2.0 和 Seedance 2.0 是不是同一个？",
        ],
        "aliases_en": [
            "Seed2 Seedance namespace collision",
            "Seed2 not Seedance video execution",
            "model naming hygiene",
        ],
        "canonical_query": "Seed2.0 Seedance 2.0 namespace collision not same model source currentness Do Not Infer ai video research core source refresh log model naming hygiene seedance provider facts",
        "invocation_packet_id": "provider-source-fact-gate",
        "expected_skill_object_ids": ["yu-seedance-director-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "20_Source_Registry/ai-video-research-core.md",
            "50_Operations/source-refresh-log.md",
            "50_Operations/source-to-skill-traceability.json",
            "70_Guides/source-currentness-gate.zh.md",
        ],
        "search_top_n": 18,
    },
    {
        "id": "ZH-GITHUB-REPO-CACHE-CURRENTNESS",
        "language": "zh",
        "aliases_zh": [
            "GitHub仓库本地缓存能不能当当前资料",
            "外部仓库能不能当官方平台事实",
            "Emily2040仓库现在还能直接用吗",
            "Blender Seedance案例能不能证明平台能力",
            "GitHub 仓库本地缓存能不能当当前资料或官方平台事实？",
        ],
        "aliases_en": [
            "GitHub repo cache currentness",
            "external repo workflow evidence not platform contract",
            "repo workflow cache source gate",
        ],
        "canonical_query": "GitHub repo workflow cache currentness external source inventory seedance-reference-index blender-case-index source-claim-routing source-to-skill-traceability Do Not Infer official platform contract provider facts",
        "invocation_packet_id": "provider-source-fact-gate",
        "expected_skill_object_ids": ["yu-seedance-director-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "50_Operations/source-to-skill-traceability.json",
            "70_Guides/source-to-skill-traceability.zh.md",
            "70_Guides/source-claim-routing.zh.md",
            "20_Source_Registry/seedance-reference-index.md",
            "20_Source_Registry/blender-case-index.md",
            "50_Operations/source-refresh-log.md",
        ],
        "search_top_n": 17,
    },
    {
        "id": "ZH-PENDING-LIVE-REFRESH",
        "language": "zh",
        "aliases_zh": [
            "pending_live_refresh",
            "没有抓到正文",
            "当前正文核验",
            "当前资料引用",
            "官方链接已经登记但没有抓到正文，还能不能当作当前资料引用？",
        ],
        "aliases_en": [
            "pending live refresh",
            "current content verification",
            "source-dated vocabulary",
        ],
        "canonical_query": "pending_live_refresh current web tool did not return page content current content verification source-dated vocabulary source refresh log Do Not Infer",
        "invocation_packet_id": "provider-source-fact-gate",
        "expected_skill_object_ids": ["yu-seedance-director-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "70_Guides/source-currentness-gate.zh.md",
            "50_Operations/source-refresh-log.md",
            "50_Operations/source-refresh-execution-ledger.json",
            "70_Guides/source-claim-routing.zh.md",
        ],
        "search_top_n": 24,
    },
    {
        "id": "ZH-RIGHTS-PROVENANCE",
        "language": "zh",
        "aliases_zh": [
            "版权边界",
            "肖像授权",
            "参考图来源",
            "logo风险",
            "声音授权",
            "这个参考图有没有版权、肖像或 logo 风险？",
        ],
        "aliases_en": ["rights provenance", "likeness authorization", "logo risk", "voice authorization"],
        "canonical_query": "cinematic-director project diagnosis card shot contract visible change next handoff film language rights provenance authorization likeness logo voice Do Not Infer source refresh log",
        "invocation_packet_id": "shot-contract-router",
        "expected_skill_object_ids": ["cinematic-director-skill-object"],
        "skill_object_top_n": 2,
        "expected_search_paths": [
            "50_Operations/source-refresh-execution-ledger.json",
            "20_Source_Registry/rights-provenance-authorization-core.md",
            "30_Production_Frameworks/rights-clearance-reference-map.md",
            "50_Operations/source-refresh-log.md",
        ],
        "search_top_n": 20,
    },
    {
        "id": "ZH-SOURCE-CLAIM-SUPPORT",
        "language": "zh",
        "aliases_zh": [
            "这个资料能不能支撑",
            "要不要刷新来源",
            "资料声明",
            "支撑证据",
            "source claim",
            "这个资料能不能支撑当前提示词里的平台事实？",
        ],
        "aliases_en": ["source claim support", "refresh source", "claim evidence"],
        "canonical_query": "yu-seedance-director seedance current clip source claim registry support evidence source gate route craft term source refresh log provider runtime facts Do Not Infer fixtures",
        "invocation_packet_id": "provider-source-fact-gate",
        "expected_skill_object_ids": ["yu-seedance-director-skill-object"],
        "skill_object_top_n": 2,
        "expected_search_paths": [
            "50_Operations/source-refresh-execution-ledger.json",
            "70_Guides/source-claim-registry.zh.md",
            "70_Guides/source-claim-routing.zh.md",
            "50_Operations/source-refresh-log.md",
        ],
        "search_top_n": 20,
    },
    {
        "id": "ZH-RETAKE-ONE-VARIABLE",
        "language": "zh",
        "aliases_zh": [
            "只修一个变量",
            "保持正史",
            "observed end state",
            "局部返修",
            "不要重写整镜",
            "这个 retake 只修一个失败变量，保持正史和 observed end state。",
        ],
        "aliases_en": ["one variable retake", "canon unchanged", "observed end state", "local repair"],
        "canonical_query": "cinematic-deoil photographic_realism_qc lighting_source_map oily skin wax skin gloss floating light retake one variable canon unchanged continuity failed layer",
        "invocation_packet_id": "photographic-realism-qc",
        "expected_skill_object_ids": ["cinematic-deoil-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "30_Production_Frameworks/retake-qc-taxonomy.md",
            "30_Production_Frameworks/continuity-tracking-map.md",
        ],
        "search_top_n": 14,
    },
    {
        "id": "ZH-GOAL-OBJECTIVE-AUDIT",
        "language": "zh",
        "aliases_zh": [
            "目标审计",
            "为什么不能宣布完成",
            "总目标完成了吗",
            "OBJ-008 为什么 blocked",
            "还缺哪些 REG 门禁",
            "为什么不能宣布总目标完成？",
        ],
        "aliases_en": [
            "goal objective audit",
            "completion claim blocked",
            "OBJ-008 installed skill patch gate",
        ],
        "canonical_query": "yu-seedance-director goal objective audit completion claim blocked OBJ-008 installed skill patch gate REG-010 REG-011 REG-012 skill-goal-objective-audit.json independent evidence gate closure board",
        "invocation_packet_id": "goal-objective-audit-gate",
        "expected_skill_object_ids": ["yu-seedance-director-skill-object"],
        "skill_object_top_n": 1,
        "expected_search_paths": [
            "50_Operations/skill-goal-objective-audit.json",
            "70_Guides/skill-goal-objective-audit.zh.md",
            "50_Operations/skill-gate-closure-board.json",
            "50_Operations/independent-evidence-gate.json",
        ],
        "search_top_n": 12,
    },
    {
        "id": "ZH-GATE-EXECUTION-HANDOFF",
        "language": "zh",
        "aliases_zh": [
            "门禁执行交接包怎么用",
            "REG门禁下一步怎么执行",
            "如何补齐 REG-010 REG-011 REG-012 REG-001 REG-009",
            "剩余外部输入怎么按顺序闭环",
            "怎么按 Gate Execution Handoff 补齐剩余门禁？",
        ],
        "aliases_en": [
            "gate execution handoff",
            "remaining REG gate execution sequence",
            "external input closure handoff",
        ],
        "canonical_query": "gate execution handoff REG-010 REG-011 REG-012 REG-001 REG-009 remaining external inputs independent missing output action pack human decision action pack 人工决策 dry-run preview record_skill_gap promote_as_skill_evidence gate closure board completion_claim_allowed false skill_patch_allowed False runtime_router_enabled false no installed skill patch dc-master cinematic-director cinematic-deoil yu-seedance-director",
        "invocation_packet_id": "goal-objective-audit-gate",
        "expected_skill_object_ids": [
            "dc-master-skill-object",
            "cinematic-director-skill-object",
            "yu-seedance-director-skill-object",
            "cinematic-deoil-skill-object",
        ],
        "skill_object_top_n": 4,
        "expected_search_paths": [
            "50_Operations/skill-gate-execution-handoff.json",
            "70_Guides/skill-gate-execution-handoff.zh.md",
            "50_Operations/skill-gate-closure-board.json",
            "70_Guides/skill-gate-closure-board.zh.md",
            "50_Operations/independent-missing-output-action-pack.json",
            "70_Guides/independent-missing-output-action-pack.zh.md",
            "50_Operations/human-decision-action-pack.json",
            "70_Guides/human-decision-action-pack.zh.md",
            "50_Operations/skill-goal-objective-audit.json",
            "50_Operations/skill-readiness-audit.json",
        ],
        "search_top_n": 28,
    },
    {
        "id": "ZH-POST-GATE-PATCH-PLAN",
        "language": "zh",
        "aliases_zh": [
            "四个 skill 怎么优化",
            "门禁后怎么 patch 已安装 skill",
            "PQ-001 到 PQ-005 怎么应用",
            "优化建议能不能现在写进 skill",
            "dc-master cinematic-director cinematic-deoil yu-seedance-director 门禁后怎么 patch？",
        ],
        "aliases_en": [
            "post gate patch plan",
            "skill optimization patch preview",
            "PQ-001 PQ-005 installed skill patch blocked",
        ],
        "canonical_query": "post gate patch plan skill optimization patch preview registry PQ-001 PQ-002 PQ-003 PQ-004 PQ-005 target skills dc-master cinematic-director cinematic-deoil yu-seedance-director skill gate closure board no installed skill write while blocked explicit human patch authorization skill_patch_allowed False runtime_router_enabled false",
        "invocation_packet_id": "goal-objective-audit-gate",
        "expected_skill_object_ids": [
            "dc-master-skill-object",
            "yu-seedance-director-skill-object",
            "cinematic-director-skill-object",
            "cinematic-deoil-skill-object",
        ],
        "skill_object_top_n": 4,
        "expected_search_paths": [
            "50_Operations/skill-post-gate-patch-plan.json",
            "70_Guides/skill-post-gate-patch-plan.zh.md",
            "50_Operations/skill-gate-closure-board.json",
            "50_Operations/skill-goal-objective-audit.json",
            "40_Patch_Queue/skill-patch-queue.md",
        ],
        "search_top_n": 20,
    },
    {
        "id": "ZH-INSTALLED-SKILL-PATCH-READINESS",
        "language": "zh",
        "aliases_zh": [
            "现在能不能 patch 安装态 skill",
            "已安装 skill 可以改了吗",
            "还差哪些外部输入才能优化四个 skill",
            "skill_patch_allowed 现在是不是可以打开",
            "现在能不能 patch 安装态 skill，还差哪些外部输入？",
        ],
        "aliases_en": [
            "installed skill patch readiness",
            "skill patch preflight",
            "remaining external inputs before installed skill write",
        ],
        "canonical_query": "installed skill patch readiness preflight skill-readiness-audit skill-gate-closure-board skill-goal-objective-audit post-gate patch plan REG-010 REG-011 REG-012 REG-001 REG-009 remaining_external_input_count skill_patch_allowed False runtime_router_enabled false no installed skill write",
        "invocation_packet_id": "goal-objective-audit-gate",
        "expected_skill_object_ids": [
            "dc-master-skill-object",
            "cinematic-director-skill-object",
            "cinematic-deoil-skill-object",
            "yu-seedance-director-skill-object",
        ],
        "skill_object_top_n": 4,
        "expected_search_paths": [
            "50_Operations/skill-readiness-audit.json",
            "50_Operations/skill-gate-closure-board.json",
            "70_Guides/skill-gate-closure-board.zh.md",
            "50_Operations/skill-goal-objective-audit.json",
            "70_Guides/skill-goal-objective-audit.zh.md",
            "50_Operations/skill-post-gate-patch-plan.json",
            "70_Guides/skill-post-gate-patch-plan.zh.md",
        ],
        "search_top_n": 18,
    },
    {
        "id": "ZH-CHINESE-ENVIRONMENT-SUPPORT-STATUS",
        "language": "zh",
        "aliases_zh": [
            "现在是否能支撑中文环境",
            "中文环境现在能不能用",
            "中文检索支撑到什么范围",
            "中文 alias roundtrip search smoke 现在是什么状态",
            "现在是否能支撑中文环境，还不能做什么？",
        ],
        "aliases_en": [
            "Chinese environment support status",
            "zh-CN route readiness",
            "Chinese alias roundtrip search smoke status",
        ],
        "canonical_query": "Chinese environment support status zh-CN route readiness dc-master cinematic-director cinematic-deoil yu-seedance-director skill-query-aliases skill-app-query-roundtrip chinese-environment-strengthening skill-readiness-audit skill-gate-closure-board skill_patch_allowed False runtime_router_enabled false read-only retrieval not installed skill patch",
        "invocation_packet_id": "goal-objective-audit-gate",
        "expected_skill_object_ids": [
            "dc-master-skill-object",
            "cinematic-director-skill-object",
            "cinematic-deoil-skill-object",
            "yu-seedance-director-skill-object",
        ],
        "skill_object_top_n": 4,
        "expected_search_paths": [
            "70_Guides/chinese-environment-strengthening.zh.md",
            "70_Guides/skill-query-aliases.zh.md",
            "70_Guides/skill-app-query-roundtrip.zh.md",
            "50_Operations/skill-readiness-audit.json",
            "50_Operations/skill-gate-closure-board.json",
        ],
        "search_top_n": 20,
    },
    {
        "id": "ZH-SKILL-INVOKE-USAGE",
        "language": "zh",
        "aliases_zh": [
            "这些 skill 怎么调用",
            "中文任务应该喊哪个 skill",
            "dc-master cinematic-director cinematic-deoil yu-seedance-director 怎么分工",
            "用中文怎么触发对应 skill",
            "$dc-master $cinematic-director $cinematic-deoil $yu-seedance-director 分别什么时候用？",
        ],
        "aliases_en": [
            "skill invocation usage",
            "which skill to call",
            "Chinese skill routing usage",
        ],
        "canonical_query": "skill invocation usage Chinese operator guide which skill to call dc-master cinematic-director cinematic-deoil yu-seedance-director dc-master-skill-object cinematic-director-skill-object cinematic-deoil-skill-object yu-seedance-director-skill-object Skill Invocation Packets skill-query-aliases skill-routing-playbook runtime_router_enabled false skill_patch_allowed False retrieval packet not installed runtime route",
        "invocation_packet_id": "goal-objective-audit-gate",
        "expected_skill_object_ids": [
            "dc-master-skill-object",
            "cinematic-director-skill-object",
            "cinematic-deoil-skill-object",
            "yu-seedance-director-skill-object",
        ],
        "skill_object_top_n": 4,
        "expected_search_paths": [
            "70_Guides/skill-operator-guide.zh.md",
            "70_Guides/skill-query-aliases.zh.md",
            "50_Operations/skill-invocation-packets.json",
            "30_Production_Frameworks/skill-routing-playbook.md",
            "10_Skills/dc-master-skill-object.md",
            "10_Skills/cinematic-director-skill-object.md",
            "10_Skills/cinematic-deoil-skill-object.md",
            "10_Skills/yu-seedance-director-skill-object.md",
        ],
        "search_top_n": 28,
    },
    {
        "id": "ZH-OBSIDIAN-IMPORT-SYNC",
        "language": "zh",
        "aliases_zh": [
            "Obsidian 知识库怎么导入",
            "app 怎么同步这个 skill vault",
            "导入 Obsidian 前要检查哪些文件",
            "Skill App Import Manifest 怎么用",
            "Obsidian vault 导入和 sync snapshot 怎么验证？",
        ],
        "aliases_en": [
            "Obsidian import sync",
            "skill vault app import manifest",
            "release bundle sync snapshot validation",
        ],
        "canonical_query": "Obsidian import sync skill vault app import manifest release bundle ordered_load_plan_v1 skill-sync-snapshot skill-link-report README 00_Index read-only import skill_patch_allowed False runtime_router_enabled false abort_import load_as_read_only",
        "invocation_packet_id": "goal-objective-audit-gate",
        "expected_skill_object_ids": [
            "dc-master-skill-object",
            "cinematic-director-skill-object",
            "cinematic-deoil-skill-object",
            "yu-seedance-director-skill-object",
        ],
        "skill_object_top_n": 4,
        "expected_search_paths": [
            "50_Operations/skill-app-import-manifest.json",
            "70_Guides/skill-release-bundle.zh.md",
            "README.md",
            "00_Index.md",
        ],
        "search_top_n": 24,
    },
    {
        "id": "ZH-INDEPENDENT-MISSING-OUTPUT-ACTION",
        "language": "zh",
        "aliases_zh": [
            "缺失独立输出怎么补",
            "REG-010 REG-011 REG-012 怎么派发",
            "独立 agent 输出怎么捕获",
            "不要手写 independent-results",
            "REG-010/011/012 缺失独立输出怎么补？",
        ],
        "aliases_en": [
            "missing independent output action pack",
            "dispatch capture import independent results",
            "REG-010 REG-011 REG-012 capture first",
        ],
        "canonical_query": "independent missing output action pack REG-010 REG-011 REG-012 dispatch capture import no direct independent-results write gate closure board independent evidence gate",
        "invocation_packet_id": "goal-objective-audit-gate",
        "expected_skill_object_ids": [
            "cinematic-director-skill-object",
            "dc-master-skill-object",
            "cinematic-deoil-skill-object",
            "yu-seedance-director-skill-object",
        ],
        "skill_object_top_n": 4,
        "expected_search_paths": [
            "50_Operations/independent-missing-output-action-pack.json",
            "70_Guides/independent-missing-output-action-pack.zh.md",
            "50_Operations/skill-gate-closure-board.json",
            "50_Operations/independent-evidence-gate.json",
        ],
        "search_top_n": 12,
    },
    {
        "id": "ZH-INDEPENDENT-CAPTURE-IMPORT-READINESS",
        "language": "zh",
        "aliases_zh": [
            "REG-010/011/012 capture 和 import 是否都准备好了",
            "独立输出 capture 模板是否准备好",
            "source prompt sha256 是否匹配",
            "能不能手写 independent-results",
            "REG-010/011/012 capture 和 import 是否都准备好了？",
        ],
        "aliases_en": [
            "independent capture import readiness",
            "capture template ready",
            "source prompt sha256 matches",
        ],
        "canonical_query": "independent capture import readiness REG-010 REG-011 REG-012 dispatch_packet_ready capture_template_ready source_prompt_sha256_matches capture_first import_independent_capture_outputs no direct independent-results write skill_patch_allowed False runtime_router_enabled false independent evidence gate missing output action pack gate closure board",
        "invocation_packet_id": "goal-objective-audit-gate",
        "expected_skill_object_ids": [
            "cinematic-director-skill-object",
            "dc-master-skill-object",
            "cinematic-deoil-skill-object",
            "yu-seedance-director-skill-object",
        ],
        "skill_object_top_n": 4,
        "expected_search_paths": [
            "50_Operations/independent-missing-output-action-pack.json",
            "70_Guides/independent-missing-output-action-pack.zh.md",
            "50_Operations/skill-gate-closure-board.json",
            "50_Operations/independent-evidence-gate.json",
            "70_Guides/independent-evidence-gate.zh.md",
        ],
        "search_top_n": 16,
    },
    {
        "id": "ZH-HUMAN-DECISION-ACTION",
        "language": "zh",
        "aliases_zh": [
            "人工决策怎么处理",
            "REG-001 REG-009 怎么预览",
            "record_skill_gap 和 promote_as_skill_evidence 怎么选",
            "不要写 decision ledger",
            "REG-001/009 人工决策怎么处理？",
        ],
        "aliases_en": [
            "human decision action pack",
            "REG-001 REG-009 dry-run preview",
            "record skill gap promote as skill evidence",
        ],
        "canonical_query": "human decision action pack REG-001 REG-009 record_skill_gap promote_as_skill_evidence dry-run preview no decision ledger write no installed skill patch",
        "invocation_packet_id": "goal-objective-audit-gate",
        "expected_skill_object_ids": [
            "cinematic-director-skill-object",
            "dc-master-skill-object",
            "cinematic-deoil-skill-object",
            "yu-seedance-director-skill-object",
        ],
        "skill_object_top_n": 4,
        "expected_search_paths": [
            "50_Operations/human-decision-action-pack.json",
            "70_Guides/human-decision-action-pack.zh.md",
            "50_Operations/skill-gate-closure-board.json",
            "50_Operations/skill-goal-objective-audit.json",
        ],
        "search_top_n": 12,
    },
]


def build_query_aliases() -> dict[str, object]:
    return {
        "id": "ai-director-skill-query-aliases",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "alias_guide_path": "70_Guides/skill-query-aliases.zh.md",
        "alias_count": len(ALIASES),
        "runtime_router_enabled": False,
        "gate_state": {
            "skill_patch_allowed": False,
            "runtime_router_enabled": False,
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
        "aliases": ALIASES,
    }


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def build_alias_guide(aliases: dict[str, object] | None = None) -> str:
    if aliases is None:
        aliases = build_query_aliases()

    lines = [
        "# 中文触发词",
        "",
        "tags: #guide #zh #query-alias #app-sync",
        "",
        "status: query_alias_guide_v1",
        "",
        "## Purpose",
        "",
        "把中文创作语句映射到稳定的 canonical query，再交给 [[50_Operations/skill-query-aliases.json|Skill Query Aliases]]、[[50_Operations/skill-object-registry.json|Skill Object Registry]]、[[50_Operations/skill-search-index.json|Skill Search Index]] 和 [[50_Operations/skill-invocation-packets.json|Skill Invocation Packets]]。",
        "",
        "这些别名只帮助检索和匹配，不启用运行时路由：",
        "",
        "- `skill_patch_allowed = False`",
        "- `runtime_router_enabled = false`",
        "- provider/API/runtime 事实仍然必须 source-gated",
        "",
        "## Alias Table",
        "",
        "| id | 中文触发词 | canonical query | invocation packet | 目标证据 |",
        "| --- | --- | --- | --- | --- |",
    ]

    for entry in aliases.get("aliases", []):
        if not isinstance(entry, dict):
            continue
        aliases_zh = "、".join(str(alias) for alias in entry.get("aliases_zh", []))
        expected_paths = "、".join(
            f"[[{path.removesuffix('.md')}|{path.split('/')[-1].removesuffix('.md')}]]"
            for path in entry.get("expected_search_paths", [])
            if isinstance(path, str)
        )
        lines.append(
            "| "
            f"{entry['id']} | "
            f"{aliases_zh} | "
            f"{entry['canonical_query']} | "
            f"`{entry['invocation_packet_id']}` | "
            f"{expected_paths} |"
        )

    lines.extend(
        [
            "",
            "## Routing Notes",
            "",
            "- `ZH-DC-WORKSHOP` 先读 [[10_Skills/dc-master-skill-object|dc-master Skill Object]]，再按需要交给 [[10_Skills/cinematic-director-skill-object|cinematic-director Skill Object]]。",
            "- `ZH-CIN-DIAGNOSIS` 必须先生成 Project Diagnosis Card 和 shot contract，再交给执行层。",
            "- `ZH-DEOIL-QC` 只处理光源、油光、蜡感、皮肤质感和 one-variable retake，不处理剧情泄漏。",
            "- `ZH-SEE-CURRENT-CLIP` 只处理当前 unresolved clip，不把未来剧情塞进 prompt。",
            "- `ZH-BLENDER-PREVIS` 只让 Blender 控制 motion/camera/blocking/spatial layout，不控制 identity、final style、light、story outcome。",
            "- `ZH-ACTING-MICROBEAT` 把表演拆成 objective、obstacle、playable action、body channel，不提示私人创伤。",
            "- `ZH-PROVIDER-SOURCE-GATE` 必须交给 source-gated 检查；如果要执行，交给 `seedance-2-operator` 或未来 provider adapter。",
            "- `ZH-REFERENCE-ROLE-BOUNDARY` 要先拆清参考图能控制与不能控制的字段，避免身份、道具、光源和版权声明混在同一张图里。",
            "- `ZH-SOURCE-CURRENTNESS` 和 `ZH-SOURCE-CLAIM-SUPPORT` 只允许返回 source-dated evidence，不允许把旧资料当当前平台事实。",
            "- `ZH-RIGHTS-PROVENANCE` 先处理版权、肖像、logo、声音和参考图来源，再决定能否进入 prompt。",
            "- `ZH-RETAKE-ONE-VARIABLE` 必须保持 canon 和 observed end state，只修一个失败变量。",
            "",
            "## Validation",
            "",
            "每个 alias 都必须满足：",
            "",
            "- 有中文触发词；",
            "- 有 canonical query；",
            "- canonical query 能命中预期 Skill Object；",
            "- canonical query 能命中预期证据页；",
            "- 关联的 invocation packet 存在；",
            "- 保持 `skill_patch_allowed = False` 和 `runtime_router_enabled = false`。",
            "",
            "验证命令：",
            "",
            "```bash",
            "python3 scripts/validate_obsidian_skill_query_aliases.py",
            "```",
        ]
    )
    return "\n".join(lines) + "\n"


def read_existing(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check bilingual Obsidian skill query aliases."
    )
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated = build_query_aliases()
    generated_guide = build_alias_guide(generated)

    if args.write:
        ALIASES_PATH.write_text(normalized_json(generated), encoding="utf-8")
        GUIDE_PATH.write_text(generated_guide, encoding="utf-8")
        print(f"wrote {ALIASES_PATH.relative_to(KB)}")
        print(f"wrote {GUIDE_PATH.relative_to(KB)}")
        return 0

    if args.check:
        failures: list[str] = []
        existing = read_existing(ALIASES_PATH)
        if existing != generated:
            failures.append("skill query aliases are out of date")
        if GUIDE_PATH.read_text(encoding="utf-8") != generated_guide:
            failures.append("skill query alias guide is out of date")
        if failures:
            for failure in failures:
                print(failure)
            print("run: python3 scripts/generate_obsidian_skill_query_aliases.py --write")
            return 1
        print(f"skill query aliases ok: {generated['alias_count']} aliases")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
