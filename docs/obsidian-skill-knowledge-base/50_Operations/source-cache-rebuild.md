# Source Cache Rebuild

tags: #source-cache #rebuild #operations

checked: 2026-07-05

## Purpose

Recreate the local evidence cache from the text-only manifest.

## Rebuild Commands

```bash
mkdir -p external-sources
git clone --depth 1 https://github.com/Emily2040/seedance-2.0.git external-sources/seedance-2.0
git clone --depth 1 https://github.com/Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases.git external-sources/awesome-blender-seedance-workflow-usecases
```

## Verify Commits

```bash
git -C external-sources/seedance-2.0 rev-parse HEAD
git -C external-sources/awesome-blender-seedance-workflow-usecases rev-parse HEAD
```

Expected:

```text
e5d1a4972eba7d82ccf482970d6ef14083f77a17
11afd4e945fef3a0b368d9c5b5d3756f8f7217c7
```

## Verify Size

```bash
du -sh external-sources/seedance-2.0 external-sources/awesome-blender-seedance-workflow-usecases external-sources
```

Observed on 2026-07-05:

```text
38M external-sources/seedance-2.0
538M external-sources/awesome-blender-seedance-workflow-usecases
575M external-sources
```

## Post-Rebuild Checks

Run:

```bash
python3 scripts/generate_obsidian_skill_manifest.py --check
python3 scripts/generate_obsidian_skill_search_index.py --check
python3 scripts/generate_obsidian_external_source_inventory.py --write
python3 scripts/validate_obsidian_external_source_inventory.py
python3 scripts/validate_obsidian_skill_knowledge_base.py
```

The validator checks the durable Obsidian knowledge layer. It does not require the full media cache to be committed.

## Missing Cache Behavior

If `external-sources/` is absent, the Obsidian vault remains valid as long as the manifest and source registry preserve URLs, commits, selected roles, and source boundaries.
