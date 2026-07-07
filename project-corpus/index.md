# Project Corpus Index v1

created_on: 2026-07-01  
status: diagnosis-card corpus v1; project film-language routing connected; director routing packets generated  
validator: `python3 scripts/validate_project_diagnosis_cards.py` + `python3 scripts/validate_project_film_language_map.py` + `python3 scripts/validate_director_routing_packets.py`

## Purpose

这组样本把“复盘项目”变成 AI 视频导演系统可以读取和校验的入口对象。它不替代具体剧本、分镜或 prompt，而是在进入任何后续阶段前先回答：

```text
这是什么项目？
当前卡在哪一层？
为什么不能直接生成？
下一步应该交给哪个 skill？
这一项目最能训练导演系统的哪种能力？
```

## Cards

| card | project_type | current_stage | primary_blocker | next route |
| --- | --- | --- | --- | --- |
| `diagnosis-cards/gesar-huoling.json` | `mythic_epic` | `generation_review` | `reference_roles` | director + asset + Seedance + QC |
| `diagnosis-cards/alive-evidence-chain.json` | `evidence_chain_thriller` | `clip_compile` | `execution` | physical-phone clip compile |
| `diagnosis-cards/if-then-chenzhen.json` | `screenplay_storyboard_hybrid` | `retake` | `reference_roles` | S003 one-variable retake |
| `diagnosis-cards/unfinished-short-storyboard.json` | `short_fragment_storyboard` | `intake` | `film_language` | mini diagnosis + storyboard table |
| `diagnosis-cards/production-asset-system.json` | `asset_system` | `asset_planning` | `assets` | production asset package + reference registry |

## Operating Rule

后续 agent 不能从用户一句话直接跳到提示词。它应先创建或更新对应 `Project Diagnosis Card`，再按 `current_stage`、`primary_blocker` 和 `required_skill_route` 决定下一步。

## Film-Language Routing

诊断卡之后，系统再读取：

```text
director-matrices/project-film-language-map.v1.json
docs/project-film-language-routing-v1.md
```

它会把具体项目连接到 `FL-xxx` 视听语言决策卡。例如：

- 格萨尔优先 `FL-003 / FL-004`：动作发力与动作端点。
- ALIVE 优先 `FL-008 / FL-001`：物理手机证据与第一次意识到现实否认。
- 如果当初优先 `FL-009 / FL-001`：物件责任与后视镜意识压力。
- 未完成短分镜优先 `FL-002 / FL-001`：最小地理与情绪转折。
- 资产系统以 `asset_support` 方式服务未来镜头，不直接生成 shot prompt。

## Director Routing Packets

项目路由会被生成成 agent 可直接读取的导演简报：

```text
project-corpus/director-routing-packets/alive.director-routing-packet.json
project-corpus/director-routing-packets/gesar-huoling.director-routing-packet.json
project-corpus/director-routing-packets/if-then-chenzhen.director-routing-packet.json
project-corpus/director-routing-packets/production-asset-system.director-routing-packet.json
project-corpus/director-routing-packets/unfinished-short-storyboard.director-routing-packet.json
```

生成命令：

```bash
python3 scripts/generate_director_routing_packets.py
```

这些 packet 会把诊断卡、项目路由和完整 `FL-xxx` 决策内容合并，供 agent 在进入 shot contract 前读取。

## App / Work-Order Export

当前应用层会把项目路由 packet 导出成：

```text
app-interface/exports/director-routing-packet.current.json
```

生成命令：

```bash
python3 scripts/generate_director_routing_export.py
python3 scripts/validate_director_routing_export.py
```

所有 `agent-runtime/generated-work-orders/*.json` 现在必须携带：

```text
director_routing_packet_ref
input_artifacts[*].artifact_type = director_routing_packet
```

这保证 agent 每次执行前先读取项目诊断和视听语言路由，而不是从 `project-state.next_action` 直接跳到 prompt 编译。
