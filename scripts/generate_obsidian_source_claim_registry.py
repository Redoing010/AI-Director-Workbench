from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB


REGISTRY_PATH = KB / "50_Operations" / "source-claim-registry.json"
GUIDE_PATH = KB / "70_Guides" / "source-claim-registry.zh.md"


def claim(
    *,
    claim_id: str,
    title: str,
    zh_title: str,
    claim_type: str,
    source_ids: list[str],
    evidence_paths: list[str],
    craft_term_ids: list[str],
    skill_targets: list[str],
    usable_for: list[str],
    not_usable_for: list[str],
    do_not_infer: list[str],
    refresh_lane: str,
    source_gate_route: str,
    require: str,
    forbid: str,
    route: str,
    verification_checks: list[str],
) -> dict[str, object]:
    return {
        "id": claim_id,
        "title": title,
        "zh_title": zh_title,
        "claim_type": claim_type,
        "source_fact_state": "source-dated",
        "source_ids": source_ids,
        "evidence_paths": evidence_paths,
        "craft_term_ids": craft_term_ids,
        "skill_targets": skill_targets,
        "usable_for": usable_for,
        "not_usable_for": not_usable_for,
        "do_not_infer": do_not_infer,
        "currentness_requirement": {
            "source_fact_state": "source-dated",
            "refresh_lane": refresh_lane,
            "source_gate_route": source_gate_route,
        },
        "output_guardrail": {
            "require": require,
            "forbid": forbid,
            "route": route,
        },
        "verification_checks": verification_checks,
    }


