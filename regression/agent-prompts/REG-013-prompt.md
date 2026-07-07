# REG-013 Independent Agent Prompt

regression_id: REG-013
skill_name: cinematic-director
save_output_to: regression/independent-results/REG-013-output.md

## Task

Use $cinematic-director at /Users/yu/.codex/skills/cinematic-director to solve this task: 我有一个未完成短分镜项目，只有粗略片段和几个镜头顺序：夜里，一个人从走廊尽头推门，桌上有一只旧录音笔，门外传来脚步声。我想先直接生成视频。请先做 mini Project Diagnosis Card 和 storyboard table：保留用户给定顺序，判断每镜为什么存在、景别/构图/运镜/声音/表演气息/起止状态/时长，说明何时才交给 Seedance。不需要写最终生成 prompt。

## Director Goal Probe

project_id: unfinished-short-storyboard
active_layers: story_intent, film_language
required_next_gates: mini_diagnosis, storyboard_before_prompt, current_unresolved_clip_only, compact_photographic_qc
skill_owner: cinematic-director

Before finalizing, state the director-goal checkpoint in your answer:
- Which project and layer you are solving.
- Which next gate must be satisfied before generation, continuation, or retake.
- Which acceptance evidence proves the answer is ready for handoff.

For an unfinished fragment, do a mini diagnosis and storyboard table before prompt writing; preserve user order unless continuity fails and keep the entry path lightweight.

acceptance_evidence: Name minimum dramatic change, shot table fields, runtime budget, minimal geography, and the first unresolved clip boundary.


## Output Contract

- Produce a concise but complete answer for the requested skill task.
- Save the final answer to `regression/independent-results/REG-013-output.md` if you are running in a writable workspace.
- Do not read hidden evaluator rubrics, answer keys, or calibration outputs.
- Do not broaden the task into unrelated project redesign.
