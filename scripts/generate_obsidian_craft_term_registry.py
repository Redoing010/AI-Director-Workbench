from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB


REGISTRY_PATH = KB / "50_Operations" / "craft-term-registry.json"
GUIDE_PATH = KB / "70_Guides" / "craft-term-registry.zh.md"


def term(
    *,
    term_id: str,
    term_name: str,
    zh_label: str,
    category: str,
    source_ids: list[str],
    source_paths: list[str],
    framework_paths: list[str],
    skill_targets: list[str],
    field_targets: list[str],
    prompt_instruction: str,
    observable_output: str,
    avoid: str,
    bad_translation: list[str],
    do_not_infer: list[str],
    quality_checks: list[str],
) -> dict[str, object]:
    return {
        "id": term_id,
        "term": term_name,
        "zh_label": zh_label,
        "category": category,
        "source_fact_state": "source-dated",
        "source_ids": source_ids,
        "source_paths": source_paths,
        "framework_paths": framework_paths,
        "skill_targets": skill_targets,
        "field_targets": field_targets,
        "prompt_safe_translation": {
            "prompt_instruction": prompt_instruction,
            "observable_output": observable_output,
            "avoid": avoid,
        },
        "bad_translation": bad_translation,
        "do_not_infer": do_not_infer,
        "quality_checks": quality_checks,
    }


