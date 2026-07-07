# Source Registry

tags: #sources #registry #dated-claims

last_checked: 2026-07-06

## Rule

Every volatile claim must carry:

- source URL or local cache path;
- checked date;
- confidence;
- scope boundary;
- what not to infer.

## External Repo Cache

| source | local path | commit | role |
| --- | --- | --- | --- |
| Emily2040/seedance-2.0 | `external-sources/seedance-2.0` | `e5d1a4972eba7d82ccf482970d6ef14083f77a17` | Seedance skill OS, sequence, reference, surface, retake, prompt governance |
| Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases | `external-sources/awesome-blender-seedance-workflow-usecases` | `11afd4e945fef3a0b368d9c5b5d3756f8f7217c7` | Blender previs, camera control, reference-video workflow cases |

## Primary Web Sources Checked

| source | URL | role | volatility |
| --- | --- | --- | --- |
| ByteDance Seedance 2.0 page | https://seed.bytedance.com/en/seedance2_0 | official model positioning and multimodal claim | medium |
| Seedance 2.0 arXiv model card | https://arxiv.org/abs/2604.14148 | model-family context, modalities, duration, resolution baseline | low-medium |
| Seed2.0 Model Card | https://arxiv.org/abs/2607.00248 | namespace collision watch; not Seedance 2.0 video execution truth | low-medium |
| Runway model list | https://docs.dev.runwayml.com/guides/models/ | Runway API surface model names | high |
| Blender Manual Cameras | https://docs.blender.org/manual/en/latest/render/cameras.html | official Blender camera lens, FOV, sensor fit, safe-area, background image/movie, viewport display, and composition-guide vocabulary for previs contracts | medium |
| Blender Manual Keyframes | https://docs.blender.org/manual/en/latest/animation/keyframes/index.html | official Blender keyframe, interpolation, insertion, editing, keyframe-type, and keying-set vocabulary for timing/blocking evidence | medium |
| Blender Python API Camera | https://docs.blender.org/api/current/bpy.types.Camera.html | official Camera API fields for lens, angle, sensor, depth of field, background images, composition guides, safe areas, and `view_frame` | medium |
| Yale Film Analysis Guide | https://filmanalysis.yale.edu/ | film studies vocabulary: mise-en-scene, cinematography, editing, sound | low |
| Yale Mise-en-scene Space | https://filmanalysis.yale.edu/mise-en-scene/ | film-studies staging vocabulary for deep/shallow space, frontality, offscreen space, decor, costume, and acting | low |
| DGA Craft | https://www.dga.org/Craft | professional directing-craft source for creative process, director Q&A, visual history, and director-team awareness | low-medium |
| Academy Nicholl Scoring Rubric | https://www.oscars.org/sites/oscars/files/2025-05/Nicholl_Scoring_Rubric_0.pdf?VersionId=aXuyjFCEk2BV.xAlWb9VJ2ubCenaKb82 | screenplay evaluation rubric for story, voice, characters, craft, conflict, action causality, and meaning | medium |
| BVR Script Supervisor | https://www.regieverband.de/berufsbild/script-supervisor | professional script-supervision craft profile for continuity preparation, action/text continuity, camera axis/eyelines, prop/costume/makeup support, and reports | low-medium |
| American Society of Cinematographers | https://theasc.com/about/ | cinematography professional role and technical/artistic standards | low-medium |
| American Cinema Editors | https://americancinemaeditors.org/about-ace/ | editing profession and creative contribution source | low-medium |
| Art Directors Guild | https://adg.org/ | professional production-design/art-department source for art direction, set design, illustration, visual research, and physical/digital set elements | low-medium |
| Costume Designers Guild Costume Design | https://costumedesignersguild.com/what-is-costume-design/ | professional costume-design source for visual storytelling, identity, continuity, research, fitting, and character transformation | low-medium |
| Lee Strasberg Method Acting | https://strasberg.edu/about/what-is-method-acting/ | acting technique source for given circumstances, action, motivation | low-medium |
| Neighborhood Playhouse Meisner | https://www.neighborhoodplayhouse.org/ | institute source for Meisner-based actor training and partner-triggered response | low-medium |
| Atlantic Acting School Practical Aesthetics | https://atlanticactingschool.org/ | institute source for Practical Aesthetics / Atlantic Technique | low-medium |
| MICHA Michael Chekhov | https://www.michaelchekhov.org/ | organization source for psycho-physical Michael Chekhov technique | low-medium |
| Intimacy On Set Guidelines | https://www.intimacyonset.com/intimacy-on-set-guidelines/ | professional guidance source for intimacy, simulated sex, nudity, closed set, agreed physical touch, plain-word choreography, and `performance_consent_boundary` language | medium |
| SAG-AFTRA Intimacy Coordinator Standards Gateway | https://www.intimacyonset.com/sag-aftra-standards-and-protocols-for-the-use-of-intimacy-coordinators/ | industry-guidance gateway for intimacy coordinator standards and hyper-exposed performer safety support; official SAG source needs refresh before real production claims | medium |
| NO FAKES Act of 2025 | https://www.congress.gov/bill/119th-congress/senate-bill/1367 | official legislation tracker for AI digital-replica policy watch | high |
| US Copyright Office AI Initiative | https://www.copyright.gov/ai/ | official hub for AI/copyright reports, registration guidance, digital replicas, copyrightability, and training-policy materials | high |
| USCO AI Registration Guidance | https://www.copyright.gov/ai/ai_policy_guidance.pdf | official policy statement for works containing AI-generated material, human authorship, disclosure, and registration boundaries | high |
| USCO AI Digital Replicas Report | https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-1-Digital-Replicas-Report.pdf | official report on digital replicas, voice/appearance replication, proposed federal law contours, and style exclusion boundary | high |
| USCO AI Copyrightability Report | https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf | official report on copyrightability of outputs created using generative AI | high |
| USCO AI Training Report | https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-3-Generative-AI-Training-Report-Pre-Publication-Version.pdf | official pre-publication report on generative AI training and related policy issues | high |
| USCO Derivative Works Circular 14 | https://www.copyright.gov/circs/circ14.pdf | official circular for derivative works, compilations, preexisting material, new additions, and authorization to prepare adaptations | low-medium |
| Creative Commons Licenses | https://creativecommons.org/cc-licenses/ | official license vocabulary for attribution, ShareAlike, NoDerivatives, NonCommercial, and permission-in-advance reuse | low-medium |
| ACES Documentation | https://docs.acescentral.com/ | official color management documentation for scene-referred color, transforms, multiple outputs, and archive/delivery separation | low-medium |
| SMPTE ACES Standards Suite | https://www.smpte.org/standards/aces-standards | standards-body reference for ACES interchange, file layout, image sequences, and IMF archive context | low-medium |
| ACES Metadata File | https://docs.acescentral.com/amf/specification/ | metadata source for recreating ACES viewing pipelines, input transforms, look transforms, output transforms, and archive intent | low-medium |
| Common LUT Format | https://docs.acescentral.com/clf/introduction/ | color-transform exchange source for ordered operators, LUT ambiguity, metadata, and production tool interoperability | low-medium |
| ACES Output Transform Structure | https://docs.acescentral.com/system-components/output-transforms/technical-details/rendering-overview/ | output-transform source for rendering transform, tone mapping, gamut/chroma handling, white limiting, and display encoding | low-medium |
| OpenColorIO | https://opencolorio.org/ | color pipeline tooling reference for motion picture production, VFX, animation, configs, and application interoperability | low-medium |
| Cinema Audio Society | https://cinemaaudiosociety.org/about-us/ | professional sound-mixing organization source for production/post mixers, foley, ADR, scoring, and sound as a narrative tool | low-medium |
| EBU R 128 | https://tech.ebu.ch/publications/r128/ | official loudness normalisation and permitted maximum-level recommendation for audio delivery boundary language | low-medium |
| Contract Services Safety Bulletins | https://www.csatf.org/production-affairs-safety/safety-bulletins/ | industry labor-management safety guidance source for stunts, specialized activities, weapon-like props, long/successive takes, and action_safety_boundary language | medium |
| CineTechBench | https://arxiv.org/abs/2505.15145 | AI-video cinematography technique benchmark | low-medium |
| FilMaster | https://arxiv.org/abs/2506.18899 | AI film-generation research on camera language and rhythm | low-medium |
| Camera Artist | https://arxiv.org/abs/2604.09195 | agentic cinematography/storyboard continuity research signal | low-medium |
| AV-Phys Bench | https://arxiv.org/abs/2605.07061 | audio-video physical consistency and transition-dynamics benchmark | low-medium |
| Moving Actors Filming Planning | https://arxiv.org/abs/2404.03103 | research signal for moving-actor formations, group split/merge/reform behavior, view planning, and occlusion/coverage thinking | low-medium |
| Before the Shutter | https://arxiv.org/abs/2605.30318 | research signal for subject pose, camera, lighting, scene affordance, and geometric/photometric feasibility planning | low-medium |

