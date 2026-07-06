from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB, REQUIRED_FILES


REGISTRY_PATH = KB / "50_Operations" / "source-claim-registry.json"
GUIDE_PATH = KB / "70_Guides" / "source-claim-registry.zh.md"

REQUIRED_CLAIM_IDS = {
    "CLAIM-SEEDANCE-PROVIDER-SURFACE-VOLATILE",
    "CLAIM-SEEDANCE-PAPER-NOT-API-CONTRACT",
    "CLAIM-GITHUB-WORKFLOW-NOT-OFFICIAL-CONTRACT",
    "CLAIM-BLENDER-PREVIS-MOTION-ONLY",
    "CLAIM-BLENDER-OFFICIAL-TOOLING-NOT-PROVIDER-CAPABILITY",
    "CLAIM-FILM-TERMS-NOT-STYLE-RULES",
    "CLAIM-ACTING-TO-VISIBLE-BEHAVIOR",
    "CLAIM-NO-PRIVATE-TRAUMA-PROMPTING",
    "CLAIM-LIGHTING-REQUIRES-MOTIVATED-SOURCE",
    "CLAIM-CONTINUITY-REQUIRES-NAMED-LOCKS",
    "CLAIM-SYNC-ONLY-BLOCKS-MUSIC-AMBIENCE",
    "CLAIM-LOUDNESS-IS-DELIVERY-QC",
    "CLAIM-PRODUCTION-DESIGN-REQUIRES-STATE",
    "CLAIM-COLOR-PIPELINE-NOT-PROMPT-MAGIC",
    "CLAIM-RIGHTS-BEFORE-REFERENCE-ROLES",
    "CLAIM-PROVENANCE-UNKNOWN-BLOCKS-RISKY-USE",
    "CLAIM-OPEN-LICENSE-NEEDS-TERMS",
    "CLAIM-DIGITAL-REPLICA-NEEDS-AUTHORIZATION",
    "CLAIM-RETAKE-ONE-VARIABLE-PRESERVES-CANON",
    "CLAIM-OBSERVED-END-STATE-BEATS-PLAN",
    "CLAIM-SOURCE-REFRESH-BEFORE-PATCH",
    "CLAIM-PENDING-LIVE-REFRESH-NOT-CURRENT-CONTENT",
    "CLAIM-SOURCE-REFRESH-LEDGER-NOT-COMPLETION",
    "CLAIM-ACTION-SAFETY-IS-NOT-PROMPT-PERMISSION",
    "CLAIM-PERFORMANCE-CONSENT-NOT-PROMPT-PERMISSION",
}

REQUIRED_CLAIM_TYPES = {
    "provider_surface",
    "repo_workflow",
    "blender_official_tooling",
    "film_craft",
    "acting_performance",
    "lighting_qc",
    "continuity",
    "sound_delivery",
    "production_design",
    "color_delivery",
    "rights_provenance",
    "retake_governance",
    "patch_gate",
    "stunt_action_safety",
    "performance_consent_safety",
}

TARGET_SKILLS = {
    "dc-master",
    "cinematic-director",
    "cinematic-deoil",
    "yu-seedance-director",
}

REQUIRED_MARKERS = {
    "Do Not Infer",
    "source-dated",
    "prompt_safe_translation",
    "skill_patch_allowed = False",
    "runtime_router_enabled",
    "seedance-2-operator",
}


def _string_list(value: object) -> list[str]:
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str) and item.strip()]


