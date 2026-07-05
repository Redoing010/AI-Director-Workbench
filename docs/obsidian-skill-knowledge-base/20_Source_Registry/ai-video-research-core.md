# AI Video Research Core

tags: #ai-video #research #model-limitations

checked: 2026-07-05

## Source Anchors

| source | URL or path | status | local use |
| --- | --- | --- | --- |
| Seedance 2.0 model card | https://arxiv.org/abs/2604.14148 | model card, volatile platform implications | multimodal video/audio generation context |
| ByteDance Seedance page | https://seed.bytedance.com/en/seedance2_0 | official model page, marketing surface | model positioning and reference/control claims |
| CineTechBench | https://arxiv.org/abs/2505.15145 | research benchmark | camera-language dimensions and model evaluation limits |
| FilMaster | https://arxiv.org/abs/2506.18899 | research system paper | cinematic principles, reference-guided generation, post-production rhythm |
| Camera Artist | https://arxiv.org/abs/2604.09195 | research system paper checked 2026-07-06 | agentic cinematography, recursive storyboard, shot-to-shot narrative continuity |
| AV-Phys Bench | https://arxiv.org/abs/2605.07061 | research benchmark checked 2026-07-06 | visual/audio/cross-modal physical consistency, event transitions, environment transitions |
| Moving Actors Filming Planning | https://arxiv.org/abs/2404.03103 | research planning paper checked 2026-07-06 | moving-actor formations, group split/merge/reform behavior, view planning, coverage, and occlusion risk |
| Before the Shutter | https://arxiv.org/abs/2605.30318 | research planning paper checked 2026-07-06 | pre-capture coordination of subject pose, camera configuration, lighting devices, scene affordances, subject-scene relations, and physical feasibility |
| Seed2.0 Model Card | https://arxiv.org/abs/2607.00248 | model-card naming collision watch checked 2026-07-06 | do not conflate general Seed2.0 reasoning/search claims with Seedance 2.0 video generation |
| Emily2040/seedance-2.0 | `external-sources/seedance-2.0` | local cloned source cache | sequence, reference, retake, prompt governance patterns |
| Evolink-AI Blender+Seedance cases | `external-sources/awesome-blender-seedance-workflow-usecases` | local cloned source cache | motion-previs and reference-video workflow examples |

## Importable Research Signals

| signal | local implication |
| --- | --- |
| camera language is multidimensional | break camera prompts into scale, angle, composition, movement, lighting, color, lens/focal length |
| generation quality depends on reference and state | keep `reference_roles`, `clip-state`, and `observed_end_state` separate |
| cinematic rhythm is post-production sensitive | do not pretend one generation prompt replaces edit planning |
| agentic cinematography papers highlight continuity gaps | keep recursive storyboard and shot-to-shot state checks in the director layer, not inside provider prompts |
| audio-video physics benchmarks expose transition fragility | keep event transitions, environment transitions, synchronous sound, and cross-modal physical consistency under QC and retake review |
| moving-actor planning research exposes coverage fragility | keep group blocking, actor paths, occlusion risk, and coverage priority explicit before prompt compression |
| pre-capture planning research links pose, camera, light, and scene affordances | keep `blocking_contract`, `camera_contract`, and `light_contract` coherent instead of fixing impossible geometry in post |
| Seed naming can collide across model families | require exact source and surface names before importing any model claim |
| benchmarks expose model limits | keep QC and retake taxonomy active even when model marketing claims strong control |

## Do Not Infer

- Do not treat research benchmark categories as provider API fields.
- Do not treat arXiv papers as current platform limits.
- Do not treat marketing examples as guaranteed generation behavior.
- Do not conflate `Seed2.0` general model-card claims with `Seedance 2.0` video generation or execution surfaces.
- Do not treat AV-Phys benchmark rankings as provider guarantees or proof that event-driven audio/video physics will hold in production.
- Do not treat moving-actor robotics planning or portrait-planning research as film direction rules, prompt schemas, or provider guarantees.
- Do not adopt a paper's agent architecture as product architecture without a separate product design review.
- Do not bypass `seedance-2-operator` for active model ID, region, price, upload, or policy facts.

## Skill Ownership

| task | owner |
| --- | --- |
| source-date model facts | `seedance-2-operator` |
| translate research signal into shot-contract fields | `cinematic-director` |
| compile current prompt without provider claims | `yu-seedance-director` |
| use failures to improve retake taxonomy | `yu-seedance-director`, `cinematic-deoil` |
