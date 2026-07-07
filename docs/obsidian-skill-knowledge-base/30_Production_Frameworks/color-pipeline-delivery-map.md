# Color Pipeline Delivery Map

tags: #color-pipeline #delivery #prompt-map #qc

## Purpose

Convert professional color-management references into a prompt-safe and delivery-safe `color_pipeline_contract` without implying that AI generation has performed a managed color pipeline.

## Decision Chain

```text
dramatic_purpose
-> light_contract
-> camera_contract
-> prompt_safe_color_intent
-> color_pipeline_contract
-> craft_qc_verdict
-> delivery_handoff
```

## Contract Shape

```json
{
  "color_pipeline_contract": {
    "prompt_safe_color_intent": "",
    "show_look_note": "",
    "source_color_state": "",
    "input_transform_evidence": "",
    "look_transform_evidence": "",
    "viewing_pipeline_evidence": "",
    "output_transform_boundary": "",
    "hdr_sdr_caveat": "",
    "archive_delivery_boundary": "",
    "delivery_qc_evidence": "",
    "unknowns": []
  }
}
```

## Routing Rules

| condition | action |
| --- | --- |
| user asks for "ACES", "OCIO", "LUT", "HDR", "SDR", "color managed", "master", or "delivery" | write `color_pipeline_contract` before final prompt/package |
| request only needs visual color intent | keep it in `prompt_safe_color_intent` and avoid compliance language |
| source, transform, metadata, or target display is unknown | add `unknowns`; do not claim delivery readiness |
| lighting or skin looks wrong before post | route to `cinematic-deoil` through [[30_Production_Frameworks/film-craft-qc-checklist|Film Craft QC Checklist]] |
| camera/exposure/color continuity affects the shot | keep a compact reference in [[30_Production_Frameworks/cinematography-to-prompt-map|Cinematography To Prompt Map]] |
| final output must be certified | require post/delivery QC evidence outside the current text-first MVP |

## Safe vs Unsafe Language

| safe | unsafe |
| --- | --- |
| "warm tungsten-biased show-look note; no delivery compliance claimed" | "ACES-certified prompt" |
| "preserve product red; color pipeline target unknown" | "guaranteed brand-color accurate output" |
| "HDR/SDR caveat: target display not specified" | "mastered for HDR and SDR" |
| "external LUT/CLF evidence required before delivery claim" | "apply a real LUT inside Seedance" |
| "OCIO config required for downstream toolchain" | "provider uses OCIO" |

## Skill Handoffs

| owner | responsibility |
| --- | --- |
| `cinematic-director` | decide whether color is story intent, continuity, product requirement, or delivery/QC boundary |
| `cinematic-deoil` | flag fake beauty glow, waxy color, clipped skin, impossible highlights, and post-color confusion |
| `dc-master` | preserve show-look and continuity caveats across storyboard tables |
| `yu-seedance-director` | compile only prompt-safe current-clip color intent and keep delivery claims out of the prompt |

## Failure Modes

- ACES, OCIO, LUT, HDR, SDR, or IMF terms are used as style adjectives without evidence.
- A prompt claims delivery compliance without measured output and target requirements.
- A show-look note masks a lighting-source problem.
- Skin color/shine is corrected as post-color when the actual issue is unmotivated lighting.
- A generated clip is treated as archive/master-ready without metadata, transforms, or QC.
