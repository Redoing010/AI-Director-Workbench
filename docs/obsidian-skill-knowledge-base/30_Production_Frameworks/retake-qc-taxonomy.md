# Retake QC Taxonomy

tags: #retake #qc #generated-take #one-variable

## Purpose

Unify generated-take review across execution and photographic realism QC.

## Failed Layers

```text
identity
hand_object
space
motion
camera
light
skin_texture
ui
text
story_leak
future_beat_leak
reference_pollution
action_overload
continuity
continuity_exception
state_memory
accepted_state_authority
runtime_source_fact
provider_schema
upload_or_reference
output_url
unknown
```

## Verdicts

| verdict | use when | owner |
| --- | --- | --- |
| `accept` | primary spend delivered, no fatal flaw | `yu-seedance-director` |
| `accept_with_post_fix` | timing/composition works, fixable in post | `yu-seedance-director` |
| `retake_same_contract` | prompt is valid but sample failed | `yu-seedance-director` |
| `retake_one_variable` | one named variable failed | `yu-seedance-director`, `cinematic-deoil` |
| `change_asset_then_retake` | reference/asset causes failure | `shengtu-director`, `yu-seedance-director` |
| `split_clip` | density or action overload | `cinematic-director`, `yu-seedance-director` |
| `rewrite_shot_contract` | director intent or shot logic broken | `cinematic-director` |
| `reject_result` | take cannot become canon | `yu-seedance-director` |
| `blocked_by_source_fact` | active provider/API facts unverified | `seedance-2-operator` |

## One-Variable Repair Shape

```json
{
  "overall_verdict": "retake_one_variable",
  "failed_layers": [],
  "preserve_items": [],
  "one_variable_repair": {
    "target_layer": "",
    "variable_name": "",
    "old_value": "",
    "new_value": "",
    "reason": "",
    "expected_effect": ""
  },
  "do_not_change": [],
  "prompt_delta": {
    "positive_additions": [],
    "negative_additions": [],
    "unchanged_contract": []
  },
  "canon_unchanged": true,
  "observed_end_state_unchanged": true,
  "continuation_ready": false
}
```

## Validated Variables

| variable | use |
| --- | --- |
| `key_source` | replace unmotivated glow/rim with named source |
| `skin_finish` | remove greasy/waxy AI skin while preserving natural texture |
| `forbidden_light` | block floating rim/halo/beauty glow |
| `material_finish` | control prop/wet/metal/cloth reflection |
| `clear_end_state` | fix endpoint or future leak |
| `hand_object_contact_lock` | fix hand/prop contact |
| `future_beat_quarantine` | prevent future UI/action/story leakage |
| `reference_role_exclusion` | stop wrong reference transfer |
| `screen_direction_lock` | fix accidental left/right or axis drift |
| `eyeline_lock` | fix gaze-target mismatch across coverage |
| `prop_state_continuity` | fix object ownership, position, damage, orientation, or endpoint drift |
| `wardrobe_makeup_continuity` | fix costume, hair, makeup, dirt, blood, wetness, or wound reset |
| `continuity_exception` | document an intentional continuity break before accepting it |
| `accepted_state_authority` | prevent rejected or planned endings from becoming canon |

## Canon Safety

Failed takes can update rejected-take evidence. They must not update canon, `observed_end_state`, or continuation readiness.
