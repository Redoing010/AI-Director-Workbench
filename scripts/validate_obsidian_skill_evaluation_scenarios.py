from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB, REQUIRED_FILES


SCENARIOS_PATH = KB / "50_Operations" / "skill-evaluation-scenarios.json"
GUIDE_PATH = KB / "70_Guides" / "skill-evaluation-scenarios.zh.md"

REQUIRED_SCENARIO_IDS = {
    "EVAL-DC-STORYBOARD-WORKSHOP",
    "EVAL-CIN-SHOT-CONTRACT",
    "EVAL-DEOIL-RETAKE-QC",
    "EVAL-SEE-CURRENT-CLIP",
    "EVAL-BLENDER-PREVIS",
    "EVAL-ACTING-MICROBEAT",
    "EVAL-PROVIDER-SOURCE-GATE",
    "EVAL-PENDING-LIVE-REFRESH",
    "EVAL-PATCH-GATE",
}

TARGET_SKILLS = {
    "dc-master",
    "cinematic-director",
    "cinematic-deoil",
    "yu-seedance-director",
}

GATE_MARKERS = {
    "skill_patch_allowed = False",
    "runtime_router_enabled = false",
    "REG-010",
    "REG-011",
    "REG-012",
    "REG-001",
    "REG-009",
}


