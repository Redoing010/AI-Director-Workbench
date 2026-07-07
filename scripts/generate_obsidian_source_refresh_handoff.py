from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB


CURRENTNESS_PATH = KB / "50_Operations" / "source-currentness-registry.json"
BIBLIOGRAPHY_PATH = KB / "50_Operations" / "source-bibliography.json"
EXTERNAL_INVENTORY_PATH = KB / "50_Operations" / "external-source-inventory.json"
GOAL_AUDIT_PATH = KB / "50_Operations" / "skill-goal-objective-audit.json"
GATE_HANDOFF_PATH = KB / "50_Operations" / "skill-gate-execution-handoff.json"
PACK_PATH = KB / "50_Operations" / "source-refresh-handoff.json"
GUIDE_PATH = KB / "70_Guides" / "source-refresh-handoff.zh.md"

FORBIDDEN_SHORTCUTS = [
    "no provider fact from stale cache",
    "no repo fact without commit refresh",
    "no rights or likeness claim without dated source",
    "no installed skill patch",
    "no runtime router enablement",
    "no completion claim",
]


def read_json(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def _string_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str) and item.strip()]


def _lane_sources(currentness: dict[str, object], lane_id: str) -> list[str]:
    for lane in currentness.get("refresh_lanes", []):
        if isinstance(lane, dict) and lane.get("id") == lane_id:
            return _string_list(lane.get("source_ids"))
    return []


def _lane_counts(currentness: dict[str, object]) -> dict[str, int]:
    counts: dict[str, int] = {}
    for lane in currentness.get("refresh_lanes", []):
        if not isinstance(lane, dict):
            continue
        lane_id = str(lane.get("id"))
        counts[lane_id] = int(lane.get("source_count", 0))
    return counts


def _queue_item(
    *,
    item_id: str,
    title: str,
    refresh_lane: str | None,
    source_ids: list[str],
    purpose: str,
    operator_action: str,
    source_paths: list[str],
    validation_commands: list[str],
    completion_evidence: list[str],
) -> dict[str, object]:
    return {
        "id": item_id,
        "title": title,
        "refresh_lane": refresh_lane,
        "source_ids": source_ids,
        "purpose": purpose,
        "operator_action": operator_action,
        "source_paths": source_paths,
        "validation_commands": validation_commands,
        "completion_evidence": completion_evidence,
        "writes_allowed_by_handoff": False,
        "forbidden_shortcuts": FORBIDDEN_SHORTCUTS,
    }


def _external_repo_summary(inventory: dict[str, object]) -> list[dict[str, object]]:
    repos: list[dict[str, object]] = []
    for source in inventory.get("sources", []):
        if not isinstance(source, dict):
            continue
        repos.append(
            {
                "id": source.get("id"),
                "upstream": source.get("upstream"),
                "local_cache_path": source.get("local_cache_path"),
                "commit": source.get("commit"),
                "tracked_file_count": source.get("tracked_file_count"),
                "role": source.get("role"),
                "commit_policy": source.get("commit_policy"),
            }
        )
    return repos


def _source_titles_by_id(bibliography: dict[str, object]) -> dict[str, str]:
    titles: dict[str, str] = {}
    for source in bibliography.get("sources", []):
        if not isinstance(source, dict):
            continue
        titles[str(source.get("id"))] = str(source.get("title"))
    return titles


def _lane_title_sample(source_ids: list[str], titles_by_id: dict[str, str]) -> list[str]:
    return [titles_by_id.get(source_id, source_id) for source_id in source_ids[:5]]


