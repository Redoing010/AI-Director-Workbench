# Sound Design Core

tags: #sound #sync-sound #audio-contract

checked: 2026-07-06

## Source Anchors

| source | URL or path | source status | local use |
| --- | --- | --- | --- |
| Yale Film Analysis Guide | https://filmanalysis.yale.edu/ | academic vocabulary source | diegetic, non-diegetic, direct sound, synchronous sound, offscreen, sound bridge |
| Cinema Audio Society | https://cinemaaudiosociety.org/about-us/ | professional society source | production and post-production sound mixers, foley, ADR, scoring, sound as narrative tool |
| EBU R 128 | https://tech.ebu.ch/publications/r128/ | official loudness recommendation | loudness, LUFS, loudness range, true peak, and delivery boundary vocabulary |
| local film-language taxonomy | `/Users/yu/.codex/skills/cinematic-director/references/film-language-taxonomy.md` | installed local skill reference | Chinese sound and editing vocabulary |

## Core Sound Variables

| variable | prompt-safe meaning |
| --- | --- |
| `diegetic_source` | sound belongs to the story world |
| `non_diegetic_source` | music, voice-over, or narration outside scene space |
| `synchronous_sound` | sound visibly matches onscreen action |
| `direct_sound` | recorded or implied as scene sound rather than post invention |
| `offscreen_sound` | source exists outside frame but inside scene logic |
| `sound_bridge` | audio overlaps a cut to carry continuity |
| `sound_perspective` | distance and spatial relation are audible |
| `silence_policy` | silence as an active dramatic constraint |
| `delivery_audio_boundary` | delivery loudness and true-peak claims require measured audio and platform target, not prompt wording |

## AI-Video Implication

When the user says "不要配乐，不要氛围音，仅保留同期声", this becomes a hard `sync_only_sound_policy`, not a stylistic preference.

```json
{
  "sound_contract": {
    "allowed": ["synchronous_sound"],
    "forbidden": ["music", "score", "generic ambience", "voice_over"],
    "onscreen_sources": [],
    "offscreen_sources": [],
    "sound_bridge": null
  }
}
```

## Skill Ownership

| task | owner |
| --- | --- |
| decide sound role in shot design | `cinematic-director` |
| enforce sync-only or silence constraints | `yu-seedance-director` |
| diagnose sound leaking future story | `yu-seedance-director` |
| delivery audio stems and loudness | future post/delivery layer |

## Delivery Boundary

- Prompt sound contracts can require sync-only sound, silence, dialogue policy, offscreen-source logic, and sound bridges.
- They cannot certify EBU R 128, LUFS, true peak, stems, M&E, or final mix compliance without measured audio and a delivery target.
- Use EBU R 128 as a vocabulary and QC-boundary source; keep it separate from Seedance/provider capability claims.

## Patch Queue Signal

Future patch should add a compact `sound_contract` field to sequence prompts where sound is a continuity or safety constraint.
