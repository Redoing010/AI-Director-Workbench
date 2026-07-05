# Obsidian Frontmatter Schema

tags: #obsidian #frontmatter #app-sync #schema

status: target_schema_v1

## Purpose

Define the frontmatter shape future notes should use so the Obsidian skill knowledge base can be parsed by an app, agent, or sync job.

Current notes are valid as human-readable Obsidian Markdown. This schema is the target contract for future normalization and app sync.

## Target YAML

```yaml
---
id: "stable-note-id"
name: "Human Skill Or Note Name"
title: "Human Title"
type: "skill_card | skill_object_v1 | source_card | production_framework | patch_queue | operations"
version: "v1"
status: "draft | active | blocked | deprecated"
tags:
  - ai-director-os
  - seedance
owner_skill:
  - cinematic-director
  - yu-seedance-director
source_status: "primary | secondary | local_cache | local_project | mixed"
source_checked: "2026-07-05"
app_sync:
  parse: true
  expose_to_search: true
  expose_to_skill_router: false
  requires_gate: false
related_notes:
  - "20_Source_Registry/source-registry"
---
```

## Required Fields

| field | meaning |
| --- | --- |
| `id` | stable machine key, lowercase kebab-case |
| `name` | human-facing Skill or note name for app display |
| `title` | human-readable note title |
| `type` | note class used by parser and UI |
| `version` | note schema/content version |
| `status` | whether the note is active, draft, blocked, or deprecated |
| `tags` | Obsidian and app search terms |
| `owner_skill` | skill or system layer that owns the concept |
| `source_status` | source confidence class |
| `source_checked` | date for source-sensitive notes |
| `app_sync` | parser/search/router exposure flags |

## Skill Object Extension

When a note represents an app-callable Skill object, use `type: "skill_object_v1"` and add these fields to frontmatter:

```yaml
applicable_input:
  - screenplay_fragment
  - storyboard
  - generated_take_notes
priority: 50
applicable_scenarios:
  - "When a user needs director-level shot diagnosis before prompt writing."
input_requirements:
  required:
    - project_context
    - current_scene_or_shot
  optional:
    - reference_assets
    - prior_clip_state
analysis_method:
  - diagnose dramatic purpose
  - identify visible change
  - assign camera, light, blocking, performance, and sound responsibilities
output_format:
  primary: markdown
  sections:
    - diagnosis
    - shot_contract
    - prompt_or_handoff
prompt_template: "60_Examples/skill-template-library#TPL-CIN-SHOT-CONTRACT"
quality_criteria:
  - one visible change per shot or clip
  - reference roles are explicit
  - source-gated provider facts are not guessed
good_examples:
  - "examples/good/director-shot-contract.md"
bad_examples:
  - "examples/bad/generic-cinematic-prompt.md"
```

These fields are the app-facing bridge from Obsidian into Skill discovery and invocation. They should stay human-editable Markdown/YAML, but their keys and scalar/list shapes should remain machine-readable.

Use [[50_Operations/skill-object-note-template|Skill Object Note Template]] as the concrete copy-ready note skeleton for future `skill_object_v1` entries. The exact skeleton path is `50_Operations/skill-object-note-template.md`.

Use [[60_Examples/skill-template-library|Skill Template Library]] for concrete output templates such as `TPL-CIN-SHOT-CONTRACT`, `TPL-SEE-CURRENT-CLIP`, `TPL-DEOIL-RETAKE-QC`, and `TPL-DC-STORYBOARD-WORKSHOP`. The `prompt_template` field should point to one of those reviewed output templates, not to the note skeleton itself.

Use [[50_Operations/skill-frontmatter-schema.json|Skill Frontmatter Schema]] as the machine-readable version of this contract for app parsing and validation.

## Skill Markdown Body Template

Skill object notes should use this body order after frontmatter:

```markdown
# Skill Name

## Purpose

## When To Use

## Inputs

## Method

## Output Contract

## Quality Criteria

## Good Examples

## Bad Examples

## Source Notes

## App Sync Notes
```

The body is for human review, examples, and rationale. The app should parse frontmatter for routing and use the body for display, retrieval context, and source inspection.

## Parser Boundary

- Treat frontmatter as the machine-readable contract.
- Treat the Markdown body as human-editable evidence and examples.
- Do not infer runtime authorization from `app_sync.expose_to_skill_router`; patch gates still apply.
- Do not import broad source cards as callable Skill objects unless `type: "skill_object_v1"` and `app_sync.expose_to_skill_router: true` are both set.
- Do not execute provider/API claims from this schema. Route volatile execution facts through source-gated runtime checks.

## App Sync Boundary

`app_sync.expose_to_skill_router` should be false for broad reference notes unless the note contains a stable routing rule. Source cards can be searchable without becoming runtime behavior.

## Manifest Maintenance

The checked-in manifest is generated from the shared vault config:

```bash
python3 scripts/generate_obsidian_skill_manifest.py --write
python3 scripts/generate_obsidian_skill_manifest.py --check
python3 scripts/generate_obsidian_skill_search_index.py --write
python3 scripts/generate_obsidian_skill_search_index.py --check
python3 scripts/generate_obsidian_skill_object_registry.py --write
python3 scripts/generate_obsidian_skill_object_registry.py --check
python3 scripts/validate_obsidian_skill_search_fixtures.py
python3 scripts/validate_obsidian_skill_goal_coverage.py
python3 scripts/validate_obsidian_skill_source_refresh.py
python3 scripts/validate_obsidian_skill_app_sync_schema.py
python3 scripts/validate_obsidian_skill_object_registry.py
python3 scripts/validate_obsidian_skill_object_routing_fixtures.py
```

The main validator compares the manifest, search index, and skill object registry against generated content and runs the search fixture, coverage, source-refresh, app-sync schema, registry, and routing fixture suites:

```bash
python3 scripts/validate_obsidian_skill_knowledge_base.py
```

## Migration Rule

Normalize frontmatter only after the current content structure is stable. Do not block knowledge-base growth on full YAML migration.
