from __future__ import annotations

import argparse
import json
import subprocess
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB, ROOT


INVENTORY_PATH = KB / "50_Operations" / "external-source-inventory.json"

SOURCES = [
    {
        "id": "Emily2040/seedance-2.0",
        "upstream": "https://github.com/Emily2040/seedance-2.0.git",
        "local_cache_path": "external-sources/seedance-2.0",
        "role": "Seedance sequence state, reference workflow, retake protocol, prompt governance",
        "selected_paths": [
            "README.md",
            "SKILL.md",
            "references/api-status.md",
            "references/continuation-handoff.md",
            "references/reference-transfer-contract.md",
            "examples/sequence-airport-arrival/project-state.json",
        ],
        "marker_checks": {
            "README.md": [
                "source-dated platform facts",
                "Native Language Start",
                "accepted generated footage",
                "Current Status Rule",
            ],
            "SKILL.md": [
                "Sequence Gate",
                "Do not write a continuation prompt",
            ],
            "references/continuation-handoff.md": [
                "accepted footage",
                "reserved future beats",
            ],
            "references/reference-transfer-contract.md": [
                "what transfers",
                "must not transfer",
            ],
        },
    },
    {
        "id": "Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases",
        "upstream": "https://github.com/Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases.git",
        "local_cache_path": "external-sources/awesome-blender-seedance-workflow-usecases",
        "role": "Blender motion previs evidence for camera path, timing, blocking, and spatial layout",
        "selected_paths": [
            "README.md",
            "blender-seedance-usecase-curated.json",
            "data/primary-use-case-posts-compact.json",
            "docs/usecase-originality-audit.md",
            "media/case1.mp4",
        ],
        "marker_checks": {
            "README.md": [
                "25 selected Blender + Seedance cases",
                "Blender MCP",
                "reference video",
            ],
            "blender-seedance-usecase-curated.json": [
                "camera control",
                "Agentic Blender MCP",
                "reference video",
            ],
            "docs/usecase-originality-audit.md": [
                "Keep",
                "Blender MCP",
            ],
        },
    },
]


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def git_output(repo: Path, *args: str) -> str:
    result = subprocess.run(
        ["git", "-C", str(repo), *args],
        check=True,
        text=True,
        capture_output=True,
    )
    return result.stdout.strip()


def tracked_files(repo: Path) -> list[str]:
    output = git_output(repo, "ls-files")
    return [line for line in output.splitlines() if line.strip()]


def file_size(repo: Path, path: str) -> int:
    return (repo / path).stat().st_size


def marker_checks(repo: Path, checks: dict[str, list[str]]) -> list[dict[str, object]]:
    results: list[dict[str, object]] = []
    for path, required_markers in checks.items():
        text = (repo / path).read_text(encoding="utf-8")
        missing_markers = [marker for marker in required_markers if marker not in text]
        results.append(
            {
                "path": path,
                "required_markers": required_markers,
                "missing_markers": missing_markers,
                "all_required_markers_present": not missing_markers,
            }
        )
    return results


def build_inventory() -> dict[str, object]:
    sources: list[dict[str, object]] = []
    for source in SOURCES:
        repo = ROOT / source["local_cache_path"]
        files = tracked_files(repo)
        selected_paths = []
        for selected_path in source["selected_paths"]:
            selected_paths.append(
                {
                    "path": selected_path,
                    "size_bytes": file_size(repo, selected_path),
                }
            )
        selected_path_total_size_bytes = sum(
            int(item["size_bytes"]) for item in selected_paths
        )
        origin_url = git_output(repo, "remote", "get-url", "origin")
        worktree_status = git_output(repo, "status", "--short")

        sources.append(
            {
                "id": source["id"],
                "upstream": source["upstream"],
                "local_cache_path": source["local_cache_path"],
                "commit": git_output(repo, "rev-parse", "HEAD"),
                "tracked_file_count": len(files),
                "selected_paths": selected_paths,
                "cache_integrity": {
                    "origin_url": origin_url,
                    "origin_matches_upstream": origin_url == source["upstream"],
                    "worktree_clean": worktree_status == "",
                    "selected_path_count": len(selected_paths),
                    "selected_paths_all_present": all(
                        (repo / str(item["path"])).is_file()
                        for item in selected_paths
                    ),
                    "selected_path_total_size_bytes": selected_path_total_size_bytes,
                },
                "marker_checks": marker_checks(repo, source["marker_checks"]),
                "role": source["role"],
                "commit_policy": "ignored local cache; commit text inventory and derived notes only",
            }
        )

    return {
        "id": "ai-director-external-source-inventory",
        "version": "v1",
        "generated_on": "2026-07-06",
        "source_count": len(sources),
        "sources": sources,
    }


def read_existing_inventory(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian external source inventory."
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Fail if the checked-in external source inventory differs from generated content.",
    )
    parser.add_argument(
        "--write",
        action="store_true",
        help="Rewrite the external source inventory with generated content.",
    )
    args = parser.parse_args()

    generated = build_inventory()

    if args.write:
        INVENTORY_PATH.write_text(normalized_json(generated), encoding="utf-8")
        print(f"wrote {INVENTORY_PATH.relative_to(KB)}")
        return 0

    if args.check:
        existing = read_existing_inventory(INVENTORY_PATH)
        if existing != generated:
            print("external source inventory is out of date")
            print("run: python3 scripts/generate_obsidian_external_source_inventory.py --write")
            return 1
        print(f"external source inventory ok: {generated['source_count']} sources")
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
