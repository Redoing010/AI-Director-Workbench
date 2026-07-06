# Motion Previs Gate

tags: #blender #previs #camera-control #reference-role

## Purpose

Use Blender or another previs tool when prompt-only execution is likely to fail because the shot depends on exact camera path, fragile blocking, action timing, multi-character spacing, or spatial geography.

## Trigger Conditions

Use this gate when any condition is true:

- the shot has a complex camera move such as orbit, lateral follow, tactical movement, stair/threshold transition, or crane-like reveal;
- multiple characters must hold screen direction or pose relation;
- action timing matters more than texture;
- a prompt-only attempt failed because camera/blocking drifted;
- the user asks for Blender/viewport/previs/reference video.

## Contract

```json
{
  "previs_reference_contract": {
    "asset_id": "",
    "asset_type": "video_reference | viewport_preview | clay_pass | fbx_motion | blockout",
    "controls": ["camera_path", "timing", "blocking", "spatial_layout"],
    "must_not_control": ["identity", "final_style", "final_light", "story_outcome", "canon_state", "provider_capability"],
    "blender_previs_tool_boundary": {
      "source_ids": [
        "blender-manual-cameras",
        "blender-manual-keyframes",
        "blender-python-api-camera"
      ],
      "provider_capability_not_inferred": true
    },
    "handoff_to": "yu-seedance-director",
    "canon_status": "evidence_only"
  }
}
```

## Official Tooling Boundary

Use [[20_Source_Registry/blender-official-tooling-core|Blender Official Tooling Core]] and [[30_Production_Frameworks/blender-previs-tooling-map|Blender Previs Tooling Map]] only to justify constructible previs evidence: camera path, keyframed timing, blocking, and spatial layout. Do not use Blender official docs to claim Seedance API support, reference-video behavior, generated-output adherence, final identity, final style, final lighting, or canon state.

## Workflow

```text
cinematic-director decides shot needs previs
-> Blender blockout / viewport / clay pass created
-> shengtu-director or asset layer supplies start frame/style frame if needed
-> yu-seedance-director maps reference roles
-> Seedance prompt states what the previs controls and excludes
-> generated result is reviewed before canon update
```

## Imported Evidence

From `external-sources/awesome-blender-seedance-workflow-usecases`:

- case 1: gray-box scene and camera animation as motion reference;
- case 2: Blender camera move plus image-model start frame;
- case 6: matched poses and camera for multi-character dialogue;
- case 9: tactical action camera and character blocking;
- case 25: reference video may need prompt reinforcement;
- case 28: cloth/physics remains a stress test and needs iteration.

## Prompt Boundary

Positive prompt should say:

```text
Use [VideoReference] only for camera path, timing, spatial blocking, and action rhythm.
Preserve identity, costume, final lighting, and story endpoint from the shot contract and reference role map.
```

Negative or avoid constraints should say:

```text
Do not inherit the gray-box material, low-poly style, unfinished lighting, placeholder proportions, or unintended background from the Blender reference.
```

## Failure Modes

| failure | repair |
| --- | --- |
| Seedance copies blockout style | strengthen `must_not_control: final_style`, add start frame/style reference |
| motion follows but identity drifts | isolate identity reference and reduce competing references |
| reference reduces dynamism | add action timing and force endpoint in prompt |
| camera correct but story leaks | route to `yu-seedance-director` future-beat quarantine |
| lighting becomes fake | route to `cinematic-deoil` |
