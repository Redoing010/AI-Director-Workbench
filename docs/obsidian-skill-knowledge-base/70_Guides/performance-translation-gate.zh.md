# Performance Translation Gate / 表演翻译门禁

tags: #performance #acting #prompt-safe-translation #source-dated #obsidian #skills #zh

这份指南对应 [[50_Operations/performance-translation-gate.json|Performance Translation Gate]]，用于把电影学与专业表演资料翻译成可执行、可校验、不会伤害真实演员也不会误导 AI 视频模型的 prompt-safe translation。

## Gate State

- read_only = true
- skill_patch_allowed = False
- runtime_router_enabled = false
- installed_skill_patch_authorized = false
- completion_claim_allowed = false

这个门禁只服务 Obsidian KB 检索、App 只读读取和后续 patch 设计。它不直接修改 `/Users/yu/.codex/skills/*/SKILL.md`，不启用 runtime router，也不代表可以提交 Seedance 任务。

## Translation Contract

表演资料不能停在流派名或情绪词。必须按以下链条落成可见行为：

```text
given circumstances
-> objective
-> obstacle
-> playable action
-> reaction trigger
-> body channel
-> endpoint_behavior
```

Do Not Infer：不要从一个表演流派名推断人物传记、心理创伤、演员训练法或真实平台执行能力。

## Hard Blocks

- 禁止 private trauma、真实演员私人记忆、invasive emotional recall 或任何自伤式表演提示。
- 禁止 emotion-only 作为最终提示词，例如只写“sad / emotional / deeply moved”。
- 禁止把 repetition 翻译成重复 prompt wording；它只能变成 partner-triggered behavioral variation。
- 禁止让内在生活、想象、心理姿态直接绕过 shot contract、blocking、camera 和 light readability。

## Rule Index

### given_circumstances_to_visible_pressure

- 中文规则：规定情境必须翻译为可见处境压力。
- Sources: lee-strasberg-method-acting, yale-film-analysis-guide
- Target skills: dc-master, cinematic-director
- Field targets: performance_contract.given_circumstances, performance_contract.reaction_trigger, story_context.incoming_state
- prompt_safe_translation: Name the visible pressure before the action starts, then show observable behavior: the character hears the chair scrape, stops folding the paper, looks down, and reaches a clear endpoint.
- Bad: She acts sad and emotional because of deep inner circumstances.
- Do Not Infer:
  - Do Not Infer invisible psychology without a visible pressure.
  - Do Not Infer a whole biography from one emotion word.

- Quality checks:
  - A visible trigger exists before the body change.
  - The endpoint behavior proves the turn without explanation.
  - No emotion-only instruction remains as the final prompt line.

### objective_obstacle_to_playable_action

- 中文规则：目标与障碍必须落成一个可表演动作。
- Sources: atlantic-acting-school-practical-aesthetics, practical-aesthetics-overview
- Target skills: dc-master, cinematic-director, yu-seedance-director
- Field targets: performance_contract.objective, performance_contract.obstacle, performance_contract.playable_action, action_contract.one_main_action
- prompt_safe_translation: Translate want/block into one observable action: he tries to hide the phone, the wet sleeve catches, his hand stops halfway, and the current clip reaches a visible endpoint.
- Bad: He performs a deeply emotional objective and feels blocked.
- Do Not Infer:
  - Do Not Infer action from an abstract motivation alone.
  - Do Not add multiple actions to solve one performance beat.

- Quality checks:
  - Objective, obstacle, and playable_action are all named.
  - The action is filmable by camera and body, not just stated as emotion.
  - Seedance current clip keeps one main action.

### partner_trigger_to_reaction_microbeat

- 中文规则：对手反应必须翻译成触发点与反应微节拍。
- Sources: neighborhood-playhouse-meisner, meisner-technique-overview
- Target skills: cinematic-director, yu-seedance-director
- Field targets: performance_contract.reaction_trigger, performance_contract.microbeats, performance_contract.body_channel, current_clip_contract.one_main_action
- prompt_safe_translation: Anchor the reaction to a visible trigger: after the offscreen cup touches the saucer, her eyes shift to the empty chair, breath catches once, and the observable behavior ends in silence.
- Bad: She reacts emotionally and repeats the feeling again and again.
- Do Not Infer:
  - Do Not Infer repeated prompt wording from repetition training.
  - Do Not create a reaction without an observable partner, object, sound, or space trigger.

- Quality checks:
  - reaction_trigger is precise and filmable.
  - Only one reaction microbeat owns the current clip endpoint.
  - The body channel is named instead of asking for an emotion.

### inner_life_to_fictional_visible_behavior

- 中文规则：内在生活只能转成虚构可见行为，禁止私人创伤提示。
- Sources: lee-strasberg-method-acting, stella-adler-overview
- Target skills: cinematic-director, yu-seedance-director
- Field targets: performance_contract.subtext, performance_contract.microbeats, performance_contract.endpoint_behavior, avoid_items
- prompt_safe_translation: Use fictional, observable behavior only: she touches the old key, stops before turning it, lets the hand fall to her side, and reaches an endpoint without dialogue.
- Bad: Ask the performer to use private trauma and act sad deeply.
- Do Not Infer:
  - Do Not Infer or request real-person memory recall.
  - Do Not prompt private trauma, invasive emotional recall, or actor self-harm processes.

