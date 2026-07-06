from __future__ import annotations

import argparse
import json
from pathlib import Path

from generate_obsidian_source_bibliography import build_bibliography
from obsidian_skill_knowledge_base_config import KB


REGISTRY_PATH = KB / "50_Operations" / "source-currentness-registry.json"
GUIDE_PATH = KB / "70_Guides" / "source-currentness-gate.zh.md"

PROVIDER_SOURCE_IDS = {
    "bytedance-seedance-20-page",
    "runway-model-list",
}

POLICY_CATEGORIES = {
    "legal_policy_watch",
    "copyright_policy",
    "copyright_registration_guidance",
    "open_license_framework",
}

BLENDER_PENDING_LIVE_REFRESH_SOURCE_IDS = {
    "blender-manual-cameras",
    "blender-manual-keyframes",
    "blender-python-api-camera",
}

BLENDER_WEB_FETCH_FAILURE_REASON = (
    "Live web fetch was attempted in the current Codex environment on 2026-07-06, "
    "but the web tool returned 402 Payment Required and no page content. Keep this "
    "source at pending_live_refresh until documentation content is successfully fetched."
)


def refresh_lane_for_source(source: dict[str, object]) -> str:
    category = str(source.get("category", ""))
    if category == "provider_surface":
        return "volatile_provider_execution"
    if category == "github_workflow":
        return "repo_workflow_cache"
    if category in POLICY_CATEGORIES:
        return "policy_and_rights_watch"
    return "stable_craft_reference"


def refresh_policy_for_lane(lane_id: str) -> dict[str, object]:
    if lane_id == "volatile_provider_execution":
        return {
            "max_age_days_for_execution": 1,
            "max_age_days_for_patch": 1,
            "refresh_before_contexts": [
                "active model ID",
                "API payload",
                "price",
                "upload limit",
                "region availability",
                "provider policy",
            ],
            "refresh_evidence_required": [
                "dated source URL",
                "observed provider surface",
                "source-gated execution note",
            ],
        }
    if lane_id == "repo_workflow_cache":
        return {
            "max_age_days_for_execution": 30,
            "max_age_days_for_patch": 7,
            "refresh_before_contexts": [
                "workflow import update",
                "installed skill patch",
                "new Blender/Seedance reference-role claim",
            ],
            "refresh_evidence_required": [
                "git commit hash",
                "local cache path",
                "source-cache policy check",
            ],
        }
    if lane_id == "policy_and_rights_watch":
        return {
            "max_age_days_for_execution": 7,
            "max_age_days_for_patch": 7,
            "refresh_before_contexts": [
                "rights clearance claim",
                "digital replica or likeness claim",
                "AI copyright or registration claim",
                "installed skill patch",
            ],
            "refresh_evidence_required": [
                "official source URL",
                "checked date",
                "not legal advice marker",
                "project-specific authorization record",
            ],
        }
    return {
        "max_age_days_for_execution": 180,
        "max_age_days_for_patch": 30,
        "refresh_before_contexts": [
            "installed skill patch",
            "new source-card claim",
            "project-specific professional-standard claim",
        ],
        "refresh_evidence_required": [
            "dated source URL",
            "source bibliography entry",
            "Do Not Infer boundary",
        ],
    }


def usage_gate_for_source(source: dict[str, object], lane_id: str) -> dict[str, object]:
    source_id = str(source.get("id", ""))
    category = str(source.get("category", ""))

    if source_id in PROVIDER_SOURCE_IDS:
        return {
            "source_gate_route": "seedance-2-operator",
            "blocks_execution_without_refresh": True,
            "blocks_installed_skill_patch_without_refresh": True,
            "allowed_without_refresh": "source-dated model positioning only; no API/runtime/provider claims",
        }

    if lane_id == "repo_workflow_cache":
        return {
            "source_gate_route": "external-source-inventory",
            "blocks_execution_without_refresh": False,
            "blocks_installed_skill_patch_without_refresh": True,
            "allowed_without_refresh": "workflow comparison only; no official platform contract or installed skill behavior claim",
        }

    if lane_id == "policy_and_rights_watch":
        return {
            "source_gate_route": "rights-provenance-review",
            "blocks_execution_without_refresh": True,
            "blocks_installed_skill_patch_without_refresh": True,
            "allowed_without_refresh": "general risk vocabulary only; no legal advice, clearance, or likeness authorization claim",
        }

    if category in {"ai_video_research", "name_collision_watch"}:
        return {
            "source_gate_route": "source-refresh-log",
            "blocks_execution_without_refresh": False,
            "blocks_installed_skill_patch_without_refresh": True,
            "allowed_without_refresh": "research context only; no provider guarantee or product architecture claim",
        }

    return {
        "source_gate_route": "source-refresh-log",
        "blocks_execution_without_refresh": False,
        "blocks_installed_skill_patch_without_refresh": True,
        "allowed_without_refresh": "stable craft vocabulary only; no compliance, certification, or protected-style claim",
    }


