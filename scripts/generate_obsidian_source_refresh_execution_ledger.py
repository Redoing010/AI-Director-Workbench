from __future__ import annotations

import argparse
import json
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB


PACK_PATH = KB / "50_Operations" / "source-refresh-execution-ledger.json"
GUIDE_PATH = KB / "70_Guides" / "source-refresh-execution-ledger.zh.md"

CHECKED_ON = "2026-07-06"

FORBIDDEN_SHORTCUTS = [
    "no provider fact from stale cache",
    "no repo fact without commit refresh",
    "no rights or likeness claim without dated source",
    "no installed skill patch",
    "no runtime router enablement",
    "no completion claim",
]

BLENDER_WEB_FETCH_FAILURE_REASON = (
    "Live web fetch was attempted in the current Codex environment on 2026-07-06, "
    "but the web tool returned 402 Payment Required and no page content. Keep this "
    "source at pending_live_refresh until documentation content is successfully fetched."
)

SOURCE_CHECKS = [
    {
        "source_id": "bytedance-seedance-20-page",
        "title": "ByteDance Seedance 2.0 page",
        "refresh_lane": "volatile_provider_execution",
        "url": "https://seed.bytedance.com/en/seedance2_0",
        "current_observation": "Official Seed page was reachable and still positions Seedance 2.0 as unified multimodal audio-video generation with text, image, audio, and video inputs plus reference/control claims.",
        "local_use": "Use only as source-dated model positioning and capability vocabulary for the knowledge base; do not treat it as current API, pricing, region, upload, or moderation truth.",
        "do_not_infer": [
            "Do not infer provider API limits, exact model IDs, prices, regions, or upload rules from the marketing page.",
            "Do not convert benchmark or showcase claims into execution guarantees.",
        ],
    },
    {
        "source_id": "emily2040-seedance-20",
        "title": "Emily2040/seedance-2.0",
        "refresh_lane": "repo_workflow_cache",
        "url": "https://github.com/Emily2040/seedance-2.0",
        "current_observation": "GitHub repository page was reachable; the repo remains public on main, exposes docs/examples/references/skills/tests, and its README frames a Seedance skill OS with source-dated platform facts, reference roles, sequence state, CJK entry points, accepted-footage continuation, and retake workflow. The page identifies v6.6.0 as the current README line, but this sampled web check did not replace a full local git fetch.",
        "repo_page_observed_signals": [
            "v6.6.0",
            "source-dated platform facts",
            "Native Language Start",
            "accepted generated footage",
            "Current Status Rule",
        ],
        "local_use": "Use as workflow evidence for Seedance sequence, continuation, reference-role, retake, and prompt-governance patterns only.",
        "do_not_infer": [
            "Do not treat the public repo as official Seedance platform contract.",
            "Do not claim local external-source cache commit freshness without a separate git fetch or explicit cache refresh.",
        ],
    },
    {
        "source_id": "evolink-blender-seedance-workflow",
        "title": "Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases",
        "refresh_lane": "repo_workflow_cache",
        "url": "https://github.com/Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases",
        "current_observation": "GitHub repository page was reachable; the repo remains public on main and presents curated Blender plus Seedance workflow/use-case material with data, docs, images, media, scripts, multilingual README files, and a curated JSON use-case file. The README positions the collection as 25 selected Blender + Seedance cases covering camera control, Blender previs, multi-character blocking, action choreography, Blender MCP, FBX/Mixamo references, and known limitations.",
        "repo_page_observed_signals": [
            "25 selected Blender + Seedance cases",
            "Blender MCP",
            "curated JSON use-case file",
            "camera control",
            "multi-character blocking",
        ],
        "local_use": "Use as motion-previs evidence for camera path, timing, blocking, and spatial layout before AI-video execution.",
        "do_not_infer": [
            "Do not let Blender previs control identity, final lighting, final style, canon state, or protected likeness.",
            "Do not claim repo commit freshness beyond this sampled page check without a full git fetch.",
        ],
    },
    {
        "source_id": "blender-manual-cameras",
        "title": "Blender Manual Cameras",
        "refresh_lane": "stable_craft_reference",
        "url": "https://docs.blender.org/manual/en/latest/render/cameras.html",
        "web_fetch_status": "pending_live_refresh",
        "web_fetch_attempted_on": CHECKED_ON,
        "web_fetch_failure_reason": BLENDER_WEB_FETCH_FAILURE_REASON,
        "current_observation": "Official Blender camera documentation URL is registered in the bibliography, but the current web tool did not return page content for this URL. Treat this as a pending live refresh, not as a current content verification.",
        "local_use": "Use cached official-doc source metadata for camera lens, field of view, safe areas, background image, and composition-guide terminology used by motion-previs shot contracts.",
        "do_not_infer": [
            "Do not infer Seedance provider behavior, final render fidelity, or generated-video adherence from Blender camera controls.",
            "Do not cite current Blender camera UI behavior until live documentation content is refreshed successfully.",
        ],
    },
    {
        "source_id": "blender-manual-keyframes",
        "title": "Blender Manual Keyframes",
        "refresh_lane": "stable_craft_reference",
        "url": "https://docs.blender.org/manual/en/latest/animation/keyframes/index.html",
        "web_fetch_status": "pending_live_refresh",
        "web_fetch_attempted_on": CHECKED_ON,
        "web_fetch_failure_reason": BLENDER_WEB_FETCH_FAILURE_REASON,
        "current_observation": "Official Blender keyframe documentation URL is registered in the bibliography, but the current web tool did not return page content for this URL. Treat this as a pending live refresh, not as a current content verification.",
        "local_use": "Use cached official-doc source metadata for keyframe, interpolation, editing, and keying-set vocabulary used to describe camera/blocking timing evidence.",
        "do_not_infer": [
            "Do not infer character performance quality, Seedance motion compliance, or provider reference-video support from Blender keyframe vocabulary.",
            "Do not cite current Blender keyframe UI behavior until live documentation content is refreshed successfully.",
        ],
    },
    {
        "source_id": "blender-python-api-camera",
        "title": "Blender Python API Camera",
        "refresh_lane": "stable_craft_reference",
        "url": "https://docs.blender.org/api/current/bpy.types.Camera.html",
        "web_fetch_status": "pending_live_refresh",
        "web_fetch_attempted_on": CHECKED_ON,
        "web_fetch_failure_reason": BLENDER_WEB_FETCH_FAILURE_REASON,
        "current_observation": "Official Blender Python API Camera URL is registered in the bibliography, but the current web tool did not return page content for this URL. Treat this as a pending live refresh, not as a current content verification.",
        "local_use": "Use cached official-doc source metadata for Camera data fields such as lens, angle, sensor, depth of field, background images, composition guides, safe areas, and view-frame references.",
        "do_not_infer": [
            "Do not infer that an automated Blender scene or Camera API field guarantees downstream AI-video output behavior.",
            "Do not cite current Blender API fields until live documentation content is refreshed successfully.",
        ],
    },
    {
        "source_id": "no-fakes-act-2025",
        "title": "NO FAKES Act of 2025",
        "refresh_lane": "policy_and_rights_watch",
        "url": "https://www.congress.gov/bill/119th-congress/senate-bill/1367",
        "current_observation": "Congress.gov bill tracker page for S.1367 in the 119th Congress was reachable and remains an official legislative tracking source for the NO FAKES Act of 2025.",
        "local_use": "Use as policy-watch evidence for voice/visual likeness and digital-replica boundary discussions.",
        "do_not_infer": [
            "Do not treat the tracker as enacted law or legal advice.",
            "Do not replace project-specific provenance, authorization, or license review with this policy source.",
        ],
    },
    {
        "source_id": "usco-ai-initiative-page",
        "title": "US Copyright Office AI Initiative",
        "refresh_lane": "policy_and_rights_watch",
        "url": "https://www.copyright.gov/ai/",
        "current_observation": "USCO AI page was reachable and continues to list its AI initiative plus multi-part report sequence covering digital replicas, copyrightability, and generative-AI training.",
        "local_use": "Use as official US copyright policy source hub for AI-generated material, digital replica, training, and copyrightability caveats.",
        "do_not_infer": [
            "Do not treat USCO AI reports as legal advice or global clearance.",
            "Do not infer that any specific user asset, reference, or output is cleared.",
        ],
    },
    {
        "source_id": "yale-film-analysis-guide",
        "title": "Yale Film Analysis Guide",
        "refresh_lane": "stable_craft_reference",
        "url": "https://filmanalysis.yale.edu/",
        "current_observation": "Yale Film Analysis Guide was reachable and still exposes film vocabulary across basic terms, mise-en-scene, cinematography, editing, and sound.",
        "local_use": "Use as stable vocabulary support for shot, mise-en-scene, cinematography, editing, sound, blocking, and analysis terminology.",
        "do_not_infer": [
            "Do not convert film-analysis vocabulary into mandatory style rules.",
            "Do not treat vocabulary pages as provider controls or proof of model behavior.",
        ],
    },
    {
        "source_id": "lee-strasberg-method-acting",
        "title": "Lee Strasberg Method Acting",
        "refresh_lane": "stable_craft_reference",
        "url": "https://strasberg.edu/about/what-is-method-acting/",
        "current_observation": "Lee Strasberg Theatre and Film Institute page was reachable and frames Method Acting as actor training and role preparation aimed at vivid inner life and performances experienced as fresh.",
        "local_use": "Use as acting-lineage support that must be translated into ethical, observable performance microbeats for fictional characters.",
        "do_not_infer": [
            "Do not ask generated prompts to reproduce private trauma, invisible psychology, or actor-training exercises.",
            "Do not treat an acting-school page as a complete actor coaching protocol.",
        ],
    },
]


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def build_source_refresh_execution_ledger() -> dict[str, object]:
    source_checks = [
        {
            "checked_on": CHECKED_ON,
            "source_id": item["source_id"],
            "title": item["title"],
            "refresh_lane": item["refresh_lane"],
            "url": item["url"],
            "current_observation": item["current_observation"],
            "local_use": item["local_use"],
            "do_not_infer": item["do_not_infer"],
            **(
                {"repo_page_observed_signals": item["repo_page_observed_signals"]}
                if "repo_page_observed_signals" in item
                else {}
            ),
            **(
                {"web_fetch_status": item["web_fetch_status"]}
                if "web_fetch_status" in item
                else {}
            ),
            **(
                {"web_fetch_attempted_on": item["web_fetch_attempted_on"]}
                if "web_fetch_attempted_on" in item
                else {}
            ),
            **(
                {"web_fetch_failure_reason": item["web_fetch_failure_reason"]}
                if "web_fetch_failure_reason" in item
                else {}
            ),
        }
        for item in SOURCE_CHECKS
    ]
    checked_lanes = sorted({str(item["refresh_lane"]) for item in SOURCE_CHECKS})

    return {
        "id": "ai-director-source-refresh-execution-ledger",
        "title": "Source Refresh Execution Ledger",
        "version": "v1",
        "checked_on": CHECKED_ON,
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "status": "sampled_source_refresh_execution_read_only",
        "read_only": True,
        "source_refresh_completed_all": False,
        "coverage_scope": "sampled_refresh",
        "completion_claim_allowed": False,
        "skill_patch_allowed": False,
        "runtime_router_enabled": False,
        "installed_skill_patch_authorized": False,
        "gate_markers": [
            "skill_patch_allowed = False",
            "runtime_router_enabled = false",
            "completion_claim_allowed = false",
        ],
        "checked_lane_count": len(checked_lanes),
        "checked_source_count": len(source_checks),
        "checked_lanes": checked_lanes,
        "do_not_infer_boundary": "Do Not Infer provider, runtime, legal, rights, repo-currentness, or craft-authority facts from sampled source notes.",
        "source_checks": source_checks,
        "not_completed_scope": [
            "full 46-source refresh",
            "full external repo git fetch",
            "provider API/model/pricing/upload/region verification",
            "legal clearance for any project-specific reference or output",
            "installed skill patch authorization",
        ],
        "source_paths": [
            "50_Operations/source-refresh-handoff.json",
            "50_Operations/source-refresh-log.md",
            "50_Operations/source-currentness-registry.json",
            "50_Operations/source-bibliography.json",
            "50_Operations/external-source-inventory.json",
            "50_Operations/source-claim-registry.json",
            "50_Operations/source-to-skill-traceability.json",
        ],
        "forbidden_shortcuts": FORBIDDEN_SHORTCUTS,
        "validation_commands": [
            "python3 scripts/generate_obsidian_source_refresh_execution_ledger.py --check",
            "python3 scripts/validate_obsidian_source_refresh_execution_ledger.py",
            "python3 scripts/validate_obsidian_skill_knowledge_base.py",
        ],
    }


