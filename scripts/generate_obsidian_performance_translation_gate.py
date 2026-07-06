from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB


GATE_PATH = KB / "50_Operations" / "performance-translation-gate.json"
GUIDE_PATH = KB / "70_Guides" / "performance-translation-gate.zh.md"


def rule(
    *,
    rule_id: str,
    title: str,
    zh_title: str,
    source_ids: list[str],
    target_skills: list[str],
    field_targets: list[str],
    translation_chain: list[str],
    prompt_safe_translation: str,
    bad_translation: str,
    do_not_infer: list[str],
    quality_checks: list[str],
) -> dict[str, object]:
    return {
        "id": rule_id,
        "title": title,
        "zh_title": zh_title,
        "source_fact_state": "source-dated",
        "source_ids": source_ids,
        "target_skills": target_skills,
        "field_targets": field_targets,
        "translation_chain": translation_chain,
        "prompt_safe_translation": prompt_safe_translation,
        "bad_translation": bad_translation,
        "do_not_infer": do_not_infer,
        "quality_checks": quality_checks,
    }


def source_check(
    *,
    source_id: str,
    title: str,
    url: str,
    source_role: str,
    checked_note: str,
) -> dict[str, str]:
    return {
        "source_id": source_id,
        "title": title,
        "url": url,
        "checked_on": "2026-07-06",
        "source_role": source_role,
        "checked_note": checked_note,
    }