def build_source_refresh_handoff() -> dict[str, object]:
    currentness = read_json(CURRENTNESS_PATH)
    bibliography = read_json(BIBLIOGRAPHY_PATH)
    external_inventory = read_json(EXTERNAL_INVENTORY_PATH)
    goal_audit = read_json(GOAL_AUDIT_PATH)
    gate_handoff = read_json(GATE_HANDOFF_PATH)

    lane_counts = _lane_counts(currentness)
    titles_by_id = _source_titles_by_id(bibliography)
    provider_sources = _lane_sources(currentness, "volatile_provider_execution")
    repo_sources = _lane_sources(currentness, "repo_workflow_cache")
    rights_sources = _lane_sources(currentness, "policy_and_rights_watch")
    craft_sources = _lane_sources(currentness, "stable_craft_reference")

    source_paths = [
        "50_Operations/source-currentness-registry.json",
        "70_Guides/source-currentness-gate.zh.md",
        "50_Operations/source-refresh-log.md",
        "50_Operations/source-bibliography.json",
        "50_Operations/external-source-inventory.json",
        "50_Operations/skill-goal-objective-audit.json",
        "50_Operations/skill-gate-execution-handoff.json",
    ]

    refresh_queue = [
        _queue_item(
            item_id="refresh_volatile_provider_execution",
            title="Refresh volatile provider execution surfaces before runtime claims.",
            refresh_lane="volatile_provider_execution",
            source_ids=provider_sources,
            purpose="Recheck provider/API/model/price/upload/region facts before any Seedance or provider execution claim.",
            operator_action="manual_web_or_official_docs_refresh_required",
            source_paths=[
                "50_Operations/source-currentness-registry.json",
                "50_Operations/source-refresh-log.md",
                "70_Guides/source-currentness-gate.zh.md",
            ],
            validation_commands=[
                "python3 scripts/generate_obsidian_source_currentness_registry.py --check",
                "python3 scripts/validate_obsidian_source_currentness_registry.py",
            ],
            completion_evidence=[
                "dated provider source URL is recorded in Source Refresh Log",
                "provider fact remains source-gated with Do Not Infer boundary",
                "seedance-2-operator verifies current execution surface before package claims",
            ],
        ),
        _queue_item(
            item_id="refresh_repo_workflow_cache",
            title="Refresh pinned GitHub workflow caches before import or patch claims.",
            refresh_lane="repo_workflow_cache",
            source_ids=repo_sources,
            purpose="Recheck Emily2040/seedance-2.0 and Evolink Blender+Seedance commits before treating repo notes as current evidence.",
            operator_action="manual_git_fetch_or_network_refresh_required",
            source_paths=[
                "50_Operations/external-source-inventory.json",
                "50_Operations/external-source-manifest.md",
                "50_Operations/source-cache-rebuild.md",
                "20_Source_Registry/seedance-2.0-import.md",
                "20_Source_Registry/blender-seedance-import.md",
            ],
            validation_commands=[
                "python3 scripts/generate_obsidian_external_source_inventory.py --check",
                "python3 scripts/validate_obsidian_external_source_inventory.py",
            ],
            completion_evidence=[
                "external repo upstream URLs and commit hashes are refreshed or explicitly kept",
                "local cache path remains outside normal commits",
                "repo evidence is not treated as official provider contract",
            ],
        ),
        _queue_item(
            item_id="refresh_policy_and_rights_watch",
            title="Refresh rights, likeness, copyright, license, and policy watch sources.",
            refresh_lane="policy_and_rights_watch",
            source_ids=rights_sources,
            purpose="Recheck official or license sources before rights, likeness, copyright, or clearance claims.",
            operator_action="manual_official_policy_refresh_required",
            source_paths=[
                "50_Operations/source-currentness-registry.json",
                "20_Source_Registry/rights-provenance-authorization-core.md",
                "30_Production_Frameworks/rights-clearance-reference-map.md",
                "50_Operations/source-claim-registry.json",
            ],
            validation_commands=[
                "python3 scripts/generate_obsidian_source_claim_registry.py --check",
                "python3 scripts/validate_obsidian_source_claim_registry.py",
                "python3 scripts/generate_obsidian_source_currentness_registry.py --check",
                "python3 scripts/validate_obsidian_source_currentness_registry.py",
            ],
            completion_evidence=[
                "rights and likeness claims remain not legal advice",
                "project-specific authorization is separated from source vocabulary",
                "Do Not Infer boundary remains attached to rights source claims",
            ],
        ),
        _queue_item(
            item_id="refresh_stable_craft_reference",
            title="Refresh stable film, acting, sound, color, and AI-video craft references before skill patches.",
            refresh_lane="stable_craft_reference",
            source_ids=craft_sources,
            purpose="Recheck stable craft sources when they will support installed-skill patch language or new source-card claims.",
            operator_action="manual_reference_spot_check_required",
            source_paths=[
                "50_Operations/source-bibliography.json",
                "50_Operations/craft-term-registry.json",
                "50_Operations/source-to-skill-traceability.json",
                "20_Source_Registry/performance-acting-core.md",
                "20_Source_Registry/film-studies-core.md",
            ],
            validation_commands=[
                "python3 scripts/generate_obsidian_craft_term_registry.py --check",
                "python3 scripts/validate_obsidian_craft_term_registry.py",
                "python3 scripts/generate_obsidian_source_to_skill_traceability.py --check",
                "python3 scripts/validate_obsidian_source_to_skill_traceability.py",
            ],
            completion_evidence=[
                "craft references are source-dated before patch use",
                "film and acting vocabulary remains support evidence, not mandatory style rules",
                "source-to-skill traceability still maps craft evidence to target skills",
            ],
        ),
        _queue_item(
            item_id="regenerate_source_evidence_layer",
            title="Regenerate source evidence artifacts after any refresh.",
            refresh_lane=None,
            source_ids=[],
            purpose="Rebuild currentness, bibliography, coverage, claim, traceability, manifest, search, app import, release, and sync outputs from refreshed source evidence.",
            operator_action="regenerate_read_only_obsidian_source_artifacts",
            source_paths=[
                "50_Operations/source-currentness-registry.json",
                "50_Operations/source-bibliography.json",
                "50_Operations/source-coverage-audit.json",
                "50_Operations/source-claim-registry.json",
                "50_Operations/source-to-skill-traceability.json",
            ],
            validation_commands=[
                "python3 scripts/generate_obsidian_source_bibliography.py --write",
                "python3 scripts/validate_obsidian_source_bibliography.py",
                "python3 scripts/generate_obsidian_source_currentness_registry.py --write",
                "python3 scripts/validate_obsidian_source_currentness_registry.py",
                "python3 scripts/generate_obsidian_source_coverage_audit.py --write",
                "python3 scripts/validate_obsidian_source_coverage_audit.py",
                "python3 scripts/generate_obsidian_source_claim_registry.py --write",
                "python3 scripts/validate_obsidian_source_claim_registry.py",
                "python3 scripts/validate_obsidian_skill_knowledge_base.py",
            ],
            completion_evidence=[
                "source evidence layer is regenerated from refreshed source facts",
                "Obsidian link and search layers are rebuilt after source changes",
                "full KB validator passes before any patch claim",
            ],
        ),
        _queue_item(
            item_id="inspect_patch_gate_after_refresh",
            title="Inspect patch and completion gates after source refresh.",
            refresh_lane=None,
            source_ids=[],
            purpose="Confirm source refresh does not by itself unlock installed skill patching or objective completion.",
            operator_action="read_only_gate_reinspection",
            source_paths=[
                "50_Operations/skill-goal-objective-audit.json",
                "50_Operations/skill-gate-execution-handoff.json",
                "50_Operations/skill-post-gate-patch-plan.json",
            ],
            validation_commands=[
                "python3 scripts/generate_obsidian_skill_goal_objective_audit.py --check",
                "python3 scripts/validate_obsidian_skill_goal_objective_audit.py",
                "python3 scripts/generate_obsidian_skill_gate_execution_handoff.py --check",
                "python3 scripts/validate_obsidian_skill_gate_execution_handoff.py",
                "python3 scripts/generate_obsidian_skill_post_gate_patch_plan.py --check",
                "python3 scripts/validate_obsidian_skill_post_gate_patch_plan.py",
            ],
            completion_evidence=[
                "skill_patch_allowed remains false unless explicit gate artifacts change",
                "completion_claim_allowed remains false while OBJ-008 is blocked",
                "source refresh evidence is separated from independent-output and human-decision gates",
            ],
        ),
    ]

    return {
        "id": "ai-director-source-refresh-handoff",
        "title": "Source Refresh Handoff",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "status": "source_refresh_handoff_read_only",
        "read_only": True,
        "completion_claim_allowed": False,
        "skill_patch_allowed": False,
        "runtime_router_enabled": False,
        "installed_skill_patch_authorized": False,
        "gate_markers": [
            "skill_patch_allowed = False",
            "runtime_router_enabled = false",
            "completion_claim_allowed = false",
        ],
        "overall_goal_status": goal_audit.get("overall_goal_status"),
        "gate_execution_status": gate_handoff.get("status"),
        "source_paths": source_paths,
        "source_summary": {
            "source_count": currentness.get("source_count"),
            "lane_counts": lane_counts,
            "provider_source_titles": _lane_title_sample(provider_sources, titles_by_id),
            "repo_source_titles": _lane_title_sample(repo_sources, titles_by_id),
            "rights_source_titles": _lane_title_sample(rights_sources, titles_by_id),
            "craft_source_title_sample": _lane_title_sample(craft_sources, titles_by_id),
        },
        "external_repo_summary": _external_repo_summary(external_inventory),
        "refresh_queue": refresh_queue,
        "write_policy": {
            "writes_source_refresh_log": False,
            "writes_external_source_cache": False,
            "writes_installed_skills": False,
            "enables_runtime_router": False,
            "writes_completion_claim": False,
        },
        "forbidden_shortcuts": FORBIDDEN_SHORTCUTS,
        "validation_commands": [
            "python3 scripts/generate_obsidian_source_refresh_handoff.py --check",
            "python3 scripts/validate_obsidian_source_refresh_handoff.py",
            "python3 scripts/validate_obsidian_skill_knowledge_base.py",
        ],
    }


