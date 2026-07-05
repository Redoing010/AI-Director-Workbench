# Color Management Delivery Core

tags: #color-management #delivery #aces #ocio #qc

## Purpose

Record source-backed color-management language for prompt-safe color intent, show-look notes, viewing-pipeline evidence, archive/delivery boundaries, and QC caveats.

This note does not certify ACES, SMPTE, OCIO, HDR, SDR, LUT, or delivery compliance. It only defines how the skill knowledge base should record the boundary.

## Source Set

| source | local use | do not infer |
| --- | --- | --- |
| ACES Documentation | lifecycle color-management language from capture through editing, VFX, mastering, presentation, archiving, and remastering | no automatic provider control or compliance claim |
| SMPTE ACES Standards Suite | standards-body anchor for ACES interchange, file layout, image sequences, MXF/IMF archive context, and device-independent workflow language | no local pipeline compliance without transforms, metadata, mastering target, and QC evidence |
| ACES Metadata File | metadata model for recreating ACES viewing pipelines, including input transforms, look transforms, output transforms, working location, and archive intent | no claim that an AI-video output carries AMF metadata |
| Common LUT Format | source for communicating ordered color-transform operators and avoiding vendor-specific LUT ambiguity | no claim that a named LUT or CLF is applied in generation |
| ACES Output Transform Structure | source for separating rendering transform, tone mapping, gamut/chroma handling, white limiting, display encoding, and device configuration | no prompt-level guarantee of output transform behavior |
| OpenColorIO | pipeline/tooling source for color-management configs across motion picture production, VFX, animation, and supported applications | no claim that the app currently runs OCIO transforms |

## Contract Vocabulary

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

## Prompt-Safe Translation

| production term | safe prompt/use | unsafe claim |
| --- | --- | --- |
| ACES | record color-management reference and delivery caveat | "make it ACES compliant" inside prompt |
| AMF | record viewing-pipeline metadata need | generated clip has AMF metadata |
| CLF/LUT | describe show-look intent or external transform evidence | provider applied a real LUT without evidence |
| OCIO config | record external color config/tooling need | app or provider ran OCIO transforms |
| output transform | record target display/viewing caveat | model guarantees HDR/SDR mastering |
| archive master | preserve source/metadata separation | generated file is archive-ready |

## Skill Implications

- `cinematic-director` owns color intent, show-look note, HDR/SDR caveat, and delivery boundary in the shot package.
- `cinematic-deoil` uses this layer to distinguish lighting/skin failures from post-color, tone-mapping, gamut, or viewing-pipeline questions.
- `dc-master` preserves color continuity, look notes, and delivery caveats across storyboard rows.
- `yu-seedance-director` may compile prompt-safe color intent for the current clip, but it must not claim ACES, OCIO, LUT, HDR, SDR, AMF, IMF, or delivery compliance.

## Hard Rules

- A text prompt can describe image intent; it cannot certify color pipeline execution.
- A show-look note is not a LUT unless the transform file, order, and pipeline context are known.
- Delivery QC requires measured output, target format, viewing environment, metadata, and platform/client requirements.
- If no transform or metadata evidence exists, keep `delivery_qc_evidence` empty and list the gap under `unknowns`.
- Color pipeline claims must route through [[30_Production_Frameworks/color-pipeline-delivery-map|Color Pipeline Delivery Map]] before being used in a professional delivery package.