def build_terms() -> list[dict[str, object]]:
    return [
        term(
            term_id="mise_en_scene",
            term_name="mise-en-scene",
            zh_label="场面调度/画面内叙事组织",
            category="film_studies",
            source_ids=[
                "yale-film-analysis-guide",
                "yale-mise-en-scene-space",
                "art-directors-guild-production-design",
            ],
            source_paths=[
                "20_Source_Registry/film-studies-core.md",
                "20_Source_Registry/production-design-core.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/production-design-to-prompt-map.md",
                "30_Production_Frameworks/shot-contract-field-dictionary.md",
                "30_Production_Frameworks/film-craft-qc-checklist.md",
            ],
            skill_targets=["dc-master", "cinematic-director"],
            field_targets=[
                "production_design_contract",
                "composition_contract",
                "space_lock",
            ],
            prompt_instruction="Describe the story-relevant set geography, actor placement, props, costume, material zones, and frame relationship.",
            observable_output="The viewer can read who is where, what object matters, and how the environment changes the dramatic relation.",
            avoid="Do not translate mise-en-scene into generic words like cinematic, beautiful, rich, or director style.",
            bad_translation=["cinematic mise-en-scene", "great art direction", "Hollywood style composition"],
            do_not_infer=[
                "Do Not Infer protected production design, logos, artwork, architecture, or costumes from a source example.",
                "Do Not Infer that a glossary term requires a fixed visual style.",
            ],
            quality_checks=[
                "set geography supports the beat",
                "prop and costume states are explicit when they carry story evidence",
                "frame relationship is observable without external explanation",
            ],
        ),
        term(
            term_id="deep_staging",
            term_name="deep staging",
            zh_label="纵深调度",
            category="film_studies",
            source_ids=[
                "yale-mise-en-scene-space",
                "multi-robot-moving-actors-filming",
                "before-the-shutter-3d-portrait-planning",
            ],
            source_paths=[
                "20_Source_Registry/blocking-staging-core.md",
                "20_Source_Registry/film-studies-core.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/blocking-performance-camera-map.md",
                "30_Production_Frameworks/cinematography-to-prompt-map.md",
            ],
            skill_targets=["dc-master", "cinematic-director", "yu-seedance-director"],
            field_targets=[
                "blocking_contract",
                "camera_actor_coordination",
                "composition_contract",
            ],
            prompt_instruction="Name foreground, midground, and background jobs, then assign actor path, stop mark, occlusion risk, and reveal order.",
            observable_output="Depth changes are visible as bodies or objects enter, block, reveal, or separate in frame.",
            avoid="Do not ask for deep staging if no foreground/background action changes audience understanding.",
            bad_translation=["more depth", "complex blocking", "busy background"],
            do_not_infer=[
                "Do Not Infer Blender previs or research examples as final identity, style, or lighting authority.",
                "Do Not Infer depth as mandatory camera movement.",
            ],
            quality_checks=[
                "foreground/midground/background roles are named",
                "occlusion risk is checked",
                "camera movement is motivated by body or object movement",
            ],
        ),
        term(
            term_id="screen_direction",
            term_name="screen direction",
            zh_label="银幕方向",
            category="continuity_editing",
            source_ids=[
                "bvr-script-supervisor-berufsbild",
                "yale-film-analysis-guide",
                "american-cinema-editors-about",
            ],
            source_paths=[
                "20_Source_Registry/script-supervision-continuity-core.md",
                "20_Source_Registry/editing-continuity-core.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/continuity-tracking-map.md",
                "30_Production_Frameworks/shot-contract-field-dictionary.md",
            ],
            skill_targets=["dc-master", "cinematic-director", "yu-seedance-director"],
            field_targets=["screen_direction_lock", "continuity_supervision_contract"],
            prompt_instruction="Lock left/right movement, entrance/exit side, axis assumption, and any deliberate exception before prompt compression.",
            observable_output="Movement direction remains readable across the shot or cut unless the exception is called out.",
            avoid="Do not say maintain continuity without naming the screen side and movement direction.",
            bad_translation=["keep continuity", "same direction", "no jump cut"],
            do_not_infer=[
                "Do Not Infer a flipped axis from a reference image without a documented exception.",
                "Do Not Infer planned outgoing state over accepted generated state.",
            ],
            quality_checks=[
                "left/right or entrance/exit side is explicit",
                "axis exception is documented if present",
                "next clip uses observed_end_state or human override",
            ],
        ),
        term(
            term_id="eyeline_match",
            term_name="eyeline match",
            zh_label="视线匹配",
            category="continuity_editing",
            source_ids=[
                "yale-film-analysis-guide",
                "bvr-script-supervisor-berufsbild",
                "american-cinema-editors-about",
            ],
            source_paths=[
                "20_Source_Registry/film-studies-core.md",
                "20_Source_Registry/script-supervision-continuity-core.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/continuity-tracking-map.md",
                "30_Production_Frameworks/editing-sound-continuity-map.md",
            ],
            skill_targets=["dc-master", "cinematic-director", "yu-seedance-director"],
            field_targets=["eyeline_lock", "continuity_supervision_contract"],
            prompt_instruction="Name the gaze target, screen side, distance relationship, and trigger that causes the look.",
            observable_output="The audience knows what the character sees or avoids seeing.",
            avoid="Do not use intense look or meaningful gaze without target geometry.",
            bad_translation=["intense gaze", "looks emotionally", "keeps eyeline"],
            do_not_infer=[
                "Do Not Infer target geography from actor identity or previous reference art.",
                "Do Not Infer offscreen target unless the sound/object/partner cue is named.",
            ],
            quality_checks=[
                "gaze target is named",
                "screen side is named",
                "reaction trigger and endpoint behavior are visible",
            ],
        ),
        term(
            term_id="match_on_action",
            term_name="match on action",
            zh_label="动作匹配剪接",
            category="continuity_editing",
            source_ids=[
                "yale-film-analysis-guide",
                "bvr-script-supervisor-berufsbild",
                "american-cinema-editors-about",
            ],
            source_paths=[
                "20_Source_Registry/editing-continuity-core.md",
                "20_Source_Registry/script-supervision-continuity-core.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/editing-sound-continuity-map.md",
                "30_Production_Frameworks/continuity-tracking-map.md",
            ],
            skill_targets=["dc-master", "cinematic-director"],
            field_targets=["action_contract", "continuity_supervision_contract"],
            prompt_instruction="Define the action start, carry point, cut handoff, and endpoint state for hand, object, body, or text continuity.",
            observable_output="The same action appears to continue rather than restart or contradict itself.",
            avoid="Do not ask for seamless editing without naming which action carries the cut.",
            bad_translation=["seamless action", "fluid edit", "matching cut"],
            do_not_infer=[
                "Do Not Infer action order from generic continuity language.",
                "Do Not Infer readable text or prop orientation after a cut unless locked.",
            ],
            quality_checks=[
                "action carry point is named",
                "prop/contact/text state is locked when relevant",
                "start and endpoint do not reset",
            ],
        ),
        term(
            term_id="diegetic_sound",
            term_name="diegetic sound",
            zh_label="剧情内声音",
            category="sound",
            source_ids=["yale-film-analysis-guide", "cinema-audio-society-about"],
            source_paths=["20_Source_Registry/sound-design-core.md"],
            framework_paths=[
                "30_Production_Frameworks/editing-sound-continuity-map.md",
                "30_Production_Frameworks/shot-contract-field-dictionary.md",
            ],
            skill_targets=["dc-master", "cinematic-director", "yu-seedance-director"],
            field_targets=["sound_contract", "continuity_supervision_contract"],
            prompt_instruction="Name the in-world sound source, whether it is onscreen or offscreen, and the body/object reaction it triggers.",
            observable_output="The sound belongs to the story world and affects action, timing, or attention.",
            avoid="Do not add atmosphere, score, or mood sound when the contract says sync-only or diegetic-only.",
            bad_translation=["dramatic ambience", "cinematic soundscape", "emotional music"],
            do_not_infer=[
                "Do Not Infer non-diegetic music from a request for sound.",
                "Do Not Infer ambient design if user explicitly requests sync-only sound.",
            ],
            quality_checks=[
                "source is named",
                "onscreen/offscreen state is clear",
                "sound cue has a visible or timing consequence",
            ],
        ),
        term(
            term_id="sync_only_sound",
            term_name="sync-only sound",
            zh_label="仅同期声",
            category="sound",
            source_ids=["yale-film-analysis-guide", "cinema-audio-society-about"],
            source_paths=["20_Source_Registry/sound-design-core.md"],
            framework_paths=[
                "30_Production_Frameworks/editing-sound-continuity-map.md",
                "30_Production_Frameworks/skill-routing-playbook.md",
            ],
            skill_targets=["cinematic-director", "yu-seedance-director"],
            field_targets=["sound_contract", "avoid_items"],
            prompt_instruction="Keep only physically present dialogue, footstep, cloth, prop, breath, or environmental sound needed by the action.",
            observable_output="No music or added atmosphere is implied; every sound has a visible source or direct event relation.",
            avoid="Do not add score, ambience, sound design, or mood bed under a sync-only instruction.",
            bad_translation=["subtle background music", "low cinematic ambience", "epic atmosphere"],
            do_not_infer=[
                "Do Not Infer music from emotional intensity.",
                "Do Not Infer atmosphere sound when the user says no ambience.",
            ],
            quality_checks=[
                "all sounds have sources",
                "music policy is explicit",
                "dialogue/silence boundary is preserved",
            ],
        ),
        term(
            term_id="loudness_boundary",
            term_name="loudness boundary",
            zh_label="响度/交付边界",
            category="sound",
            source_ids=["ebu-r128-loudness", "cinema-audio-society-about"],
            source_paths=[
                "20_Source_Registry/sound-design-core.md",
                "20_Source_Registry/film-production-professional-standards.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/editing-sound-continuity-map.md",
                "30_Production_Frameworks/film-craft-qc-checklist.md",
            ],
            skill_targets=["cinematic-director"],
            field_targets=["sound_contract", "delivery_audio_boundary"],
            prompt_instruction="Separate creative sound intent from broadcast/platform loudness or delivery claims.",
            observable_output="Prompt text can ask for a sound cue, but delivery loudness remains a separate QC requirement.",
            avoid="Do not claim EBU R 128, mix compliance, mastering, or delivery pass inside an AI-video prompt.",
            bad_translation=["EBU-compliant sound", "broadcast-ready mix", "mastered loudness"],
            do_not_infer=[
                "Do Not Infer delivery compliance from prompt language.",
                "Do Not Infer a completed mix from generated video output.",
            ],
            quality_checks=[
                "creative sound cue and delivery standard are separate",
                "no compliance claim without QC evidence",
                "loudness term routes to delivery review when needed",
            ],
        ),
        term(
            term_id="given_circumstances",
            term_name="given circumstances",
            zh_label="规定情境",
            category="performance_acting",
            source_ids=["stanislavski-system-overview", "lee-strasberg-method-acting"],
            source_paths=[
                "20_Source_Registry/performance-acting-core.md",
                "20_Source_Registry/acting-schools-core.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/acting-performance-to-prompt-map.md",
                "30_Production_Frameworks/shot-contract-field-dictionary.md",
            ],
            skill_targets=["dc-master", "cinematic-director"],
            field_targets=["performance_contract", "script_analysis_contract"],
            prompt_instruction="State the visible situational pressure before the action starts: place, stakes, relation, object, deadline, or constraint.",
            observable_output="The actor behavior has an external cause the camera can see or infer from action context.",
            avoid="Do not replace circumstances with private psychology or abstract mood.",
            bad_translation=["she feels tragic", "emotionally complex", "deep inner trauma"],
            do_not_infer=[
                "Do Not Infer private trauma or personal emotional recall.",
                "Do Not Infer invisible psychology as the final prompt instruction.",
            ],
            quality_checks=[
                "situation can be filmed",
                "pressure precedes the behavior",
                "no invasive performer direction",
            ],
        ),
        term(
            term_id="objective",
            term_name="objective",
            zh_label="即时目标",
            category="performance_acting",
            source_ids=[
                "stanislavski-system-overview",
                "practical-aesthetics-overview",
                "atlantic-acting-school-practical-aesthetics",
            ],
            source_paths=[
                "20_Source_Registry/performance-acting-core.md",
                "20_Source_Registry/acting-schools-core.md",
            ],
            framework_paths=["30_Production_Frameworks/acting-performance-to-prompt-map.md"],
            skill_targets=["dc-master", "cinematic-director", "yu-seedance-director"],
            field_targets=["performance_contract", "action_contract"],
            prompt_instruction="Phrase what the character tries to get, stop, hide, test, or confirm in this shot.",
            observable_output="The attempt creates a readable action rather than a static emotion.",
            avoid="Do not use objective as a theme statement or vague desire.",
            bad_translation=["wants meaning", "seeks destiny", "feels conflicted"],
            do_not_infer=[
                "Do Not Infer a long arc goal when the shot only needs a current objective.",
                "Do Not Infer intent that has no visible attempt.",
            ],
            quality_checks=[
                "objective is current-shot specific",
                "attempt can be filmed",
                "objective connects to obstacle and endpoint",
            ],
        ),
        term(
            term_id="obstacle",
            term_name="obstacle",
            zh_label="阻碍",
            category="performance_acting",
            source_ids=[
                "stanislavski-system-overview",
                "practical-aesthetics-overview",
                "atlantic-acting-school-practical-aesthetics",
            ],
            source_paths=[
                "20_Source_Registry/performance-acting-core.md",
                "20_Source_Registry/acting-schools-core.md",
            ],
            framework_paths=["30_Production_Frameworks/acting-performance-to-prompt-map.md"],
            skill_targets=["cinematic-director", "yu-seedance-director"],
            field_targets=["performance_contract", "blocking_contract"],
            prompt_instruction="Name the person, object, space, sound, deadline, rule, wound, or withheld information blocking the current objective.",
            observable_output="The behavior changes because something resists or delays the attempt.",
            avoid="Do not use obstacle as generic difficulty or inner sadness.",
            bad_translation=["hard emotion", "psychological obstacle", "difficult atmosphere"],
            do_not_infer=[
                "Do Not Infer an obstacle if the shot has no visible resistance.",
                "Do Not Infer an internal obstacle without a body channel or external cue.",
            ],
            quality_checks=[
                "obstacle is specific",
                "resistance alters behavior",
                "obstacle resolves, persists, or escalates at endpoint",
            ],
        ),
        term(
            term_id="playable_action",
            term_name="playable action",
            zh_label="可表演动作",
            category="performance_acting",
            source_ids=[
                "practical-aesthetics-overview",
                "atlantic-acting-school-practical-aesthetics",
                "meisner-technique-overview",
            ],
            source_paths=[
                "20_Source_Registry/performance-acting-core.md",
                "20_Source_Registry/acting-schools-core.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/acting-performance-to-prompt-map.md",
                "30_Production_Frameworks/film-craft-qc-checklist.md",
            ],
            skill_targets=["cinematic-director", "yu-seedance-director"],
            field_targets=["performance_contract", "action_contract"],
            prompt_instruction="Use one action verb that can be filmed: conceal, test, refuse, invite, accuse, protect, delay, surrender, or search.",
            observable_output="The action appears through hands, gaze, posture, distance, breath, or silence.",
            avoid="Do not leave the final instruction as sad, angry, powerful, or emotional.",
            bad_translation=["act sad", "be intense", "show complex emotion"],
            do_not_infer=[
                "Do Not Infer acting technique as emotional recall.",
                "Do Not Infer unsafe strain or invasive performer direction.",
            ],
            quality_checks=[
                "one action verb drives the microbeat",
                "body channel is assigned",
                "visible endpoint is named",
            ],
        ),
        term(
            term_id="body_channel",
            term_name="body channel",
            zh_label="身体通道",
            category="performance_acting",
            source_ids=[
                "meisner-technique-overview",
                "michael-chekhov-overview",
                "micha-michael-chekhov-technique",
            ],
            source_paths=[
                "20_Source_Registry/performance-acting-core.md",
                "20_Source_Registry/acting-schools-core.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/acting-performance-to-prompt-map.md",
                "30_Production_Frameworks/blocking-performance-camera-map.md",
            ],
            skill_targets=["cinematic-director", "cinematic-deoil", "yu-seedance-director"],
            field_targets=["performance_contract", "blocking_contract"],
            prompt_instruction="Choose the smallest visible channel that proves the change: gaze, breath, hand, shoulder, weight, distance, or silence.",
            observable_output="A precise physical shift carries the performance beat without overacting.",
            avoid="Do not multiply channels until the performance becomes noisy or unfilmable.",
            bad_translation=["full emotional breakdown", "dramatic body language", "expressive acting"],
            do_not_infer=[
                "Do Not Infer theatrical gesture when a small impulse is enough.",
                "Do Not Infer beauty lighting should replace performance readability.",
            ],
            quality_checks=[
                "channel is singular or tightly limited",
                "camera framing can see it",
                "lighting and skin treatment do not hide the channel",
            ],
        ),
        term(
            term_id="lighting_source_map",
            term_name="lighting source map",
            zh_label="光源来源图",
            category="cinematography_lighting",
            source_ids=["asc-about", "yale-film-analysis-guide", "cinetechbench"],
            source_paths=["20_Source_Registry/cinematography-core.md"],
            framework_paths=[
                "30_Production_Frameworks/cinematography-to-prompt-map.md",
                "30_Production_Frameworks/film-craft-qc-checklist.md",
            ],
            skill_targets=["cinematic-director", "cinematic-deoil"],
            field_targets=["light_contract", "lighting_source_map"],
            prompt_instruction="Name the practical or motivated source, direction, exposure consequence, contrast, and what highlights are allowed.",
            observable_output="Gloss, rim, shadow, and exposure are justified by visible or plausible sources.",
            avoid="Do not add floating rim light, beauty glow, oily shine, or unexplained face highlights.",
            bad_translation=["cinematic glow", "beautiful rim light", "shiny skin highlights"],
            do_not_infer=[
                "Do Not Infer gloss or rim light without a source.",
                "Do Not Infer all sweat, rain, tears, or makeup shine is an error.",
            ],
            quality_checks=[
                "source is named",
                "highlight is motivated",
                "cinematic-deoil preserves intentional wetness when justified",
            ],
        ),
        term(
            term_id="camera_actor_coordination",
            term_name="camera actor coordination",
            zh_label="摄影机与演员协同",
            category="cinematography_lighting",
            source_ids=[
                "multi-robot-moving-actors-filming",
                "before-the-shutter-3d-portrait-planning",
                "yale-mise-en-scene-space",
            ],
            source_paths=[
                "20_Source_Registry/blocking-staging-core.md",
                "20_Source_Registry/cinematography-core.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/blocking-performance-camera-map.md",
                "30_Production_Frameworks/cinematography-to-prompt-map.md",
                "30_Production_Frameworks/shot-contract-field-dictionary.md",
            ],
            skill_targets=["cinematic-director", "yu-seedance-director"],
            field_targets=["camera_actor_coordination", "blocking_contract", "camera_contract"],
            prompt_instruction="State whether the camera reveals, follows, resists, waits for, or reframes after a body/object movement.",
            observable_output="Camera movement has a dramatic reason tied to actor/object motion.",
            avoid="Do not add camera movement as decoration or generic dynamism.",
            bad_translation=["dynamic camera", "smooth cinematic move", "professional tracking"],
            do_not_infer=[
                "Do Not Infer camera path from a reference unless it is assigned that role.",
                "Do Not Infer motion previs can override shot contract identity or final lighting.",
            ],
            quality_checks=[
                "camera trigger is named",
                "actor/object movement comes first or is explicitly paired",
                "occlusion risk remains visible",
            ],
        ),
        term(
            term_id="action_safety_boundary",
            term_name="action safety boundary",
            zh_label="动作安全边界",
            category="stunt_action_safety",
            source_ids=[
                "csatf-safety-bulletins",
                "bvr-script-supervisor-berufsbild",
                "multi-robot-moving-actors-filming",
            ],
            source_paths=[
                "20_Source_Registry/stunt-action-safety-core.md",
                "20_Source_Registry/film-production-professional-standards.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/action-safety-to-prompt-map.md",
                "30_Production_Frameworks/blocking-performance-camera-map.md",
                "30_Production_Frameworks/film-craft-qc-checklist.md",
            ],
            skill_targets=["dc-master", "cinematic-director", "yu-seedance-director"],
            field_targets=["action_contract", "blocking_contract", "safety_boundary", "avoid_items"],
            prompt_instruction="Label simulated action as AI-video staging, name contact/fall/weapon/long-take risks, and route any real-performer execution to production safety review.",
            observable_output="The shot package can design visible action, but it clearly blocks real stunt permission, unsafe performer instruction, and uncontrolled hazard escalation.",
            avoid="Do not write prompts as instructions for actors to perform dangerous stunts, falls, impacts, weapons, or long successive takes without professional safety review.",
            bad_translation=["让演员直接摔下去", "真实打斗照做", "long take stunt without safety review"],
            do_not_infer=[
                "Do Not Infer real-world safety clearance from an AI-video prompt.",
                "Do Not Infer stunt coordination, regulations, permits, or performer consent from source-dated safety notes.",
            ],
            quality_checks=[
                "simulated action and real shoot instruction are separated",
                "risk type and blocked real-world use are named",
                "hazardous action routes to action-safety-to-prompt-map before prompt compression",
            ],
        ),
        term(
            term_id="performance_consent_boundary",
            term_name="performance consent boundary",
            zh_label="表演同意/亲密戏边界",
            category="performance_consent_safety",
            source_ids=[
                "intimacy-on-set-guidelines",
                "sag-aftra-intimacy-coordinator-standards",
                "lee-strasberg-method-acting",
            ],
            source_paths=[
                "20_Source_Registry/performance-consent-safety-core.md",
                "20_Source_Registry/performance-acting-core.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/performance-consent-to-prompt-map.md",
                "30_Production_Frameworks/acting-performance-to-prompt-map.md",
                "30_Production_Frameworks/film-craft-qc-checklist.md",
            ],
            skill_targets=["dc-master", "cinematic-director", "cinematic-deoil", "yu-seedance-director"],
            field_targets=[
                "performance_consent_boundary",
                "performance_contract",
                "blocking_contract",
                "avoid_items",
            ],
            prompt_instruction="Label intimacy, nudity, kissing, simulated sex, or body contact as fictional screen staging only; name touch/exposure type, visible blocking, and real-performer consent boundary.",
            observable_output="The shot package can stage fictional intimacy while blocking real performer consent claims, surprise contact, coercive instruction, and private trauma pressure.",
            avoid="Do not write prompts as instructions for real performers to perform intimacy, nudity, kissing, simulated sex, or nonconsensual contact.",
            bad_translation=[
                "让演员直接吻上去",
                "spontaneous touching for realism",
                "make the actor relive trauma",
                "real nudity permission implied",
            ],
            do_not_infer=[
                "Do Not Infer real performer consent from an AI-video prompt.",
                "Do Not Infer intimacy coordinator approval, nudity rider, closed-set protocol, or legal compliance from source-dated notes.",
                "Do Not Infer stronger acting requires private trauma recall or unsafe emotional pressure.",
            ],
            quality_checks=[
                "simulated screen intimacy and real performer instruction are separated",
                "contact or exposure type is named",
                "real_performer_consent_not_inferred is explicit",
                "professional review route is outside AI-video prompt execution",
            ],
        ),
        term(
            term_id="prop_state_continuity",
            term_name="prop state continuity",
            zh_label="道具状态连续性",
            category="production_design",
            source_ids=[
                "bvr-script-supervisor-berufsbild",
                "art-directors-guild-production-design",
                "yale-film-analysis-guide",
            ],
            source_paths=[
                "20_Source_Registry/production-design-core.md",
                "20_Source_Registry/script-supervision-continuity-core.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/production-design-to-prompt-map.md",
                "30_Production_Frameworks/continuity-tracking-map.md",
            ],
            skill_targets=["dc-master", "cinematic-director", "yu-seedance-director"],
            field_targets=["production_design_contract", "prop_state_continuity"],
            prompt_instruction="Record prop owner, hand contact, position, orientation, damage, readable side, and start/end state.",
            observable_output="The prop carries story evidence consistently through action and retakes.",
            avoid="Do not reduce props to decorative detail if they affect evidence, blocking, or continuity.",
            bad_translation=["detailed props", "rich objects", "many set details"],
            do_not_infer=[
                "Do Not Infer prop ownership or readable text from mood boards.",
                "Do Not Infer protected logo/artwork use without rights review.",
            ],
            quality_checks=[
                "owner/contact/orientation are explicit",
                "readable text or logo is rights-checked",
                "observed end state can feed next clip",
            ],
        ),
        term(
            term_id="costume_continuity",
            term_name="costume continuity",
            zh_label="服装连续性",
            category="production_design",
            source_ids=[
                "costume-designers-guild-costume-design",
                "bvr-script-supervisor-berufsbild",
                "art-directors-guild-production-design",
            ],
            source_paths=[
                "20_Source_Registry/production-design-core.md",
                "20_Source_Registry/script-supervision-continuity-core.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/production-design-to-prompt-map.md",
                "30_Production_Frameworks/continuity-tracking-map.md",
            ],
            skill_targets=["dc-master", "cinematic-director", "yu-seedance-director"],
            field_targets=[
                "production_design_contract",
                "wardrobe_makeup_continuity",
                "subject_lock",
            ],
            prompt_instruction="Track garment identity, fit, rank/status signal, dirt, wetness, damage, blood, wear, and transformation over time.",
            observable_output="Costume changes read as story state instead of accidental reset.",
            avoid="Do not turn costume into fashion adjectives detached from identity, era, status, or continuity.",
            bad_translation=["stylish costume", "high-end fashion look", "beautiful clothing"],
            do_not_infer=[
                "Do Not Infer protected costumes or brand marks from references.",
                "Do Not Infer wardrobe reset after a generated take unless accepted state says so.",
            ],
            quality_checks=[
                "identity/status/era are clear",
                "dirt/wetness/damage are locked when story-relevant",
                "subject_lock and observed_end_state agree",
            ],
        ),
        term(
            term_id="color_pipeline_contract",
            term_name="color pipeline contract",
            zh_label="色彩流程合约",
            category="color_delivery",
            source_ids=[
                "aces-color-management-docs",
                "smpte-aces-standards-suite",
                "opencolorio-color-management",
                "aces-amf-specification",
            ],
            source_paths=[
                "20_Source_Registry/color-management-delivery-core.md",
                "20_Source_Registry/film-production-professional-standards.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/color-pipeline-delivery-map.md",
                "30_Production_Frameworks/shot-contract-field-dictionary.md",
            ],
            skill_targets=["dc-master", "cinematic-director", "cinematic-deoil"],
            field_targets=["color_pipeline_contract", "color_pipeline_boundary"],
            prompt_instruction="Separate prompt-safe color intent from show look, viewing pipeline evidence, output transform boundary, HDR/SDR caveat, and delivery QC.",
            observable_output="Color intent can guide the image, while compliance and delivery claims remain evidence-gated.",
            avoid="Do not use ACES, OCIO, LUT, HDR, SDR, or mastered as prompt magic.",
            bad_translation=["ACES look", "OCIO cinematic grade", "HDR mastered color"],
            do_not_infer=[
                "Do Not Infer color-management compliance from prompt wording.",
                "Do Not Infer LUT/output-transform evidence unless the file or metadata exists.",
            ],
            quality_checks=[
                "creative color and delivery pipeline are separate",
                "show-look note is source-dated",
                "no compliance claim without metadata/QC evidence",
            ],
        ),
        term(
            term_id="rights_clearance_contract",
            term_name="rights clearance contract",
            zh_label="权利/授权合约",
            category="rights_provenance",
            source_ids=[
                "no-fakes-act-2025",
                "usco-ai-registration-guidance",
                "creative-commons-licenses",
            ],
            source_paths=[
                "20_Source_Registry/rights-provenance-authorization-core.md",
                "20_Source_Registry/film-production-professional-standards.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/rights-clearance-reference-map.md",
                "30_Production_Frameworks/reference-role-boundary-matrix.md",
            ],
            skill_targets=["cinematic-director", "yu-seedance-director"],
            field_targets=["rights_clearance_contract", "reference_roles"],
            prompt_instruction="Record provenance, authorization state, license terms, likeness/voice/IP risk, AI disclosure, derivative risk, and blocked uses before assigning references.",
            observable_output="Reference use is allowed, blocked, or limited by documented source and authorization state.",
            avoid="Do not treat public web availability or similarity as clearance.",
            bad_translation=["safe because it is online", "public-domain style", "use celebrity likeness lightly"],
            do_not_infer=[
                "Do Not Infer legal clearance from local source notes.",
                "Do Not Infer rights advice; route project-specific questions to review.",
            ],
            quality_checks=[
                "authorization_state is explicit",
                "blocked uses are listed",
                "digital replica and derivative risks are checked",
            ],
        ),
        term(
            term_id="provenance_record",
            term_name="provenance record",
            zh_label="来源记录",
            category="rights_provenance",
            source_ids=[
                "usco-ai-registration-guidance",
                "usco-ai-digital-replicas-report",
                "creative-commons-licenses",
            ],
            source_paths=["20_Source_Registry/rights-provenance-authorization-core.md"],
            framework_paths=[
                "30_Production_Frameworks/rights-clearance-reference-map.md",
                "30_Production_Frameworks/reference-role-boundary-matrix.md",
            ],
            skill_targets=["cinematic-director", "yu-seedance-director"],
            field_targets=["provenance_record", "rights_clearance_contract"],
            prompt_instruction="Capture origin, creator/owner, license, transformations, AI-generated material disclosure, and missing evidence.",
            observable_output="Every reference or generated asset has a traceable source state before reuse.",
            avoid="Do not assign reference roles to assets with unknown origin when identity, voice, logo, artwork, song, or protected design is involved.",
            bad_translation=["source unknown but usable", "inspired by reference", "looks like public domain"],
            do_not_infer=[
                "Do Not Infer provenance from file name or style similarity.",
                "Do Not Infer open-license permission without the license terms.",
            ],
            quality_checks=[
                "origin and license are recorded",
                "missing evidence blocks risky uses",
                "AI-generated material disclosure is preserved",
            ],
        ),
        term(
            term_id="reference_role_boundary",
            term_name="reference role boundary",
            zh_label="参考图/视频角色边界",
            category="rights_provenance",
            source_ids=[
                "emily2040-seedance-20",
                "evolink-blender-seedance-workflow",
                "usco-ai-digital-replicas-report",
            ],
            source_paths=[
                "20_Source_Registry/seedance-reference-index.md",
                "20_Source_Registry/ai-video-research-core.md",
                "20_Source_Registry/rights-provenance-authorization-core.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/reference-role-boundary-matrix.md",
                "30_Production_Frameworks/rights-clearance-reference-map.md",
            ],
            skill_targets=["cinematic-director", "yu-seedance-director"],
            field_targets=["reference_roles", "rights_clearance_contract"],
            prompt_instruction="For each asset, specify controls and must_not_control: identity, pose, space, camera path, material, color, style, or motion evidence.",
            observable_output="A reference can guide one narrow job without leaking identity, final style, lighting, or rights-sensitive content.",
            avoid="Do not let one reference control identity, pose, lighting, style, geography, and canon at once.",
            bad_translation=["use this as full reference", "same as image", "copy the reference style and person"],
            do_not_infer=[
                "Do Not Infer rights clearance from a reference-role assignment.",
                "Do Not Infer official provider capability from a community workflow.",
            ],
            quality_checks=[
                "controls and must_not_control are both present",
                "rights clearance precedes risky reference use",
                "reference role does not override shot contract canon",
            ],
        ),
        term(
            term_id="motion_previs_boundary",
            term_name="motion previs boundary",
            zh_label="运动预演边界",
            category="ai_video_source_gate",
            source_ids=[
                "evolink-blender-seedance-workflow",
                "multi-robot-moving-actors-filming",
                "before-the-shutter-3d-portrait-planning",
            ],
            source_paths=[
                "20_Source_Registry/blender-seedance-import.md",
                "20_Source_Registry/blender-case-index.md",
                "20_Source_Registry/ai-video-research-core.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/motion-previs-gate.md",
                "30_Production_Frameworks/blocking-performance-camera-map.md",
                "30_Production_Frameworks/reference-role-boundary-matrix.md",
            ],
            skill_targets=["cinematic-director", "yu-seedance-director"],
            field_targets=["previs_reference_contract", "camera_actor_coordination", "reference_roles"],
            prompt_instruction="Use Blender or reference video only for motion, timing, blocking, camera path, or spatial layout when those roles are explicitly assigned.",
            observable_output="The final package preserves identity, costume, lighting, style, and story endpoint from the shot contract.",
            avoid="Do not let previs become final look, identity, canon, or provider execution proof.",
            bad_translation=["copy the Blender render", "same camera and final style", "reference video controls everything"],
            do_not_infer=[
                "Do Not Infer final style or identity from motion previs.",
                "Do Not Infer active provider support from a cached workflow example.",
            ],
            quality_checks=[
                "must_control and must_not_control are named",
                "previs is treated as evidence, not canon",
                "provider execution claims route to source_fact_gate",
            ],
        ),
        term(
            term_id="blender_previs_tool_boundary",
            term_name="Blender previs tool boundary",
            zh_label="Blender 预演工具边界",
            category="blender_official_tooling",
            source_ids=[
                "blender-manual-cameras",
                "blender-manual-keyframes",
                "blender-python-api-camera",
                "evolink-blender-seedance-workflow",
            ],
            source_paths=[
                "20_Source_Registry/blender-official-tooling-core.md",
                "20_Source_Registry/blender-seedance-import.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/blender-previs-tooling-map.md",
                "30_Production_Frameworks/motion-previs-gate.md",
                "30_Production_Frameworks/reference-role-boundary-matrix.md",
            ],
            skill_targets=["cinematic-director", "dc-master", "yu-seedance-director"],
            field_targets=[
                "blender_previs_tool_boundary",
                "previs_reference_contract",
                "camera_contract",
                "blocking_contract",
            ],
            prompt_instruction="Describe Blender evidence as official-tooling-supported camera, keyframe, and API construction evidence; assign controls and must_not_control before prompt compression.",
            observable_output="The shot package separates Blender-created previs evidence from Seedance/provider capability and generated-output adherence claims.",
            avoid="Do not claim Blender official documentation proves Seedance will follow motion, reference video, identity, style, light, or canon.",
            bad_translation=[
                "Blender 官方证明 Seedance 会照做",
                "MCP reference guarantees final shot",
                "copy the Blender render",
            ],
            do_not_infer=[
                "Do Not Infer Seedance provider behavior from Blender official tooling facts.",
                "Do Not Infer final identity, style, lighting, or canon from Blender camera/keyframe/API support.",
                "Do Not Infer local Blender MCP or automation availability without runtime verification.",
            ],
            quality_checks=[
                "official Blender source path is named",
                "controls and must_not_control are both filled",
                "provider capability claim routes away from Blender official docs",
            ],
        ),
        term(
            term_id="source_fact_gate",
            term_name="source fact gate",
            zh_label="资料事实门禁",
            category="ai_video_source_gate",
            source_ids=[
                "bytedance-seedance-20-page",
                "runway-model-list",
                "seed20-general-model-card",
            ],
            source_paths=[
                "20_Source_Registry/source-registry.md",
                "20_Source_Registry/ai-video-research-core.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/ai-video-os-protocol-map.md",
                "30_Production_Frameworks/skill-routing-playbook.md",
            ],
            skill_targets=["yu-seedance-director"],
            field_targets=["source_fact_gate", "continuation_gate", "provider_execution_gate"],
            prompt_instruction="Before execution claims, recheck current model ID, API payload, price, upload limit, region, policy, and provider surface through the designated operator.",
            observable_output="The output marks provider facts as current-checked or source-dated and blocked from execution.",
            avoid="Do not infer active provider/runtime facts from local notes, papers, or GitHub examples.",
            bad_translation=["Seedance supports this now", "current model is", "upload limit is probably"],
            do_not_infer=[
                "Do Not Infer current provider/API/model facts from stale notes.",
                "Do Not Infer Runway-specific names as universal Seedance names.",
            ],
            quality_checks=[
                "checked date and source URL are present for execution",
                "volatile provider facts route to seedance-2-operator",
                "source-dated facts are labeled when not refreshed",
            ],
        ),
        term(
            term_id="retake_one_variable",
            term_name="retake one variable",
            zh_label="单变量返修",
            category="ai_video_source_gate",
            source_ids=[
                "emily2040-seedance-20",
                "cinetechbench",
                "av-phys-bench",
            ],
            source_paths=[
                "20_Source_Registry/seedance-reference-index.md",
                "20_Source_Registry/ai-video-research-core.md",
            ],
            framework_paths=[
                "30_Production_Frameworks/retake-qc-taxonomy.md",
                "30_Production_Frameworks/film-craft-qc-checklist.md",
                "30_Production_Frameworks/reference-role-boundary-matrix.md",
            ],
            skill_targets=["cinematic-deoil", "yu-seedance-director"],
            field_targets=["retake_verdict", "retake_one_variable", "continuity_locks"],
            prompt_instruction="Name one failed variable, preserve canon and accepted state, then write the smallest retake instruction that changes only that variable.",
            observable_output="The retake repairs the specific failure without drifting identity, space, action, style, or endpoint.",
            avoid="Do not rewrite identity, style, camera, light, action, and reference roles together when one variable failed.",
            bad_translation=["make it better overall", "fix all problems", "more cinematic retake"],
            do_not_infer=[
                "Do Not Infer a full rewrite from a localized QC failure.",
                "Do Not Infer all shine or wetness is wrong without lighting_source_map.",
            ],
            quality_checks=[
                "one failed variable is named",
                "canon_unchanged is explicit",
                "continuity locks and observed_end_state are preserved",
            ],
        ),
    ]