def build_rules() -> list[dict[str, object]]:
    return [
        rule(
            rule_id="given_circumstances_to_visible_pressure",
            title="Given circumstances must become visible situational pressure.",
            zh_title="规定情境必须翻译为可见处境压力。",
            source_ids=["lee-strasberg-method-acting", "yale-film-analysis-guide"],
            target_skills=["dc-master", "cinematic-director"],
            field_targets=[
                "performance_contract.given_circumstances",
                "performance_contract.reaction_trigger",
                "story_context.incoming_state",
            ],
            translation_chain=[
                "given circumstances",
                "visible situational pressure",
                "reaction trigger",
                "body channel",
                "endpoint_behavior",
            ],
            prompt_safe_translation=(
                "Name the visible pressure before the action starts, then show observable behavior: "
                "the character hears the chair scrape, stops folding the paper, looks down, and reaches a clear endpoint."
            ),
            bad_translation="She acts sad and emotional because of deep inner circumstances.",
            do_not_infer=[
                "Do Not Infer invisible psychology without a visible pressure.",
                "Do Not Infer a whole biography from one emotion word.",
            ],
            quality_checks=[
                "A visible trigger exists before the body change.",
                "The endpoint behavior proves the turn without explanation.",
                "No emotion-only instruction remains as the final prompt line.",
            ],
        ),
        rule(
            rule_id="objective_obstacle_to_playable_action",
            title="Objective and obstacle must resolve into one playable action.",
            zh_title="目标与障碍必须落成一个可表演动作。",
            source_ids=[
                "atlantic-acting-school-practical-aesthetics",
                "practical-aesthetics-overview",
            ],
            target_skills=["dc-master", "cinematic-director", "yu-seedance-director"],
            field_targets=[
                "performance_contract.objective",
                "performance_contract.obstacle",
                "performance_contract.playable_action",
                "action_contract.one_main_action",
            ],
            translation_chain=[
                "objective",
                "obstacle",
                "playable action",
                "one main action",
                "visible endpoint",
            ],
            prompt_safe_translation=(
                "Translate want/block into one observable action: he tries to hide the phone, "
                "the wet sleeve catches, his hand stops halfway, and the current clip reaches a visible endpoint."
            ),
            bad_translation="He performs a deeply emotional objective and feels blocked.",
            do_not_infer=[
                "Do Not Infer action from an abstract motivation alone.",
                "Do Not add multiple actions to solve one performance beat.",
            ],
            quality_checks=[
                "Objective, obstacle, and playable_action are all named.",
                "The action is filmable by camera and body, not just stated as emotion.",
                "Seedance current clip keeps one main action.",
            ],
        ),
        rule(
            rule_id="partner_trigger_to_reaction_microbeat",
            title="Partner response must become a trigger and reaction microbeat.",
            zh_title="对手反应必须翻译成触发点与反应微节拍。",
            source_ids=["neighborhood-playhouse-meisner", "meisner-technique-overview"],
            target_skills=["cinematic-director", "yu-seedance-director"],
            field_targets=[
                "performance_contract.reaction_trigger",
                "performance_contract.microbeats",
                "performance_contract.body_channel",
                "current_clip_contract.one_main_action",
            ],
            translation_chain=[
                "partner/object/sound trigger",
                "listening/reaction",
                "microbeat",
                "body channel",
                "endpoint_behavior",
            ],
            prompt_safe_translation=(
                "Anchor the reaction to a visible trigger: after the offscreen cup touches the saucer, "
                "her eyes shift to the empty chair, breath catches once, and the observable behavior ends in silence."
            ),
            bad_translation="She reacts emotionally and repeats the feeling again and again.",
            do_not_infer=[
                "Do Not Infer repeated prompt wording from repetition training.",
                "Do Not create a reaction without an observable partner, object, sound, or space trigger.",
            ],
            quality_checks=[
                "reaction_trigger is precise and filmable.",
                "Only one reaction microbeat owns the current clip endpoint.",
                "The body channel is named instead of asking for an emotion.",
            ],
        ),
        rule(
            rule_id="inner_life_to_fictional_visible_behavior",
            title="Inner life must become fictional visible behavior, never private trauma prompting.",
            zh_title="内在生活只能转成虚构可见行为，禁止私人创伤提示。",
            source_ids=["lee-strasberg-method-acting", "stella-adler-overview"],
            target_skills=["cinematic-director", "yu-seedance-director"],
            field_targets=[
                "performance_contract.subtext",
                "performance_contract.microbeats",
                "performance_contract.endpoint_behavior",
                "avoid_items",
            ],
            translation_chain=[
                "inner life",
                "fictional circumstance",
                "subtext",
                "visible hesitation/touch/silence",
                "endpoint_behavior",
            ],
            prompt_safe_translation=(
                "Use fictional, observable behavior only: she touches the old key, stops before turning it, "
                "lets the hand fall to her side, and reaches an endpoint without dialogue."
            ),
            bad_translation="Ask the performer to use private trauma and act sad deeply.",
            do_not_infer=[
                "Do Not Infer or request real-person memory recall.",
                "Do Not prompt private trauma, invasive emotional recall, or actor self-harm processes.",
            ],
            quality_checks=[
                "Any inner-life cue is fictional and visible.",
                "avoid_items includes private trauma and emotion-only prompting.",
                "The output can be used for AI video without coaching a real performer.",
            ],
        ),
        rule(
            rule_id="psychophysical_impulse_to_body_channel",
            title="Psychophysical impulse must reduce into one body channel.",
            zh_title="心理-身体冲动必须缩减为一个身体通道。",
            source_ids=["micha-michael-chekhov-technique", "michael-chekhov-overview"],
            target_skills=["dc-master", "cinematic-director", "yu-seedance-director"],
            field_targets=[
                "performance_contract.body_channel",
                "performance_contract.microbeats",
                "blocking_contract.actor_path",
                "camera_contract.performance_readability",
            ],
            translation_chain=[
                "psychophysical impulse",
                "reduced gesture",
                "body channel",
                "camera-readable movement",
                "endpoint_behavior",
            ],
            prompt_safe_translation=(
                "Reduce the impulse to one observable body channel: weight shifts backward, "
                "shoulders lower, the step stops short, and the endpoint behavior stays camera-readable."
            ),
            bad_translation="He embodies an emotional atmosphere in a deeply expressive way.",
            do_not_infer=[
                "Do Not Infer theatrical overacting from psychophysical vocabulary.",
                "Do Not let body impulse override blocking, camera, or clip-density limits.",
            ],
            quality_checks=[
                "One body channel is selected.",
                "The movement is small enough for the chosen shot size.",
                "The endpoint is visible without explanatory narration.",
            ],
        ),
        rule(
            rule_id="acting_as_mise_en_scene_screen_behavior",
            title="Acting is a mise-en-scene element that must remain photographable.",
            zh_title="表演是场面调度元素，必须保持可摄影机记录。",
            source_ids=["yale-film-analysis-guide", "yale-mise-en-scene-space"],
            target_skills=["dc-master", "cinematic-director", "cinematic-deoil"],
            field_targets=[
                "performance_contract.blocking_contract",
                "performance_contract.body_channel",
                "composition_contract.subject_placement",
                "light_contract.performance_readability",
            ],
            translation_chain=[
                "acting as mise-en-scene",
                "placement/movement/gesture",
                "composition",
                "light readability",
                "observable behavior",
            ],
            prompt_safe_translation=(
                "Treat performance as screen behavior: actor placement, hand gesture, distance, "
                "light readability, and observable behavior must remain clear in the frame."
            ),
            bad_translation="Make the acting cinematic, beautiful, sad, and emotionally deep.",
            do_not_infer=[
                "Do Not Infer fixed style rules from film-analysis vocabulary.",
                "Do Not let beauty light or waxy skin hide the performance beat.",
            ],
            quality_checks=[
                "Placement, movement, and gesture are named.",
                "Light supports performance readability without floating glow.",
                "The shot contract carries a visible performance endpoint.",
            ],
        ),
        rule(
            rule_id="external_world_to_social_behavior",
            title="External world and imagination must become social behavior on screen.",
            zh_title="外部世界与想象必须转成银幕上的社会行为。",
            source_ids=["stella-adler-overview", "yale-film-analysis-guide"],
            target_skills=["dc-master", "cinematic-director"],
            field_targets=[
                "performance_contract.given_circumstances",
                "performance_contract.playable_action",
                "production_design_contract.social_context",
                "performance_contract.endpoint_behavior",
            ],
            translation_chain=[
                "external world",
                "social circumstance",
                "public/private behavior",
                "playable action",
                "endpoint_behavior",
            ],
            prompt_safe_translation=(
                "Make the social world visible: she hides the envelope before the elder enters, "
                "keeps one chair of distance, lowers her voice, and the observable endpoint is public restraint."
            ),
            bad_translation="She acts emotional through imagination and deep sadness.",
            do_not_infer=[
                "Do Not Infer social class, profession, ritual, or public status without story evidence.",
                "Do Not use Stella Adler background as permission to invent biography outside the shot contract.",
            ],
            quality_checks=[
                "Social context is visible through space, prop, voice, or distance.",
                "Public/private behavior is stated as action.",
                "No emotion-only instruction is left unresolved.",
            ],
        ),
    ]