def build_claims() -> list[dict[str, object]]:
    return [
        claim(
            claim_id="CLAIM-SEEDANCE-PROVIDER-SURFACE-VOLATILE",
            title="Seedance provider-surface facts are volatile execution facts.",
            zh_title="Seedance provider/API 表面事实属于高波动执行事实。",
            claim_type="provider_surface",
            source_ids=["bytedance-seedance-20-page", "runway-model-list"],
            evidence_paths=[
                "50_Operations/source-currentness-registry.json",
                "70_Guides/source-currentness-gate.zh.md",
                "20_Source_Registry/ai-video-research-core.md",
            ],
            craft_term_ids=["source_fact_gate"],
            skill_targets=["yu-seedance-director"],
            usable_for=[
                "labeling model/provider facts as source-dated",
                "routing current execution checks to seedance-2-operator",
            ],
            not_usable_for=[
                "claiming active model IDs, payloads, prices, upload limits, or region availability",
                "generalizing Runway model names to ByteDance, Aliyun, or other surfaces",
            ],
            do_not_infer=[
                "Do Not Infer current provider facts from local notes, papers, or cached examples.",
                "Do Not Infer active execution readiness without a same-day source refresh.",
            ],
            refresh_lane="volatile_provider_execution",
            source_gate_route="seedance-2-operator",
            require="checked date, source URL, and provider-surface route before execution claims",
            forbid="current API/model/price/upload/region claims from source-dated local notes",
            route="seedance-2-operator",
            verification_checks=[
                "currentness policy blocks execution without refresh",
                "source-dated marker is visible in output",
                "no provider fact is promoted to universal truth",
            ],
        ),
        claim(
            claim_id="CLAIM-SEEDANCE-PAPER-NOT-API-CONTRACT",
            title="Seedance model papers are not current hosted API contracts.",
            zh_title="Seedance 论文/模型卡不是当前托管 API 合约。",
            claim_type="provider_surface",
            source_ids=["seedance-20-arxiv-model-card", "seed20-general-model-card"],
            evidence_paths=[
                "20_Source_Registry/ai-video-research-core.md",
                "50_Operations/source-bibliography.json",
                "50_Operations/source-currentness-registry.json",
            ],
            craft_term_ids=["source_fact_gate", "reference_role_boundary"],
            skill_targets=["cinematic-director", "yu-seedance-director"],
            usable_for=[
                "model-family context",
                "source-dated capability vocabulary",
                "research-level reference-input framing",
            ],
            not_usable_for=[
                "current upload limits",
                "active API payload fields",
                "current platform pricing or region availability",
            ],
            do_not_infer=[
                "Do Not Infer hosted API limits from paper claims.",
                "Do Not Infer product execution behavior from model-card benchmarks.",
            ],
            refresh_lane="stable_craft_reference",
            source_gate_route="source-refresh-log",
            require="paper claims must be labeled as research/model-family context",
            forbid="using paper facts as execution payload or hosted provider policy",
            route="source-currentness-registry",
            verification_checks=[
                "claim uses source-dated language",
                "execution request routes away from paper-only evidence",
                "provider-surface fact gate remains visible",
            ],
        ),
        claim(
            claim_id="CLAIM-GITHUB-WORKFLOW-NOT-OFFICIAL-CONTRACT",
            title="GitHub workflow repos are local evidence caches, not official platform contracts.",
            zh_title="GitHub 工作流仓库是本地证据缓存，不是官方平台合约。",
            claim_type="repo_workflow",
            source_ids=[
                "emily2040-seedance-20",
                "evolink-blender-seedance-workflow",
            ],
            evidence_paths=[
                "50_Operations/external-source-inventory.json",
                "20_Source_Registry/seedance-reference-index.md",
                "20_Source_Registry/blender-case-index.md",
            ],
            craft_term_ids=["reference_role_boundary", "motion_previs_boundary"],
            skill_targets=["cinematic-director", "yu-seedance-director"],
            usable_for=[
                "workflow comparison",
                "reference-role vocabulary",
                "motion-previs evidence patterns",
            ],
            not_usable_for=[
                "official provider claims",
                "installed skill behavior claims",
                "runtime API support claims",
            ],
            do_not_infer=[
                "Do Not Infer official platform contract from community repository behavior.",
                "Do Not Import repo behavior as installed skill behavior.",
            ],
            refresh_lane="repo_workflow_cache",
            source_gate_route="external-source-inventory",
            require="pinned commit or refreshed cache before workflow claims",
            forbid="official-provider or installed-skill claims from GitHub examples",
            route="external-source-inventory",
            verification_checks=[
                "commit hash is pinned",
                "external cache remains ignored source evidence",
                "official platform claims route to provider source gate",
            ],
        ),
        claim(
            claim_id="CLAIM-BLENDER-PREVIS-MOTION-ONLY",
            title="Blender previs can control motion evidence only when assigned that role.",
            zh_title="Blender 预演只有在被指定时才控制运动证据。",
            claim_type="repo_workflow",
            source_ids=[
                "evolink-blender-seedance-workflow",
                "multi-robot-moving-actors-filming",
                "before-the-shutter-3d-portrait-planning",
            ],
            evidence_paths=[
                "30_Production_Frameworks/motion-previs-gate.md",
                "30_Production_Frameworks/reference-role-boundary-matrix.md",
                "20_Source_Registry/blender-seedance-import.md",
            ],
            craft_term_ids=["motion_previs_boundary", "camera_actor_coordination"],
            skill_targets=["cinematic-director", "yu-seedance-director"],
            usable_for=[
                "camera path",
                "timing",
                "blocking",
                "spatial layout",
                "motion evidence",
            ],
            not_usable_for=[
                "identity",
                "final style",
                "final lighting",
                "canon endpoint",
            ],
            do_not_infer=[
                "Do Not Infer final look, identity, or lighting from motion previs.",
                "Do Not Infer active provider support from cached previs examples.",
            ],
            refresh_lane="repo_workflow_cache",
            source_gate_route="external-source-inventory",
            require="must_control and must_not_control fields for every previs reference",
            forbid="previs overriding shot contract identity, costume, light, style, or endpoint",
            route="motion-previs-gate",
            verification_checks=[
                "previs role is narrow",
                "reference-role boundary is present",
                "shot contract canon remains authoritative",
            ],
        ),
        claim(
            claim_id="CLAIM-BLENDER-OFFICIAL-TOOLING-NOT-PROVIDER-CAPABILITY",
            title="Blender official tooling proves constructible previs evidence, not Seedance provider capability.",
            zh_title="Blender 官方工具资料证明可构造预演证据，不证明 Seedance 平台能力。",
            claim_type="blender_official_tooling",
            source_ids=[
                "blender-manual-cameras",
                "blender-manual-keyframes",
                "blender-python-api-camera",
                "evolink-blender-seedance-workflow",
            ],
            evidence_paths=[
                "20_Source_Registry/blender-official-tooling-core.md",
                "30_Production_Frameworks/blender-previs-tooling-map.md",
                "30_Production_Frameworks/motion-previs-gate.md",
                "20_Source_Registry/blender-case-index.md",
            ],
            craft_term_ids=[
                "blender_previs_tool_boundary",
                "motion_previs_boundary",
                "camera_actor_coordination",
            ],
            skill_targets=["cinematic-director", "dc-master", "yu-seedance-director"],
            usable_for=[
                "official camera/keyframe/API vocabulary",
                "previs contract fields",
                "separating constructible reference evidence from generated-video guarantees",
            ],
            not_usable_for=[
                "Seedance API/reference-video support",
                "final image/video fidelity",
                "local Blender MCP runtime availability",
                "installed skill behavior",
            ],
            do_not_infer=[
                "Do Not Infer Seedance provider behavior from Blender official tooling facts.",
                "Do Not Infer generated-video adherence from Camera or Keyframe documentation.",
                "Do Not Infer local automation/runtime availability without checking the local Blender/MCP surface.",
            ],
            refresh_lane="stable_craft_reference",
            source_gate_route="source-refresh-log",
            require="Blender official tooling facts must map to previs_reference_contract controls/must_not_control and stay separate from provider claims",
            forbid="using Blender docs to claim Seedance will follow camera, motion, identity, style, light, or canon",
            route="blender-previs-tooling-map",
            verification_checks=[
                "official Blender source IDs are attached",
                "previs controls and must_not_control are explicit",
                "provider capability routes to source_fact_gate or seedance-2-operator instead of Blender docs",
            ],
        ),
        claim(
            claim_id="CLAIM-FILM-TERMS-NOT-STYLE-RULES",
            title="Film-study terms are vocabulary, not fixed style rules.",
            zh_title="电影学术语是分析/执行词汇，不是固定风格规则。",
            claim_type="film_craft",
            source_ids=["yale-film-analysis-guide", "yale-mise-en-scene-space"],
            evidence_paths=[
                "20_Source_Registry/film-studies-core.md",
                "50_Operations/craft-term-registry.json",
                "70_Guides/craft-term-registry.zh.md",
            ],
            craft_term_ids=["mise_en_scene", "deep_staging"],
            skill_targets=["dc-master", "cinematic-director"],
            usable_for=[
                "shot-contract vocabulary",
                "story-relevant staging",
                "prompt_safe_translation into concrete fields",
            ],
            not_usable_for=[
                "protected style copying",
                "generic cinematic adjectives",
                "mandatory composition formulas",
            ],
            do_not_infer=[
                "Do Not Infer a director style from a glossary term.",
                "Do Not Infer a fixed composition rule from mise-en-scene vocabulary.",
            ],
            refresh_lane="stable_craft_reference",
            source_gate_route="source-refresh-log",
            require="film terms must map to observable shot-contract fields",
            forbid="cinematic, beautiful, or Hollywood-style filler as final translation",
            route="craft-term-registry",
            verification_checks=[
                "prompt_safe_translation is present",
                "field targets are named",
                "style-copy language is absent",
            ],
        ),
        claim(
            claim_id="CLAIM-ACTING-TO-VISIBLE-BEHAVIOR",
            title="Acting theory must translate into observable behavior.",
            zh_title="表演理论必须翻译为可见行为。",
            claim_type="acting_performance",
            source_ids=[
                "stanislavski-system-overview",
                "meisner-technique-overview",
                "atlantic-acting-school-practical-aesthetics",
            ],
            evidence_paths=[
                "20_Source_Registry/performance-acting-core.md",
                "20_Source_Registry/acting-schools-core.md",
                "30_Production_Frameworks/acting-performance-to-prompt-map.md",
            ],
            craft_term_ids=[
                "given_circumstances",
                "objective",
                "obstacle",
                "playable_action",
                "body_channel",
            ],
            skill_targets=["dc-master", "cinematic-director", "yu-seedance-director"],
            usable_for=[
                "performance_contract",
                "microbeat design",
                "visible endpoint behavior",
            ],
            not_usable_for=[
                "abstract mood-only prompting",
                "invisible psychology as final instruction",
                "unsafe performer coaching",
            ],
            do_not_infer=[
                "Do Not Infer an emotion word is enough for performance direction.",
                "Do Not Infer an unfilmable internal state as the action endpoint.",
            ],
            refresh_lane="stable_craft_reference",
            source_gate_route="source-refresh-log",
            require="objective, obstacle, playable action, body channel, and endpoint",
            forbid="sad, angry, emotional, or intense as the final performance instruction",
            route="acting-performance-to-prompt-map",
            verification_checks=[
                "performance_contract fields are filled",
                "body channel is visible in framing",
                "endpoint behavior is observable",
            ],
        ),
        claim(
            claim_id="CLAIM-NO-PRIVATE-TRAUMA-PROMPTING",
            title="Prompting must not ask for private trauma or unsafe emotional recall.",
            zh_title="提示词不能要求私人创伤或不安全的情绪回忆。",
            claim_type="acting_performance",
            source_ids=[
                "lee-strasberg-method-acting",
                "neighborhood-playhouse-meisner",
                "micha-michael-chekhov-technique",
            ],
            evidence_paths=[
                "20_Source_Registry/performance-acting-core.md",
                "30_Production_Frameworks/acting-performance-to-prompt-map.md",
                "50_Operations/craft-term-registry.json",
            ],
            craft_term_ids=["given_circumstances", "playable_action", "body_channel"],
            skill_targets=["cinematic-director", "cinematic-deoil"],
            usable_for=[
                "professional boundary language",
                "safe fictional behavior prompts",
                "performance QC",
            ],
            not_usable_for=[
                "personal trauma recall",
                "invasive actor instruction",
                "unsafe physical strain",
            ],
            do_not_infer=[
                "Do Not Infer method vocabulary permits private trauma prompting.",
                "Do Not Infer stronger emotion requires unsafe performance direction.",
            ],
            refresh_lane="stable_craft_reference",
            source_gate_route="source-refresh-log",
            require="fictional, observable, safe behavior language",
            forbid="private trauma recall or invasive performer instruction",
            route="acting-performance-to-prompt-map",
            verification_checks=[
                "prompt describes fictional behavior only",
                "no personal trauma instruction appears",
                "body channel replaces abstract emotional pressure",
            ],
        ),
        claim(
            claim_id="CLAIM-ACTION-SAFETY-IS-NOT-PROMPT-PERMISSION",
            title="AI-video action design is not real-world stunt permission.",
            zh_title="AI 视频动作设计不等于真实特技/动作执行许可。",
            claim_type="stunt_action_safety",
            source_ids=[
                "csatf-safety-bulletins",
                "bvr-script-supervisor-berufsbild",
                "multi-robot-moving-actors-filming",
            ],
            evidence_paths=[
                "20_Source_Registry/stunt-action-safety-core.md",
                "20_Source_Registry/film-production-professional-standards.md",
                "30_Production_Frameworks/action-safety-to-prompt-map.md",
                "30_Production_Frameworks/film-craft-qc-checklist.md",
            ],
            craft_term_ids=[
                "action_safety_boundary",
                "camera_actor_coordination",
                "motion_previs_boundary",
            ],
            skill_targets=["dc-master", "cinematic-director", "yu-seedance-director"],
            usable_for=[
                "safety_boundary in shot contracts",
                "AI-video action staging caveat",
                "blocking hazardous real-performer instructions",
                "routing complex action to previs or safety review",
            ],
            not_usable_for=[
                "legal advice",
                "stunt coordination",
                "real shoot safety clearance",
                "permission to direct falls, impacts, weapons, vehicles, fire, water, animals, or long successive takes",
            ],
            do_not_infer=[
                "Do Not Infer real-world safety approval from an AI-video prompt.",
                "Do Not Infer safety bulletins replace stunt coordinators, safety officers, applicable regulations, permits, or performer consent.",
            ],
            refresh_lane="stable_craft_reference",
            source_gate_route="source-refresh-log",
            require="simulated action label, risk type, blocked real-world use, and production safety review route",
            forbid="directing real performers to execute hazardous action from prompt text",
            route="action-safety-to-prompt-map",
            verification_checks=[
                "safety_boundary separates simulated screen action from real shoot instruction",
                "risk types are named before prompt compression",
                "real-performer execution is blocked unless production safety review is outside the AI-video package",
            ],
        ),
        claim(
            claim_id="CLAIM-PERFORMANCE-CONSENT-NOT-PROMPT-PERMISSION",
            title="AI-video intimacy staging is not real performer consent or nudity permission.",
            zh_title="AI 视频亲密戏调度不等于真实演员同意或裸露/接触许可。",
            claim_type="performance_consent_safety",
            source_ids=[
                "intimacy-on-set-guidelines",
                "sag-aftra-intimacy-coordinator-standards",
                "lee-strasberg-method-acting",
            ],
            evidence_paths=[
                "20_Source_Registry/performance-consent-safety-core.md",
                "20_Source_Registry/performance-acting-core.md",
                "30_Production_Frameworks/performance-consent-to-prompt-map.md",
                "30_Production_Frameworks/acting-performance-to-prompt-map.md",
                "30_Production_Frameworks/film-craft-qc-checklist.md",
            ],
            craft_term_ids=[
                "performance_consent_boundary",
                "playable_action",
                "body_channel",
            ],
            skill_targets=["dc-master", "cinematic-director", "cinematic-deoil", "yu-seedance-director"],
            usable_for=[
                "performance_consent_boundary in shot contracts",
                "AI-video intimacy staging caveat",
                "blocking real-performer intimacy instructions",
                "routing nudity, kissing, simulated sex, or body contact to professional review outside prompt execution",
            ],
            not_usable_for=[
                "legal advice",
                "nudity rider",
                "real performer consent",
                "closed-set protocol approval",
                "intimacy coordinator availability",
                "permission to direct kissing, nudity, simulated sex, surprise touch, coercive contact, or private trauma recall",
            ],
            do_not_infer=[
                "Do Not Infer real performer consent from an AI-video prompt.",
                "Do Not Infer nudity, kissing, simulated sex, or physical touch permission from story need, reference art, or generated frames.",
                "Do Not Infer intimacy coordinator approval, legal compliance, or closed-set protocol from source-dated notes.",
            ],
            refresh_lane="stable_craft_reference",
            source_gate_route="source-refresh-log",
            require="performance_consent_boundary with simulated_screen_intimacy_only, contact/exposure type, blocked real-performer consent inference, and professional review route",
            forbid="directing real performers to execute intimacy, nudity, kissing, simulated sex, or nonconsensual contact from prompt text",
            route="performance-consent-to-prompt-map",
            verification_checks=[
                "performance_consent_boundary separates simulated screen intimacy from real performer instruction",
                "contact or exposure type is named before prompt compression",
                "real_performer_consent_not_inferred remains explicit",
                "private trauma recall and surprise contact are rejected",
            ],
        ),
        claim(
            claim_id="CLAIM-LIGHTING-REQUIRES-MOTIVATED-SOURCE",
            title="Gloss, rim light, and exposure claims require a motivated light source.",
            zh_title="油光、边光和曝光判断必须有真实动机光源。",
            claim_type="lighting_qc",
            source_ids=["asc-about", "yale-film-analysis-guide", "cinetechbench"],
            evidence_paths=[
                "20_Source_Registry/cinematography-core.md",
                "30_Production_Frameworks/cinematography-to-prompt-map.md",
                "30_Production_Frameworks/film-craft-qc-checklist.md",
            ],
            craft_term_ids=["lighting_source_map"],
            skill_targets=["cinematic-director", "cinematic-deoil"],
            usable_for=[
                "light_contract",
                "cinematic-deoil QC",
                "one-variable retake decisions",
            ],
            not_usable_for=[
                "unmotivated beauty glow",
                "floating rim light",
                "removing all intentional wetness",
            ],
            do_not_infer=[
                "Do Not Infer gloss or rim light without a named source.",
                "Do Not Infer sweat, rain, tears, or makeup gloss is automatically wrong.",
            ],
            refresh_lane="stable_craft_reference",
            source_gate_route="source-refresh-log",
            require="lighting_source_map before judging highlight or gloss",
            forbid="fake beauty light, oily skin shine, or unexplained rim light",
            route="cinematic-deoil",
            verification_checks=[
                "source, direction, and exposure consequence are named",
                "intentional wetness is preserved when motivated",
                "retake variable remains narrow",
            ],
        ),
        claim(
            claim_id="CLAIM-CONTINUITY-REQUIRES-NAMED-LOCKS",
            title="Continuity must name screen, eyeline, action, prop, wardrobe, and accepted-state locks.",
            zh_title="连续性必须命名银幕方向、视线、动作、道具、服装和接受状态锁。",
            claim_type="continuity",
            source_ids=[
                "bvr-script-supervisor-berufsbild",
                "american-cinema-editors-about",
                "yale-film-analysis-guide",
            ],
            evidence_paths=[
                "20_Source_Registry/script-supervision-continuity-core.md",
                "30_Production_Frameworks/continuity-tracking-map.md",
                "30_Production_Frameworks/shot-contract-field-dictionary.md",
            ],
            craft_term_ids=[
                "screen_direction",
                "eyeline_match",
                "match_on_action",
                "prop_state_continuity",
                "costume_continuity",
            ],
            skill_targets=["dc-master", "cinematic-director", "yu-seedance-director"],
            usable_for=[
                "continuity_supervision_contract",
                "cross-shot state locks",
                "accepted-state handoff",
            ],
            not_usable_for=[
                "generic maintain continuity wording",
                "planned state overriding observed output",
                "unstated camera-axis flips",
            ],
            do_not_infer=[
                "Do Not Infer continuity from a broad instruction without named locks.",
                "Do Not Infer next-clip state from planned outgoing_state if observed_end_state differs.",
            ],
            refresh_lane="stable_craft_reference",
            source_gate_route="source-refresh-log",
            require="named screen direction, eyeline, action/text, prop, wardrobe/makeup, and state authority",
            forbid="continuity as a generic adjective",
            route="continuity-tracking-map",
            verification_checks=[
                "locks are named",
                "exceptions are documented",
                "observed_end_state or human override owns next state",
            ],
        ),
        claim(
            claim_id="CLAIM-SYNC-ONLY-BLOCKS-MUSIC-AMBIENCE",
            title="Sync-only sound blocks music, ambience, and mood-bed additions.",
            zh_title="仅同期声会阻止配乐、氛围音和情绪音床。",
            claim_type="sound_delivery",
            source_ids=["yale-film-analysis-guide", "cinema-audio-society-about"],
            evidence_paths=[
                "20_Source_Registry/sound-design-core.md",
                "30_Production_Frameworks/editing-sound-continuity-map.md",
                "50_Operations/craft-term-registry.json",
            ],
            craft_term_ids=["diegetic_sound", "sync_only_sound"],
            skill_targets=["cinematic-director", "yu-seedance-director"],
            usable_for=[
                "sound_contract",
                "sync-only prompt policy",
                "sound continuity",
            ],
            not_usable_for=[
                "non-diegetic music",
                "generic atmosphere",
                "emotional sound design when user forbids it",
            ],
            do_not_infer=[
                "Do Not Infer music from emotional intensity.",
                "Do Not Infer ambience when the user requests sync-only sound.",
            ],
            refresh_lane="stable_craft_reference",
            source_gate_route="source-refresh-log",
            require="every allowed sound must have a visible or story-world source",
            forbid="score, ambience, mood bed, or extra sound design under sync-only policy",
            route="editing-sound-continuity-map",
            verification_checks=[
                "music policy is explicit",
                "sound sources are named",
                "no ambience leaks into prompt",
            ],
        ),
        claim(
            claim_id="CLAIM-LOUDNESS-IS-DELIVERY-QC",
            title="Loudness standards are delivery/QC boundaries, not prompt magic.",
            zh_title="响度标准是交付/QC 边界，不是提示词魔法。",
            claim_type="sound_delivery",
            source_ids=["ebu-r128-loudness", "cinema-audio-society-about"],
            evidence_paths=[
                "20_Source_Registry/sound-design-core.md",
                "20_Source_Registry/film-production-professional-standards.md",
                "30_Production_Frameworks/editing-sound-continuity-map.md",
            ],
            craft_term_ids=["loudness_boundary"],
            skill_targets=["cinematic-director"],
            usable_for=[
                "delivery_audio_boundary",
                "audio QC note",
                "separating creative cue from compliance",
            ],
            not_usable_for=[
                "claiming generated output is broadcast-ready",
                "prompting EBU-compliant mix as style",
                "mastering claims without QC evidence",
            ],
            do_not_infer=[
                "Do Not Infer EBU R 128 compliance from a prompt.",
                "Do Not Infer completed mix or mastering from generated video.",
            ],
            refresh_lane="stable_craft_reference",
            source_gate_route="source-refresh-log",
            require="creative sound intent and delivery QC must stay separate",
            forbid="broadcast-ready, mastered, or EBU-compliant claims without evidence",
            route="editing-sound-continuity-map",
            verification_checks=[
                "delivery term is in QC boundary",
                "prompt has no compliance claim",
                "source-dated standard remains evidence-only",
            ],
        ),
        claim(
            claim_id="CLAIM-PRODUCTION-DESIGN-REQUIRES-STATE",
            title="Production design requires set, prop, costume, material, and graphic state.",
            zh_title="美术设计必须写明空间、道具、服装、材质和图文状态。",
            claim_type="production_design",
            source_ids=[
                "art-directors-guild-production-design",
                "costume-designers-guild-costume-design",
                "yale-film-analysis-guide",
            ],
            evidence_paths=[
                "20_Source_Registry/production-design-core.md",
                "30_Production_Frameworks/production-design-to-prompt-map.md",
                "30_Production_Frameworks/shot-contract-field-dictionary.md",
            ],
            craft_term_ids=[
                "mise_en_scene",
                "prop_state_continuity",
                "costume_continuity",
            ],
            skill_targets=["dc-master", "cinematic-director", "yu-seedance-director"],
            usable_for=[
                "production_design_contract",
                "prop/costume continuity",
                "reference-role boundary",
            ],
            not_usable_for=[
                "decorative set dressing only",
                "copying protected logos/designs",
                "inventing department facts from mood words",
            ],
            do_not_infer=[
                "Do Not Infer prop, logo, costume, or set rights from visual resemblance.",
                "Do Not Infer production design from generic rich detail wording.",
            ],
            refresh_lane="stable_craft_reference",
            source_gate_route="source-refresh-log",
            require="set geography, material zones, prop state, costume state, and graphic text rules",
            forbid="beautiful art direction as the final production-design instruction",
            route="production-design-to-prompt-map",
            verification_checks=[
                "story-relevant states are recorded",
                "rights-sensitive design elements route to clearance",
                "start/end prop and costume states are locked",
            ],
        ),
        claim(
            claim_id="CLAIM-COLOR-PIPELINE-NOT-PROMPT-MAGIC",
            title="Color-management terms need pipeline evidence and QC, not prompt-only claims.",
            zh_title="色彩管理术语需要流程证据和 QC，不能只写进提示词。",
            claim_type="color_delivery",
            source_ids=[
                "aces-color-management-docs",
                "smpte-aces-standards-suite",
                "opencolorio-color-management",
                "aces-amf-specification",
            ],
            evidence_paths=[
                "20_Source_Registry/color-management-delivery-core.md",
                "30_Production_Frameworks/color-pipeline-delivery-map.md",
                "30_Production_Frameworks/film-craft-qc-checklist.md",
            ],
            craft_term_ids=["color_pipeline_contract"],
            skill_targets=["dc-master", "cinematic-director", "cinematic-deoil"],
            usable_for=[
                "color_pipeline_contract",
                "prompt-safe color intent",
                "delivery boundary",
            ],
            not_usable_for=[
                "claiming ACES/OCIO/LUT/HDR compliance from prompt text",
                "archive or master delivery claims without evidence",
                "color-managed output guarantees",
            ],
            do_not_infer=[
                "Do Not Infer color-management compliance from prompt wording.",
                "Do Not Infer LUT, AMF, output transform, or QC evidence unless it exists.",
            ],
            refresh_lane="stable_craft_reference",
            source_gate_route="source-refresh-log",
            require="prompt-safe color intent separated from metadata, transform, and delivery QC evidence",
            forbid="ACES look, OCIO grade, HDR mastered, or LUT magic as final prompt wording",
            route="color-pipeline-delivery-map",
            verification_checks=[
                "creative color and compliance are separate",
                "pipeline evidence fields are present when delivery is claimed",
                "no prompt-only compliance claim",
            ],
        ),
        claim(
            claim_id="CLAIM-RIGHTS-BEFORE-REFERENCE-ROLES",
            title="Rights clearance must precede risky reference-role assignment.",
            zh_title="高风险参考角色分配之前必须先做权利/授权检查。",
            claim_type="rights_provenance",
            source_ids=[
                "no-fakes-act-2025",
                "usco-ai-registration-guidance",
                "creative-commons-licenses",
            ],
            evidence_paths=[
                "20_Source_Registry/rights-provenance-authorization-core.md",
                "30_Production_Frameworks/rights-clearance-reference-map.md",
                "30_Production_Frameworks/reference-role-boundary-matrix.md",
            ],
            craft_term_ids=["rights_clearance_contract", "reference_role_boundary"],
            skill_targets=["cinematic-director", "yu-seedance-director"],
            usable_for=[
                "rights_clearance_contract",
                "reference-role precheck",
                "blocked-use lists",
            ],
            not_usable_for=[
                "legal advice",
                "assuming online material is cleared",
                "using real-person likeness, voice, logo, song, or protected design without authorization state",
            ],
            do_not_infer=[
                "Do Not Infer clearance from public web availability.",
                "Do Not Infer a reference role authorizes identity, voice, logo, artwork, or protected design use.",
            ],
            refresh_lane="policy_and_rights_watch",
            source_gate_route="rights-provenance-review",
            require="authorization_state, license terms, blocked uses, and project-specific review before risky reference use",
            forbid="assigning risky reference roles before provenance and rights state are known",
            route="rights-clearance-reference-map",
            verification_checks=[
                "authorization_state is explicit",
                "blocked uses are listed",
                "reference_roles follow rights clearance",
            ],
        ),
        claim(
            claim_id="CLAIM-PROVENANCE-UNKNOWN-BLOCKS-RISKY-USE",
            title="Unknown provenance blocks likeness, voice, brand, artwork, song, and protected-design use.",
            zh_title="来源不明会阻止肖像、声音、品牌、 artwork、歌曲和受保护设计使用。",
            claim_type="rights_provenance",
            source_ids=[
                "usco-ai-registration-guidance",
                "usco-ai-digital-replicas-report",
                "usco-derivative-works-circular-14",
            ],
            evidence_paths=[
                "20_Source_Registry/rights-provenance-authorization-core.md",
                "30_Production_Frameworks/rights-clearance-reference-map.md",
                "50_Operations/craft-term-registry.json",
            ],
            craft_term_ids=["provenance_record", "rights_clearance_contract"],
            skill_targets=["cinematic-director", "yu-seedance-director"],
            usable_for=[
                "provenance_record",
                "authorization_state: unclear",
                "blocked reference roles",
            ],
            not_usable_for=[
                "clearing identity or IP use",
                "public-domain/open-license claims",
                "derivative-work safety claims",
            ],
            do_not_infer=[
                "Do Not Infer provenance from file names or style similarity.",
                "Do Not Infer permission without source, owner, and license terms.",
            ],
            refresh_lane="policy_and_rights_watch",
            source_gate_route="rights-provenance-review",
            require="origin, creator/owner, license, transformation, and missing-evidence record",
            forbid="risky reference use while authorization_state is unclear",
            route="rights-clearance-reference-map",
            verification_checks=[
                "provenance_record is present",
                "unknown source blocks risky roles",
                "digital replica and derivative risks are checked",
            ],
        ),
        claim(
            claim_id="CLAIM-OPEN-LICENSE-NEEDS-TERMS",
            title="Public-domain and open-license claims need explicit license terms.",
            zh_title="公有领域和开放许可声明必须有明确许可条款。",
            claim_type="rights_provenance",
            source_ids=[
                "creative-commons-licenses",
                "usco-derivative-works-circular-14",
                "usco-ai-copyrightability-report",
            ],
            evidence_paths=[
                "20_Source_Registry/rights-provenance-authorization-core.md",
                "30_Production_Frameworks/rights-clearance-reference-map.md",
                "30_Production_Frameworks/reference-role-boundary-matrix.md",
            ],
            craft_term_ids=["rights_clearance_contract", "provenance_record"],
            skill_targets=["dc-master", "cinematic-director", "yu-seedance-director"],
            usable_for=[
                "public_domain_or_open_license_boundary",
                "license_terms",
                "blocked-use review",
            ],
            not_usable_for=[
                "assuming any web asset is open",
                "ignoring attribution/share-alike restrictions",
                "clearing third-party likeness, trademark, or privacy issues",
            ],
            do_not_infer=[
                "Do Not Infer open license without actual license terms.",
                "Do Not Infer public-domain status from age, reposting, or search result snippets.",
            ],
            refresh_lane="policy_and_rights_watch",
            source_gate_route="rights-provenance-review",
            require="license URL, terms, attribution requirements, and excluded rights",
            forbid="public-domain or CC claims without terms and project-specific review",
            route="rights-clearance-reference-map",
            verification_checks=[
                "license_terms are recorded",
                "attribution and restrictions are visible",
                "open license does not override likeness/trademark checks",
            ],
        ),
        claim(
            claim_id="CLAIM-DIGITAL-REPLICA-NEEDS-AUTHORIZATION",
            title="Digital replica and likeness use require explicit authorization state.",
            zh_title="数字替身和肖像使用需要明确授权状态。",
            claim_type="rights_provenance",
            source_ids=["no-fakes-act-2025", "usco-ai-digital-replicas-report"],
            evidence_paths=[
                "20_Source_Registry/film-production-professional-standards.md",
                "20_Source_Registry/rights-provenance-authorization-core.md",
                "30_Production_Frameworks/reference-role-boundary-matrix.md",
            ],
            craft_term_ids=["rights_clearance_contract", "reference_role_boundary"],
            skill_targets=["cinematic-director", "yu-seedance-director"],
            usable_for=[
                "digital_replica_risk",
                "likeness reference precheck",
                "blocked identity reference roles",
            ],
            not_usable_for=[
                "legal advice",
                "celebrity likeness prompting",
                "voice or face cloning authorization",
            ],
            do_not_infer=[
                "Do Not Infer likeness authorization from similarity or public status.",
                "Do Not Infer a reference role can control identity before authorization review.",
            ],
            refresh_lane="policy_and_rights_watch",
            source_gate_route="rights-provenance-review",
            require="authorization_state and digital_replica_risk before identity/voice/likeness roles",
            forbid="identity, face, voice, or celebrity reference control without authorization state",
            route="rights-clearance-reference-map",
            verification_checks=[
                "authorization_state is not missing",
                "digital_replica_risk is checked",
                "identity reference role is blocked when unclear",
            ],
        ),
        claim(
            claim_id="CLAIM-RETAKE-ONE-VARIABLE-PRESERVES-CANON",
            title="One-variable retakes preserve canon, identity, space, action, style, and endpoint unless the failed variable names them.",
            zh_title="单变量返修必须保留正史、身份、空间、动作、风格和结尾，除非失败变量正是它们之一。",
            claim_type="retake_governance",
            source_ids=["emily2040-seedance-20", "cinetechbench", "av-phys-bench"],
            evidence_paths=[
                "30_Production_Frameworks/retake-qc-taxonomy.md",
                "30_Production_Frameworks/film-craft-qc-checklist.md",
                "20_Source_Registry/seedance-reference-index.md",
            ],
            craft_term_ids=["retake_one_variable", "lighting_source_map"],
            skill_targets=["cinematic-deoil", "yu-seedance-director"],
            usable_for=[
                "retake_verdict",
                "localized QC repair",
                "canon_unchanged handoff",
            ],
            not_usable_for=[
                "full rewrite",
                "multi-variable drift",
                "style reset under a localized failure",
            ],
            do_not_infer=[
                "Do Not Infer a full rewrite from one localized failure.",
                "Do Not Infer all wetness or gloss is wrong without lighting_source_map.",
            ],
            refresh_lane="repo_workflow_cache",
            source_gate_route="external-source-inventory",
            require="one failed variable and canon_unchanged statement",
            forbid="changing identity, light, style, action, and reference roles together",
            route="retake-qc-taxonomy",
            verification_checks=[
                "failed variable is singular",
                "canon_unchanged is explicit",
                "continuity locks and observed state remain intact",
            ],
        ),
        claim(
            claim_id="CLAIM-OBSERVED-END-STATE-BEATS-PLAN",
            title="Accepted observed_end_state is the authority for the next clip over planned outgoing_state.",
            zh_title="已接受的 observed_end_state 优先于计划 outgoing_state，成为下一片段权威。",
            claim_type="retake_governance",
            source_ids=["emily2040-seedance-20", "bvr-script-supervisor-berufsbild"],
            evidence_paths=[
                "30_Production_Frameworks/shot-contract-field-dictionary.md",
                "30_Production_Frameworks/continuity-tracking-map.md",
                "20_Source_Registry/seedance-reference-index.md",
            ],
            craft_term_ids=["screen_direction", "prop_state_continuity", "costume_continuity"],
            skill_targets=["cinematic-director", "yu-seedance-director"],
            usable_for=[
                "continuation capsule",
                "accepted-state authority",
                "next-clip handoff",
            ],
            not_usable_for=[
                "overwriting accepted generated state with planned state",
                "hiding continuity exceptions",
                "future beat leakage into current clip",
            ],
            do_not_infer=[
                "Do Not Infer planned outgoing_state is accepted reality.",
                "Do Not Infer continuity from a rejected generated ending.",
            ],
            refresh_lane="repo_workflow_cache",
            source_gate_route="external-source-inventory",
            require="observed_end_state or documented human override before next-clip continuity",
            forbid="using planned outgoing_state as accepted state without review",
            route="shot-contract-field-dictionary",
            verification_checks=[
                "observed_end_state is present",
                "human override is documented if used",
                "reserved_for_later prevents future-beat leakage",
            ],
        ),
        claim(
            claim_id="CLAIM-PENDING-LIVE-REFRESH-NOT-CURRENT-CONTENT",
            title="Pending live refresh sources are not current content verification.",
            zh_title="pending_live_refresh 来源不能当作当前正文已核验。",
            claim_type="source_currentness",
            source_ids=[
                "blender-manual-cameras",
                "blender-manual-keyframes",
                "blender-python-api-camera",
            ],
            evidence_paths=[
                "50_Operations/source-currentness-registry.json",
                "50_Operations/source-refresh-execution-ledger.json",
                "50_Operations/source-refresh-log.md",
                "70_Guides/source-currentness-gate.zh.md",
            ],
            craft_term_ids=["source_fact_gate", "blender_previs_tool_boundary"],
            skill_targets=[
                "dc-master",
                "cinematic-director",
                "cinematic-deoil",
                "yu-seedance-director",
            ],
            usable_for=[
                "source-dated vocabulary from registered official-doc metadata",
                "routing a refresh task before current-content claims",
                "blocking overconfident citation of unfetched official docs",
            ],
            not_usable_for=[
                "current Blender UI/API behavior claims",
                "same-day current content verification",
                "Seedance provider capability or generated-output adherence claims",
                "installed skill patch approval",
            ],
            do_not_infer=[
                "Do Not Infer current content verification when the web tool did not return page content.",
                "Do Not Infer provider/runtime behavior from cached official-doc metadata.",
                "Do Not Infer installed skill patch readiness from a pending live refresh record.",
            ],
            refresh_lane="stable_craft_reference",
            source_gate_route="source-refresh-log",
            require="pending_live_refresh label, source-dated vocabulary scope, and a successful live refresh before current-content citation",
            forbid="citing cached official-doc metadata as current page-content verification",
            route="source-currentness-registry",
            verification_checks=[
                "web_fetch_status is pending_live_refresh or refreshed_successfully",
                "current content claims require refreshed page content",
                "source-dated vocabulary remains separated from provider/runtime claims",
            ],
        ),
        claim(
            claim_id="CLAIM-SOURCE-REFRESH-LEDGER-NOT-COMPLETION",
            title="A sampled source refresh ledger is not full source-refresh completion evidence.",
            zh_title="抽样资料刷新执行台账不是全量刷新完成证明。",
            claim_type="source_currentness",
            source_ids=[
                "bytedance-seedance-20-page",
                "emily2040-seedance-20",
                "evolink-blender-seedance-workflow",
                "blender-manual-cameras",
                "no-fakes-act-2025",
                "yale-film-analysis-guide",
                "lee-strasberg-method-acting",
            ],
            evidence_paths=[
                "50_Operations/source-refresh-execution-ledger.json",
                "70_Guides/source-refresh-execution-ledger.zh.md",
                "50_Operations/source-refresh-handoff.json",
                "50_Operations/source-refresh-log.md",
                "50_Operations/source-currentness-registry.json",
                "50_Operations/source-to-skill-traceability.json",
            ],
            craft_term_ids=["source_fact_gate"],
            skill_targets=[
                "dc-master",
                "cinematic-director",
                "cinematic-deoil",
                "yu-seedance-director",
            ],
            usable_for=[
                "reporting sampled source-refresh evidence",
                "separating checked_source_count from full source-refresh completion",
                "blocking completion, execution, or installed-skill patch claims from partial refresh evidence",
            ],
            not_usable_for=[
                "claiming every source in the bibliography has been refreshed",
                "claiming provider/API/legal/repo facts are current beyond their checked source rows",
                "marking the full Obsidian Skill KB goal complete",
                "authorizing installed skill patches",
            ],
            do_not_infer=[
                "Do Not Infer full source-refresh completion from sampled_refresh coverage.",
                "Do Not Infer completion_claim_allowed from checked_source_count.",
                "Do Not Infer installed skill patch readiness from a source refresh execution ledger.",
            ],
            refresh_lane="stable_craft_reference",
            source_gate_route="source-refresh-log",
            require="source_refresh_completed_all = false, coverage_scope = sampled_refresh, checked_source_count, and not_completed_scope before any completion-status answer",
            forbid="using sampled source checks as full refresh completion, execution readiness, or installed skill patch authorization",
            route="source-refresh-execution-ledger",
            verification_checks=[
                "source_refresh_completed_all remains false unless all sources are refreshed",
                "not_completed_scope remains visible in completion-status answers",
                "completion_claim_allowed remains false",
            ],
        ),
        claim(
            claim_id="CLAIM-SOURCE-REFRESH-BEFORE-PATCH",
            title="Installed skill patches require refreshed source evidence and an unlocked patch gate.",
            zh_title="installed skill patch 需要刷新资料证据并解锁 patch gate。",
            claim_type="patch_gate",
            source_ids=[
                "dga-craft-directing",
                "runway-model-list",
                "no-fakes-act-2025",
            ],
            evidence_paths=[
                "50_Operations/source-currentness-registry.json",
                "50_Operations/skill-patch-preview-registry.json",
                "40_Patch_Queue/skill-patch-queue.md",
                "50_Operations/skill-readiness-audit.json",
            ],
            craft_term_ids=["source_fact_gate"],
            skill_targets=[
                "dc-master",
                "cinematic-director",
                "cinematic-deoil",
                "yu-seedance-director",
            ],
            usable_for=[
                "read-only patch preview",
                "patch gate explanation",
                "source refresh planning",
            ],
            not_usable_for=[
                "writing /Users/yu/.codex/skills/*/SKILL.md",
                "claiming installed skill behavior changed",
                "marking the full goal complete",
            ],
            do_not_infer=[
                "Do Not Infer patch approval from a passing knowledge-base validator.",
                "Do Not Infer current provider/legal facts from stale source notes when patching.",
            ],
            refresh_lane="policy_and_rights_watch",
            source_gate_route="source-currentness-registry",
            require="REG-010, REG-011, REG-012, REG-001, REG-009, source refresh, and skill_patch_allowed = True",
            forbid="installed skill writes while skill_patch_allowed = False",
            route="skill-patch-preview-registry",
            verification_checks=[
                "skill_patch_allowed remains false",
                "installed_skill_patch_authorized remains false",
                "source refresh lane is checked before any future patch",
            ],
        ),
    ]


