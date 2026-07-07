#!/usr/bin/env python3
"""Validate director-goal probes attached to independent agent prompts."""

from __future__ import annotations

import json
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MATRIX_PATH = ROOT / "director-matrices" / "director-goal-matrix.v1.json"
PROBE_PATH = ROOT / "regression" / "director-goal-probes" / "director-goal-probes.v1.json"
TASK_DIR = ROOT / "regression" / "independent-calls"
PROMPT_DIR = ROOT / "regression" / "agent-prompts"
DOC_PATH = ROOT / "docs" / "director-goal-regression-probes-v1.md"

FORBIDDEN_LEAKS = {
    "evaluation_rubric",
    "must_include",
    "must_not_include",
    "expected_failure_signals",
    "primary_forward_test",
    "project_diagnosis_card",
    "forward-tests/",
    "golden-results",
}

REQUIRED_PROBE_KEYS = [
    "probe_id",
    "linked_regression_id",
    "project_id",
    "skill_name",
    "active_layers",
    "required_next_gates",
    "cross_project_patterns",
    "agent_prompt_addition",
    "acceptance_evidence_request",
]


def load_json(path: Path) -> dict:
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def require(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)


def rel(path: Path) -> str:
    return str(path.relative_to(ROOT))


def require_keys(obj: dict, keys: list[str], label: str) -> None:
    missing = [key for key in keys if key not in obj]
    require(not missing, f"{label}: missing keys {missing}")


def load_tasks() -> dict[str, dict]:
    tasks: dict[str, dict] = {}
    for path in sorted(TASK_DIR.glob("REG-*.json")):
        task = load_json(path)
        tasks[task["regression_id"]] = task
    require(tasks, "no independent regression tasks found")
    return tasks


def matrix_indexes(matrix: dict) -> tuple[dict[str, dict], set[str], set[str], set[str]]:
    projects = {project["project_id"]: project for project in matrix["project_goals"]}
    layers = set(matrix["required_layers"])
    skills = set(matrix["skill_role_targets"])
    patterns = {pattern["name"] for pattern in matrix["cross_project_patterns"]}
    return projects, layers, skills, patterns


def project_gate_set(project: dict) -> set[str]:
    return {point["next_gate"] for point in project["analysis_points"]}


def assert_no_leaks(text: str, label: str, forbidden: set[str] = FORBIDDEN_LEAKS) -> None:
    for marker in forbidden:
        require(marker not in text, f"{label}: leaked hidden marker {marker}")


def validate_visible_policy(data: dict) -> set[str]:
    policy = data.get("visible_prompt_policy")
    require(isinstance(policy, dict), "visible_prompt_policy required")
    require(policy.get("required_agent_section_title") == "Director Goal Probe", "wrong required section title")
    required_fields = set(policy.get("required_visible_fields", []))
    for field in ["project_id", "active_layers", "required_next_gates", "skill_owner", "acceptance_evidence"]:
        require(field in required_fields, f"visible policy missing {field}")
    forbidden = set(policy.get("forbidden_leaks", []))
    require(FORBIDDEN_LEAKS.issubset(forbidden), "visible policy forbidden leaks incomplete")
    return forbidden


def validate_prompt_text(prompt_path: Path, prompt_text: str, probe: dict, forbidden: set[str]) -> None:
    label = rel(prompt_path)
    assert_no_leaks(prompt_text, label, forbidden)
    require("## Director Goal Probe" in prompt_text, f"{label}: missing Director Goal Probe section")
    require(f"project_id: {probe['project_id']}" in prompt_text, f"{label}: missing project_id")
    require(f"skill_owner: {probe['skill_name']}" in prompt_text, f"{label}: missing skill_owner")
    for layer in probe["active_layers"]:
        require(layer in prompt_text, f"{label}: missing active layer {layer}")
    for gate in probe["required_next_gates"]:
        require(gate in prompt_text, f"{label}: missing next gate {gate}")
    require("acceptance_evidence:" in prompt_text, f"{label}: missing acceptance evidence request")
    require(probe["agent_prompt_addition"] in prompt_text, f"{label}: missing probe prompt addition")