def build_source_checks() -> list[dict[str, str]]:
    return [
        source_check(
            source_id="yale-film-analysis-guide",
            title="Yale Film Analysis Guide",
            url="https://filmanalysis.yale.edu/",
            source_role="film vocabulary anchor for acting as mise-en-scene and visible screen behavior",
            checked_note="The guide lists acting under mise-en-scene and provides film-technique vocabulary.",
        ),
        source_check(
            source_id="lee-strasberg-method-acting",
            title="Lee Strasberg Theatre and Film Institute, Method Acting",
            url="https://strasberg.edu/about/what-is-method-acting/",
            source_role="acting-source anchor for given circumstances, inner life, and fictional behavior boundary",
            checked_note="Institute page frames Method as systematic role preparation and actor training.",
        ),
        source_check(
            source_id="neighborhood-playhouse-meisner",
            title="Neighborhood Playhouse, Meisner Technique",
            url="https://www.neighborhoodplayhouse.org/",
            source_role="acting-source anchor for partner-triggered response, repetition, and disciplined studio practice",
            checked_note="Official school page identifies it as the home of the Meisner Technique.",
        ),
        source_check(
            source_id="atlantic-acting-school-practical-aesthetics",
            title="Atlantic Acting School, Practical Aesthetics",
            url="https://atlanticactingschool.org/",
            source_role="acting-source anchor for Practical Aesthetics and action-based script analysis",
            checked_note="Official page describes in-depth Practical Aesthetics / Atlantic Technique training.",
        ),
        source_check(
            source_id="micha-michael-chekhov-technique",
            title="MICHA, Michael Chekhov Technique",
            url="https://www.michaelchekhov.org/",
            source_role="acting-source anchor for psychophysical movement, imagination, and body channel translation",
            checked_note="Organization page describes movement and imagination as central to the technique.",
        ),
        source_check(
            source_id="stella-adler-overview",
            title="Stella Adler Center for the Arts",
            url="https://stellaadler.com/",
            source_role="institution anchor for external world, actor training, and social behavior context",
            checked_note=(
                "The bibliography source id remains a secondary overview; the official center page was checked "
                "as an institution anchor, not as a detailed technique proof."
            ),
        ),
    ]