def build_source_claim_registry() -> dict[str, object]:
    claims = build_claims()
    return {
        "id": "ai-director-source-claim-registry",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "claim_contract": "source_dated_claim_boundary_v1",
        "claim_count": len(claims),
        "runtime_router_enabled": False,
        "claims": claims,
        "global_policy": {
            "source_fact_state": "source-dated",
            "prompt_safe_translation": "Claims may support prompt-safe translation only when the output stays inside the listed usable_for scope.",
            "do_not_infer": "Do Not Infer provider/runtime/legal/compliance/currentness facts or installed skill behavior from a source claim.",
            "source_currentness_gate": "Every claim inherits source refresh policy from Source Currentness Registry.",
        },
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
    }


def build_source_claim_guide(registry: dict[str, object] | None = None) -> str:
    if registry is None:
        registry = build_source_claim_registry()

    lines = [
        "# 资料声明注册表",
        "",
        "tags: #source-claims #source-dated #prompt_safe_translation #obsidian #skills #zh",
        "",
        "status: source_claim_registry_v1",
        "",
        "## 用途",
        "",
        "这份说明对应 [[50_Operations/source-claim-registry.json|Source Claim Registry]]，把来源资料拆成可被 app 引用的有边界声明。它连接 [[50_Operations/source-bibliography.json|Source Bibliography]]、[[50_Operations/source-currentness-registry.json|Source Currentness Registry]]、[[50_Operations/craft-term-registry.json|Craft Term Registry]] 和输出 guardrail。",
        "",
        "核心规则：每条 claim 都是 source-dated，不是无限授权。输出只能使用 `usable_for` 范围，必须保留 Do Not Infer、currentness gate 和 prompt_safe_translation 边界。",
        "",
        "## 当前门禁",
        "",
        "- `skill_patch_allowed = False`",
        "- `runtime_router_enabled = false`",
        "- provider/runtime/API 当前事实走 `seedance-2-operator`。",
        "- installed skill patch 仍被 `REG-010`, `REG-011`, `REG-012`, `REG-001`, `REG-009` 阻塞。",
        "",
        "## 使用方式",
        "",
        "| 场景 | 先查 claim | 输出边界 |",
        "| --- | --- | --- |",
        "| Seedance 当前模型、payload、价格、上传限制 | `CLAIM-SEEDANCE-PROVIDER-SURFACE-VOLATILE` | 不执行；先走 `seedance-2-operator` 刷新 |",
        "| Blender 预演 / 参考视频 | `CLAIM-BLENDER-PREVIS-MOTION-ONLY` | 只能控制 motion/timing/blocking/camera path |",
        "| 表演术语 | `CLAIM-ACTING-TO-VISIBLE-BEHAVIOR` | 输出 objective / obstacle / playable action / body channel |",
        "| 灯光油光 QC | `CLAIM-LIGHTING-REQUIRES-MOTIVATED-SOURCE` | 先写 lighting_source_map，再判断 gloss/retake |",
        "| 权利/来源/肖像 | `CLAIM-RIGHTS-BEFORE-REFERENCE-ROLES` | 先写 rights_clearance_contract，再分配 reference_roles |",
        "| installed skill patch | `CLAIM-SOURCE-REFRESH-BEFORE-PATCH` | 只读 patch preview，不能写 installed skills |",
        "",
        "## Claim Index",
        "",
        "| claim | 类型 | target skills | source gate |",
        "| --- | --- | --- | --- |",
    ]
    for entry in registry["claims"]:
        lines.append(
            "| `{id}` | {claim_type} | {skills} | {gate} |".format(
                id=entry["id"],
                claim_type=entry["claim_type"],
                skills=", ".join(entry["skill_targets"]),
                gate=entry["currentness_requirement"]["source_gate_route"],
            )
        )

    lines.extend(
        [
            "",
            "## 输出原则",
            "",
            "- 不把 claim 当成法律意见、平台合约、当前 provider/API 真相或 installed skill 变更。",
            "- 不把 source-dated 资料升级成 current fact。",
            "- 不从 GitHub 示例、本地笔记、论文或术语表推断 provider runtime 能力。",
            "- 不在 `skill_patch_allowed = False` 时把 claim 应用为 installed skill diff。",
            "- 每条 claim 必须能回到 source id、evidence path、craft term 和 output guardrail。",
            "",
            "## 关联",
            "",
            "- [[50_Operations/source-bibliography.json|Source Bibliography]]",
            "- [[50_Operations/source-currentness-registry.json|Source Currentness Registry]]",
            "- [[50_Operations/craft-term-registry.json|Craft Term Registry]]",
            "- [[50_Operations/source-to-skill-traceability.json|Source To Skill Traceability]]",
            "- [[30_Production_Frameworks/skill-routing-playbook|Skill Routing Playbook]]",
        ]
    )
    return "\n".join(lines) + "\n"


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def read_existing(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian source claim registry."
    )
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated = build_source_claim_registry()
    generated_guide = build_source_claim_guide(generated)

    if args.write:
        REGISTRY_PATH.write_text(normalized_json(generated), encoding="utf-8")
        GUIDE_PATH.write_text(generated_guide, encoding="utf-8")
        print(f"wrote {REGISTRY_PATH.relative_to(KB)}")
        print(f"wrote {GUIDE_PATH.relative_to(KB)}")
        return 0

    if args.check:
        existing = read_existing(REGISTRY_PATH)
        existing_guide = GUIDE_PATH.read_text(encoding="utf-8")
        if existing != generated or existing_guide != generated_guide:
            print("source claim registry is out of date")
            print("run: python3 scripts/generate_obsidian_source_claim_registry.py --write")
            return 1
        print(f"source claim registry ok: {generated['claim_count']} claims")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
