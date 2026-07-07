# Seedance Reference Index

tags: #seedance #reference-index #prompt-governance

## Local Source

- path: `external-sources/seedance-2.0`
- commit: `e5d1a4972eba7d82ccf482970d6ef14083f77a17`
- checked: 2026-07-05

## Core References To Mine

| file | local use | target owner |
| --- | --- | --- |
| `references/quick-ref.md` | compact route, prompt checklist, fast repair phrases | `yu-seedance-director` |
| `references/reference-workflow.md` | asset role map, reference transfer/exclusion, motion transfer | `yu-seedance-director`, `shengtu-director` |
| `references/prompt-compiler.md` | current clip prompt compile order and compression priorities | `yu-seedance-director` |
| `references/sequence-project-state.md` | sequence state, observed state, canon reconciliation, state lifecycle | `yu-seedance-director` |
| `references/retake-protocol.md` | five verdicts, one-variable rule, attempt budget, sequence canon | `yu-seedance-director`, `cinematic-deoil` |
| `references/api-status.md` | dated platform status, surface-specific model/API caveats | `seedance-2-operator` |
| `references/platform-surface-matrix.md` | model-vs-surface claim separation | `seedance-2-operator` |
| `references/model-name-map.md` | model naming hygiene | `seedance-2-operator` |
| `references/anti-slop-lexicon.md` | replace empty quality words with observable production language | all prompt-facing skills |
| `references/cinematography-shot-language.md` | camera and shot grammar for prompt compilation | `cinematic-director`, `yu-seedance-director` |
| `references/pro-filmmaking-standards.md` | professional role/delivery workflow boundary | future production layer |
| `references/delivery-qc.md` | delivery and human QC checklist | future delivery/QC layer |
| `references/audio-post-delivery.md` | audio, stems, M&E, loudness, dubbing | future audio/post layer |
| `references/subtitles-localization.md` | subtitles, SDH, forced narrative, dubbing guide | future localization layer |

## Skills To Mine Carefully

| external skill | useful idea | local boundary |
| --- | --- | --- |
| `seedance-sequence` | long story spine and connected clips | do not replace local `cinematic-director` |
| `seedance-continuation` | accepted footage and actual final state | align with local `observed_end_state_gate` |
| `seedance-prompt` | clear concept to prompt | use only after local shot-contract is stable |
| `seedance-prompt-short` | compressed prompt discipline | preserve local hard constraints |
| `seedance-camera` | camera movement specificity | map into local `camera_contract` |
| `seedance-motion` | action/motion detail | map into `action_contract` |
| `seedance-lighting` | light prompt vocabulary | route realism defects to `cinematic-deoil` |
| `seedance-audio` | audio-aware prompt behavior | do not turn generated audio into final post mix |
| `seedance-copyright` | protected IP / likeness safety | future safety layer |
| `seedance-filter` | false-positive repair | future safety/platform layer |
| `seedance-vocab-zh` | compact Chinese vocabulary | useful for final prompt phrasing |

## Importable Rules

### Prompt Checklist

The useful checklist is:

```text
mode
references
subject
action
camera
lighting
audio
safety
anti-slop
budget
sequence lineage
actual state
clip scope
```

Local adaptation: this should become a `yu-seedance-director` preflight, not a `cinematic-director` story replacement.

### Reference Role Rule

Every reference needs:

```text
asset_id
asset_type
controls
must_not_control
authorization_state
active_workflow
```

Local adaptation: use the stricter local `reference_roles` object and future `previs_reference_contract`.

### Sequence Rule

Accepted previous footage controls transient opening state. Canonical references control identity, wardrobe, product geometry, location, and persistent props.

Local adaptation: map to local:

```text
clip-state.observed_state
next_clip_inheritance
continuation_gate
reserved_for_later
```

### Retake Rule

The external repo has five take verdicts: keep, post-fix, edit, re-roll, rewrite. Local adaptation should preserve existing local verdicts while adding attempt budget and controlled-experiment language.

## Do Not Import

- Provider prices as durable facts.
- Surface-specific model IDs as universal defaults.
- External root skill routing as a replacement for local skill stack.
- Copyrighted-character or real-person examples.
- Any API dispatch behavior into `yu-seedance-director`; runtime belongs to `seedance-2-operator`.