def build_performance_translation_gate() -> dict[str, object]:
    rules = build_rules()
    return {
        "id": "ai-director-performance-translation-gate",
        "status": "performance_translation_gate_read_only",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "read_only": True,
        "skill_patch_allowed": False,
        "runtime_router_enabled": False,
        "installed_skill_patch_authorized": False,
        "completion_claim_allowed": False,
        "gate_markers": [
            "Do Not Infer",
            "private trauma",
            "emotion-only",
            "prompt_safe_translation",
            "skill_patch_allowed = False",
            "runtime_router_enabled = false",
        ],
        "rule_count": len(rules),
        "rules": rules,
        "source_checks": build_source_checks(),
        "evidence_paths": [
            "20_Source_Registry/performance-acting-core.md",
            "30_Production_Frameworks/acting-performance-to-prompt-map.md",
            "50_Operations/source-bibliography.json",
            "50_Operations/craft-term-registry.json",
            "50_Operations/source-claim-registry.json",
        ],
        "operator_guide_path": "70_Guides/performance-translation-gate.zh.md",
    }


def build_guide(gate: dict[str, object]) -> str:
    lines = [
        "# Performance Translation Gate / 表演翻译门禁",
        "",
        "tags: #performance #acting #prompt-safe-translation #source-dated #obsidian #skills #zh",
        "",
        "这份指南对应 [[50_Operations/performance-translation-gate.json|Performance Translation Gate]]，用于把电影学与专业表演资料翻译成可执行、可校验、不会伤害真实演员也不会误导 AI 视频模型的 prompt-safe translation。",
        "",
        "## Gate State",
        "",
        "- read_only = true",
        "- skill_patch_allowed = False",
        "- runtime_router_enabled = false",
        "- installed_skill_patch_authorized = false",
        "- completion_claim_allowed = false",
        "",
        "这个门禁只服务 Obsidian KB 检索、App 只读读取和后续 patch 设计。它不直接修改 `/Users/yu/.codex/skills/*/SKILL.md`，不启用 runtime router，也不代表可以提交 Seedance 任务。",
        "",
        "## Translation Contract",
        "",
        "表演资料不能停在流派名或情绪词。必须按以下链条落成可见行为：",
        "",
        "```text",
        "given circumstances",
        "-> objective",
        "-> obstacle",
        "-> playable action",
        "-> reaction trigger",
        "-> body channel",
        "-> endpoint_behavior",
        "```",
        "",
        "Do Not Infer：不要从一个表演流派名推断人物传记、心理创伤、演员训练法或真实平台执行能力。",
        "",
        "## Hard Blocks",
        "",
        "- 禁止 private trauma、真实演员私人记忆、invasive emotional recall 或任何自伤式表演提示。",
        "- 禁止 emotion-only 作为最终提示词，例如只写“sad / emotional / deeply moved”。",
        "- 禁止把 repetition 翻译成重复 prompt wording；它只能变成 partner-triggered behavioral variation。",
        "- 禁止让内在生活、想象、心理姿态直接绕过 shot contract、blocking、camera 和 light readability。",
        "",
        "## Rule Index",
        "",
    ]

    for item in gate["rules"]:
        rule_item = item if isinstance(item, dict) else {}
        lines.extend(
            [
                f"### {rule_item.get('id')}",
                "",
                f"- 中文规则：{rule_item.get('zh_title')}",
                f"- Sources: {', '.join(rule_item.get('source_ids', []))}",
                f"- Target skills: {', '.join(rule_item.get('target_skills', []))}",
                f"- Field targets: {', '.join(rule_item.get('field_targets', []))}",
                f"- prompt_safe_translation: {rule_item.get('prompt_safe_translation')}",
                f"- Bad: {rule_item.get('bad_translation')}",
                "- Do Not Infer:",
            ]
        )
        for note in rule_item.get("do_not_infer", []):
            lines.append(f"  - {note}")
        lines.extend(["", "- Quality checks:"])
        for check in rule_item.get("quality_checks", []):
            lines.append(f"  - {check}")
        lines.append("")

    lines.extend(
        [
            "## Source Checks",
            "",
            "| source_id | checked_on | use |",
            "| --- | --- | --- |",
        ]
    )
    for check in gate["source_checks"]:
        check_item = check if isinstance(check, dict) else {}
        lines.append(
            f"| `{check_item.get('source_id')}` | {check_item.get('checked_on')} | {check_item.get('source_role')} |"
        )

    lines.extend(
        [
            "",
            "## Skill Routing",
            "",
            "- `dc-master`: 分镜表和 storyboard row 中的动作-反应结构。",
            "- `cinematic-director`: shot contract 里的 `performance_contract`、dramatic purpose、visible change。",
            "- `yu-seedance-director`: 当前 clip 的可执行表演微动作、body channel、endpoint_behavior 压缩。",
            "- `cinematic-deoil`: 保护表演可读性，避免 beauty light、floating glow、waxy skin 遮蔽微表演。",
            "",
            "## Linked Evidence",
            "",
            "- [[20_Source_Registry/performance-acting-core|Performance Acting Core]]",
            "- [[30_Production_Frameworks/acting-performance-to-prompt-map|Acting Performance To Prompt Map]]",
            "- [[50_Operations/source-bibliography.json|Source Bibliography]]",
            "- [[50_Operations/craft-term-registry.json|Craft Term Registry]]",
            "- [[50_Operations/source-claim-registry.json|Source Claim Registry]]",
            "",
        ]
    )
    return "\n".join(lines)


