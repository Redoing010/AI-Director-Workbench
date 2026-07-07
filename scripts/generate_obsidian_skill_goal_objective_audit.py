from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB


AUDIT_PATH = KB / "50_Operations" / "skill-goal-objective-audit.json"
GUIDE_PATH = KB / "70_Guides" / "skill-goal-objective-audit.zh.md"
READINESS_AUDIT_PATH = KB / "50_Operations" / "skill-readiness-audit.json"


def evidence(path: str, role: str, result: str) -> dict[str, str]:
    return {"path": path, "role": role, "result": result}


def _string_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str) and item.strip()]


def _next_gate_evidence(gate_state: dict[str, object]) -> list[str]:
    missing_independent = [
        f"{regression_id} independent output"
        for regression_id in _string_list(gate_state.get("missing_independent_outputs"))
    ]
    pending_human = [
        f"{regression_id} human decision"
        for regression_id in _string_list(gate_state.get("pending_human_decisions"))
    ]
    return [*missing_independent, *pending_human, "skill_patch_allowed = True"]


def objective_clause(
    *,
    clause_id: str,
    objective_text: str,
    objective_text_zh: str,
    status: str,
    proof_strength: str,
    evidence_items: list[dict[str, str]],
    residual_risk: str,
    next_evidence_needed: list[str],
) -> dict[str, object]:
    return {
        "id": clause_id,
        "objective_text": objective_text,
        "objective_text_zh": objective_text_zh,
        "status": status,
        "proof_strength": proof_strength,
        "evidence": evidence_items,
        "residual_risk": residual_risk,
        "next_evidence_needed": next_evidence_needed,
    }


