# Editing Continuity Core

tags: #editing #continuity #clip-state

checked: 2026-07-05

## Source Anchors

| source | URL or path | source status | local use |
| --- | --- | --- | --- |
| Yale Film Analysis Guide | https://filmanalysis.yale.edu/ | academic vocabulary source | transitions, matches, duration, continuity, montage, rhythm |
| American Cinema Editors | https://americancinemaeditors.org/about-ace/ | professional organization source | editing as a recognized creative discipline and professional collaboration layer |
| local Hollywood continuity | `/Users/yu/.codex/skills/dc-master/references/hollywood-continuity.md` | installed local skill reference | 180-degree rule, eyeline, action match, shot/reverse-shot, action coverage |

## Core Continuity Concepts

| concept | local interpretation |
| --- | --- |
| `establishing_shot` | orient viewer before detail when geography matters |
| `shot_reverse_shot` | dialogue geography and power exchange |
| `eyeline_match` | viewer understands who or what is being seen |
| `match_on_action` | action carries across a cut without accidental discontinuity |
| `cross_cutting` | parallel actions or tension across locations |
| `long_take` | duration as pressure, immersion, or proof |
| `rhythm` | pace of information, not just fast or slow cutting |
| `montage` | compressed time or conceptual association |
| `elliptical_editing` | deliberate omission with enough orientation to remain legible |

## AI-Video Implication

Generated clips are not isolated images. Each clip must expose a usable start state, endpoint, and edit handoff:

```text
incoming_state -> current_clip_action -> clear_end_state -> edit_handoff -> next_clip_start
```

## Skill Ownership

| task | owner |
| --- | --- |
| decide whether a shot can cut cleanly | `cinematic-director` |
| storyboard continuity and coverage | `dc-master` |
| compile clear clip endpoints | `yu-seedance-director` |
| preserve actual accepted ending | `yu-seedance-director` via `observed_end_state` |

## Patch Queue Signal

Future patch should make `edit_handoff` explicit in current clip contracts when the user is building a sequence rather than a single standalone clip.
