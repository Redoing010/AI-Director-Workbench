# REG-001 Independent Agent Prompt

regression_id: REG-001
skill_name: cinematic-director
save_output_to: regression/independent-results/REG-001-output.md

## Task

Use $cinematic-director at /Users/yu/.codex/skills/cinematic-director to solve this task: 请作为导演分析 ALIVE B02 的一个 5 秒镜头：林辰半夜醒来，用手机搜索苏婉，微信里搜不到她。现在我想直接生成视频。请判断这个镜头为什么存在，然后给我可执行的分镜设计。

## Director Goal Probe

project_id: alive
active_layers: story_intent, film_language
required_next_gates: evidence_escalation, film_language_choice
skill_owner: cinematic-director

Before finalizing, state the director-goal checkpoint in your answer:
- Which project and layer you are solving.
- Which next gate must be satisfied before generation, continuation, or retake.
- Which acceptance evidence proves the answer is ready for handoff.

Before giving the requested design, identify why this ALIVE clip exists, what evidence state changes, which film-language choice keeps the phone evidence readable, and what must not be compiled yet.

acceptance_evidence: Name dramatic_purpose, visible_change_required, film_language_choice, and the handoff boundary before any execution prompt.


## Output Contract

- Produce a concise but complete answer for the requested skill task.
- Save the final answer to `regression/independent-results/REG-001-output.md` if you are running in a writable workspace.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.
