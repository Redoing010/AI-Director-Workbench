from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import (
    KB,
    generate_skill_object_registry,
)


FIXTURE_PATH = KB / "50_Operations" / "skill-object-routing-fixtures.json"


def main() -> int:
    if not FIXTURE_PATH.is_file():
        print(f"missing skill object routing fixtures: {FIXTURE_PATH.relative_to(KB)}")
        return 1

    from obsidian_skill_knowledge_base_config import rank_skill_object_entries

    fixtures = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
    registry = generate_skill_object_registry()

    failures: list[str] = []
    for fixture in fixtures.get("fixtures", []):
        query = fixture["query"]
        top_n = int(fixture.get("top_n", 2))
        expected_ids = fixture["expected_skill_object_ids"]
        ranked_entries = rank_skill_object_entries(query, registry)[:top_n]
        ranked_ids = [str(entry.get("id")) for entry in ranked_entries]

        for expected_id in expected_ids:
            if expected_id not in ranked_ids:
                failures.append(
                    f"{fixture['id']}: expected {expected_id} in top {top_n}; got {ranked_ids}"
                )

        for entry in ranked_entries:
            app_sync = entry.get("app_sync", {})
            if app_sync.get("expose_to_skill_router") is not False:
                failures.append(f"{fixture['id']}: {entry.get('id')} unexpectedly exposes router")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    print(f"skill object routing fixtures ok: {len(fixtures.get('fixtures', []))} fixtures")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
