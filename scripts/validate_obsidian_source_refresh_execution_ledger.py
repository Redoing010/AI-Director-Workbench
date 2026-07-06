from __future__ import annotations

import importlib
import json

from obsidian_skill_knowledge_base_config import KB, REQUIRED_FILES


PACK_PATH = KB / "50_Operations" / "source-refresh-execution-ledger.json"
GUIDE_PATH = KB / "70_Guides" / "source-refresh-execution-ledger.zh.md"

REQUIRED_SOURCE_IDS = {
    "bytedance-seedance-20-page",
    "emily2040-seedance-20",
    "evolink-blender-seedance-workflow",
    "blender-manual-cameras",
    "blender-manual-keyframes",
    "blender-python-api-camera",
    "no-fakes-act-2025",
    "usco-ai-initiative-page",
    "yale-film-analysis-guide",
    "lee-strasberg-method-acting",
}

REQUIRED_LANES = {
    "volatile_provider_execution",
    "repo_workflow_cache",
    "policy_and_rights_watch",
    "stable_craft_reference",
}

REQUIRED_FORBIDDEN_SHORTCUTS = {
    "no provider fact from stale cache",
    "no repo fact without commit refresh",
    "no rights or likeness claim without dated source",
    "no installed skill patch",
    "no runtime router enablement",
    "no completion claim",
}

REQUIRED_GUIDE_MARKERS = {
    "资料刷新执行台账",
    "Source Refresh Execution Ledger",
    "Do Not Infer",
    "sampled_source_refresh_execution_read_only",
    "skill_patch_allowed = False",
    "runtime_router_enabled = false",
    "completion_claim_allowed = false",
    "ByteDance Seedance 2.0 page",
    "Emily2040/seedance-2.0",
    "Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases",
    "NO FAKES Act of 2025",
    "US Copyright Office AI Initiative",
    "Yale Film Analysis Guide",
    "Lee Strasberg Method Acting",
    "v6.6.0",
    "source-dated platform facts",
    "Native Language Start",
    "accepted generated footage",
    "25 selected Blender + Seedance cases",
    "Blender MCP",
    "curated JSON use-case file",
    "Blender Manual Cameras",
    "Blender Manual Keyframes",
    "Blender Python API Camera",
    "pending live refresh",
    "402 Payment Required",
    "current Codex environment",
}

REQUIRED_BLENDER_OFFICIAL_DOC_IDS = {
    "blender-manual-cameras",
    "blender-manual-keyframes",
    "blender-python-api-camera",
}

REQUIRED_BLENDER_WEB_FAILURE_MARKERS = {
    "402 Payment Required",
    "no page content",
    "current Codex environment",
}

REQUIRED_REPO_PAGE_SIGNALS = {
    "emily2040-seedance-20": {
        "v6.6.0",
        "source-dated platform facts",
        "Native Language Start",
        "accepted generated footage",
        "Current Status Rule",
    },
    "evolink-blender-seedance-workflow": {
        "25 selected Blender + Seedance cases",
        "Blender MCP",
        "curated JSON use-case file",
        "camera control",
        "multi-character blocking",
    },
}


def _string_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str) and item.strip()]


