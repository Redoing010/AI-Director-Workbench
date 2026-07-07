# External Source Manifest

tags: #source-cache #manifest #external-evidence

checked: 2026-07-05
status: text-only manifest

## Purpose

Keep imported external evidence reproducible without committing the full `external-sources/` cache.

## Sources

| source | upstream | local cache path | commit | observed size | commit policy | local role |
| --- | --- | --- | --- | --- | --- | --- |
| Emily2040/seedance-2.0 | https://github.com/Emily2040/seedance-2.0.git | `external-sources/seedance-2.0` | `e5d1a4972eba7d82ccf482970d6ef14083f77a17` | about 38M | do not vendor full clone unless explicitly requested | sequence state, reference workflow, retake protocol, prompt governance |
| Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases | https://github.com/Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases.git | `external-sources/awesome-blender-seedance-workflow-usecases` | `11afd4e945fef3a0b368d9c5b5d3756f8f7217c7` | about 538M | do not vendor full clone; media-heavy local cache only | Blender motion previs evidence for camera path, timing, blocking, spatial layout |

## Cache Integrity Signals

The generated [[50_Operations/external-source-inventory.json|External Source Inventory]] records per-repo cache integrity, so the Obsidian KB can prove the imported cache is stable without committing the full clones.

| source | origin matches upstream | worktree clean | selected paths present | marker checks pass |
| --- | --- | --- | --- | --- |
| Emily2040/seedance-2.0 | true | true | true | README, SKILL, continuation handoff, and reference-transfer markers present |
| Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases | true | true | true | README, curated JSON, and originality-audit markers present |

## Durable Imported Notes

| note | imports |
| --- | --- |
| [[20_Source_Registry/seedance-2.0-import|Seedance 2.0 Import]] | repo role and boundary |
| [[20_Source_Registry/seedance-reference-index|Seedance Reference Index]] | external reference docs and skill folders mapped to local owners |
| [[20_Source_Registry/blender-seedance-import|Blender + Seedance Import]] | repo role and boundary |
| [[20_Source_Registry/blender-case-index|Blender Case Index]] | curated case map with 25 selected cases |
| [[30_Production_Frameworks/motion-previs-gate|Motion Previs Gate]] | motion reference control and exclusions |
| [[30_Production_Frameworks/reference-role-boundary-matrix|Reference Role Boundary Matrix]] | asset controls and `must_not_control` fields |
| [[50_Operations/external-source-inventory.json|External Source Inventory]] | generated repo commit, tracked file count, selected path, and byte-size inventory |

## Local Cache Rule

The local clone is evidence cache, not source of truth for runtime behavior. Provider/API facts must still be rechecked through active official surfaces before execution.

## Commit Rule

Commit this manifest, [[50_Operations/external-source-inventory.json|External Source Inventory]], and the Obsidian notes. Keep `external-sources/` out of normal commits unless a future decision explicitly vendors selected text-only subsets.