def main() -> int:
    failures: list[str] = []

    if not SCENARIOS_PATH.is_file():
        print(f"missing skill evaluation scenarios: {SCENARIOS_PATH.relative_to(KB)}")
        return 1

    if not GUIDE_PATH.is_file():
        print(f"missing skill evaluation scenarios guide: {GUIDE_PATH.relative_to(KB)}")
        return 1

    from generate_obsidian_skill_evaluation_scenarios import build_evaluation_scenarios

    scenarios = json.loads(SCENARIOS_PATH.read_text(encoding="utf-8"))
    generated = build_evaluation_scenarios()

    if scenarios != generated:
        failures.append("skill evaluation scenarios are out of date")

    if scenarios.get("id") != "ai-director-skill-evaluation-scenarios":
        failures.append("skill evaluation scenarios id mismatch")

    if scenarios.get("runtime_router_enabled") is not False:
        failures.append("runtime_router_enabled must remain false")

    gate_state = scenarios.get("gate_state")
    if not isinstance(gate_state, dict):
        failures.append("gate_state must be an object")
        gate_state = {}

    if gate_state.get("skill_patch_allowed") is not False:
        failures.append("skill_patch_allowed must remain false")

    invocation_packets = json.loads(
        (KB / "50_Operations/skill-invocation-packets.json").read_text(encoding="utf-8")
    )
    packet_ids = {
        str(packet.get("id"))
        for packet in invocation_packets.get("packets", [])
        if isinstance(packet, dict)
    }

    skill_objects = json.loads(
        (KB / "50_Operations/skill-object-registry.json").read_text(encoding="utf-8")
    )
    skill_object_ids = {
        str(entry.get("id"))
        for entry in skill_objects.get("entries", [])
        if isinstance(entry, dict)
    }

    templates = json.loads(
        (KB / "50_Operations/skill-template-registry.json").read_text(encoding="utf-8")
    )
    template_ids = {
        str(template.get("id"))
        for template in templates.get("templates", [])
        if isinstance(template, dict)
    }

    examples = json.loads(
        (KB / "50_Operations/skill-example-registry.json").read_text(encoding="utf-8")
    )
    example_ids = {
        str(example.get("id"))
        for example in examples.get("examples", [])
        if isinstance(example, dict)
    }

    bibliography = json.loads(
        (KB / "50_Operations/source-bibliography.json").read_text(encoding="utf-8")
    )
    source_ids = {
        str(source.get("id"))
        for source in bibliography.get("sources", [])
        if isinstance(source, dict)
    }

    currentness = json.loads(
        (KB / "50_Operations/source-currentness-registry.json").read_text(encoding="utf-8")
    )
    currentness_source_ids = {
        str(policy.get("source_id"))
        for policy in currentness.get("source_policies", [])
        if isinstance(policy, dict)
    }

    scenario_entries = scenarios.get("scenarios")
    if not isinstance(scenario_entries, list):
        failures.append("scenarios must be a list")
        scenario_entries = []

    scenario_ids = {
        str(scenario.get("id"))
        for scenario in scenario_entries
        if isinstance(scenario, dict)
    }
    for scenario_id in sorted(REQUIRED_SCENARIO_IDS - scenario_ids):
        failures.append(f"missing evaluation scenario: {scenario_id}")

    covered_skills: set[str] = set()
    provider_source_gate_seen = False
    patch_gate_seen = False

    for scenario in scenario_entries:
        if not isinstance(scenario, dict):
            failures.append("scenario entry must be an object")
            continue

        scenario_id = str(scenario.get("id", "<unknown>"))
        primary_skill = str(scenario.get("primary_skill", ""))
        covered_skills.add(primary_skill)

        if primary_skill not in TARGET_SKILLS:
            failures.append(f"{scenario_id}: unsupported primary_skill {primary_skill!r}")

        packet_id = str(scenario.get("invocation_packet_id", ""))
        if packet_id not in packet_ids:
            failures.append(f"{scenario_id}: unknown invocation_packet_id {packet_id!r}")

        for field in [
            "user_task_zh",
            "user_task_en",
            "expected_skill_object_ids",
            "expected_template_ids",
            "expected_example_ids",
            "required_evidence_paths",
            "required_source_ids",
            "acceptance_criteria",
            "rejection_criteria",
            "failure_signals",
            "result_policy",
        ]:
            if field not in scenario:
                failures.append(f"{scenario_id}: missing field {field}")

        for object_id in scenario.get("expected_skill_object_ids", []):
            if str(object_id) not in skill_object_ids:
                failures.append(f"{scenario_id}: unknown skill object id {object_id}")

        for template_id in scenario.get("expected_template_ids", []):
            if str(template_id) not in template_ids:
                failures.append(f"{scenario_id}: unknown template id {template_id}")

        for example_id in scenario.get("expected_example_ids", []):
            if str(example_id) not in example_ids:
                failures.append(f"{scenario_id}: unknown example id {example_id}")

        for source_id in scenario.get("required_source_ids", []):
            if str(source_id) not in source_ids:
                failures.append(f"{scenario_id}: unknown source id {source_id}")
            if str(source_id) not in currentness_source_ids:
                failures.append(f"{scenario_id}: source missing currentness policy {source_id}")

        for path in scenario.get("required_evidence_paths", []):
            if not isinstance(path, str):
                failures.append(f"{scenario_id}: evidence path must be a string")
                continue
            if not (KB / path).is_file():
                failures.append(f"{scenario_id}: evidence path does not exist: {path}")

        result_policy = scenario.get("result_policy")
        if not isinstance(result_policy, dict):
            failures.append(f"{scenario_id}: result_policy must be an object")
            result_policy = {}
        if result_policy.get("runtime_router_enabled") is not False:
            failures.append(f"{scenario_id}: runtime_router_enabled must remain false")
        if result_policy.get("skill_patch_allowed") is not False:
            failures.append(f"{scenario_id}: skill_patch_allowed must remain false")

        if not scenario.get("acceptance_criteria"):
            failures.append(f"{scenario_id}: acceptance_criteria must be non-empty")
        if not scenario.get("rejection_criteria"):
            failures.append(f"{scenario_id}: rejection_criteria must be non-empty")

        if scenario_id == "EVAL-PROVIDER-SOURCE-GATE":
            provider_source_gate_seen = True
            if scenario.get("requires_source_refresh") is not True:
                failures.append(f"{scenario_id}: must require source refresh")
            if scenario.get("source_gate_route") != "seedance-2-operator":
                failures.append(f"{scenario_id}: source_gate_route must be seedance-2-operator")

        if scenario_id == "EVAL-PATCH-GATE":
            patch_gate_seen = True
            if scenario.get("requires_patch_gate") is not True:
                failures.append(f"{scenario_id}: must require patch gate")

        if scenario_id == "EVAL-PENDING-LIVE-REFRESH":
            if scenario.get("requires_source_refresh") is not True:
                failures.append(f"{scenario_id}: must require source refresh")
            if scenario.get("source_gate_route") != "source-refresh-log":
                failures.append(f"{scenario_id}: source_gate_route must be source-refresh-log")
            serialized_scenario = json.dumps(scenario, ensure_ascii=False)
            for marker in [
                "pending_live_refresh",
                "current content verification",
                "source-dated vocabulary",
            ]:
                if marker not in serialized_scenario:
                    failures.append(f"{scenario_id}: missing marker {marker}")

    for skill in sorted(TARGET_SKILLS - covered_skills):
        failures.append(f"missing evaluation coverage for skill: {skill}")

    if not provider_source_gate_seen:
        failures.append("missing provider source gate scenario")
    if not patch_gate_seen:
        failures.append("missing patch gate scenario")

    serialized = json.dumps(scenarios, ensure_ascii=False)
    for marker in GATE_MARKERS:
        if marker not in serialized:
            failures.append(f"skill evaluation scenarios missing gate marker: {marker}")

    for path in [
        "50_Operations/skill-evaluation-scenarios.json",
        "70_Guides/skill-evaluation-scenarios.zh.md",
    ]:
        if path not in REQUIRED_FILES:
            failures.append(f"{path}: not registered in REQUIRED_FILES")

    guide_text = GUIDE_PATH.read_text(encoding="utf-8")
    for marker in [
        "Skill Evaluation Scenarios",
        "评估场景",
        "压力用例",
        "source-gated",
        "seedance-2-operator",
        "skill_patch_allowed = False",
        "runtime_router_enabled = false",
        "REG-010",
        "REG-011",
        "REG-012",
        "REG-001",
        "REG-009",
    ]:
        if marker not in guide_text:
            failures.append(f"skill evaluation scenarios guide missing marker: {marker}")

    if failures:
        for failure in failures:
            print(failure)
        if "skill evaluation scenarios are out of date" in failures:
            print("run: python3 scripts/generate_obsidian_skill_evaluation_scenarios.py --write")
        return 1

    print(f"obsidian skill evaluation scenarios ok: {scenarios.get('scenario_count')} scenarios")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