def build_guide(pack: dict[str, object] | None = None) -> str:
    if pack is None:
        pack = build_source_refresh_execution_ledger()

    lines = [
        "# Source Refresh Execution Ledger",
        "",
        "tags: #source-refresh #source-currentness #obsidian #skills #zh #read-only",
        "",
        "status: sampled_source_refresh_execution_read_only",
        "",
        "## 资料刷新执行台账",
        "",
        "这份说明对应 [[50_Operations/source-refresh-execution-ledger.json|Source Refresh Execution Ledger]]，记录一次 sampled source refresh 的实际检查证据。它补充 [[50_Operations/source-refresh-handoff.json|Source Refresh Handoff]]，但不代表 46 个来源全部刷新完成。",
        "",
        "## 当前硬约束",
        "",
        "- `skill_patch_allowed = False`",
        "- `runtime_router_enabled = false`",
        "- `completion_claim_allowed = false`",
        "- `source_refresh_completed_all = false`",
        "- `Do Not Infer` provider/runtime/legal/currentness facts from sampled notes.",
        "- 不要 patch installed skills。",
        "",
        "## 已检查 lane",
        "",
        "| lane | checked source count |",
        "| --- | ---: |",
    ]
    lane_counts: dict[str, int] = {}
    for item in pack.get("source_checks", []):
        if not isinstance(item, dict):
            continue
        lane = str(item.get("refresh_lane"))
        lane_counts[lane] = lane_counts.get(lane, 0) + 1
    for lane in pack.get("checked_lanes", []):
        lines.append(f"| `{lane}` | {lane_counts.get(str(lane), 0)} |")

    lines.extend(
        [
            "",
            "## 来源检查",
            "",
            "| source | lane | local use |",
            "| --- | --- | --- |",
        ]
    )
    for item in pack.get("source_checks", []):
        if not isinstance(item, dict):
            continue
        lines.append(
            "| "
            f"[{item.get('title')}]({item.get('url')}) | "
            f"`{item.get('refresh_lane')}` | "
            f"{item.get('local_use')} |"
        )

    lines.extend(
        [
            "",
            "## 网页刷新状态",
            "",
            "| source | web fetch status | attempted on | failure reason | observation |",
            "| --- | --- | --- | --- | --- |",
        ]
    )
    for item in pack.get("source_checks", []):
        if not isinstance(item, dict):
            continue
        status = item.get("web_fetch_status")
        if not status:
            continue
        lines.append(
            "| "
            f"[{item.get('title')}]({item.get('url')}) | "
            f"`{status}` / pending live refresh | "
            f"{item.get('web_fetch_attempted_on', '')} | "
            f"{item.get('web_fetch_failure_reason', '')} | "
            f"{item.get('current_observation')} |"
        )

    lines.extend(
        [
            "",
            "## Repo 页面观察信号",
            "",
            "| repo | observed signals |",
            "| --- | --- |",
        ]
    )
    for item in pack.get("source_checks", []):
        if not isinstance(item, dict):
            continue
        signals = item.get("repo_page_observed_signals")
        if not isinstance(signals, list) or not signals:
            continue
        lines.append(
            "| "
            f"[{item.get('title')}]({item.get('url')}) | "
            f"{', '.join(str(signal) for signal in signals)} |"
        )

    lines.extend(
        [
            "",
            "## 未完成范围",
            "",
        ]
    )
    for item in pack.get("not_completed_scope", []):
        lines.append(f"- {item}")

    lines.extend(
        [
            "",
            "## Do Not Infer",
            "",
        ]
    )
    for shortcut in pack.get("forbidden_shortcuts", []):
        lines.append(f"- {shortcut}")
    lines.extend(
        [
            "- 不要把 sampled source refresh 当成全量刷新完成。",
            "- 不要把 GitHub repo 页面可达性当成官方 provider contract。",
            "- 不要把政策、版权或表演资料当成法律意见或生成许可。",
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
        description="Generate or check the Obsidian source refresh execution ledger."
    )
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    generated = build_source_refresh_execution_ledger()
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
            failures.append("source refresh execution ledger is missing")
        elif json.loads(PACK_PATH.read_text(encoding="utf-8")) != generated:
            failures.append("source refresh execution ledger is out of date")
        if not GUIDE_PATH.exists():
            failures.append("source refresh execution ledger guide is missing")
        elif GUIDE_PATH.read_text(encoding="utf-8") != generated_guide:
            failures.append("source refresh execution ledger guide is out of date")
        if failures:
            for failure in failures:
                print(failure)
            print("run: python3 scripts/generate_obsidian_source_refresh_execution_ledger.py --write")
            return 1
        print(f"source refresh execution ledger ok: {generated['checked_source_count']} checked sources")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
