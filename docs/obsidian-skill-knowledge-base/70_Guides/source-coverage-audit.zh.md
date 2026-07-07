# 资料覆盖审计

tags: #source-coverage #obsidian #skills #zh

status: source_coverage_audit_v1

## 当前状态

- 覆盖状态：`covered_with_source_dated_gates`
- 资料源数量：`52`
- 必需资料域：`16`
- 缺失资料域：`0`
- `skill_patch_allowed = False`
- `runtime_router_enabled = false`
- Do Not Infer provider、legal、API、actor-training、rights、runtime 或 delivery 事实。

## 覆盖资料域

| domain | 中文 | sources | state |
| --- | --- | ---: | --- |
| `seedance_provider_and_research` | Seedance 供应商与模型研究 | 3 | `covered` |
| `blender_motion_previs_workflow` | Blender motion-previs 工作流 | 1 | `covered` |
| `blender_official_tooling` | Blender 官方工具边界 | 3 | `covered` |
| `film_studies_language` | 电影学与场面调度语言 | 2 | `covered` |
| `directing_and_screenwriting` | 导演与编剧 | 2 | `covered` |
| `cinematography` | 摄影与镜头语言 | 2 | `covered` |
| `editing_and_script_supervision` | 剪辑、场记与连续性 | 2 | `covered` |
| `blocking_and_staging` | 走位、调度与遮挡风险 | 2 | `covered` |
| `stunt_action_safety` | 动作安全与真实拍摄边界 | 1 | `covered` |
| `sound_design_and_delivery` | 声音设计与响度交付 | 2 | `covered` |
| `color_management_and_delivery` | 色彩管理与交付 | 3 | `covered` |
| `production_design_and_costume` | 美术、置景与服装 | 2 | `covered` |
| `professional_acting` | 专业表演与演员训练 | 4 | `covered` |
| `performance_consent_safety` | 亲密戏同意边界与表演安全 | 2 | `covered` |
| `rights_provenance_and_authorization` | 权利、来源、授权与数字替身 | 5 | `covered` |
| `ai_video_research_and_benchmarks` | AI 视频研究与评测 | 5 | `covered` |

## 使用边界

- Seedance provider/API 当前事实仍必须走资料时效性门禁。
- Blender 只能作为 motion-previs 证据，不能控制身份、最终风格、最终光线或 canon state。
- 电影学与专业表演资料只转换成 prompt-safe translation，不作为固定风格公式。
- rights / provenance / authorization 资料只建立审查边界，不构成法律意见。
- 本审计只能证明 Obsidian Skill KB 的资料域覆盖，不授权 installed skill patch。

## 验证

```bash
python3 scripts/generate_obsidian_source_coverage_audit.py --check
python3 scripts/validate_obsidian_source_coverage_audit.py
```