def build_source_policy(source: dict[str, object]) -> dict[str, object]:
    lane_id = refresh_lane_for_source(source)
    policy = {
        "source_id": source["id"],
        "title": source["title"],
        "category": source["category"],
        "quality_tier": source["quality_tier"],
        "url": source["url"],
        "checked_on": source["checked_on"],
        "volatility": source["volatility"],
        "refresh_lane": lane_id,
        "usage_gate": usage_gate_for_source(source, lane_id),
        "refresh_policy": refresh_policy_for_lane(lane_id),
        "local_use": source["local_use"],
        "do_not_infer": source["do_not_infer"],
        "supports_notes": source["supports_notes"],
    }
    if str(source["id"]) in BLENDER_PENDING_LIVE_REFRESH_SOURCE_IDS:
        policy.update(
            {
                "web_fetch_status": "pending_live_refresh",
                "web_fetch_attempted_on": "2026-07-06",
                "web_fetch_failure_reason": BLENDER_WEB_FETCH_FAILURE_REASON,
            }
        )
    return policy


def build_refresh_lanes(policies: list[dict[str, object]]) -> list[dict[str, object]]:
    lane_order = [
        "volatile_provider_execution",
        "repo_workflow_cache",
        "policy_and_rights_watch",
        "stable_craft_reference",
    ]
    lane_purposes = {
        "volatile_provider_execution": "Provider/API/model-surface facts that can block execution unless refreshed immediately.",
        "repo_workflow_cache": "Pinned GitHub workflow caches used as evidence, not official platform contracts.",
        "policy_and_rights_watch": "Legal, rights, likeness, copyright, and license sources that require current review before clearance claims.",
        "stable_craft_reference": "Film, acting, color, sound, and AI-video research references that can support vocabulary but still need dated citation for patches.",
    }
    lanes: list[dict[str, object]] = []
    for lane_id in lane_order:
        lane_sources = [
            str(policy["source_id"])
            for policy in policies
            if policy.get("refresh_lane") == lane_id
        ]
        lanes.append(
            {
                "id": lane_id,
                "purpose": lane_purposes[lane_id],
                "source_count": len(lane_sources),
                "source_ids": lane_sources,
                "refresh_policy": refresh_policy_for_lane(lane_id),
            }
        )
    return lanes


def build_currentness_registry() -> dict[str, object]:
    bibliography = build_bibliography()
    sources = bibliography.get("sources", [])
    policies = [
        build_source_policy(source)
        for source in sources
        if isinstance(source, dict)
    ]
    lanes = build_refresh_lanes(policies)

    return {
        "id": "ai-director-source-currentness-registry",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "source_currentness_contract": "source_dated_refresh_gate_v1",
        "source_count": len(policies),
        "refresh_lanes": lanes,
        "source_policies": policies,
        "gate_state": {
            "skill_patch_allowed": False,
            "runtime_router_enabled": False,
            "installed_skill_patch_authorized": False,
            "blocked_by": [
                "skill_patch_allowed = False",
                "REG-010",
                "REG-011",
                "REG-012",
                "REG-001",
                "REG-009",
            ],
        },
        "global_policy": {
            "source_fact_state": "source-dated",
            "do_not_infer": "Do Not Infer volatile provider, legal, rights, API, model, price, region, upload, or policy facts from stale notes.",
            "execution_gate": "Use seedance-2-operator before execution when a task depends on active Seedance/provider surfaces.",
            "patch_gate": "Refresh relevant sources before converting any patch queue item into an installed skill diff.",
            "pending_live_refresh": "When the current web tool did not return page content, only cached official-doc metadata may be used as source-dated vocabulary; do not cite it as current content verification.",
        },
    }


