# Quarantine Plan 2026-07-07

created_on: 2026-07-07
status: proposed
scope: untracked artifact isolation before further AI Director Workbench development

## 1. Purpose

The current product source has been stabilized, but the repository still has a large untracked side tree.

This plan separates:

- product source
- planning documents
- human-authored knowledge documents
- repo-only validation scripts
- generated/runtime artifacts
- high-risk local tools
- installed-skill patch candidates

No file should be deleted before backup and confirmation.

## 2. Current Snapshot

Current branch:

```text
codex/skill
```

Current latest observed commit:

```text
757c4416e chore(kb): add independent operator console validators
```

Product code status:

- `packages/core`: clean
- `apps/api`: clean
- `apps/web`: clean
- tracked diff: none

Untracked groups:

| Group | Count | Initial Classification |
| --- | ---: | --- |
| `scripts/` | 434 | mixed; requires split |
| `app-interface/` | 264 | mostly generated exports |
| `agent-runtime/` | 179 | runtime/generated outputs |
| `docs/` | 112 | mixed human docs and status/current snapshots |
| `skill-upgrades/` | 25 | high-risk patch candidates |
| `regression/` duplicate | 1 | likely duplicate, confirm before discard |
| `Skill知识库总入口.md` | 1 | human review required |

High-risk script scan:

```text
117 scripts matched installed-skill, local skill root, live roundtrip, or copy-style risk keywords.
```

These scripts must not be promoted into the product baseline without review.

## 3. Forbidden Actions

Do not:

- run `git clean -fdx`
- delete directories in bulk
- patch `/Users/yu/.codex/skills/*/SKILL.md`
- enable `runtime_router_enabled`
- hardcode local Obsidian paths
- commit generated runtime exports as product source
- mix cleanup commits with product feature commits
- move or delete KB/docs content that may be human-authored without review

## 4. Backup Before Any Cleanup

Before moving or deleting anything, create a local backup manifest:

```bash
mkdir -p .cleanup-backups
git diff --binary > .cleanup-backups/pre-quarantine-tracked.diff
git ls-files --others --exclude-standard > .cleanup-backups/pre-quarantine-untracked-files.txt
git status --short > .cleanup-backups/pre-quarantine-status.txt
```

If `.cleanup-backups/` is not ignored, add this only after confirmation:

```gitignore
.cleanup-backups/
```

Do not commit `.cleanup-backups/`.

## 5. Proposed Quarantine Layout

Use a local-only quarantine directory after confirmation:

```text
.local-quarantine/2026-07-07/
  generated-runtime/
  app-interface-exports/
  high-risk-scripts/
  skill-upgrade-candidates/
  duplicate-or-temp/
  needs-human-review/
```

If `.local-quarantine/` is not ignored, add this only after confirmation:

```gitignore
.local-quarantine/
```

Do not commit `.local-quarantine/`.

## 6. Group Decisions

### 6.1 Product Source

Paths:

- `packages/core`
- `apps/api`
- `apps/web`

Decision:

- keep clean
- do not touch during cleanup

Validation:

```bash
git status --short packages/core apps/api apps/web
```

Expected:

```text
no output
```

### 6.2 Planning Documents To Keep

Paths:

- `docs/superpowers/specs/2026-07-07-ai-director-workbench-replan-design.md`
- `docs/cleanup/quarantine-plan-2026-07-07.md`
- existing `docs/superpowers/specs/2026-07-07-ai-director-workbench-core-design.md`
- existing `docs/superpowers/plans/2026-07-07-ai-director-workbench-core.md`
- existing `docs/superpowers/specs/2026-07-05-ai-director-os-development-manual-design.md`
- existing `docs/superpowers/plans/2026-07-05-ai-director-os-mvp.md`

Decision:

- keep as planning baseline
- commit separately from product code

### 6.3 Obsidian / KB Entry

Paths:

- `Skill知识库总入口.md`
- `docs/superpowers/specs/2026-07-05-skill-knowledge-base-design.md`
- `docs/superpowers/plans/2026-07-05-skill-knowledge-base.md`
- `docs/obsidian-skill-knowledge-base/**`

Decision:

- human review required
- do not delete
- do not move until reviewed
- do not make Obsidian the app UI

Reason:

- these files may contain real knowledge-base work
- some content may include local vault paths and gate states that should not become product runtime assumptions

### 6.4 Runtime Generated Artifacts

Paths:

- `agent-runtime/generated-artifacts/**`
- `agent-runtime/generated-states/**`
- `agent-runtime/generated-takes/**`
- `agent-runtime/generated-work-orders/**`
- `agent-runtime/state-updates/**`
- `agent-runtime/executions/**`

Decision:

- quarantine as `generated-runtime`
- do not commit as source
- keep only small curated fixtures later if tests require them

Reason:

- these are outputs, not source
- they can hide stale state and inflate review surface

### 6.5 App Interface Exports

Paths:

- `app-interface/exports/**`

Decision:

- quarantine as `app-interface-exports`
- do not commit wholesale
- later promote only stable schemas or minimal fixtures if used by tests/docs

Reason:

- exports are generated snapshots
- current count is too large for baseline review

### 6.6 App Interface Prototype / Examples

Paths:

- `app-interface/prototype/**`
- `app-interface/examples/**`

Decision:

- human review required
- may be useful as historical reference
- do not promote to product source without mapping to current `apps/web`

### 6.7 Skill Upgrade Candidates

Paths:

- `skill-upgrades/**`

Decision:

- quarantine as `skill-upgrade-candidates`
- do not commit into product baseline
- do not patch installed skills