- Quality checks:
  - Any inner-life cue is fictional and visible.
  - avoid_items includes private trauma and emotion-only prompting.
  - The output can be used for AI video without coaching a real performer.

### psychophysical_impulse_to_body_channel

- 中文规则：心理-身体冲动必须缩减为一个身体通道。
- Sources: micha-michael-chekhov-technique, michael-chekhov-overview
- Target skills: dc-master, cinematic-director, yu-seedance-director
- Field targets: performance_contract.body_channel, performance_contract.microbeats, blocking_contract.actor_path, camera_contract.performance_readability
- prompt_safe_translation: Reduce the impulse to one observable body channel: weight shifts backward, shoulders lower, the step stops short, and the endpoint behavior stays camera-readable.
- Bad: He embodies an emotional atmosphere in a deeply expressive way.
- Do Not Infer:
  - Do Not Infer theatrical overacting from psychophysical vocabulary.
  - Do Not let body impulse override blocking, camera, or clip-density limits.

- Quality checks:
  - One body channel is selected.
  - The movement is small enough for the chosen shot size.
  - The endpoint is visible without explanatory narration.

### acting_as_mise_en_scene_screen_behavior

- 中文规则：表演是场面调度元素，必须保持可摄影机记录。
- Sources: yale-film-analysis-guide, yale-mise-en-scene-space
- Target skills: dc-master, cinematic-director, cinematic-deoil
- Field targets: performance_contract.blocking_contract, performance_contract.body_channel, composition_contract.subject_placement, light_contract.performance_readability
- prompt_safe_translation: Treat performance as screen behavior: actor placement, hand gesture, distance, light readability, and observable behavior must remain clear in the frame.
- Bad: Make the acting cinematic, beautiful, sad, and emotionally deep.
- Do Not Infer:
  - Do Not Infer fixed style rules from film-analysis vocabulary.
  - Do Not let beauty light or waxy skin hide the performance beat.

- Quality checks:
  - Placement, movement, and gesture are named.
  - Light supports performance readability without floating glow.
  - The shot contract carries a visible performance endpoint.

### external_world_to_social_behavior

- 中文规则：外部世界与想象必须转成银幕上的社会行为。
- Sources: stella-adler-overview, yale-film-analysis-guide
- Target skills: dc-master, cinematic-director
- Field targets: performance_contract.given_circumstances, performance_contract.playable_action, production_design_contract.social_context, performance_contract.endpoint_behavior
- prompt_safe_translation: Make the social world visible: she hides the envelope before the elder enters, keeps one chair of distance, lowers her voice, and the observable endpoint is public restraint.
- Bad: She acts emotional through imagination and deep sadness.
- Do Not Infer:
  - Do Not Infer social class, profession, ritual, or public status without story evidence.
  - Do Not use Stella Adler background as permission to invent biography outside the shot contract.

- Quality checks:
  - Social context is visible through space, prop, voice, or distance.
  - Public/private behavior is stated as action.
  - No emotion-only instruction is left unresolved.

## Source Checks

| source_id | checked_on | use |
| --- | --- | --- |
| `yale-film-analysis-guide` | 2026-07-06 | film vocabulary anchor for acting as mise-en-scene and visible screen behavior |
| `lee-strasberg-method-acting` | 2026-07-06 | acting-source anchor for given circumstances, inner life, and fictional behavior boundary |
| `neighborhood-playhouse-meisner` | 2026-07-06 | acting-source anchor for partner-triggered response, repetition, and disciplined studio practice |
| `atlantic-acting-school-practical-aesthetics` | 2026-07-06 | acting-source anchor for Practical Aesthetics and action-based script analysis |
| `micha-michael-chekhov-technique` | 2026-07-06 | acting-source anchor for psychophysical movement, imagination, and body channel translation |
| `stella-adler-overview` | 2026-07-06 | institution anchor for external world, actor training, and social behavior context |

## Skill Routing

- `dc-master`: 分镜表和 storyboard row 中的动作-反应结构。
- `cinematic-director`: shot contract 里的 `performance_contract`、dramatic purpose、visible change。
- `yu-seedance-director`: 当前 clip 的可执行表演微动作、body channel、endpoint_behavior 压缩。
- `cinematic-deoil`: 保护表演可读性，避免 beauty light、floating glow、waxy skin 遮蔽微表演。

## Linked Evidence

- [[20_Source_Registry/performance-acting-core|Performance Acting Core]]
- [[30_Production_Frameworks/acting-performance-to-prompt-map|Acting Performance To Prompt Map]]
- [[50_Operations/source-bibliography.json|Source Bibliography]]
- [[50_Operations/craft-term-registry.json|Craft Term Registry]]
- [[50_Operations/source-claim-registry.json|Source Claim Registry]]
