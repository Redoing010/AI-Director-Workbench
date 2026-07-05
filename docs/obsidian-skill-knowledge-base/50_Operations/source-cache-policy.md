# Source Cache Policy

tags: #operations #source-cache #git

## Current Cache

| path | size observed | commit | purpose |
| --- | --- | --- | --- |
| `external-sources/seedance-2.0` | about 38M | `e5d1a4972eba7d82ccf482970d6ef14083f77a17` | text-heavy Seedance skill/source cache |
| `external-sources/awesome-blender-seedance-workflow-usecases` | about 538M | `11afd4e945fef3a0b368d9c5b5d3756f8f7217c7` | Blender+Seedance case cache with media |

## Policy

Do not blindly commit full external caches.

Recommended commit strategy:

1. Commit `docs/obsidian-skill-knowledge-base/`.
2. Commit validator and design/plan docs.
3. Keep `external-sources/` as a local ignored cache.
4. Commit [[50_Operations/external-source-manifest|External Source Manifest]], [[50_Operations/external-source-inventory.json|External Source Inventory]], and [[50_Operations/source-cache-rebuild|Source Cache Rebuild]] as the durable text-only source record.

## Why

The Blender workflow repo includes media files. It is useful for local visual inspection but too large for casual source commits unless the project explicitly wants vendored evidence.

## Minimal Rebuild Commands

See [[50_Operations/source-cache-rebuild|Source Cache Rebuild]].

## Obsidian Independence

The Obsidian vault should remain useful even if the full media cache is absent. Every source card must include upstream URL, commit, and local path, but not require video media to open.

## Machine-Readable Inventory

Run `python3 scripts/generate_obsidian_external_source_inventory.py --write` after rebuilding or refreshing external caches, then `python3 scripts/validate_obsidian_external_source_inventory.py` before accepting the source record.