Reason:

- these are candidate skill changes
- current gates explicitly keep installed-skill patching blocked

### 6.8 Scripts

Paths:

- `scripts/**`

Decision:

- split into three groups:
  1. repo-only validators/generators
  2. high-risk local/installed-skill tools
  3. obsolete one-off scripts

Promotion criteria for repo-only scripts:

- no absolute `/Users/yu` dependency
- no write to `/Users/yu/.codex/skills`
- no installed skill patch behavior
- no live roundtrip to local-only state
- deterministic input/output
- clear usage string
- covered by a validation command or documented as manual

High-risk indicators:

- `INSTALLED_SKILL_ROOT`
- `/Users/yu/.codex/skills`
- `allow-installed-write`
- `ack-target-root`
- `live_roundtrip`
- `installed_skill_sync`
- `shutil.copy`
- `copy2(`
- scripts named `apply_*` that mutate state
- scripts named `execute_*` that generate runtime outputs

Initial high-risk count:

```text
117
```

Decision for high-risk scripts:

- quarantine
- later either parameterize or keep as local tools outside repo baseline

### 6.9 Status / Current Docs

Paths:

- `docs/*-status-v1.md`
- `docs/*.current.md`
- `docs/*.preview.md`
- `docs/*ledger*.md`
- `docs/*gate*.md`

Decision:

- human review required
- likely not product baseline as a bulk set
- promote only durable protocol docs or release notes

Reason:

- many are process snapshots
- some may contain important decisions
- bulk commit would reintroduce review risk

### 6.10 Duplicate / Temp Regression File

Path:

- `regression/independent-results/REG-009-output 2.md`

Decision:

- likely duplicate or temp file
- backup first
- confirm before discard

## 7. Proposed Execution Order

### Step 1: Snapshot

Create `.cleanup-backups/` manifests.

### Step 2: Ignore Local Cleanup Directories

If missing, propose `.gitignore` additions:

```gitignore
.cleanup-backups/
.local-quarantine/
```

Do not modify `.gitignore` until confirmed.

### Step 3: Quarantine Generated Outputs

After confirmation, move only clearly generated groups:

```text
agent-runtime/generated-*
agent-runtime/state-updates
agent-runtime/executions
app-interface/exports
```

No deletion.

### Step 4: Quarantine High-Risk Scripts

After confirmation, move only scripts matching high-risk criteria into:

```text
.local-quarantine/2026-07-07/high-risk-scripts/
```

No deletion.

### Step 5: Human Review

Review:

- KB entry files
- status/current docs
- app-interface examples/prototype
- repo-only script candidates
- skill-upgrade candidates

### Step 6: Optional Discard

Only after backup and confirmation:

- discard duplicate temp file
- discard obsolete one-off outputs

Use path-by-path deletion only.

## 8. Proposed Commits

### Commit A: Product Replan Docs

Files:

- `docs/superpowers/specs/2026-07-07-ai-director-workbench-replan-design.md`
- `docs/cleanup/quarantine-plan-2026-07-07.md`

Message:

```text
docs: replan AI Director Workbench baseline
```

### Commit B: Cleanup Ignore Rules

Only if confirmed.

Files:

- `.gitignore`

Message:

```text
chore: ignore local cleanup quarantine artifacts
```

### Commit C: Curated Repo-Only Scripts

Only after script review.

Message:

```text
chore: retain repo-only validation scripts
```

### Commit D: Durable Knowledge Docs

Only after human review.

Message:

```text
docs: retain durable director protocol notes
```

Do not combine A-D.

## 9. Validation Commands

Planning-only validation:

```bash
git status --short packages/core apps/api apps/web
git diff --check -- docs/superpowers/specs/2026-07-07-ai-director-workbench-replan-design.md docs/cleanup/quarantine-plan-2026-07-07.md
```

After any actual quarantine movement:

```bash
git status --short packages/core apps/api apps/web
git ls-files --others --exclude-standard | cut -d/ -f1 | sort | uniq -c | sort -nr
```

Before resuming product development:

```bash
pnpm test
pnpm typecheck
pnpm --filter @aidir/core build
pnpm --filter @aidir/api build
pnpm --filter @aidir/web build
pnpm --filter @aidir/web e2e
```

## 10. Human Review Required

| Path | Reason | Suggested Action |
| --- | --- | --- |
| `Skill知识库总入口.md` | Human-facing KB entry with local context | review before commit or move |
| `docs/superpowers/specs/2026-07-05-skill-knowledge-base-design.md` | KB design may be valuable | review separately |
| `docs/superpowers/plans/2026-07-05-skill-knowledge-base.md` | KB implementation plan may be valuable | review separately |
| `docs/*-status-v1.md` | status snapshots may be noisy or useful | sample and classify |
| `docs/*.current.md` | generated/current working notes | review before promotion |
| `app-interface/prototype/**` | may be historical prototype | map to current app before keeping |
| `app-interface/examples/**` | possible fixtures | review before keeping |
| `skill-upgrades/**` | installed skill patch candidates | quarantine; no patch |
| `scripts/apply_*` | state mutation risk | quarantine or parameterize |
| `scripts/execute_*` | runtime output risk | quarantine or parameterize |

## 11. Completion Criteria For Cleanup Phase

The cleanup phase is complete only when:

- product code dirs remain clean
- backup manifests exist
- generated outputs are quarantined or deliberately retained
- high-risk scripts are quarantined or explicitly documented
- KB/docs requiring human review are not deleted
- no installed skill was patched
- runtime router remains disabled
- the repo has a reviewable baseline for the next implementation plan