def build_objective_clauses(gate_state: dict[str, object]) -> list[dict[str, object]]:
    next_gate_evidence = _next_gate_evidence(gate_state)
    return [
        objective_clause(
            clause_id="OBJ-001",
            objective_text="Analyze the existing dc-master, cinematic-director, cinematic-deoil, and yu-seedance-director skills.",
            objective_text_zh="分析已有的 dc-master、cinematic-director、cinematic-deoil、yu-seedance-director 四个 skill。",
            status="verified_kb_covered",
            proof_strength="strong",
            evidence_items=[
                evidence("10_Skills/dc-master.md", "dc-master analysis card", "present"),
                evidence("10_Skills/cinematic-director.md", "cinematic-director analysis card", "present"),
                evidence("10_Skills/cinematic-deoil.md", "cinematic-deoil analysis card", "present"),
                evidence("10_Skills/yu-seedance-director.md", "yu-seedance-director analysis card", "present"),
                evidence("10_Skills/skill-system-gap-map.md", "cross-skill comparison and gap map", "present"),
                evidence("50_Operations/skill-knowledge-coverage-matrix.md", "goal coverage matrix", "present"),
            ],
            residual_risk="This proves the Obsidian analysis layer, not that installed SKILL.md files were changed.",
            next_evidence_needed=[
                "Human-approved installed-skill patch scope",
                "Fresh diff against /Users/yu/.codex/skills after gate unlock",
            ],
        ),
        objective_clause(
            clause_id="OBJ-002",
            objective_text="Optimize the existing skills by preserving concrete upgrade proposals.",
            objective_text_zh="保存对已有 skill 的优化建议，并在门禁允许前保持为 patch queue。",
            status="verified_kb_covered_patch_blocked",
            proof_strength="bounded",
            evidence_items=[
                evidence("50_Operations/skill-optimization-registry.json", "machine-readable optimization registry", "present"),
                evidence("50_Operations/skill-patch-preview-registry.json", "read-only patch preview registry", "present"),
                evidence("50_Operations/skill-post-gate-patch-plan.json", "read-only post-gate patch execution plan", "present"),
                evidence("70_Guides/skill-post-gate-patch-plan.zh.md", "Chinese post-gate patch execution guide", "present"),
                evidence("50_Operations/independent-evidence-gate.json", "independent evidence gate", "present"),
                evidence("70_Guides/independent-evidence-gate.zh.md", "Chinese independent evidence gate guide", "present"),
                evidence("50_Operations/independent-missing-output-action-pack.json", "capture-first missing independent output action pack", "present"),
                evidence("70_Guides/independent-missing-output-action-pack.zh.md", "Chinese missing independent output action guide", "present"),
                evidence("50_Operations/human-decision-action-pack.json", "dry-run human decision action pack", "present"),
                evidence("70_Guides/human-decision-action-pack.zh.md", "Chinese human decision action guide", "present"),
                evidence("50_Operations/skill-gate-closure-board.json", "remaining gate closure board", "present"),
                evidence("70_Guides/skill-gate-closure-board.zh.md", "Chinese remaining gate closure guide", "present"),
                evidence("50_Operations/skill-gate-execution-handoff.json", "read-only gate execution handoff", "present"),
                evidence("70_Guides/skill-gate-execution-handoff.zh.md", "Chinese gate execution handoff guide", "present"),
                evidence("40_Patch_Queue/skill-patch-queue.md", "human-readable blocked patch queue", "present"),
                evidence("40_Patch_Queue/minimal-patch-scope-proposal.md", "future minimal patch scope", "present"),
                evidence("50_Operations/skill-readiness-audit.json", "readiness gate state", "present"),
            ],
            residual_risk="Optimization is captured as proposals and registry items only. It is not applied to installed skills.",
            next_evidence_needed=[
                *next_gate_evidence,
            ],
        ),
        objective_clause(
            clause_id="OBJ-003",
            objective_text="Build the Obsidian Markdown/YAML skill knowledge base.",
            objective_text_zh="建立 Obsidian Markdown/YAML skill 知识库层。",
            status="verified_kb_covered",
            proof_strength="strong",
            evidence_items=[
                evidence("50_Operations/obsidian-frontmatter-schema.md", "human-readable schema", "present"),
                evidence("50_Operations/skill-frontmatter-schema.json", "machine-readable skill object schema", "present"),
                evidence("50_Operations/skill-object-registry.json", "app-readable skill object registry", "present"),
                evidence("50_Operations/skill-knowledge-manifest.json", "required file manifest", "present"),
                evidence("50_Operations/skill-search-index.json", "search index", "present"),
                evidence("50_Operations/skill-link-report.json", "Obsidian wiki-link report", "present"),
                evidence("50_Operations/skill-sync-snapshot.json", "content hash sync snapshot", "present"),
                evidence("50_Operations/skill-release-bundle.json", "release handoff bundle", "present"),
                evidence("70_Guides/skill-release-bundle.zh.md", "Chinese release handoff guide", "present"),
                evidence("60_Examples/skill-example-library.md", "reviewed examples and anti-examples", "present"),
                evidence("60_Examples/skill-template-library.md", "reviewed output templates", "present"),
                evidence("70_Guides/skill-operator-guide.zh.md", "Chinese operator guide", "present"),
                evidence("70_Guides/skill-query-aliases.zh.md", "Chinese query alias guide", "present"),
                evidence("50_Operations/independent-evidence-gate.json", "machine-readable independent evidence gate", "present"),
                evidence("70_Guides/independent-evidence-gate.zh.md", "Chinese independent evidence gate guide", "present"),
                evidence("50_Operations/independent-missing-output-action-pack.json", "machine-readable missing independent output action pack", "present"),
                evidence("70_Guides/independent-missing-output-action-pack.zh.md", "Chinese missing independent output action guide", "present"),
                evidence("50_Operations/human-decision-action-pack.json", "machine-readable human decision action pack", "present"),
                evidence("70_Guides/human-decision-action-pack.zh.md", "Chinese human decision action guide", "present"),
                evidence("50_Operations/skill-gate-closure-board.json", "machine-readable remaining gate closure board", "present"),
                evidence("70_Guides/skill-gate-closure-board.zh.md", "Chinese remaining gate closure guide", "present"),
                evidence("50_Operations/skill-gate-execution-handoff.json", "machine-readable gate execution handoff", "present"),
                evidence("70_Guides/skill-gate-execution-handoff.zh.md", "Chinese gate execution handoff guide", "present"),
                evidence("50_Operations/skill-post-gate-patch-plan.json", "machine-readable post-gate patch execution plan", "present"),
                evidence("70_Guides/skill-post-gate-patch-plan.zh.md", "Chinese post-gate patch execution guide", "present"),
            ],
            residual_risk="The vault is a file-based knowledge layer. Runtime app ingestion remains gated and read-only.",
            next_evidence_needed=[
                "App-side live import after runtime router authorization",
                "Installed-skill sync authorization if the vault becomes source of truth",
            ],
        ),
        objective_clause(
            clause_id="OBJ-004",
            objective_text="Import and analyze Emily2040/seedance-2.0 as reference support.",
            objective_text_zh="导入并分析 Emily2040/seedance-2.0，作为 Seedance 参考支撑。",
            status="verified_kb_covered",
            proof_strength="bounded",
            evidence_items=[
                evidence("20_Source_Registry/seedance-2.0-import.md", "Seedance repo import note", "present"),
                evidence("20_Source_Registry/seedance-reference-index.md", "Seedance reference index", "present"),
                evidence("50_Operations/external-source-inventory.json", "pinned external source inventory", "present"),
                evidence("50_Operations/external-source-manifest.md", "text source manifest", "present"),
                evidence("50_Operations/source-cache-policy.md", "ignored cache policy", "present"),
            ],
            residual_risk="Repository facts are pinned to the local cached commit and must be refreshed before current provider claims.",
            next_evidence_needed=[
                "Fresh clone or fetch when network policy allows",
                "Dated provider/API verification before production execution",
            ],
        ),
        objective_clause(
            clause_id="OBJ-005",
            objective_text="Import and analyze Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases as workflow evidence.",
            objective_text_zh="导入并分析 Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases，作为 Blender motion-previs 工作流证据。",
            status="verified_kb_covered",
            proof_strength="bounded",
            evidence_items=[
                evidence("20_Source_Registry/blender-seedance-import.md", "Blender workflow import note", "present"),
                evidence("20_Source_Registry/blender-case-index.md", "Blender case index", "present"),
                evidence("20_Source_Registry/blender-official-tooling-core.md", "Blender official tooling boundary source", "present"),
                evidence("30_Production_Frameworks/motion-previs-gate.md", "motion-previs boundary", "present"),
                evidence("30_Production_Frameworks/blender-previs-tooling-map.md", "Blender official tooling to previs map", "present"),
                evidence("30_Production_Frameworks/reference-role-boundary-matrix.md", "reference role boundary", "present"),
                evidence("50_Operations/external-source-inventory.json", "pinned external source inventory", "present"),
            ],
            residual_risk="Blender evidence is treated as motion-previs support, not as identity/style/final-prompt control.",
            next_evidence_needed=[
                "Fresh repository refresh before new workflow claims",
                "Project-specific reference-role review before using Blender outputs",
            ],
        ),
        objective_clause(
            clause_id="OBJ-006",
            objective_text="Search and record related support, including film studies and professional acting materials.",
            objective_text_zh="搜索并记录相关支撑资料，包括电影学、专业表演、摄影、剪辑、声音、制片标准与 AI 视频研究。",
            status="verified_kb_covered",
            proof_strength="bounded",
            evidence_items=[
                evidence("20_Source_Registry/film-studies-core.md", "film studies source card", "present"),
                evidence("20_Source_Registry/directing-screenwriting-core.md", "directing and screenwriting source card", "present"),
                evidence("20_Source_Registry/cinematography-core.md", "cinematography source card", "present"),
                evidence("20_Source_Registry/performance-acting-core.md", "professional acting source card", "present"),
                evidence("20_Source_Registry/acting-schools-core.md", "acting school source card", "present"),
                evidence("20_Source_Registry/film-production-professional-standards.md", "professional production standards", "present"),
                evidence("20_Source_Registry/ai-video-research-core.md", "AI-video research source card", "present"),
                evidence("50_Operations/source-bibliography.json", "machine-readable bibliography", "present"),
                evidence("50_Operations/source-coverage-audit.json", "source domain coverage audit", "present"),
                evidence("70_Guides/source-coverage-audit.zh.md", "Chinese source coverage audit guide", "present"),
                evidence("50_Operations/source-currentness-registry.json", "source currentness and usage-gate registry", "present"),
                evidence("70_Guides/source-currentness-gate.zh.md", "Chinese source currentness gate guide", "present"),
                evidence("50_Operations/craft-term-registry.json", "machine-readable craft term registry", "present"),
                evidence("70_Guides/craft-term-registry.zh.md", "Chinese craft term registry guide", "present"),
                evidence("50_Operations/source-claim-registry.json", "machine-readable source claim registry", "present"),
                evidence("70_Guides/source-claim-registry.zh.md", "Chinese source claim registry guide", "present"),
                evidence("50_Operations/performance-translation-gate.json", "performance translation gate registry", "present"),
                evidence("70_Guides/performance-translation-gate.zh.md", "Chinese performance translation gate guide", "present"),
                evidence("50_Operations/source-to-skill-traceability.json", "source-to-skill traceability graph", "present"),
                evidence("50_Operations/source-refresh-log.md", "dated source refresh log", "present"),
            ],
            residual_risk="Research coverage is source-dated and cannot prove future-current model, legal, or provider facts.",
            next_evidence_needed=[
                "Fresh source refresh before legal/provider/runtime assertions",
                "Project-specific rights and likeness clearance review",
            ],
        ),
        objective_clause(
            clause_id="OBJ-007",
            objective_text="Make the knowledge base usable for app parsing, search, matching, import, and sync while preserving patch gates.",
            objective_text_zh="让知识库可被 app 解析、搜索、匹配、导入和同步，同时保持 patch 门禁。",
            status="verified_kb_covered",
            proof_strength="strong",
            evidence_items=[
                evidence("50_Operations/skill-app-import-manifest.json", "ordered app import load plan", "present"),
                evidence("50_Operations/skill-app-load-smoke-report.json", "app load smoke report", "present"),
                evidence("50_Operations/skill-release-bundle.json", "read-only release handoff bundle", "present"),
                evidence("50_Operations/source-coverage-audit.json", "source domain coverage audit", "present"),
                evidence("70_Guides/source-coverage-audit.zh.md", "Chinese source coverage audit guide", "present"),
                evidence("50_Operations/source-currentness-registry.json", "source currentness registry", "present"),
                evidence("50_Operations/craft-term-registry.json", "craft term registry", "present"),
                evidence("50_Operations/source-claim-registry.json", "source claim registry", "present"),
                evidence("50_Operations/source-claim-routing-fixtures.json", "source claim routing fixtures", "present"),
                evidence("70_Guides/source-claim-routing.zh.md", "Chinese source claim routing guide", "present"),
                evidence("50_Operations/skill-object-routing-fixtures.json", "routing fixtures", "present"),
                evidence("50_Operations/skill-invocation-packets.json", "gated invocation packets", "present"),
                evidence("50_Operations/skill-query-aliases.json", "bilingual query aliases", "present"),
                evidence("50_Operations/skill-app-query-roundtrip-fixtures.json", "Chinese app query roundtrip fixtures", "present"),
                evidence("50_Operations/skill-evaluation-scenarios.json", "Skill evaluation scenarios", "present"),
                evidence("70_Guides/skill-evaluation-scenarios.zh.md", "Chinese Skill evaluation scenarios guide", "present"),
                evidence("50_Operations/independent-evidence-gate.json", "independent evidence gate registry", "present"),
                evidence("70_Guides/independent-evidence-gate.zh.md", "Chinese independent evidence gate guide", "present"),
                evidence("50_Operations/independent-missing-output-action-pack.json", "missing independent output action pack", "present"),
                evidence("70_Guides/independent-missing-output-action-pack.zh.md", "Chinese missing independent output action guide", "present"),
                evidence("50_Operations/human-decision-action-pack.json", "human decision action pack", "present"),
                evidence("70_Guides/human-decision-action-pack.zh.md", "Chinese human decision action guide", "present"),
                evidence("50_Operations/skill-gate-closure-board.json", "remaining gate closure board", "present"),
                evidence("70_Guides/skill-gate-closure-board.zh.md", "Chinese remaining gate closure guide", "present"),
                evidence("50_Operations/skill-gate-execution-handoff.json", "gate execution handoff", "present"),
                evidence("70_Guides/skill-gate-execution-handoff.zh.md", "Chinese gate execution handoff guide", "present"),
                evidence("50_Operations/skill-search-fixtures.json", "search fixtures", "present"),
            ],
            residual_risk="The app-facing path is read-only and does not enable runtime routing.",
            next_evidence_needed=[
                "runtime_router_enabled = true only after human approval and independent outputs",
                "Live app ingest smoke against the target runtime",
            ],
        ),
        objective_clause(
            clause_id="OBJ-008",
            objective_text="Apply knowledge-base optimizations back into installed skills.",
            objective_text_zh="把知识库中的优化结果应用回 installed skills。",
            status="blocked",
            proof_strength="blocked",
            evidence_items=[
                evidence("50_Operations/skill-optimization-registry.json", "blocked optimization registry", "present"),
                evidence("50_Operations/skill-patch-preview-registry.json", "read-only installed-skill patch preview", "present"),
                evidence("50_Operations/skill-post-gate-patch-plan.json", "read-only post-gate installed-skill patch plan", "present"),
                evidence("50_Operations/independent-evidence-gate.json", "pending independent output gate", "present"),
                evidence("70_Guides/independent-evidence-gate.zh.md", "Chinese independent output gate guide", "present"),
                evidence("50_Operations/independent-missing-output-action-pack.json", "capture-first missing output action pack", "present"),
                evidence("70_Guides/independent-missing-output-action-pack.zh.md", "Chinese missing output action guide", "present"),
                evidence("50_Operations/human-decision-action-pack.json", "human decision action pack", "present"),
                evidence("70_Guides/human-decision-action-pack.zh.md", "Chinese human decision action guide", "present"),
                evidence("50_Operations/skill-gate-closure-board.json", "remaining gate closure board", "present"),
                evidence("70_Guides/skill-gate-closure-board.zh.md", "Chinese remaining gate closure guide", "present"),
                evidence("50_Operations/skill-gate-execution-handoff.json", "read-only gate execution handoff", "present"),
                evidence("70_Guides/skill-gate-execution-handoff.zh.md", "Chinese gate execution handoff guide", "present"),
                evidence("50_Operations/skill-readiness-audit.json", "blocked readiness state", "present"),
                evidence("40_Patch_Queue/skill-patch-queue.md", "blocked patch queue", "present"),
            ],
            residual_risk="Installed skill edits are outside the current allowed state.",
            next_evidence_needed=[
                *next_gate_evidence,
            ],
        ),
    ]


