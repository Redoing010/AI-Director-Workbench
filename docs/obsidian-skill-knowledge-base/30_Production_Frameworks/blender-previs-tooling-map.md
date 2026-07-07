# Blender Previs Tooling Map

tags: #blender #previs #camera-contract #source-gate

## Purpose

Map official Blender camera/keyframe/API tooling facts into shot-contract fields while keeping Seedance provider behavior and generated-output adherence outside the Blender evidence claim.

## Translation Table

| Chinese task phrase | route | prompt-safe output | reject |
| --- | --- | --- | --- |
| `Blender 官方相机/关键帧/API 能证明什么` | `blender_previs_tool_boundary` | official tooling can support constructible previs evidence for camera path, keyframed timing, blocking, and spatial layout | do not say it proves Seedance will follow the reference |
| `参考视频能不能保证 Seedance 照做` | `source_fact_gate` and `yu-seedance-director` | reference video is a role-assigned input with controls and must_not_control; generated adherence requires review/retake | no guaranteed final shot claim |
| `MCP 能不能自动建场景` | local runtime check | only claim automation after the local Blender/MCP surface is verified | do not infer installed automation from public docs |

## Required Contract Fields

```json
{
  "previs_reference_contract": {
    "asset_id": "",
    "asset_type": "viewport_preview | clay_pass | video_reference | blender_scene | camera_path",
    "controls": ["camera_path", "timing", "blocking", "spatial_layout"],
    "must_not_control": [
      "identity",
      "final_style",
      "final_light",
      "story_outcome",
      "canon_state",
      "provider_capability"
    ],
    "source_ids": [
      "blender-manual-cameras",
      "blender-manual-keyframes",
      "blender-python-api-camera"
    ],
    "source_fact_state": "source-dated",
    "canon_status": "evidence_only"
  },
  "blender_previs_tool_boundary": {
    "provider_capability_not_inferred": true,
    "requires_seedance_source_gate_for_execution": true,
    "handoff_to": "yu-seedance-director"
  }
}
```

## Routing

| output need | first owner | next gate |
| --- | --- | --- |
| camera move, lens/FOV language, safe-area/composition guide | `cinematic-director` | `shot-contract-field-dictionary` |
| keyframed timing, actor blocking, spatial layout | `dc-master` or `cinematic-director` | `motion-previs-gate` |
| Seedance prompt/reference role handoff | `yu-seedance-director` | `source_fact_gate` for provider claims |
| oil/gloss/light source mismatch from viewport or reference | `cinematic-deoil` | `lighting_source_map` |

## Do Not Infer

- Do Not Infer Seedance API support, reference-video behavior, model adherence, or final shot fidelity from Blender official docs.
- Do Not Infer local Blender MCP/runtime availability from public documentation.
- Do Not let Blender previs replace identity, style, lighting, story endpoint, or accepted `observed_end_state`.

## Validation

Run:

```bash
python3 scripts/generate_obsidian_source_bibliography.py --check
python3 scripts/generate_obsidian_source_coverage_audit.py --check
python3 scripts/generate_obsidian_craft_term_registry.py --check
python3 scripts/generate_obsidian_source_claim_registry.py --check
python3 scripts/generate_obsidian_source_claim_routing_fixtures.py --check
python3 scripts/validate_obsidian_skill_knowledge_base.py
```
