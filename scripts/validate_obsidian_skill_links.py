from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB


LINK_REPORT_PATH = KB / "50_Operations" / "skill-link-report.json"

REQUIRED_SOURCE_FILES = {
    "README.md",
    "00_Index.md",
    "20_Source_Registry/source-registry.md",
    "50_Operations/skill-knowledge-coverage-matrix.md",
}

REQUIRED_TARGETS = {
    "10_Skills/cinematic-director-skill-object.md",
    "20_Source_Registry/seedance-2.0-import.md",
    "30_Production_Frameworks/motion-previs-gate.md",
    "50_Operations/source-bibliography.json",
    "50_Operations/source-currentness-registry.json",
    "50_Operations/craft-term-registry.json",
    "50_Operations/source-claim-registry.json",
    "50_Operations/source-claim-routing-fixtures.json",
    "50_Operations/skill-evaluation-scenarios.json",
    "50_Operations/skill-optimization-registry.json",
}


def main() -> int:
    if not LINK_REPORT_PATH.is_file():
        print(f"missing skill link report: {LINK_REPORT_PATH.relative_to(KB)}")
        return 1

    from generate_obsidian_skill_link_report import build_link_report

    report = json.loads(LINK_REPORT_PATH.read_text(encoding="utf-8"))
    generated = build_link_report()

    failures: list[str] = []
    if report != generated:
        failures.append("skill link report is out of date")

    if report.get("id") != "ai-director-skill-link-report":
        failures.append("link report id mismatch")

    if report.get("unresolved_count") != 0:
        failures.append(f"unresolved links found: {report.get('unresolved_count')}")

    source_files = {link.get("source_path") for link in report.get("links", [])}
    targets = {link.get("resolved_path") for link in report.get("links", [])}

    for source_path in sorted(REQUIRED_SOURCE_FILES - source_files):
        failures.append(f"missing source file in link report: {source_path}")

    for target_path in sorted(REQUIRED_TARGETS - targets):
        failures.append(f"missing required resolved target: {target_path}")

    for link in report.get("links", []):
        if link.get("status") != "resolved":
            failures.append(
                f"{link.get('source_path')}:{link.get('line')}: unresolved link {link.get('raw_target')}"
            )

    if failures:
        for failure in failures:
            print(failure)
        if "skill link report is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_skill_link_report.py --write")
        return 1

    print(f"obsidian skill links ok: {report.get('link_count')} links")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