def build_guide(pack: dict[str, object] | None = None) -> str:
    if pack is None:
        pack = build_source_refresh_handoff()

    summary = pack.get("source_summary", {})
    lane_counts = summary.get("lane_counts", {}) if isinstance(summary, dict) else {}

    lines = [
        "# Source Refresh Handoff",
        "",
        "tags: #source-refresh #source-currentness #obsidian #skills #zh #read-only",
        "",
        "status: source_refresh_handoff_v1",
        "",
        "## 资料刷新交接包",
        "",
        "这份说明对应 [[50_Operations/source-refresh-handoff.json|Source Refresh Handoff]]，用于把资料时效性门禁、外部 repo 缓存、版权/肖像来源、电影学/表演资料和门禁状态串成一个只读刷新队列。",
        "",
        "它不是 source-refresh-log 的写入许可，不是 external-sources 的下载许可，不是 runtime router，也不是 installed skill patch。",
        "",
        "## 当前硬约束",
        "",
        "- `skill_patch_allowed = False`",
        "- `runtime_router_enabled = false`",
        "- `completion_claim_allowed = false`",
        "- `Do Not Infer` provider/runtime/legal/currentness facts from stale notes.",
        "- 不要 patch installed skills。",
        "",
        "## 刷新 lane",
        "",
        "| lane | count | 用途 |",
        "| --- | ---: | --- |",
    ]
    lane_purpose = {
        "volatile_provider_execution": "供应商/API/model/price/upload/region 等执行事实，执行前必须刷新。",
        "repo_workflow_cache": "Emily2040/seedance-2.0 与 Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases 的 GitHub workflow cache。",
        "policy_and_rights_watch": "版权、肖像、授权、license 与政策来源。",
        "stable_craft_reference": "电影学、专业表演、摄影、声音、色彩与 AI-video 研究参考。",
    }
    for lane_id, purpose in lane_purpose.items():
        count = lane_counts.get(lane_id, 0) if isinstance(lane_counts, dict) else 0
        lines.append(f"| `{lane_id}` | {count} | {purpose} |")

    lines.extend(
        [
            "",
            "## 外部 repo",
            "",
            "| repo | commit policy | role |",
            "| --- | --- | --- |",
        ]
    )
    for repo in pack.get("external_repo_summary", []):
        if not isinstance(repo, dict):
            continue
        lines.append(
            "| "
            f"`{repo.get('id')}` | "
            f"{repo.get('commit_policy')} | "
            f"{repo.get('role')} |"
        )

    lines.extend(
        [
            "",
            "## 刷新队列",
            "",
            "| 顺序 | phase | lane | action |",
            "| --- | --- | --- | --- |",
        ]
    )
    for index, item in enumerate(pack.get("refresh_queue", []), start=1):
        if not isinstance(item, dict):
            continue
        lane = item.get("refresh_lane") or "n/a"
        lines.append(
            "| "
            f"{index} | "
            f"`{item.get('id')}` | "
            f"`{lane}` | "
            f"{item.get('operator_action')} |"
        )

    lines.extend(
        [
            "",
            "## Full Refresh Checklist",
            "",
            "当前执行台账仍是 sampled-only：",
            "",
            "- latest ledger date: `2026-07-06`",
            "- refresh type: `sampled_refresh`",
            "- checked sources: `10`",
            "- checked lanes: `4`",
            "- `source_refresh_completed_all = false`",
            "",
            "完成 full refresh 之前，只能声明资料层有 source-dated coverage，不能声明 provider/API/model/price/upload/region、repo upstream、rights/legal clearance 或 installed skill patch 已经完成刷新。",
            "",
            "### 必须 live official refresh 的项目",
            "",
            "| 项目 | source ids | 完成证据 | 不能声明 |",
            "| --- | --- | --- | --- |",
            "| Seedance / provider execution surface | `bytedance-seedance-20-page`, `runway-model-list` | 官方页面或官方 docs 的 dated URL、当前观察到的 provider surface、source-gated execution note | active model ID、API payload、pricing、upload limits、region availability、provider policy |",
            "| GitHub workflow cache | `emily2040-seedance-20`, `evolink-blender-seedance-workflow` | fresh git fetch 后的 upstream URL、commit hash、local cache path、inventory check | repo cache 是官方平台合同，或未 fetch 就声明 upstream 最新 |",
            "| Rights / policy / license | `no-fakes-act-2025`, `usco-ai-*`, `creative-commons-licenses` | 官方来源 URL、checked date、not legal advice marker、项目级授权记录分离 | 法律意见、真实项目 clearance、肖像/声音/版权已授权 |",
            "| Stable craft references | `stable_craft_reference` lane 的 40 个 source | dated source URL、bibliography entry、Do Not Infer boundary；fetch 失败时记录 pending_live_refresh | 把电影学/表演/Blender/研究资料当 provider execution guarantee |",
            "| Source evidence rebuild | source bibliography/currentness/coverage/claim/traceability/search/manifest/release/snapshot | 对应 generate `--write` 后 validator 全部通过 | sampled refresh 被提升为 full refresh |",
            "| Patch gate reinspection | skill goal objective audit、gate execution handoff、post-gate patch plan | gate board 明确允许之后再进入安装态 patch | source refresh 单独解锁 installed skill patch 或 runtime router |",
            "",
            "### Full refresh 完成前的固定状态",
            "",
            "- `source_refresh_completed_all` 必须保持 `false`。",
            "- `skill_patch_allowed` 必须保持 `False`，除非 gate board 明确允许。",
            "- `runtime_router_enabled` 必须保持 `false`。",
            "- 外部 repo cache 只能作为 workflow evidence，不能作为官方 live refresh。",
            "- sampled source refresh 不能被标记为 full refresh。",
        ]
    )

    lines.extend(
        [
            "",
            "## 禁止捷径",
            "",
            "- 不要从过期 cache 推断 provider fact。",
            "- 不要在没有 commit refresh 的情况下声明 repo fact 当前有效。",
            "- 不要在没有 dated source 的情况下声明 rights / likeness 结论。",
            "- 不要启用 runtime router。",
            "- 不要 patch installed skills。",
            "- 不要宣布目标完成。",
            "",
            "## 验证",
            "",
            "```bash",
        ]
    )
    lines.extend(str(command) for command in pack.get("validation_commands", []))
    lines.extend(["```"])

    return "\n".join(lines) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian source refresh handoff pack."
    )
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated = build_source_refresh_handoff()
    generated_guide = build_guide(generated)

    if args.write:
        PACK_PATH.write_text(normalized_json(generated), encoding="utf-8")
        GUIDE_PATH.write_text(generated_guide, encoding="utf-8")
        print(f"wrote {PACK_PATH.relative_to(KB)}")
        print(f"wrote {GUIDE_PATH.relative_to(KB)}")
        return 0

    if args.check:
        failures: list[str] = []
        if not PACK_PATH.exists():
            failures.append("source refresh handoff is missing")
        elif read_json(PACK_PATH) != generated:
            failures.append("source refresh handoff is out of date")
        if not GUIDE_PATH.exists():
            failures.append("source refresh handoff guide is missing")
        elif GUIDE_PATH.read_text(encoding="utf-8") != generated_guide:
            failures.append("source refresh handoff guide is out of date")
        if failures:
            for failure in failures:
                print(failure)
            print("run: python3 scripts/generate_obsidian_source_refresh_handoff.py --write")
            return 1
        print(f"source refresh handoff ok: {len(generated['refresh_queue'])} phases")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