## Local Project Sources

| file | role |
| --- | --- |
| `docs/ai-video-creative-base-protocol-v1.md` | base AI video OS gates |
| `docs/skill-upgrade-gap-analysis-v1.md` | four-skill gap analysis |
| `docs/director-goal-skill-upgrade-unlock-gate.current.md` | patch authorization boundary |
| `docs/film-language-decision-matrix-v1.md` | film-language routing |
| `director-matrices/film-language-decision-matrix.v1.json` | machine-readable film language matrix |

## Detail Indexes

| note | role |
| --- | --- |
| [[20_Source_Registry/seedance-reference-index|Seedance Reference Index]] | maps external Seedance reference docs and skills to local owners |
| [[20_Source_Registry/blender-case-index|Blender Case Index]] | maps 25 Blender+Seedance cases to local use categories |
| [[20_Source_Registry/blender-official-tooling-core|Blender Official Tooling Core]] | maps official Blender camera, keyframe, and Camera API tooling facts into the `blender_previs_tool_boundary` |
| [[20_Source_Registry/directing-screenwriting-core|Directing Screenwriting Core]] | maps directing craft and screenplay evaluation into script-analysis and shot-breakdown contracts |
| [[20_Source_Registry/cinematography-core|Cinematography Core]] | maps camera craft sources into `camera_contract` fields |
| [[20_Source_Registry/editing-continuity-core|Editing Continuity Core]] | maps editing vocabulary and continuity concepts into clip handoff rules |
| [[20_Source_Registry/script-supervision-continuity-core|Script Supervision Continuity Core]] | maps script-supervision duties into `continuity_supervision_contract` locks |
| [[20_Source_Registry/blocking-staging-core|Blocking Staging Core]] | maps staging, actor paths, movement cues, marks, and camera coordination into `blocking_contract` fields |
| [[20_Source_Registry/color-management-delivery-core|Color Management Delivery Core]] | maps ACES, SMPTE, AMF, CLF, output transform, and OpenColorIO references into `color_pipeline_contract` boundaries |
| [[20_Source_Registry/sound-design-core|Sound Design Core]] | maps film sound vocabulary into prompt-safe sound contracts |
| [[20_Source_Registry/production-design-core|Production Design Core]] | maps set, prop, costume, material, and graphic-design continuity into prompt-safe contracts |
| [[20_Source_Registry/acting-schools-core|Acting Schools Core]] | records acting lineage source status and prompt-safe translation boundaries |
| [[20_Source_Registry/performance-consent-safety-core|Performance Consent Safety Core]] | maps intimacy, nudity, kissing, body contact, and hyper-exposed work into `performance_consent_boundary` |
| [[20_Source_Registry/rights-provenance-authorization-core|Rights Provenance Authorization Core]] | maps copyright, likeness, open-license, AI-generated-material, and provenance sources into `rights_clearance_contract` |
| [[20_Source_Registry/film-production-professional-standards|Film Production Professional Standards]] | records professional production boundaries for future source expansion |
| [[20_Source_Registry/stunt-action-safety-core|Stunt Action Safety Core]] | maps CSATF safety bulletin source status into `action_safety_boundary` and `safety_boundary` prompt-safe fields |
| [[20_Source_Registry/ai-video-research-core|AI Video Research Core]] | records current AI-video research signals without treating them as provider contracts |
| [[50_Operations/source-cache-policy|Source Cache Policy]] | records whether full external clones should be committed, ignored, or replaced by manifests |
| [[50_Operations/external-source-manifest|External Source Manifest]] | text-only manifest for external source cache URLs, commits, sizes, and roles |
| [[50_Operations/external-source-inventory.json|External Source Inventory]] | generated machine-readable inventory of pinned repo commits, tracked file counts, and selected evidence paths |
| [[50_Operations/source-bibliography.json|Source Bibliography]] | generated machine-readable bibliography of provider, GitHub, film, acting, and AI-video research sources |
| [[50_Operations/source-to-skill-traceability.json|Source To Skill Traceability]] | generated machine-readable map from each source to supported skills, frameworks, and blocked patch items |
| [[50_Operations/source-cache-rebuild|Source Cache Rebuild]] | commands and expected commit checks for reconstructing local source cache |
| [[50_Operations/source-refresh-log|Source Refresh Log]] | dated refresh record for volatile web, repo, film, and acting sources |
| [[50_Operations/obsidian-frontmatter-schema|Obsidian Frontmatter Schema]] | target YAML/app-sync contract for future note normalization |
| [[50_Operations/skill-object-note-template|Skill Object Note Template]] | copy-ready Obsidian note skeleton for future app-readable `skill_object_v1` entries |
| [[50_Operations/skill-object-registry.json|Skill Object Registry]] | generated app-readable registry parsed from gated `skill_object_v1` note frontmatter |
| [[50_Operations/skill-object-routing-fixtures.json|Skill Object Routing Fixtures]] | deterministic match probes for app-side Skill object retrieval without enabling runtime routing |
| [[50_Operations/skill-invocation-packets.json|Skill Invocation Packets]] | generated gated invocation packets that combine Skill objects, source traceability, expected inputs, output contracts, and router-disabled app sync |
| [[50_Operations/skill-knowledge-coverage-matrix|Skill Knowledge Coverage Matrix]] | objective-to-evidence coverage audit for the Obsidian layer |
| [[50_Operations/skill-readiness-audit.json|Skill Readiness Audit]] | generated machine-readable readiness audit that separates KB-ready requirements from blocked installed skill patches |
| [[50_Operations/skill-knowledge-manifest.json|Skill Knowledge Manifest]] | machine-readable inventory of required vault files |
| [[50_Operations/skill-search-index.json|Skill Search Index]] | machine-readable search/match index for app-side discovery |
| [[50_Operations/skill-search-fixtures.json|Skill Search Fixtures]] | deterministic query fixtures for app-side search and routing checks |
| [[50_Operations/skill-link-report.json|Skill Link Report]] | generated Obsidian wiki-link integrity report for vault navigation |
| [[50_Operations/skill-sync-snapshot.json|Skill Sync Snapshot]] | generated content-hash snapshot for app-side Obsidian sync and drift detection |
| [[50_Operations/skill-app-import-manifest.json|Skill App Import Manifest]] | generated ordered load plan for app-side Obsidian import, integrity checks, retrieval, and gate-aware governance |

## Claim Boundary

Do not treat third-party wrappers, community posts, GitHub READMEs, old local memory, or safety-bulletin notes as official platform contracts, legal advice, production safety clearance, or real-performer permission. Use them for workflow patterns and source-dated boundaries unless the active surface or real production process publishes current authority.
