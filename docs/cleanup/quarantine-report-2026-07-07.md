# Quarantine Report 2026-07-07

created_on: 2026-07-07
status: executed
scope: non-destructive cleanup after AI Director Workbench replan

## 1. Summary

The workspace has been replanned around `AI Director Workbench` and `ShotExecutionPackage`, then cleaned to a reviewable baseline without deleting files.

This report records the actual quarantine execution after:

- `a8fa492c8 docs: replan AI Director Workbench baseline`
- `12ef77978 chore: ignore local cleanup quarantine artifacts`

## 2. Current Git State At Report Time

Observed command:

```bash
git status --short
```

Observed result:

```text
no output
```

Meaning:

- tracked worktree is clean
- untracked files are no longer visible to Git
- product source directories are not dirty
- local backup/quarantine directories are ignored

## 3. Product Source Status

The cleanup did not modify product source:

- `packages/core`: unchanged
- `apps/api`: unchanged
- `apps/web`: unchanged

Observed command:

```bash
git diff --name-only HEAD~2..HEAD -- packages/core apps/api apps/web
```

Observed result:

```text
no output
```

The two committed baseline changes only affected:

- `.gitignore`
- `docs/cleanup/quarantine-plan-2026-07-07.md`
- `docs/superpowers/specs/2026-07-07-ai-director-workbench-replan-design.md`

## 4. Backup Snapshot

Backup files were created under ignored local path:

```text
.cleanup-backups/pre-quarantine-status.txt
.cleanup-backups/pre-quarantine-tracked.diff
.cleanup-backups/pre-quarantine-untracked-files.txt
```

These files are not committed.

Ignore rule:

```gitignore
.cleanup-backups/
```

## 5. Local Quarantine Root

Quarantine root:

```text
.local-quarantine/2026-07-07/
```

Ignore rule:

```gitignore
.local-quarantine/
```

This directory is local-only and should not be committed.

## 6. Quarantined File Counts

Actual quarantined file count:

```text
1016
```

Breakdown:

| Quarantine Group | Files | Meaning |
| --- | ---: | --- |
| `repo-script-candidates` | 329 | scripts not immediately flagged by installed-skill/live-roundtrip scan; still need review before promotion |
| `app-interface` | 262 | generated app-interface exports |
| `generated-runtime` | 177 | generated agent runtime outputs, states, takes, work orders, executions |
| `needs-human-review` | 117 | docs, KB entry, app/agent examples and prototype requiring human review |
| `high-risk-scripts` | 105 | untracked scripts matching installed-skill/local-root/live-roundtrip/copy risk |
| `skill-upgrade-candidates` | 25 | candidate installed-skill patch trees |
| `duplicate-or-temp` | 1 | suspected duplicate regression output |

## 7. Quarantined Groups

### 7.1 Generated Runtime

Destination:

```text
.local-quarantine/2026-07-07/generated-runtime/agent-runtime/
```

Moved groups:

- `agent-runtime/generated-artifacts`
- `agent-runtime/generated-states`
- `agent-runtime/generated-takes`
- `agent-runtime/generated-work-orders`
- `agent-runtime/state-updates`
- `agent-runtime/executions`

Reason:

- output artifacts are not source
- bulk generated state blocks review
- keep available for recovery or fixture curation

### 7.2 App Interface Exports

Destination:

```text
.local-quarantine/2026-07-07/app-interface/exports/
```

Moved group:

- `app-interface/exports`

Reason:

- generated snapshots
- not suitable as a product baseline bulk commit

### 7.3 High-Risk Scripts

Destination:

```text
.local-quarantine/2026-07-07/high-risk-scripts/scripts/
```

Moved count:

```text
105
```

Selection:

Only untracked scripts matching one or more of:

- `/Users/yu/.codex/skills`
- `INSTALLED_SKILL_ROOT`
- `allow-installed-write`
- `ack-target-root`
- `skill_patch_live_roundtrip`
- `installed_skill_sync`
- `shutil.copy`
- `copy2(`

Reason:

- these scripts can touch installed skills or local state
- they must be parameterized or kept outside the baseline
- tracked scripts were not moved

### 7.4 Repo Script Candidates

Destination:

```text
.local-quarantine/2026-07-07/repo-script-candidates/scripts/
```

Moved count:

```text
329
```

Reason:

- these scripts did not match the high-risk scan
- they still require review before any promotion
- moving them out makes the repository reviewable now

Promotion criteria:

- no absolute local path
- no installed-skill write behavior
- deterministic input/output
- usable from repo root
- documented command
- clear owner and purpose

### 7.5 Skill Upgrade Candidates

Destination:

```text
.local-quarantine/2026-07-07/skill-upgrade-candidates/skill-upgrades/
```

Moved group:

- `skill-upgrades`

Reason:

- candidate patch trees are not product code
- installed skill patching remains blocked
- the app should not make Skill the product center

### 7.6 Needs Human Review

Destination:

```text
.local-quarantine/2026-07-07/needs-human-review/
```

Moved groups:

- untracked `docs/**` snapshots and current/status files
- `Skill知识库总入口.md`
- `agent-runtime/examples`
- `app-interface/examples`
- `app-interface/prototype`

Reason:

- may contain human-authored knowledge or useful historical context
- should not be deleted or bulk-committed
- should be reviewed against the new `AI Director Workbench` product boundary

### 7.7 Duplicate Or Temp

Destination:

```text
.local-quarantine/2026-07-07/duplicate-or-temp/regression/independent-results/
```

Moved file:

```text
REG-009-output 2.md
```

Reason:

- suspected duplicate
- retained for recovery rather than deleted

## 8. Restore Procedure

To restore a quarantined file, move it back from `.local-quarantine/2026-07-07/` to its original path.

Example:

```bash
mkdir -p scripts
mv .local-quarantine/2026-07-07/repo-script-candidates/scripts/<file>.py scripts/<file>.py
```

Before restoring a full group:

1. inspect the group
2. restore only selected files
3. run `git status --short`
4. stage only the intended files

Do not restore whole directories in bulk unless the group has been reviewed.

## 9. Forbidden Areas Check

Runtime router:

```text
not enabled by this cleanup
```

Installed skills:

```text
not patched by this cleanup
```

Local Obsidian path:

```text
not introduced into product source by this cleanup
```

Product code:

```text
not modified by this cleanup
```

Generated artifacts:

```text
not committed; moved to ignored local quarantine
```

## 10. Known Caveats

1. The quarantine directory is intentionally local-only.
2. A future branch or machine will not see quarantined files unless they are restored or archived separately.
3. Some quarantined docs may be valuable and should be reviewed before deletion.
4. Some repo-script candidates may be worth promoting later, but they need path and side-effect review first.
5. No full product test suite was run for this report because product source did not change.

## 11. Recommended Review Order

Review in this order:

1. `docs/superpowers/specs/2026-07-07-ai-director-workbench-replan-design.md`
2. `docs/cleanup/quarantine-plan-2026-07-07.md`
3. this report
4. `needs-human-review/docs`
5. `repo-script-candidates/scripts`
6. `high-risk-scripts/scripts`
7. `skill-upgrade-candidates/skill-upgrades`
8. generated runtime and app-interface exports only if a fixture is needed

## 12. Next Gate

Do not start product implementation until the replan spec is reviewed.

After review approval, the next allowed action is to create an implementation plan from the approved spec.

The implementation plan should start with:

1. Phase 0 baseline verification
2. Phase 1 task map
3. Phase 2 execution package runtime closure
4. Phase 3 Prisma/RDS verification
5. Phase 4 live optional model providers
6. Phase 5 deployment acceptance