def build_goal_objective_audit() -> dict[str, object]:
    readiness_audit = read_json(READINESS_AUDIT_PATH)
    readiness_gate_state = readiness_audit.get("gate_state")
    if not isinstance(readiness_gate_state, dict):
        readiness_gate_state = {}
    gate_state = {
        "skill_patch_allowed": False,
        "runtime_router_enabled": False,
        "installed_skill_patch_authorized": False,
        "missing_independent_outputs": _string_list(readiness_gate_state.get("missing_independent_outputs")),
        "closed_independent_outputs": _string_list(readiness_gate_state.get("closed_independent_outputs")),
        "pending_human_decisions": _string_list(readiness_gate_state.get("pending_human_decisions")),
    }
    gate_state["blocked_by"] = [
        "skill_patch_allowed = False",
        *_string_list(gate_state.get("missing_independent_outputs")),
        *_string_list(gate_state.get("pending_human_decisions")),
    ]
    clauses = build_objective_clauses(gate_state)
    return {
        "id": "ai-director-skill-goal-objective-audit",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "objective_scope": "Original user goal for Obsidian Skill knowledge base, four target skills, Seedance/Blender imports, film/professional references, app sync readiness, and installed-skill optimization gates.",
        "overall_goal_status": "in_progress_kb_ready_patch_blocked",
        "completion_claim_allowed": False,
        "completion_claim_blocker": "OBJ-008 remains blocked by the installed-skill patch gate.",
        "clause_count": len(clauses),
        "objective_clauses": clauses,
        "gate_state": gate_state,
        "gate_preflight_state": readiness_audit.get("gate_preflight_state", {}),
        "audit_policy": {
            "treat_missing_evidence_as_incomplete": True,
            "do_not_count_patch_queue_as_installed_patch": True,
            "do_not_count_source_notes_as_current_provider_facts": True,
            "do_not_mark_goal_complete_until_every_clause_is_proven_or_unblocked": True,
        },
    }


