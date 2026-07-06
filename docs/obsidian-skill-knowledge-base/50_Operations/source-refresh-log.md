# Source Refresh Log

tags: #source-refresh #dated-claims #external-evidence

checked: 2026-07-06
status: source_refresh_v1

## Purpose

Record current source checks for volatile AI-video, external repository, and film/performance references used by the Obsidian skill knowledge base.

This note does not turn any source into runtime truth. It records which sources were reachable and how their claims should be used locally.

## Current Source Checks

| source | URL | current observation | local use |
| --- | --- | --- | --- |
| ByteDance Seedance 2.0 page | https://seed.bytedance.com/en/seedance2_0 | official model-positioning page is reachable and still frames Seedance 2.0 as multimodal audio-video generation with reference/control claims | source-dated model positioning only |
| Seedance 2.0 arXiv model card | https://arxiv.org/abs/2604.14148 | arXiv page is reachable; model card submitted 2026-04-15 and records text/image/audio/video modality claims plus published duration/resolution/reference limits | model-family context; not provider API truth |
| Runway model list | https://docs.dev.runwayml.com/guides/models/ | Runway API model page is reachable and currently lists `seedance2`, `seedance2_fast`, and `seedance2_mini` among Generate Video models | volatile provider-surface signal; must be rechecked before execution |
| Yale Film Analysis Guide | https://filmanalysis.yale.edu/ | guide is reachable and exposes film vocabulary across mise-en-scene, cinematography, editing, and sound | stable vocabulary source |
| Yale Mise-en-scene Space | https://filmanalysis.yale.edu/mise-en-scene/ | Yale mise-en-scene page is reachable and describes space, deep/shallow staging, frontality, offscreen space, decor, costume, and acting as elements that shape relationships in the diegetic world | source for blocking/staging vocabulary |
| DGA Craft | https://www.dga.org/Craft | DGA Craft page is reachable and presents directing craft materials including Director Q&As, visual history interviews, podcast episodes, and DGA Quarterly craft writing | professional directing-craft source; not a universal style rule |
| Nicholl Scoring Rubric | https://www.oscars.org/sites/oscars/files/2025-05/Nicholl_Scoring_Rubric_0.pdf?VersionId=aXuyjFCEk2BV.xAlWb9VJ2ubCenaKb82 | Academy Nicholl scoring rubric PDF is reachable and evaluates story, voice, characters, craft, conflict/action causality, emotional connection, and meaning | screenplay-evaluation source for script-analysis gates |
| BVR Script Supervisor | https://www.regieverband.de/berufsbild/script-supervisor | BVR professional profile is reachable and describes script-supervision work across preparation, continuity documentation, actor/action/text continuity, axes/eyelines, prop/costume/makeup support, reports, and advisory support for directing/camera | script-supervision source for continuity locks and accepted-state discipline |
| American Society of Cinematographers | https://theasc.com/about/ | ASC about page is reachable and anchors cinematography as both art and technical craft | professional cinematography source |
| American Cinema Editors | https://americancinemaeditors.org/about-ace/ | ACE about page is reachable and anchors editing as a creative motion-picture profession | professional editing source |
| Art Directors Guild | https://adg.org/ | ADG page is reachable and identifies art directors, set designers, model makers, illustrators, matte artists, graphic/scenic artists, and physical/digital set-element work | production-design and art-department role source |
| Costume Designers Guild | https://costumedesignersguild.com/what-is-costume-design/ | CDG costume design page is reachable and frames costume as visual storytelling that communicates identity, era, status, emotional state, continuity, and character transformation | costume-design and wardrobe-continuity source |
| Lee Strasberg Method Acting | https://strasberg.edu/about/what-is-method-acting/ | Strasberg page is reachable and explains Method Acting as systematic actor training and role preparation | acting lineage source; prompt translation must stay ethical and visible-action based |
| Neighborhood Playhouse Meisner | https://www.neighborhoodplayhouse.org/ | official school page is reachable and identifies the Neighborhood Playhouse as the home of the Meisner Technique with full-time actor training rooted in disciplined scene work and repetition | acting lineage source for listening and trigger-response behavior |
| Atlantic Acting School Practical Aesthetics | https://atlanticactingschool.org/ | official school page is reachable and describes Practical Aesthetics / Atlantic Technique as in-depth conservatory training based on creative, technical, and analytical actor tools | acting lineage source for action-based script analysis |
| MICHA Michael Chekhov | https://www.michaelchekhov.org/ | official organization page is reachable and frames the Michael Chekhov technique as psycho-physical training using movement and imagination | acting lineage source for reduced psychological gesture and body impulse |
| NO FAKES Act of 2025 | https://www.congress.gov/bill/119th-congress/senate-bill/1367 | Congress.gov page is reachable for S.1367 in the 119th Congress and tracks proposed federal digital-replica legislation | policy watch for voice/visual likeness authorization and AI-video rights boundaries |
| US Copyright Office AI Initiative | https://www.copyright.gov/ai/ | USCO AI page is reachable and lists the multi-part AI report, including digital replicas, copyrightability, and the Part 3 generative AI training pre-publication report | official hub for AI copyright policy sources; not legal advice |
| USCO AI Registration Guidance | https://www.copyright.gov/ai/ai_policy_guidance.pdf | USCO guidance PDF is reachable and states registration practice for works containing AI-generated material, including human-authorship contribution disclosure and exclusion of more-than-de-minimis AI-generated content | registration-boundary source for AI-generated material disclosure |
| USCO AI Digital Replicas Report | https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-1-Digital-Replicas-Report.pdf | Part 1 report is reachable and addresses realistic voice/appearance replicas, unauthorized digital replica harms, and recommended federal protection contours while noting style is not recommended for new legislation coverage | digital-replica policy source and likeness-risk boundary |
| USCO AI Copyrightability Report | https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf | Part 2 report is reachable and addresses copyrightability of generative-AI outputs | copyrightability source for generated-output ownership caveats |
| USCO AI Training Report | https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-3-Generative-AI-Training-Report-Pre-Publication-Version.pdf | Part 3 pre-publication report is reachable and covers generative AI training policy topics; the USCO AI page says a final version is expected without substantive changes in analysis or conclusions | training/licensing policy source; not provider-specific clearance |
| USCO Derivative Works Circular 14 | https://www.copyright.gov/circs/circ14.pdf | Circular 14 is reachable and states that derivative-work protection covers new additions only and that only a copyright owner may authorize adaptations | derivative-work and preexisting-material boundary source |
| Creative Commons Licenses | https://creativecommons.org/cc-licenses/ | CC licenses page is reachable and lists license types with attribution, ShareAlike, NoDerivatives, NonCommercial, and permission-in-advance language | open-license source for provenance and license-terms fields |
| ACES Documentation | https://docs.acescentral.com/ | ACES documentation is reachable and frames ACES as an industry standard for managing color and digital files from capture through editing, VFX, mastering, presentation, archiving, and remastering | color-management source for show-look notes, output caveats, and delivery-boundary language |
| SMPTE ACES Standards | https://www.smpte.org/standards/aces-standards | SMPTE ACES standards page is reachable and lists the ACES standards suite for interchange, image containers, image sequences, IMF archive context, and related color-transform documents | standards-body anchor for color workflow language; not proof of local pipeline compliance |
| ACES Metadata File | https://docs.acescentral.com/amf/specification/ | ACES AMF specification page is reachable and defines a sidecar XML metadata file for recreating ACES viewing pipelines, including input, look, output, and working-location information | metadata source for viewing-pipeline evidence; not proof that generated video carries AMF |
| Common LUT Format | https://docs.acescentral.com/clf/introduction/ | ACES CLF page is reachable and describes a format for communicating ordered color operators, LUTs, ASC-CDL, shaper functions, and related metadata across tools | transform-exchange source; not a prompt-level LUT application claim |
| ACES Output Transform Structure | https://docs.acescentral.com/system-components/output-transforms/technical-details/rendering-overview/ | ACES output-transform page is reachable and separates rendering transform, tone mapping, chroma/gamut compression, white limiting, display encoding, and device configuration | output-boundary source for HDR/SDR and display caveats |
| OpenColorIO | https://opencolorio.org/ | OpenColorIO page is reachable and frames OCIO as a complete color-management solution for motion picture production, VFX, and computer animation with config and application integration | tooling/source for pipeline handoff; not evidence that the app/provider runs OCIO |
| Cinema Audio Society | https://cinemaaudiosociety.org/about-us/ | CAS about page is reachable and identifies the society as a professional organization for production and post-production sound mixers, including foley, ADR, scoring, and re-recording roles | professional sound role source for sync, mix, and sound-as-narrative boundaries |
| EBU R 128 | https://tech.ebu.ch/publications/r128/ | EBU R 128 page is reachable and describes loudness normalisation, -23 LUFS average programme loudness, loudness range, maximum true peak descriptors, and version 5.0 from November 2023 | audio-delivery boundary source; not prompt or provider capability truth |
| Contract Services Safety Bulletins | https://www.csatf.org/production-affairs-safety/safety-bulletins/ | CSATF safety bulletin page is reachable and lists industry safety guidance including stunts, specialized activities, edged/piercing/projectile props, and long/successive takes; the page frames the bulletins as guidelines rather than binding laws or regulations | action safety boundary source; not legal advice, stunt coordination, or real shoot safety clearance |
| Blender Manual Cameras | https://docs.blender.org/manual/en/latest/render/cameras.html | official Blender manual page is reachable and supports camera lens/FOV, sensor fit, safe areas, background image/movie, viewport display, and composition-guide vocabulary | constructible previs tooling source; not Seedance provider behavior or final output adherence |
| Blender Manual Keyframes | https://docs.blender.org/manual/en/latest/animation/keyframes/index.html | official Blender manual page is reachable and supports keyframe, interpolation, keyframe type, insertion, editing, and keying-set vocabulary | timing/blocking previs vocabulary source; not character performance or provider reference-video support |
| Blender Python API Camera | https://docs.blender.org/api/current/bpy.types.Camera.html | official Blender API page is reachable and documents Camera data fields such as lens, angle, sensor, depth of field, background images, composition guides, safe areas, and `view_frame` | API tooling source; not a downstream AI-video guarantee |
| CineTechBench | https://arxiv.org/abs/2505.15145 | arXiv page is reachable and defines seven cinematographic dimensions for model understanding/generation evaluation | AI-video craft benchmark signal |
| FilMaster | https://arxiv.org/abs/2506.18899 | arXiv page is reachable and describes camera-language design plus post-production rhythm stages for film generation | AI-video system-design signal |
| Camera Artist | https://arxiv.org/abs/2604.09195 | arXiv page was found on 2026-07-06 and frames agentic cinematography around storyboard recursion, cinematic language, and shot-to-shot continuity | AI-video system-design signal; not product architecture |
| AV-Phys Bench | https://arxiv.org/abs/2605.07061 | arXiv page was found on 2026-07-06 and evaluates visual, audio, and cross-modal physical consistency in joint audio-video generation, including event and environment transitions | AI-video QC signal for sync sound, transition physics, and retake review |
| Moving Actors Filming Planning | https://arxiv.org/abs/2404.03103 | arXiv page is reachable and frames moving-actor group filming as a view-planning and coverage problem where actor groups split, merge, and reform | planning analogy for group blocking, coverage priority, and occlusion risk |
| Before the Shutter | https://arxiv.org/abs/2605.30318 | arXiv page is reachable and frames pre-capture planning around subject pose, camera configuration, lighting devices, scene affordances, subject-scene relations, and physical feasibility | planning analogy for pose/camera/light coordination |
| Seed2.0 Model Card | https://arxiv.org/abs/2607.00248 | arXiv page was found on 2026-07-06 and names a broader Seed2.0 model family for reasoning/search/visual understanding | namespace collision watch; not Seedance 2.0 video truth |
| Emily2040/seedance-2.0 | https://github.com/Emily2040/seedance-2.0 | GitHub page is reachable; public repo remains organized around Seedance skill OS, source-dated platform facts, reference roles, state, continuation, and retake protocol | workflow evidence and comparison source |
| Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases | https://github.com/Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases | GitHub page is reachable; public repo presents 25 curated Blender + Seedance cases for camera control, previs, blocking, references, and workflow limits | motion-previs evidence source |

