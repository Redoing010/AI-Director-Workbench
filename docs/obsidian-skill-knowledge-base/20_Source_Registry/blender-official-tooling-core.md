# Blender Official Tooling Core

tags: #blender #official-docs #previs #tool-boundary

checked: 2026-07-06
source_fact_state: source-dated

## Purpose

Record official Blender tooling sources that support camera, keyframe, and Camera API vocabulary for motion previs. This note supports `blender_previs_tool_boundary`; it does not prove Seedance provider capability or generated-video adherence.

## Source Anchors

| source_id | URL | local use |
| --- | --- | --- |
| `blender-manual-cameras` | https://docs.blender.org/manual/en/latest/render/cameras.html | camera lens, field of view, sensor fit, safe areas, background image/movie, viewport display, and composition guide vocabulary |
| `blender-manual-keyframes` | https://docs.blender.org/manual/en/latest/animation/keyframes/index.html | keyframe, interpolation, keyframe type, insertion, editing, and keying-set vocabulary |
| `blender-python-api-camera` | https://docs.blender.org/api/current/bpy.types.Camera.html | Camera fields such as lens, angle, sensor, depth of field, background images, composition guides, safe areas, and `view_frame` |

## Local Craft Term

`blender_previs_tool_boundary` means:

```text
Blender official tooling supports constructing camera/keyframe/API previs evidence; it does not prove Seedance provider adherence or final generated output.
```

## Boundary Contract

```json
{
  "blender_previs_tool_boundary": {
    "official_tooling_sources": [
      "blender-manual-cameras",
      "blender-manual-keyframes",
      "blender-python-api-camera"
    ],
    "controls": ["camera_path", "timing", "blocking", "spatial_layout"],
    "must_not_control": [
      "identity",
      "final_style",
      "final_light",
      "story_outcome",
      "canon_state",
      "provider_capability"
    ],
    "provider_capability_not_inferred": true,
    "requires_seedance_source_gate_for_execution": true
  }
}
```

## Skill Mapping

| skill | use | boundary |
| --- | --- | --- |
| `cinematic-director` | decide whether a shot needs constructible camera/blocking evidence | cannot treat Blender docs as final image, style, identity, or light authority |
| `dc-master` | translate storyboard and shot-list needs into `camera_contract` and `blocking_contract` fields | cannot claim provider support or runtime automation |
| `yu-seedance-director` | assign reference-role fields for Seedance prompts | must keep Seedance capability claims source-gated |
| `cinematic-deoil` | inspect whether Blender/reference lighting is only previs or a motivated final source | cannot accept viewport light as generated-take lighting proof |

## Do Not Infer

- Do Not Infer Seedance provider behavior, reference-video support, API payloads, or output adherence from Blender camera/keyframe/API docs.
- Do Not Infer final identity, final style, final lighting, or canon endpoint from Blender official tool facts.
- Do Not Infer local Blender MCP, Python automation, or viewport export availability without a same-machine runtime check.