def main() -> int:
    failures: list[str] = []

    if not PACK_PATH.is_file():
        failures.append("missing source refresh execution ledger: 50_Operations/source-refresh-execution-ledger.json")
    if not GUIDE_PATH.is_file():
        failures.append("missing source refresh execution ledger guide: 70_Guides/source-refresh-execution-ledger.zh.md")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    generator = importlib.import_module("generate_obsidian_source_refresh_execution_ledger")
    generated = generator.build_source_refresh_execution_ledger()
    generated_guide = generator.build_guide(generated)

    pack = json.loads(PACK_PATH.read_text(encoding="utf-8"))
    guide_text = GUIDE_PATH.read_text(encoding="utf-8")

    if pack != generated:
        failures.append("source refresh execution ledger is out of date")
    if guide_text != generated_guide:
        failures.append("source refresh execution ledger guide is out of date")

    if pack.get("id") != "ai-director-source-refresh-execution-ledger":
        failures.append("source refresh execution ledger id mismatch")
    if pack.get("status") != "sampled_source_refresh_execution_read_only":
        failures.append("source refresh execution ledger status mismatch")
    if pack.get("checked_on") != "2026-07-06":
        failures.append("checked_on must be 2026-07-06")
    if pack.get("read_only") is not True:
        failures.append("read_only must be true")
    if pack.get("source_refresh_completed_all") is not False:
        failures.append("source_refresh_completed_all must remain false for sampled refresh")
    if pack.get("completion_claim_allowed") is not False:
        failures.append("completion_claim_allowed must remain false")
    if pack.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")
    if pack.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")
    if pack.get("installed_skill_patch_authorized") is not False:
        failures.append("installed_skill_patch_authorized must remain false")

    entries = pack.get("source_checks")
    if not isinstance(entries, list):
        failures.append("source_checks must be a list")
        entries = []
    if len(entries) < len(REQUIRED_SOURCE_IDS):
        failures.append(f"expected at least {len(REQUIRED_SOURCE_IDS)} source checks; got {len(entries)}")

    checked_ids = {str(entry.get("source_id")) for entry in entries if isinstance(entry, dict)}
    for source_id in sorted(REQUIRED_SOURCE_IDS - checked_ids):
        failures.append(f"missing checked source id: {source_id}")

    lane_ids = {str(entry.get("refresh_lane")) for entry in entries if isinstance(entry, dict)}
    for lane_id in sorted(REQUIRED_LANES - lane_ids):
        failures.append(f"missing checked lane: {lane_id}")

    for entry in entries:
        if not isinstance(entry, dict):
            continue
        source_id = str(entry.get("source_id"))
        if entry.get("checked_on") != "2026-07-06":
            failures.append(f"{source_id}: checked_on must be 2026-07-06")
        if not str(entry.get("url", "")).startswith("https://"):
            failures.append(f"{source_id}: url must be https")
        if not str(entry.get("current_observation", "")).strip():
            failures.append(f"{source_id}: current_observation must be non-empty")
        if not str(entry.get("local_use", "")).strip():
            failures.append(f"{source_id}: local_use must be non-empty")
        if not _string_list(entry.get("do_not_infer")):
            failures.append(f"{source_id}: do_not_infer must be non-empty")
        required_signals = REQUIRED_REPO_PAGE_SIGNALS.get(source_id)
        if required_signals:
            observed_signals = set(_string_list(entry.get("repo_page_observed_signals")))
            for marker in sorted(required_signals - observed_signals):
                failures.append(f"{source_id}: missing repo page observed signal: {marker}")
        if source_id in REQUIRED_BLENDER_OFFICIAL_DOC_IDS:
            if entry.get("refresh_lane") != "stable_craft_reference":
                failures.append(f"{source_id}: Blender official docs must be stable_craft_reference")
            if entry.get("web_fetch_status") != "pending_live_refresh":
                failures.append(f"{source_id}: web_fetch_status must be pending_live_refresh")
            if entry.get("web_fetch_attempted_on") != "2026-07-06":
                failures.append(f"{source_id}: web_fetch_attempted_on must be 2026-07-06")
            failure_reason = str(entry.get("web_fetch_failure_reason", ""))
            for marker in sorted(REQUIRED_BLENDER_WEB_FAILURE_MARKERS):
                if marker not in failure_reason:
                    failures.append(
                        f"{source_id}: web_fetch_failure_reason missing marker: {marker}"
                    )
            if "web tool did not return page content" not in str(entry.get("current_observation", "")):
                failures.append(f"{source_id}: current_observation must record blocked web fetch")

    forbidden_shortcuts = set(_string_list(pack.get("forbidden_shortcuts")))
    for marker in sorted(REQUIRED_FORBIDDEN_SHORTCUTS - forbidden_shortcuts):
        failures.append(f"missing forbidden shortcut marker: {marker}")

    for path in [
        "50_Operations/source-refresh-execution-ledger.json",
        "70_Guides/source-refresh-execution-ledger.zh.md",
    ]:
        if path not in REQUIRED_FILES:
            failures.append(f"{path}: not registered in REQUIRED_FILES")

    for marker in REQUIRED_GUIDE_MARKERS:
        if marker not in guide_text:
            failures.append(f"source refresh execution ledger guide missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if (
            "source refresh execution ledger is out of date" in failures
            or "source refresh execution ledger guide is out of date" in failures
        ):
            print("run: python3 scripts/generate_obsidian_source_refresh_execution_ledger.py --write")
        return 1

    print(f"obsidian source refresh execution ledger ok: {len(entries)} checked sources")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
