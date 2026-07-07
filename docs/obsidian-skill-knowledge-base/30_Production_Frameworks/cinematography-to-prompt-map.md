# Cinematography To Prompt Map

tags: #cinematography #prompt-map #camera-contract

## Purpose

Convert cinematography decisions into compact, executable prompt fields without reducing the shot to empty style words.

## Decision Order

```text
dramatic_purpose
-> visible_change_required
-> subject_and_space_relationship
-> blocking_contract
-> shot_scale
-> camera_angle_level
-> composition
-> camera_movement
-> lens_focus_exposure
-> light_source_consequence
-> color_pipeline_contract
-> color_pipeline_boundary
-> endpoint_frame
```

## Contract Shape

```json
{
  "camera_contract": {
    "dramatic_justification": "",
    "camera_actor_coordination": "",
    "shot_scale": "",
    "camera_height_angle": "",
    "composition": "",
    "movement": {
      "type": "",
      "start_frame": "",
      "path": "",
      "endpoint_frame": "",
      "motivation": ""
    },
    "lens_feel": "",
    "focus_depth": "",
    "exposure_consequence": "",
    "color_pipeline_contract": {
      "prompt_safe_color_intent": "",
      "show_look_note": "",
      "viewing_pipeline_evidence": "",
      "output_transform_boundary": "",
      "hdr_sdr_caveat": "",
      "delivery_qc_evidence": ""
    }
  }
}
```

## Bad To Better

Bad:

```text
cinematic camera movement, dramatic lighting
```

Better:

```text
low chest-height medium close shot; the camera makes a slow rightward track only after his hand stops on the envelope, ending with the empty chair in the left foreground and his face held in shallow focus behind it.
```

## Rules

- Every camera move needs dramatic justification.
- Every camera move that follows or reveals a body/object should name its `camera_actor_coordination`.
- Every move needs a visible endpoint.
- Do not stack pan, push, orbit, crane, handheld, and zoom in one current clip unless the shot is explicitly previs-driven.
- Route complex motion through [[30_Production_Frameworks/motion-previs-gate|Motion Previs Gate]].
- Route fake rim light, waxy skin, or unmotivated glow through `cinematic-deoil`.
- Treat ACES and SMPTE color management language as production metadata, not as provider prompt controls or delivery certification.
- Route ACES, AMF, CLF/LUT, output-transform, OCIO, HDR/SDR, archive, or delivery claims through [[30_Production_Frameworks/color-pipeline-delivery-map|Color Pipeline Delivery Map]].

## Skill Integration

| skill | use |
| --- | --- |
| `cinematic-director` | decide why the camera exists |
| `dc-master` | keep camera logic across storyboard rows |
| `yu-seedance-director` | compress to one current-clip camera instruction |
| `cinematic-deoil` | validate light/exposure realism |
