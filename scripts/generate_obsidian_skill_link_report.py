from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

from obsidian_skill_knowledge_base_config import KB, REQUIRED_FILES


LINK_REPORT_PATH = KB / "50_Operations" / "skill-link-report.json"
WIKI_LINK_PATTERN = re.compile(r"\[\[([^\]]+)\]\]")
INLINE_CODE_PATTERN = re.compile(r"`[^`]*`")


def normalized_json(data: dict[str, object]) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def strip_code_fences(text: str) -> list[tuple[int, str]]:
    visible_lines: list[tuple[int, str]] = []
    in_fence = False
    for line_number, line in enumerate(text.splitlines(), start=1):
        if line.strip().startswith("```"):
            in_fence = not in_fence
            continue
        if not in_fence:
            visible_lines.append((line_number, line))
    return visible_lines


def split_target(raw_target: str) -> tuple[str, str | None]:
    target = raw_target.split("|", 1)[0].strip()
    if "#" not in target:
        return target, None
    path_part, heading = target.split("#", 1)
    return path_part.strip(), heading.strip() or None


def strip_inline_code(line: str) -> str:
    return INLINE_CODE_PATTERN.sub("", line)


def resolve_target(target: str) -> str | None:
    if not target:
        return None

    candidate = Path(target)
    candidates: list[Path]
    if target.endswith((".md", ".json")):
        candidates = [candidate]
    else:
        candidates = [Path(f"{target}.md")]

    for path in candidates:
        normalized = path.as_posix().lstrip("/")
        if (KB / normalized).is_file():
            return normalized
    return None


def build_links() -> list[dict[str, object]]:
    links: list[dict[str, object]] = []
    for source_path in REQUIRED_FILES:
        if not source_path.endswith(".md"):
            continue

        text = (KB / source_path).read_text(encoding="utf-8")
        for line_number, line in strip_code_fences(text):
            line = strip_inline_code(line)
            for match in WIKI_LINK_PATTERN.finditer(line):
                raw_target = match.group(1).strip()
                target, heading = split_target(raw_target)
                resolved_path = resolve_target(target)
                link: dict[str, object] = {
                    "source_path": source_path,
                    "line": line_number,
                    "raw_target": raw_target,
                    "target": target,
                    "status": "resolved" if resolved_path is not None else "unresolved",
                }
                if heading is not None:
                    link["heading"] = heading
                if resolved_path is not None:
                    link["resolved_path"] = resolved_path
                links.append(link)
    return links


def build_link_report() -> dict[str, object]:
    links = build_links()
    unresolved_links = [link for link in links if link.get("status") != "resolved"]
    unique_sources = sorted({str(link["source_path"]) for link in links})
    unique_targets = sorted(
        {str(link["resolved_path"]) for link in links if "resolved_path" in link}
    )

    return {
        "id": "ai-director-skill-link-report",
        "version": "v1",
        "generated_on": "2026-07-06",
        "vault_root": "docs/obsidian-skill-knowledge-base",
        "link_count": len(links),
        "resolved_count": len(links) - len(unresolved_links),
        "unresolved_count": len(unresolved_links),
        "source_count": len(unique_sources),
        "target_count": len(unique_targets),
        "links": links,
        "unresolved_links": unresolved_links,
    }


def read_existing(path: Path) -> dict[str, object]:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate or check the Obsidian wiki-link report."
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Fail if the checked-in link report differs from generated content.",
    )
    parser.add_argument(
        "--write",
        action="store_true",
        help="Rewrite the wiki-link report with generated content.",
    )
    args = parser.parse_args()

    generated = build_link_report()

    if args.write:
        LINK_REPORT_PATH.write_text(normalized_json(generated), encoding="utf-8")
        print(f"wrote {LINK_REPORT_PATH.relative_to(KB)}")
        return 0

    if args.check:
        existing = read_existing(LINK_REPORT_PATH)
        if existing != generated:
            print("skill link report is out of date")
            print("run: python3 scripts/generate_obsidian_skill_link_report.py --write")
            return 1
        print(
            f"skill link report ok: {generated['resolved_count']}/{generated['link_count']} links"
        )
        return 0

    print(normalized_json(generated), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