## Do Not Infer

- Do not treat Seedance marketing or arXiv model-card claims as current API limits.
- Do not treat Runway model names as universal Seedance model names across other providers.
- Do not treat GitHub community repositories as official platform contracts.
- Do not conflate `Seed2.0` general model-card claims with `Seedance 2.0` video model claims.
- Do not treat DGA craft materials as universal directing formulas or permission to imitate a named director's protected style.
- Do not treat the Nicholl rubric as a rigid screenplay formula or a complete professional script coverage system.
- Do not treat BVR script-supervision role guidance as a universal labor contract, legal standard, or permission to override department-owned continuity responsibilities.
- Do not convert Yale staging vocabulary into mandatory style rules or protected shot templates.
- Do not treat moving-actor robotics planning or portrait-planning research as film-directing rules, prompt schemas, provider controls, or proof that generated models can preserve complex blocking.
- Do not treat AV-Phys benchmark rankings as provider guarantees for production audio-video physics.
- Do not adopt AI-video research paper architecture as product architecture without separate design review.
- Do not convert acting-system language into private trauma prompts or invisible psychology.
- Do not treat acting-school training pages as actor coaching instructions inside generated prompts; convert them only into fictional, observable screen behavior.
- Do not treat the NO FAKES Act tracker as enacted law, legal advice, or complete rights clearance.
- Do not treat USCO AI reports, registration guidance, Circular 14, or Creative Commons license pages as legal advice, global clearance, or proof that a specific asset/reference/output is cleared.
- Do not use public availability, search-result visibility, or user-provided status as a substitute for `provenance_record`, `authorization_state`, and `license_terms`.
- Do not treat ACES or SMPTE standards language as prompt controls, provider guarantees, or proof of delivery compliance without a real color pipeline and QC evidence.
- Do not treat AMF, CLF, output transforms, LUTs, or OpenColorIO configs as generated-video evidence unless actual metadata, transform files, toolchain execution, and QC are present.
- Do not treat CAS role language or EBU R 128 loudness terms as proof of professional mix, measured LUFS, true peak, stems, or delivery compliance.
- Do not treat ADG/CDG role language as authorization to copy protected production designs, costumes, logos, uniforms, insignia, or third-party reference boards.
- Do not treat Contract Services Safety Bulletins as legal advice, stunt coordination, real shoot safety clearance, or permission for actors/crew/users to perform hazardous action.
- Do not let Blender previs control identity, final lighting, final style, canon state, or protected likeness.

