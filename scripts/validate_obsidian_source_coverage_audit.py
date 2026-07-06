from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB


REGISTRY_PATH = KB / "50_Operations" / "source-coverage-audit.json"
GUIDE_PATH = KB / "70_Guides" / "source-coverage-audit.zh.md"

REQUIRED_DOMAIN_IDS = {
    "seedance_provider_and_research",
    "blender_motion_previs_workflow",
    "blender_official_tooling",
    "film_studies_language",
    "directing_and_screenwriting",
    "cinematography",
    "editing_and_script_supervision",
    "blocking_and_staging",
    "sound_design_and_delivery",
    "color_management_and_delivery",
    "production_design_and_costume",
    "professional_acting",
    "performance_consent_safety",
    "rights_provenance_and_authorization",
    "ai_video_research_and_benchmarks",
    "stunt_action_safety",
}

REQUIRED_MARKERS = [
    "资料覆盖审计",
    "Seedance",
    "Blender",
    "Blender 官方工具边界",
    "电影学",
    "专业表演",
    "亲密戏同意边界",
    "rights",
    "动作安全",
    "Do Not Infer",
    "skill_patch_allowed = False",
]


def main() -> int:
    failures: list[str] = []
    if not REGISTRY_PATH.is_file():
        failures.append("missing source coverage audit: 50_Operations/source-coverage-audit.json")
    if not GUIDE_PATH.is_file():
        failures.append("missing source coverage guide: 70_Guides/source-coverage-audit.zh.md")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    registry = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
    guide_text = GUIDE_PATH.read_text(encoding="utf-8")

    if registry.get("id") != "ai-director-source-coverage-audit":
        failures.append("source coverage audit id mismatch")
    if registry.get("coverage_status") != "covered_with_source_dated_gates":
        failures.append("coverage_status must be covered_with_source_dated_gates")
    if registry.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")
    if registry.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")

    domains = registry.get("domains")
    if not isinstance(domains, list) or not domains:
        failures.append("domains must be a non-empty list")
        domains = []

    domain_ids = {str(domain.get("id")) for domain in domains if isinstance(domain, dict)}
    for domain_id in sorted(REQUIRED_DOMAIN_IDS - domain_ids):
        failures.append(f"missing source coverage domain: {domain_id}")

    for domain in domains:
        if not isinstance(domain, dict):
            failures.append("domain entry must be an object")
            continue
        domain_id = str(domain.get("id", "<unknown>"))
        if domain.get("coverage_state") != "covered":
            failures.append(f"{domain_id}: coverage_state must be covered")
        source_ids = domain.get("source_ids")
        if not isinstance(source_ids, list) or not source_ids:
            failures.append(f"{domain_id}: source_ids must be a non-empty list")
        evidence_paths = domain.get("evidence_paths")
        if not isinstance(evidence_paths, list) or not evidence_paths:
            failures.append(f"{domain_id}: evidence_paths must be a non-empty list")
            evidence_paths = []
        for path in evidence_paths:
            if not isinstance(path, str) or not path:
                failures.append(f"{domain_id}: evidence path must be a string")
                continue
            if not (KB / path).is_file():
                failures.append(f"{domain_id}: evidence path does not exist: {path}")
        if "Do Not Infer" not in json.dumps(domain, ensure_ascii=False):
            failures.append(f"{domain_id}: missing Do Not Infer boundary")

    if registry.get("covered_domain_count") != len(REQUIRED_DOMAIN_IDS):
        failures.append("covered_domain_count mismatch")
    if registry.get("missing_domain_count") != 0:
        failures.append("missing_domain_count must be 0")

    for marker in REQUIRED_MARKERS:
        if marker not in guide_text:
            failures.append(f"source coverage guide missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    print(f"obsidian source coverage audit ok: {len(domains)} domains")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
