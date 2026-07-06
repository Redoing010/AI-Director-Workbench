from __future__ import annotations

from obsidian_skill_knowledge_base_config import KB


GUIDE_PATH = KB / "70_Guides" / "skill-operator-guide.zh.md"

REQUIRED_SECTIONS = [
    "# 中文操作指南",
    "## 快速入口",
    "## 选择哪个 Skill",
    "## 调用流程",
    "## 模板和例子",
    "## Source-Gated 事实边界",
    "## 当前门禁",
    "## 验证命令",
]

REQUIRED_TERMS = [
    "dc-master",
    "cinematic-director",
    "cinematic-deoil",
    "yu-seedance-director",
    "Skill Example Library",
    "Skill Template Library",
    "Skill Invocation Packets",
    "Skill App Import Manifest",
    "资料覆盖审计",
    "独立证据门禁",
    "缺失独立输出动作包",
    "人工决策动作包",
    "剩余门禁闭环板",
    "门禁执行交接包",
    "门禁后最小 patch 计划",
    "validate_obsidian_independent_evidence_gate.py",
    "validate_obsidian_independent_missing_output_action_pack.py",
    "validate_obsidian_human_decision_action_pack.py",
    "validate_obsidian_skill_gate_closure_board.py",
    "validate_obsidian_skill_gate_execution_handoff.py",
    "validate_obsidian_skill_post_gate_patch_plan.py",
    "seedance-2-operator",
    "source-gated",
    "skill_patch_allowed = False",
    "runtime_router_enabled = false",
    "REG-010",
    "REG-011",
    "REG-012",
    "REG-001",
    "REG-009",
    "不修改已安装 skill",
    "不写入 canon",
]


def main() -> int:
    if not GUIDE_PATH.is_file():
        print(f"missing skill operator guide: {GUIDE_PATH.relative_to(KB)}")
        return 1

    text = GUIDE_PATH.read_text(encoding="utf-8")
    failures: list[str] = []

    for section in REQUIRED_SECTIONS:
        if section not in text:
            failures.append(f"operator guide missing section: {section}")

    for term in REQUIRED_TERMS:
        if term not in text:
            failures.append(f"operator guide missing term: {term}")

    required_links = [
        "[[10_Skills/dc-master-skill-object",
        "[[10_Skills/cinematic-director-skill-object",
        "[[10_Skills/cinematic-deoil-skill-object",
        "[[10_Skills/yu-seedance-director-skill-object",
        "[[60_Examples/skill-example-library",
        "[[60_Examples/skill-template-library",
        "[[50_Operations/skill-invocation-packets.json",
        "[[50_Operations/skill-app-import-manifest.json",
        "[[70_Guides/source-coverage-audit.zh",
        "[[70_Guides/independent-evidence-gate.zh",
        "[[70_Guides/independent-missing-output-action-pack.zh",
        "[[70_Guides/human-decision-action-pack.zh",
        "[[70_Guides/skill-gate-closure-board.zh",
        "[[70_Guides/skill-gate-execution-handoff.zh",
        "[[70_Guides/skill-post-gate-patch-plan.zh",
        "[[50_Operations/source-refresh-log",
    ]
    for link in required_links:
        if link not in text:
            failures.append(f"operator guide missing link prefix: {link}")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    print("obsidian skill operator guide ok")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
