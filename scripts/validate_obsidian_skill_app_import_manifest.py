from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB, REQUIRED_FILES


IMPORT_MANIFEST_PATH = KB / "50_Operations" / "skill-app-import-manifest.json"

EXPECTED_STAGE_IDS = [
    "bootstrap",
    "preflight_integrity",
    "core_indexes",
    "source_provenance",
    "skill_objects",
    "retrieval_and_invocation",
    "governance",
]

EXPECTED_REQUIRED_PATHS = {
    "50_Operations/skill-app-import-manifest.json",
    "50_Operations/skill-release-bundle.json",
    "70_Guides/skill-release-bundle.zh.md",
    "50_Operations/skill-knowledge-manifest.json",
    "50_Operations/skill-search-index.json",
    "50_Operations/skill-link-report.json",
    "50_Operations/skill-sync-snapshot.json",
    "50_Operations/external-source-inventory.json",
    "50_Operations/source-bibliography.json",
    "50_Operations/source-coverage-audit.json",
    "70_Guides/source-coverage-audit.zh.md",
    "50_Operations/source-currentness-registry.json",
    "70_Guides/source-currentness-gate.zh.md",
    "50_Operations/craft-term-registry.json",
    "70_Guides/craft-term-registry.zh.md",
    "50_Operations/source-claim-registry.json",
    "70_Guides/source-claim-registry.zh.md",
    "50_Operations/source-to-skill-traceability.json",
    "50_Operations/skill-frontmatter-schema.json",
    "50_Operations/skill-object-registry.json",
    "50_Operations/skill-object-routing-fixtures.json",
    "50_Operations/skill-invocation-packets.json",
    "50_Operations/skill-query-aliases.json",
    "50_Operations/skill-app-query-roundtrip-fixtures.json",
    "50_Operations/skill-evaluation-scenarios.json",
    "70_Guides/skill-evaluation-scenarios.zh.md",
    "50_Operations/source-claim-routing-fixtures.json",
    "70_Guides/source-claim-routing.zh.md",
    "50_Operations/skill-example-registry.json",
    "50_Operations/skill-template-registry.json",
    "60_Examples/skill-example-library.md",
    "60_Examples/skill-template-library.md",
    "50_Operations/skill-optimization-registry.json",
    "50_Operations/skill-patch-preview-registry.json",
    "50_Operations/skill-post-gate-patch-plan.json",
    "50_Operations/independent-evidence-gate.json",
    "50_Operations/independent-missing-output-action-pack.json",
    "50_Operations/human-decision-action-pack.json",
    "50_Operations/skill-gate-closure-board.json",
    "50_Operations/skill-gate-execution-handoff.json",
    "50_Operations/skill-readiness-audit.json",
    "50_Operations/skill-goal-objective-audit.json",
    "50_Operations/skill-app-load-smoke-report.json",
    "70_Guides/independent-evidence-gate.zh.md",
    "70_Guides/independent-missing-output-action-pack.zh.md",
    "70_Guides/human-decision-action-pack.zh.md",
    "70_Guides/skill-gate-closure-board.zh.md",
    "70_Guides/skill-gate-execution-handoff.zh.md",
    "70_Guides/skill-post-gate-patch-plan.zh.md",
    "70_Guides/skill-operator-guide.zh.md",
    "70_Guides/skill-query-aliases.zh.md",
    "70_Guides/skill-goal-objective-audit.zh.md",
}


def main() -> int:
    if not IMPORT_MANIFEST_PATH.is_file():
        print(
            f"missing skill app import manifest: "
            f"{IMPORT_MANIFEST_PATH.relative_to(KB)}"
        )
        return 1

    manifest = json.loads(IMPORT_MANIFEST_PATH.read_text(encoding="utf-8"))
    from generate_obsidian_skill_app_import_manifest import build_app_import_manifest

    generated = build_app_import_manifest()
    failures: list[str] = []

    if manifest != generated:
        failures.append("skill app import manifest is out of date")

    if manifest.get("id") != "ai-director-skill-app-import-manifest":
        failures.append("app import manifest id mismatch")

    if manifest.get("vault_root") != "docs/obsidian-skill-knowledge-base":
        failures.append("vault_root mismatch")

    if manifest.get("app_import_contract") != "ordered_load_plan_v1":
        failures.append("app_import_contract must be ordered_load_plan_v1")

    gate_state = manifest.get("gate_state")
    if not isinstance(gate_state, dict):
        failures.append("gate_state must be an object")
        gate_state = {}

    if gate_state.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")

    if gate_state.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")

    stages = manifest.get("ordered_load_plan")
    if not isinstance(stages, list):
        failures.append("ordered_load_plan must be a list")
        stages = []

    stage_ids = [
        str(stage.get("id"))
        for stage in stages
        if isinstance(stage, dict)
    ]
    if stage_ids != EXPECTED_STAGE_IDS:
        failures.append(f"ordered_load_plan stage order mismatch: {stage_ids}")

    imported_paths: set[str] = set()
    for stage in stages:
        if not isinstance(stage, dict):
            failures.append("ordered_load_plan entries must be objects")
            continue

        for field in ["id", "purpose", "required_paths", "acceptance_checks", "on_failure"]:
            if field not in stage:
                failures.append(f"stage missing field: {field}")

        required_paths = stage.get("required_paths", [])
        if not isinstance(required_paths, list) or not required_paths:
            failures.append(f"{stage.get('id')}: required_paths must be a non-empty list")
            continue

        for path in required_paths:
            if not isinstance(path, str):
                failures.append(f"{stage.get('id')}: required path must be a string")
                continue
            imported_paths.add(path)
            if path not in REQUIRED_FILES:
                failures.append(f"{path}: not registered in REQUIRED_FILES")
            if not (KB / path).is_file():
                failures.append(f"{path}: import path does not exist")

        checks = stage.get("acceptance_checks", [])
        if not isinstance(checks, list) or not checks:
            failures.append(f"{stage.get('id')}: acceptance_checks must be non-empty")

        if stage.get("on_failure") not in {"abort_import", "load_as_read_only"}:
            failures.append(f"{stage.get('id')}: unsupported on_failure policy")

    for path in sorted(EXPECTED_REQUIRED_PATHS - imported_paths):
        failures.append(f"app import manifest missing required path: {path}")

    for marker in [
        "skill_patch_allowed = False",
        "REG-010",
        "REG-011",
        "REG-012",
        "REG-001",
        "REG-009",
    ]:
        if marker not in json.dumps(manifest, ensure_ascii=False):
            failures.append(f"app import manifest missing gate marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if "skill app import manifest is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_skill_app_import_manifest.py --write")
        return 1

    print(f"obsidian skill app import manifest ok: {len(stages)} stages")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
