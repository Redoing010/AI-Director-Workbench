from __future__ import annotations

from obsidian_skill_knowledge_base_config import KB


COVERAGE_PATH = KB / "50_Operations" / "skill-knowledge-coverage-matrix.md"

REQUIRED_MARKERS = [
    "## Goal Requirement Matrix",
    "`dc-master`",
    "`cinematic-director`",
    "`cinematic-deoil`",
    "`yu-seedance-director`",
    "Emily2040/seedance-2.0",
    "Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases",
    "film studies",
    "professional acting",
    "source-to-skill trace graph",
    "app_sync",
    "gated invocation packets",
    "Skill App Query Roundtrip Fixtures",
    "Skill Evaluation Scenarios",
    "评估场景",
    "Skill Readiness Audit",
    "Skill Sync Snapshot",
    "Skill App Import Manifest",
    "Skill Goal Objective Audit",
    "Skill Patch Preview Registry",
    "Post-Gate Patch Plan",
    "门禁后最小 patch 计划",
    "current_write_allowed = false",
    "Skill Release Bundle",
    "发布交接包",
    "Independent Missing Output Action Pack",
    "缺失独立输出动作包",
    "Human Decision Action Pack",
    "人工决策动作包",
    "Skill Gate Closure Board",
    "剩余门禁闭环板",
    "Gate Execution Handoff",
    "门禁执行交接包",
    "Source Currentness Registry",
    "资料时效性门禁",
    "Craft Term Registry",
    "prompt-safe translation",
    "Source Claim Registry",
    "source-dated claims",
    "Source Claim Routing",
    "source claim routing fixtures",
    "source-gated",
    "kb_layer_ready_installed_patch_blocked",
    "skill_patch_allowed = False",
    "REG-010",
    "REG-011",
    "REG-012",
    "## Remaining Non-KB Gate",
]

REQUIRED_LINKS = [
    "[[10_Skills/dc-master|dc-master]]",
    "[[10_Skills/cinematic-director|cinematic-director]]",
    "[[10_Skills/cinematic-deoil|cinematic-deoil]]",
    "[[10_Skills/yu-seedance-director|yu-seedance-director]]",
    "[[20_Source_Registry/seedance-2.0-import|Seedance 2.0 Import]]",
    "[[20_Source_Registry/blender-seedance-import|Blender + Seedance Import]]",
    "[[20_Source_Registry/film-studies-core|Film Studies Core]]",
    "[[20_Source_Registry/performance-acting-core|Performance Acting Core]]",
    "[[20_Source_Registry/acting-schools-core|Acting Schools Core]]",
    "[[30_Production_Frameworks/ai-video-os-protocol-map|AI Video OS Protocol Map]]",
    "[[30_Production_Frameworks/motion-previs-gate|Motion Previs Gate]]",
    "[[30_Production_Frameworks/acting-performance-to-prompt-map|Acting Performance To Prompt Map]]",
    "[[30_Production_Frameworks/cinematography-to-prompt-map|Cinematography To Prompt Map]]",
    "[[30_Production_Frameworks/editing-sound-continuity-map|Editing Sound Continuity Map]]",
    "[[30_Production_Frameworks/skill-routing-playbook|Skill Routing Playbook]]",
    "[[40_Patch_Queue/skill-patch-queue|Skill Patch Queue]]",
    "[[50_Operations/obsidian-frontmatter-schema|Obsidian Frontmatter Schema]]",
    "[[50_Operations/skill-knowledge-manifest.json|Skill Knowledge Manifest]]",
    "[[50_Operations/skill-search-index.json|Skill Search Index]]",
    "[[50_Operations/skill-search-fixtures.json|Skill Search Fixtures]]",
    "[[50_Operations/skill-invocation-packets.json|Skill Invocation Packets]]",
    "[[50_Operations/skill-app-query-roundtrip-fixtures.json|Skill App Query Roundtrip Fixtures]]",
    "[[50_Operations/skill-evaluation-scenarios.json|Skill Evaluation Scenarios]]",
    "[[70_Guides/skill-evaluation-scenarios.zh|评估场景]]",
    "[[50_Operations/skill-readiness-audit.json|Skill Readiness Audit]]",
    "[[50_Operations/source-to-skill-traceability.json|Source To Skill Traceability]]",
    "[[50_Operations/skill-sync-snapshot.json|Skill Sync Snapshot]]",
    "[[50_Operations/skill-app-import-manifest.json|Skill App Import Manifest]]",
    "[[50_Operations/skill-goal-objective-audit.json|Skill Goal Objective Audit]]",
    "[[50_Operations/skill-patch-preview-registry.json|Skill Patch Preview Registry]]",
    "[[50_Operations/skill-post-gate-patch-plan.json|Post-Gate Patch Plan]]",
    "[[70_Guides/skill-post-gate-patch-plan.zh|门禁后最小 patch 计划]]",
    "[[50_Operations/skill-release-bundle.json|Skill Release Bundle]]",
    "[[70_Guides/skill-release-bundle.zh|发布交接包]]",
    "[[50_Operations/independent-missing-output-action-pack.json|Independent Missing Output Action Pack]]",
    "[[70_Guides/independent-missing-output-action-pack.zh|缺失独立输出动作包]]",
    "[[50_Operations/human-decision-action-pack.json|Human Decision Action Pack]]",
    "[[70_Guides/human-decision-action-pack.zh|人工决策动作包]]",
    "[[50_Operations/skill-gate-closure-board.json|Skill Gate Closure Board]]",
    "[[70_Guides/skill-gate-closure-board.zh|剩余门禁闭环板]]",
    "[[50_Operations/skill-gate-execution-handoff.json|Gate Execution Handoff]]",
    "[[70_Guides/skill-gate-execution-handoff.zh|门禁执行交接包]]",
    "[[50_Operations/source-currentness-registry.json|Source Currentness Registry]]",
    "[[70_Guides/source-currentness-gate.zh|资料时效性门禁]]",
    "[[50_Operations/craft-term-registry.json|Craft Term Registry]]",
    "[[70_Guides/craft-term-registry.zh|电影/表演术语注册表]]",
    "[[50_Operations/source-claim-registry.json|Source Claim Registry]]",
    "[[70_Guides/source-claim-registry.zh|资料声明注册表]]",
    "[[50_Operations/source-claim-routing-fixtures.json|Source Claim Routing Fixtures]]",
    "[[70_Guides/source-claim-routing.zh|资料声明路由]]",
]


def main() -> int:
    if not COVERAGE_PATH.is_file():
        print(f"missing coverage matrix: {COVERAGE_PATH.relative_to(KB)}")
        return 1

    text = COVERAGE_PATH.read_text(encoding="utf-8")
    failures: list[str] = []
    for marker in REQUIRED_MARKERS:
        if marker not in text:
            failures.append(f"coverage matrix missing marker: {marker}")

    for link in REQUIRED_LINKS:
        if link not in text:
            failures.append(f"coverage matrix missing link: {link}")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    print("obsidian skill goal coverage ok")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