def build_goal_objective_guide(audit: dict[str, object] | None = None) -> str:
    if audit is None:
        audit = build_goal_objective_audit()
    gate_state = audit.get("gate_state")
    if not isinstance(gate_state, dict):
        gate_state = {}
    missing_independent = _string_list(gate_state.get("missing_independent_outputs"))
    closed_independent = _string_list(gate_state.get("closed_independent_outputs"))
    pending_human = _string_list(gate_state.get("pending_human_decisions"))
    preflight_state = audit.get("gate_preflight_state")
    if not isinstance(preflight_state, dict):
        preflight_state = {}

    lines = [
        "# Skill 目标审计",
        "",
        "tags: #goal-audit #obsidian #skills #zh",
        "",
        "status: goal_objective_audit_v1",
        "",
        "## 用途",
        "",
        "这份说明对应 [[50_Operations/skill-goal-objective-audit.json|Skill Goal Objective Audit]]，用于判断原始目标的每个条款现在有什么证据、证据强度如何、还缺什么。",
        "",
        "当前结论：不能宣布总目标完成，因为 installed skill patch 仍被门禁阻断。",
        "",
        "## 当前门禁",
        "",
        "- `skill_patch_allowed = False`",
        "- `runtime_router_enabled = false`",
        f"- 缺少独立输出：`{', '.join(missing_independent) or '无'}`",
        f"- 已关闭独立输出：`{', '.join(closed_independent) or '无'}`",
        f"- 等待人工决定：`{', '.join(pending_human) or '无'}`",
        "",
        "## 预检状态",
        "",
        f"- `remaining_external_input_count = {preflight_state.get('remaining_external_input_count', '')}`",
        f"- `obsidian_action_packs_ready_for_external_inputs = {str(preflight_state.get('obsidian_action_packs_ready_for_external_inputs')).lower()}`",
        "- 这不等于总目标完成；仍必须补齐剩余人工导演决策并保持 installed skill patch gate。",
        "",
        "## 条款摘要",
        "",
        "| 条款 | 状态 | 证据强度 | 说明 |",
        "| --- | --- | --- | --- |",
    ]

    for clause in audit.get("objective_clauses", []):
        if not isinstance(clause, dict):
            continue
        lines.append(
            f"| `{clause['id']}` | `{clause['status']}` | `{clause['proof_strength']}` | {clause['objective_text_zh']} |"
        )

    lines.extend(
        [
            "",
            "## 使用规则",
            "",
            "- `verified_kb_covered` 表示 Obsidian 知识库层有当前文件证据。",
            "- `verified_kb_covered_patch_blocked` 表示优化建议已经进入队列，但不能当作 installed skill 已修改。",
            "- `blocked` 表示必须先补齐门禁证据，不能用已有文件替代。",
            "- 任何 provider、模型、法律、授权、价格、API 限制的事实，都必须回到 [[50_Operations/source-refresh-log|Source Refresh Log]] 和 [[50_Operations/source-bibliography.json|Source Bibliography]] 做日期检查。",
            "- 专业表演资料进入提示词前，必须经过 [[50_Operations/performance-translation-gate.json|Performance Translation Gate]] 和 [[70_Guides/performance-translation-gate.zh|表演翻译门禁]]，只保留可见行为、目标、障碍和节拍终点，不能把学派术语直接写成空泛情绪词。",
            "",
            "## 不能宣布总目标完成",
            "",
            "只要 `OBJ-008` 仍是 `blocked`，本目标就只能报告为：知识库层已经推进，installed skill patch 未解锁。",
            "",
            "需要继续推进时，优先补齐：`REG-010`, `REG-011`, `REG-012`, `REG-001`, `REG-009`，然后再做最小 patch diff 和重新验证。",
            "",
            "具体闭环顺序见 [[50_Operations/skill-gate-closure-board.json|Skill Gate Closure Board]] 和 [[70_Guides/skill-gate-closure-board.zh|剩余门禁闭环板]]。",
        ]
    )

    return "\n".join(lines) + "\n"


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def read_json(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian Skill goal objective audit."
    )
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated_audit = build_goal_objective_audit()
    generated_guide = build_goal_objective_guide(generated_audit)

    if args.write:
        AUDIT_PATH.write_text(normalized_json(generated_audit), encoding="utf-8")
        GUIDE_PATH.write_text(generated_guide, encoding="utf-8")
        print(f"wrote {AUDIT_PATH.relative_to(KB)}")
        print(f"wrote {GUIDE_PATH.relative_to(KB)}")
        return 0

    if args.check:
        existing_audit = read_json(AUDIT_PATH)
        existing_guide = GUIDE_PATH.read_text(encoding="utf-8")
        failures: list[str] = []
        if existing_audit != generated_audit:
            failures.append("skill goal objective audit is out of date")
        if existing_guide != generated_guide:
            failures.append("skill goal objective audit guide is out of date")
        if failures:
            for failure in failures:
                print(failure)
            print("run: python3 scripts/generate_obsidian_skill_goal_objective_audit.py --write")
            return 1
        print(f"skill goal objective audit ok: {generated_audit['clause_count']} clauses")
        return 0

    print(normalized_json(generated_audit), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