def validate_probe(
    probe: dict,
    projects: dict[str, dict],
    layers: set[str],
    skills: set[str],
    patterns: set[str],
    tasks: dict[str, dict],
    forbidden: set[str],
) -> dict[str, object]:
    label = probe.get("probe_id", "<missing>")
    require_keys(probe, REQUIRED_PROBE_KEYS, label)
    require(probe["probe_id"].startswith("DGP-"), f"{label}: probe_id must start with DGP-")
    require(probe["project_id"] in projects, f"{label}: unknown project_id {probe['project_id']}")
    require(probe["skill_name"] in skills, f"{label}: unknown skill_name {probe['skill_name']}")

    active_layers = set(probe["active_layers"])
    require(active_layers, f"{label}: active_layers required")
    require(active_layers.issubset(layers), f"{label}: invalid active layers {sorted(active_layers - layers)}")

    gates = set(probe["required_next_gates"])
    require(gates, f"{label}: required_next_gates required")
    project_gates = project_gate_set(projects[probe["project_id"]])
    require(gates.issubset(project_gates), f"{label}: invalid gates {sorted(gates - project_gates)}")

    probe_patterns = set(probe["cross_project_patterns"])
    require(probe_patterns, f"{label}: cross_project_patterns required")
    require(probe_patterns.issubset(patterns), f"{label}: invalid patterns {sorted(probe_patterns - patterns)}")

    for key in ["agent_prompt_addition", "acceptance_evidence_request"]:
        require(isinstance(probe[key], str) and probe[key].strip(), f"{label}: {key} required")
        assert_no_leaks(probe[key], f"{label}.{key}", forbidden)

    linked = probe["linked_regression_id"]
    if linked is not None:
        require(linked in tasks, f"{label}: unknown linked_regression_id {linked}")
        require(tasks[linked]["skill_name"] == probe["skill_name"], f"{label}: linked task skill mismatch")
        prompt_path = PROMPT_DIR / f"{linked}-prompt.md"
        require(prompt_path.exists(), f"{label}: missing exported prompt {rel(prompt_path)}")
        validate_prompt_text(prompt_path, prompt_path.read_text(encoding="utf-8"), probe, forbidden)

    return {
        "project_id": probe["project_id"],
        "skill_name": probe["skill_name"],
        "layers": active_layers,
        "patterns": probe_patterns,
        "linked_regression_id": linked,
    }


def validate_doc() -> None:
    require(DOC_PATH.exists(), f"missing {rel(DOC_PATH)}")
    text = DOC_PATH.read_text(encoding="utf-8")
    for marker in [
        "Director Goal Probe",
        "director-goal-matrix.v1.json",
        "regression/director-goal-probes/director-goal-probes.v1.json",
        "export_independent_agent_prompts.py",
        "validate_director_goal_regression.py",
        "unfinished-short-storyboard",
        "production-asset-system",
    ]:
        require(marker in text, f"{rel(DOC_PATH)}: missing marker {marker}")


def main() -> int:
    require(MATRIX_PATH.exists(), f"missing {rel(MATRIX_PATH)}")
    require(PROBE_PATH.exists(), f"missing {rel(PROBE_PATH)}")
    matrix = load_json(MATRIX_PATH)
    data = load_json(PROBE_PATH)
    require(data["schema_version"] == "ai-video-director-goal-probes-v1", "wrong schema_version")
    require(data["source_matrix"] == rel(MATRIX_PATH), "source_matrix mismatch")
    require((ROOT / data["source_independent_regression_dir"]).exists(), "source regression dir missing")
    forbidden = validate_visible_policy(data)

    projects, layers, skills, patterns = matrix_indexes(matrix)
    tasks = load_tasks()
    probes = data.get("probes")
    require(isinstance(probes, list) and probes, "probes must be non-empty")

    seen_probe_ids: set[str] = set()
    covered_projects: set[str] = set()
    covered_layers: set[str] = set()
    covered_skills: set[str] = set()
    covered_patterns: set[str] = set()
    linked_regression_ids: set[str] = set()
    unlinked_project_ids: set[str] = set()

    for probe in probes:
        require(probe["probe_id"] not in seen_probe_ids, f"duplicate probe_id {probe['probe_id']}")
        seen_probe_ids.add(probe["probe_id"])
        result = validate_probe(probe, projects, layers, skills, patterns, tasks, forbidden)
        covered_projects.add(result["project_id"])
        covered_skills.add(result["skill_name"])
        covered_layers.update(result["layers"])
        covered_patterns.update(result["patterns"])
        linked = result["linked_regression_id"]
        if linked is None:
            unlinked_project_ids.add(result["project_id"])
        else:
            linked_regression_ids.add(linked)

    require(covered_projects == set(projects), f"project coverage mismatch {sorted(covered_projects)}")
    require(covered_layers == layers, f"layer coverage mismatch {sorted(covered_layers)}")
    require(covered_skills == skills, f"skill coverage mismatch {sorted(covered_skills)}")
    require(covered_patterns == patterns, f"pattern coverage mismatch {sorted(covered_patterns)}")
    require(linked_regression_ids == set(tasks), f"linked regression coverage mismatch {sorted(linked_regression_ids)}")
    require(not unlinked_project_ids, f"unexpected matrix-only probes {sorted(unlinked_project_ids)}")
    validate_doc()
    print(f"validated {len(probes)} director-goal probes across {len(covered_projects)} projects")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
