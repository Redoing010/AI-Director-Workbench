# Blender Case Index

tags: #blender #case-index #motion-previs #seedance

## Local Source

- path: `external-sources/awesome-blender-seedance-workflow-usecases/blender-seedance-usecase-curated.json`
- commit: `11afd4e945fef3a0b368d9c5b5d3756f8f7217c7`
- selected cases: 25
- categories: camera-control, character-action, agentic-mcp, reference-prompt, production-pipeline, limitations

## Case Table

| case | category | title | quality | local lesson |
| --- | --- | --- | --- | --- |
| 1 | camera-control | Blender Blockout as Seedance Motion Reference | strong | gray-box timing, speed, shake, and spatial choreography can direct Seedance motion |
| 2 | camera-control | Camera Blocking with Midjourney Start Frame | strong | start frame carries look; Blender carries camera move |
| 3 | camera-control | ComfyUI Camera Control with Blender Previs | strong | Blender previs can combine with multiple still references |
| 4 | camera-control | Viewport Preview to Realistic Start Frame | strong | viewport preview plus realistic first frame is a practical I2V/R2V bridge |
| 5 | camera-control | One Reference Video, Multiple Worlds | medium | same motion reference can drive different worlds/styles |
| 6 | character-action | Multi-Character Dialogue with Matched Poses | strong | pose matching and camera blocking stabilize multi-character dialogue |
| 8 | character-action | Handheld Follow Camera through Space | strong | Blender controls spatial travel and handheld follow rhythm |
| 9 | character-action | Camera and Character Blocking for Tactical Action | strong | tactical action needs camera, lens, cover, gunfire beats, and movement before generation |
| 10 | agentic-mcp | Codex + Blender MCP Reference Video Workflow | strong | Codex/agent can build a simple 3D reference scene and MP4 |
| 11 | agentic-mcp | Codex-Built Architecture and Camera Work | medium | agent-built architecture/camera work can become reference motion |
| 13 | reference-prompt | Reproducible Seedance Prompt with Blender Reference | strong | reference conditions can be reproducible, but foot motion may still fail |
| 14 | reference-prompt | Mixamo Motion as Beginner Blender Reference | medium | Mixamo can provide controllable motion for Blender reference |
| 15 | production-pipeline | Hermes, Krea, ComfyUI and Blender MCP Stack | medium | multi-tool agent pipelines need explicit tool boundaries |
| 16 | production-pipeline | Blender MCP Viewport to Seedance Style Transfer | strong | Blender supplies camera/element control; downstream tools add texture/light |
| 17 | production-pipeline | Blender Previz to Anime Seedance Render | medium | camera and motion can persist while render style changes |
| 18 | production-pipeline | FBX Clay Pass with Claude-Keyframed Camera | strong | FBX/clay pass plus agent keyframing can become reference video |
| 20 | limitations | Reference-Only Blender Blockout without Start Frame | medium | blockout plus environment references can work without a starter frame |
| 21 | character-action | Ambush Scene Previs Beyond a Simple Camera Move | strong | staging/timing/camera for ambush scenes should be solved before generation |
| 22 | agentic-mcp | Claude-Built Blender MCP Previs in Minutes | medium | quick agentic previs is feasible for shot references |
| 23 | reference-prompt | Position-Only Reference Control for a Faster Scene | medium | use reference only for positions, then prompt recovers speed/dynamism |
| 24 | reference-prompt | Physical Toy Reference Instead of 3D Software | medium | physical toys can replace 3D software for rough staging/motion evidence |
| 25 | limitations | Toy Reference Prompt Reinforcement and NG Example | strong | reference video needs prompt reinforcement and can fail if treated as automatic imitation |
| 26 | reference-prompt | Reference Control for a Specific Failed Prompt Scene | medium | prompt-only failures can use reference control as fallback |
| 27 | reference-prompt | Character Proportion and Simple Background Tips | medium | match more than height; simplify backgrounds when precise alignment is unnecessary |
| 28 | limitations | Cloth Physics Stress Test with Blender and Seedance | medium | cloth/complex physics still needs iteration even with Blender guidance |

## Local Use Categories

### Camera Path Control

Use cases 1-5 when the primary risk is exact camera path, movement speed, camera shake, or viewport-to-final transition.

### Blocking and Action

Use cases 6, 8, 9, and 21 when character pose, tactical movement, dialogue staging, or action timing is fragile.

### Agentic Workflow

Use cases 10, 11, and 22 when the future system needs a Codex/Blender MCP automation lane.

### Reference Role Repair

Use cases 13, 23, 25, 26, and 27 when prompt-only attempts fail or reference transfer needs narrow control.

### Limit Evidence

Use cases 20, 25, and 28 to prevent overpromising. Blender guidance is powerful, but not a deterministic solver for cloth, feet, complex physics, or every dynamic action.

## Prompt Compiler Rule

When using a Blender or physical reference:

```text
[VideoRef] controls camera_path, blocking, timing, spatial_layout, and action rhythm only.
It must not control identity, final style, final lighting, story outcome, text, logo, or canon state.
```

## Skill Routing

| need | route |
| --- | --- |
| decide whether previs is needed | `cinematic-director` |
| build production asset/start frame | `shengtu-director` |
| map reference role into Seedance prompt | `yu-seedance-director` |
| verify light/skin after generation | `cinematic-deoil` |
| submit through provider | `seedance-2-operator` |