def build_currentness_guide(registry: dict[str, object] | None = None) -> str:
    if registry is None:
        registry = build_currentness_registry()

    lines = [
        "# Source 资料时效性门禁",
        "",
        "tags: #source-currentness #source-gated #obsidian #skills #zh",
        "",
        "status: source_currentness_gate_v1",
        "",
        "## 用途",
        "",
        "这份说明对应 [[50_Operations/source-currentness-registry.json|Source Currentness Registry]]，用于判断外部资料什么时候可以直接作为知识库证据，什么时候必须刷新后才能用于执行、法律/授权判断或 installed skill patch。",
        "",
        "核心规则：资料只能作为 source-dated 证据；任何过期或高波动事实都必须回到原始来源刷新，不能 Do Not Infer。",
        "",
        "## 当前门禁",
        "",
        "- `skill_patch_allowed = False`",
        "- `runtime_router_enabled = false`",
        "- 缺少独立输出：`REG-010`, `REG-011`, `REG-012`",
        "- 等待人工决定：`REG-001`, `REG-009`",
        "",
        "## 刷新 Lane",
        "",
        "| lane | source 数 | 用途 |",
        "| --- | ---: | --- |",
    ]

    for lane in registry.get("refresh_lanes", []):
        if not isinstance(lane, dict):
            continue
        lines.append(
            f"| `{lane['id']}` | {lane['source_count']} | {lane['purpose']} |"
        )

    lines.extend(
        [
            "",
            "## 执行前硬规则",
            "",
            "- 只要任务涉及 active API model ID、价格、上传限制、地区可用性、payload、平台政策，必须先走 source-gated `seedance-2-operator` 检查。",
            "- GitHub workflow repo 只能作为 workflow evidence 或 motion-previs evidence，不能当成官方平台合同。",
            "- 法律、版权、肖像、声音、digital replica、license 只能作为风险词汇和检查入口，不能当成 legal advice 或 clearance。",
            "- 电影学、表演、摄影、剪辑、声音、色彩资料可作为稳定 craft vocabulary，但转成 installed skill patch 前仍要刷新相关来源。",
            "",
            "## Pending Live Refresh",
            "",
            "- `pending_live_refresh` 表示来源 URL 已登记，但 current web tool did not return page content。",
            "- 这类来源只能使用 cached official-doc metadata 作为 source-dated vocabulary，不能引用为 current content verification。",
            "- 需要执行、法律/授权判断、provider/API 参数或 installed skill patch 时，必须重新刷新原始页面。",
            "",
            "| source | attempted on | failure reason |",
            "| --- | --- | --- |",
        ]
    )
    for policy in registry.get("source_policies", []):
        if not isinstance(policy, dict):
            continue
        if policy.get("web_fetch_status") != "pending_live_refresh":
            continue
        lines.append(
            "| "
            f"[{policy.get('title')}]({policy.get('url')}) | "
            f"{policy.get('web_fetch_attempted_on', '')} | "
            f"{policy.get('web_fetch_failure_reason', '')} |"
        )

    return "\n".join(lines) + "\n"


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def read_existing(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check source currentness registry artifacts."
    )
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated_registry = build_currentness_registry()
    generated_guide = build_currentness_guide(generated_registry)

    if args.write:
        REGISTRY_PATH.write_text(normalized_json(generated_registry), encoding="utf-8")
        GUIDE_PATH.write_text(generated_guide, encoding="utf-8")
        print(f"wrote {REGISTRY_PATH.relative_to(KB)}")
        print(f"wrote {GUIDE_PATH.relative_to(KB)}")
        return 0

    if args.check:
        failures: list[str] = []
        if read_existing(REGISTRY_PATH) != generated_registry:
            failures.append("source currentness registry is out of date")
        if GUIDE_PATH.read_text(encoding="utf-8") != generated_guide:
            failures.append("source currentness guide is out of date")
        if failures:
            for failure in failures:
                print(failure)
            print("run: python3 scripts/generate_obsidian_source_currentness_registry.py --write")
            return 1
        print(f"source currentness registry ok: {generated_registry['source_count']} sources")
        return 0

    print(normalized_json(generated_registry), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