def write_json(path: Path, data: dict[str, object]) -> None:
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian performance translation gate."
    )
    parser.add_argument("--write", action="store_true", help="Rewrite generated gate artifacts.")
    parser.add_argument("--check", action="store_true", help="Check generated artifacts without writing.")
    args = parser.parse_args()

    gate = build_performance_translation_gate()
    guide = build_guide(gate)

    if args.write:
        write_json(GATE_PATH, gate)
        GUIDE_PATH.write_text(guide, encoding="utf-8")
        print(f"wrote {GATE_PATH.relative_to(KB)}")
        print(f"wrote {GUIDE_PATH.relative_to(KB)}")
        return 0

    if args.check:
        failures: list[str] = []
        if not GATE_PATH.is_file() or json.loads(GATE_PATH.read_text(encoding="utf-8")) != gate:
            failures.append(f"{GATE_PATH.relative_to(KB)} is out of date")
        if not GUIDE_PATH.is_file() or GUIDE_PATH.read_text(encoding="utf-8") != guide:
            failures.append(f"{GUIDE_PATH.relative_to(KB)} is out of date")
        if failures:
            for failure in failures:
                print(failure)
            print("run: python3 scripts/generate_obsidian_performance_translation_gate.py --write")
            return 1

    print(f"performance translation gate ok: {gate['rule_count']} rules")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