## Local Routing

| signal | local route |
| --- | --- |
| active API model ID, price, upload limit, region, or policy | source-gated `seedance-2-operator` check before execution |
| Seedance sequence, continuation, or retake pattern | [[20_Source_Registry/seedance-reference-index|Seedance Reference Index]] and [[30_Production_Frameworks/retake-qc-taxonomy|Retake QC Taxonomy]] |
| screenplay, source scene, story engine, or script-to-shot breakdown | [[20_Source_Registry/directing-screenwriting-core|Directing Screenwriting Core]], [[30_Production_Frameworks/script-to-shot-breakdown-map|Script To Shot Breakdown Map]], [[30_Production_Frameworks/ai-video-os-protocol-map|AI Video OS Protocol Map]] |
| Blender camera path, timing, blocking, or spatial choreography | [[30_Production_Frameworks/motion-previs-gate|Motion Previs Gate]] |
| film vocabulary for camera, edit, light, and sound | [[20_Source_Registry/film-studies-core|Film Studies Core]], [[30_Production_Frameworks/cinematography-to-prompt-map|Cinematography To Prompt Map]], [[30_Production_Frameworks/editing-sound-continuity-map|Editing Sound Continuity Map]] |
| blocking, staging depth, actor path, movement cue, camera coordination, coverage priority, or occlusion risk | [[20_Source_Registry/blocking-staging-core|Blocking Staging Core]], [[30_Production_Frameworks/blocking-performance-camera-map|Blocking Performance Camera Map]], [[30_Production_Frameworks/motion-previs-gate|Motion Previs Gate]] |
| screen direction, eyeline, action/text, prop, wardrobe, makeup, weather, sound, or accepted-state continuity | [[20_Source_Registry/script-supervision-continuity-core|Script Supervision Continuity Core]], [[30_Production_Frameworks/continuity-tracking-map|Continuity Tracking Map]], [[30_Production_Frameworks/retake-qc-taxonomy|Retake QC Taxonomy]] |
| set, prop, costume, material, or graphic-text continuity | [[20_Source_Registry/production-design-core|Production Design Core]], [[30_Production_Frameworks/production-design-to-prompt-map|Production Design To Prompt Map]], [[30_Production_Frameworks/reference-role-boundary-matrix|Reference Role Boundary Matrix]] |
| copyright, likeness, digital replica, CC license, AI-generated material disclosure, public-domain/open-license boundary, or reference provenance | [[20_Source_Registry/rights-provenance-authorization-core|Rights Provenance Authorization Core]], [[30_Production_Frameworks/rights-clearance-reference-map|Rights Clearance Reference Map]], [[30_Production_Frameworks/reference-role-boundary-matrix|Reference Role Boundary Matrix]] |
| color management, show-look, HDR/SDR caveat, output transform, LUT/CLF, OCIO config, or delivery color boundary | [[20_Source_Registry/color-management-delivery-core|Color Management Delivery Core]], [[30_Production_Frameworks/color-pipeline-delivery-map|Color Pipeline Delivery Map]], [[20_Source_Registry/film-production-professional-standards|Film Production Professional Standards]], [[30_Production_Frameworks/cinematography-to-prompt-map|Cinematography To Prompt Map]], [[30_Production_Frameworks/film-craft-qc-checklist|Film Craft QC Checklist]] |
| sound role, sync-only policy, loudness, true peak, stems, or M&E boundary | [[20_Source_Registry/sound-design-core|Sound Design Core]], [[30_Production_Frameworks/editing-sound-continuity-map|Editing Sound Continuity Map]], [[20_Source_Registry/film-production-professional-standards|Film Production Professional Standards]] |
| stunt, fight, fall, weapon-like prop, long/successive take, or real performer permission | [[20_Source_Registry/stunt-action-safety-core|Stunt Action Safety Core]], [[30_Production_Frameworks/action-safety-to-prompt-map|Action Safety To Prompt Map]] |
| acting and performance translation | [[20_Source_Registry/performance-acting-core|Performance Acting Core]] and [[30_Production_Frameworks/acting-performance-to-prompt-map|Acting Performance To Prompt Map]] |
| source quality, category, volatility, and do-not-infer metadata | [[50_Operations/source-bibliography.json|Source Bibliography]] |

## Refresh Rule

Refresh this note whenever a production task depends on volatile provider facts or before converting patch queue items into installed skill changes.