def build_craft_term_registry() -> dict[str, object]:
    terms = build_terms()
    return {
        "id": "ai-director-craft-term-registry",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "term_contract": "source_backed_prompt_safe_translation_v1",
        "term_count": len(terms),
        "runtime_router_enabled": False,
        "terms": terms,
        "global_policy": {
            "source_fact_state": "source-dated",
            "prompt_safe_translation": "Translate craft vocabulary into visible shot-contract fields, not generic style adjectives.",
            "do_not_infer": "Do Not Infer provider/runtime/legal/compliance facts, protected style, reference ownership, or invisible psychology from craft terms.",
            "source_currentness_gate": "Use Source Currentness Registry before applying volatile provider, legal, rights, or installed-skill patch claims.",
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


def build_craft_term_guide(registry: dict[str, object] | None = None) -> str:
    if registry is None:
        registry = build_craft_term_registry()

    lines = [
        "# 电影/表演术语注册表",
        "",
        "tags: #craft-terms #prompt-safe-translation #source-dated #obsidian #skills #zh",
        "",
        "status: craft_term_registry_v1",
        "",
        "## 用途",
        "",
        "这份说明对应 [[50_Operations/craft-term-registry.json|Craft Term Registry]]，把电影学、专业表演、摄影、剪辑、声音、美术、色彩、权利和 AI 视频资料转成可检索、可校验的 prompt-safe translation。",
        "",
        "核心规则：术语只作为 source-dated 证据；输出时必须落到 shot contract 字段、可见行为、参考角色边界或资料事实门禁，不能 Do Not Infer。",
        "",
        "## 当前门禁",
        "",
        "- `skill_patch_allowed = False`",
        "- `runtime_router_enabled = false`",
        "- installed skill patch 仍被 `REG-010`, `REG-011`, `REG-012`, `REG-001`, `REG-009` 阻塞。",
        "",
        "## 检索短语",
        "",
        "- 表演微动作 目标 障碍 visible endpoint objective obstacle playable action body_channel",
        "- 参考图 角色身份 道具 reference role boundary rights provenance Do Not Infer prompt safe translation",
        "",
        "## 使用方式",
        "",
        "| 用户说法 | 先查术语 | 输出方式 |",
        "| --- | --- | --- |",
        "| 场面调度、纵深、镜头关系 | `mise_en_scene`, `deep_staging`, `camera_actor_coordination` | 写入 `production_design_contract`, `blocking_contract`, `camera_contract` |",
        "| 情绪、表演、反应 | `given_circumstances`, `objective`, `obstacle`, `playable_action`, `body_channel` | 写入 `performance_contract` 和可见 endpoint |",
        "| 连续性、视线、动作接点 | `screen_direction`, `eyeline_match`, `match_on_action` | 写入 `continuity_supervision_contract` |",
        "| 同期声、声音、响度 | `diegetic_sound`, `sync_only_sound`, `loudness_boundary` | 写入 `sound_contract`，交付标准单独 QC |",
        "| 光源、油光、反光 | `lighting_source_map` | 先确认真实光源，再交给 `cinematic-deoil` 做 QC/retake |",
        "| 参考图、Blender 预演、Seedance 当前片段 | `reference_role_boundary`, `motion_previs_boundary`, `source_fact_gate` | 写入 `reference_roles`, `previs_reference_contract`, `source_fact_gate` |",
        "| 权利、授权、来源 | `rights_clearance_contract`, `provenance_record` | 先写来源与授权状态，再决定 reference role |",
        "",
        "## Term Index",
        "",
        "| term | 中文 | category | target skills | field targets |",
        "| --- | --- | --- | --- | --- |",
    ]
    for entry in registry["terms"]:
        lines.append(
            "| `{id}` | {zh} | {category} | {skills} | {fields} |".format(
                id=entry["id"],
                zh=entry["zh_label"],
                category=entry["category"],
                skills=", ".join(entry["skill_targets"]),
                fields=", ".join(entry["field_targets"]),
            )
        )

    lines.extend(
        [
            "",
            "## 输出原则",
            "",
            "- 不把术语翻译成 `cinematic`, `beautiful`, `professional`, `emotional` 这类空泛风格词。",
            "- 不把电影学术语当成固定构图、固定机位、固定导演风格。",
            "- 不把表演体系翻译成私人创伤回忆、危险身体压力或不可见心理。",
            "- 不把 ACES、OCIO、LUT、HDR、EBU R 128 等交付术语写成模型提示词魔法；必须保留 QC/证据边界。",
            "- 不从 GitHub 示例、本地笔记或论文中推断当前 provider/API/model/price/upload/region/policy 事实。",
            "- 不在 `skill_patch_allowed = False` 时把 registry 内容应用到 installed skills。",
            "",
            "## 关联",
            "",
            "- [[50_Operations/source-bibliography.json|Source Bibliography]]",
            "- [[50_Operations/source-currentness-registry.json|Source Currentness Registry]]",
            "- [[50_Operations/source-to-skill-traceability.json|Source To Skill Traceability]]",
            "- [[30_Production_Frameworks/shot-contract-field-dictionary|Shot Contract Field Dictionary]]",
            "- [[30_Production_Frameworks/film-craft-qc-checklist|Film Craft QC Checklist]]",
        ]
    )
    return "\n".join(lines) + "\n"


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def read_existing(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian craft term registry."
    )
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated = build_craft_term_registry()
    generated_guide = build_craft_term_guide(generated)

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
            print("craft term registry is out of date")
            print("run: python3 scripts/generate_obsidian_craft_term_registry.py --write")
            return 1
        print(f"craft term registry ok: {generated['term_count']} terms")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
