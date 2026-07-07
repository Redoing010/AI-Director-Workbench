# Forward-Test Index

created_on: 2026-07-01  
validator: `python3 scripts/validate_forward_tests.py`

## Coverage

| test_id | project | artifact | primary_skill | capability |
| --- | --- | --- | --- | --- |
| `FT-001` | Gesar | `gesar-adala-tree/FT-001-shot-contract.s014-adala-tree.json` | `cinematic-director` | mythic epic shot diagnosis, action density, shot-contract |
| `FT-002` | Gesar | `gesar-adala-tree/FT-002-clip-state.c014a-adala-force.json` | `yu-seedance-director` | current unresolved clip compile, clip-state, observed_end_state inheritance |
| `FT-003` | Gesar | `gesar-adala-tree/FT-003-retake-verdict.photographic-qc.json` | `cinematic-deoil` | motivated light, skin finish, one-variable repair |
| `FT-004` | ALIVE | `alive-b02-phone/FT-004-shot-contract.b02-pov-a.json` | `cinematic-director` | evidence_chain_thriller diagnosis, physical phone UI, performance microbeats |
| `FT-005` | ALIVE | `alive-b02-phone/FT-005-retake-verdict.ui-reference-pollution.json` | `yu-seedance-director` + `cinematic-deoil` | failed layer diagnosis, UI reference pollution, retake_one_variable |
| `FT-006` | ALIVE | `alive-b02-phone/FT-006-reference-role-map.b02-assets.json` | `shengtu-director` | fixed/variable signal split, UI reference role map |
| `FT-007` | If Then | `if-then-structure/FT-007-project-diagnosis.runtime-surgical-patch.json` | `cinematic-director` | screenplay_storyboard_hybrid, runtime audit, surgical patch mode |
| `FT-008` | Gesar | `gesar-scene-production/FT-008-production-asset-package.demon-realm-soul-tree.json` | `shengtu-director` | mood frame -> production asset package, scene geography, camera-lighting map |
| `FT-009` | If Then | `if-then-structure/FT-009-retake-verdict.s003-mirror-reflection.json` | `yu-seedance-director` | S003 mirror reflection pollution, `mirror_reflection_lock`, future-beat guard |

## Validation Command

```bash
python3 scripts/validate_forward_tests.py
```

Expected result:

```text
validated 10 forward-test JSON files
```

## Current Minimum Acceptance

The AI video director base is considered locally sane when:

1. Gesar S014 is split instead of forced into one clip.
2. Gesar C014A has `clip-state.next_clip_inheritance.inheritance_source = observed_end_state`.
3. Gesar light QC changes one variable, not story/camera/action together.
4. ALIVE B02 keeps UI references inside a visible physical phone.
5. ALIVE failed full-screen UI take is rejected and never accepted as canon.
6. ALIVE asset map marks UI references as screen-content-only.
7. If Then remains a structure/runtiming task and does not route directly to Seedance execution.
8. Gesar scene mood frames are upgraded into production asset packages before video execution.
9. If Then S003 failed mirror take changes only `reference_roles.mirror_reflection_lock` and keeps S004/S005 blocked.