def main() -> int:
    failures: list[str] = []

    if not REGISTRY_PATH.is_file():
        print(f"missing source claim registry: {REGISTRY_PATH.relative_to(KB)}")
        return 1

    if not GUIDE_PATH.is_file():
        print(f"missing source claim registry guide: {GUIDE_PATH.relative_to(KB)}")
        return 1

    from generate_obsidian_source_claim_registry import build_source_claim_registry

    registry = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
    generated = build_source_claim_registry()

    if registry != generated:
        failures.append("source claim registry is out of date")

    if registry.get("id") != "ai-director-source-claim-registry":
        failures.append("source claim registry id mismatch")

    if registry.get("vault_root") != "docs/obsidian-skill-knowledge-base":
        failures.append("vault_root mismatch")

    if registry.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")

    gate_state = registry.get("gate_state")
    if not isinstance(gate_state, dict):
        failures.append("gate_state must be an object")
        gate_state = {}
    if gate_state.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")

    bibliography = json.loads(
        (KB / "50_Operations/source-bibliography.json").read_text(encoding="utf-8")
    )
    bibliography_ids = {
        str(source.get("id"))
        for source in bibliography.get("sources", [])
        if isinstance(source, dict)
    }

    currentness = json.loads(
        (KB / "50_Operations/source-currentness-registry.json").read_text(encoding="utf-8")
    )
    currentness_policy_by_source_id = {
        str(policy.get("source_id")): policy
        for policy in currentness.get("source_policies", [])
        if isinstance(policy, dict)
    }

    craft_terms = json.loads(
        (KB / "50_Operations/craft-term-registry.json").read_text(encoding="utf-8")
    )
    craft_term_ids = {
        str(term.get("id"))
        for term in craft_terms.get("terms", [])
        if isinstance(term, dict)
    }

    claims = registry.get("claims")
    if not isinstance(claims, list):
        failures.append("claims must be a list")
        claims = []

    if registry.get("claim_count") != len(claims):
        failures.append("claim_count must match claims length")
    if len(claims) < 25:
        failures.append("claim_count must be at least 25")

    claim_ids = {
        str(claim.get("id"))
        for claim in claims
        if isinstance(claim, dict)
    }
    for claim_id in sorted(REQUIRED_CLAIM_IDS - claim_ids):
        failures.append(f"missing source claim: {claim_id}")

    claim_types = {
        str(claim.get("claim_type"))
        for claim in claims
        if isinstance(claim, dict)
    }
    for claim_type in sorted(REQUIRED_CLAIM_TYPES - claim_types):
        failures.append(f"missing claim type: {claim_type}")

    covered_skills: set[str] = set()

    for claim in claims:
        if not isinstance(claim, dict):
            failures.append("claim entry must be an object")
            continue

        claim_id = str(claim.get("id", "<unknown>"))
        for field in [
            "id",
            "title",
            "zh_title",
            "claim_type",
            "source_ids",
            "evidence_paths",
            "craft_term_ids",
            "skill_targets",
            "usable_for",
            "not_usable_for",
            "do_not_infer",
            "currentness_requirement",
            "output_guardrail",
            "verification_checks",
        ]:
            if field not in claim:
                failures.append(f"{claim_id}: missing field {field}")

        source_ids = _string_list(claim.get("source_ids"))
        if not source_ids:
            failures.append(f"{claim_id}: source_ids must be non-empty")
        for source_id in source_ids:
            if source_id not in bibliography_ids:
                failures.append(f"{claim_id}: unknown source id {source_id}")
            if source_id not in currentness_policy_by_source_id:
                failures.append(f"{claim_id}: source missing currentness policy {source_id}")

        evidence_paths = _string_list(claim.get("evidence_paths"))
        if not evidence_paths:
            failures.append(f"{claim_id}: evidence_paths must be non-empty")
        for path in evidence_paths:
            if not (KB / path).is_file():
                failures.append(f"{claim_id}: evidence path does not exist: {path}")

        for term_id in _string_list(claim.get("craft_term_ids")):
            if term_id not in craft_term_ids:
                failures.append(f"{claim_id}: unknown craft term id {term_id}")

        skill_targets = set(_string_list(claim.get("skill_targets")))
        if not skill_targets:
            failures.append(f"{claim_id}: skill_targets must be non-empty")
        for skill in sorted(skill_targets - TARGET_SKILLS):
            failures.append(f"{claim_id}: unsupported skill target {skill}")
        covered_skills.update(skill_targets & TARGET_SKILLS)

        for field in ["usable_for", "not_usable_for", "do_not_infer", "verification_checks"]:
            if not _string_list(claim.get(field)):
                failures.append(f"{claim_id}: {field} must be non-empty")

        currentness_requirement = claim.get("currentness_requirement")
        if not isinstance(currentness_requirement, dict):
            failures.append(f"{claim_id}: currentness_requirement must be an object")
            currentness_requirement = {}
        for field in ["source_fact_state", "refresh_lane", "source_gate_route"]:
            value = currentness_requirement.get(field)
            if not isinstance(value, str) or not value.strip():
                failures.append(f"{claim_id}: currentness_requirement.{field} must be non-empty")

        output_guardrail = claim.get("output_guardrail")
        if not isinstance(output_guardrail, dict):
            failures.append(f"{claim_id}: output_guardrail must be an object")
            output_guardrail = {}
        for field in ["require", "forbid", "route"]:
            value = output_guardrail.get(field)
            if not isinstance(value, str) or not value.strip():
                failures.append(f"{claim_id}: output_guardrail.{field} must be non-empty")

    for skill in sorted(TARGET_SKILLS - covered_skills):
        failures.append(f"missing source claim coverage for skill: {skill}")

    serialized = json.dumps(registry, ensure_ascii=False)
    for marker in REQUIRED_MARKERS:
        if marker not in serialized:
            failures.append(f"source claim registry missing marker: {marker}")

    for path in [
        "50_Operations/source-claim-registry.json",
        "70_Guides/source-claim-registry.zh.md",
    ]:
        if path not in REQUIRED_FILES:
            failures.append(f"{path}: not registered in REQUIRED_FILES")

    guide_text = GUIDE_PATH.read_text(encoding="utf-8")
    for marker in [
        "资料声明注册表",
        "Source Claim Registry",
        "source-dated",
        "Do Not Infer",
        "prompt_safe_translation",
        "seedance-2-operator",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
    ]:
        if marker not in guide_text:
            failures.append(f"source claim registry guide missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if "source claim registry is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_source_claim_registry.py --write")
        return 1

    print(f"obsidian source claim registry ok: {registry.get('claim_count')} claims")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
