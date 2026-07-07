from __future__ import annotations

import json

from obsidian_skill_knowledge_base_config import KB


BIBLIOGRAPHY_PATH = KB / "50_Operations" / "source-bibliography.json"

REQUIRED_SOURCE_IDS = {
    "bytedance-seedance-20-page",
    "seedance-20-arxiv-model-card",
    "runway-model-list",
    "emily2040-seedance-20",
    "evolink-blender-seedance-workflow",
    "blender-manual-cameras",
    "blender-manual-keyframes",
    "blender-python-api-camera",
    "yale-film-analysis-guide",
    "asc-about",
    "american-cinema-editors-about",
    "lee-strasberg-method-acting",
    "stanislavski-system-overview",
    "meisner-technique-overview",
    "stella-adler-overview",
    "practical-aesthetics-overview",
    "michael-chekhov-overview",
    "neighborhood-playhouse-meisner",
    "atlantic-acting-school-practical-aesthetics",
    "micha-michael-chekhov-technique",
    "no-fakes-act-2025",
    "usco-ai-initiative-page",
    "usco-ai-registration-guidance",
    "usco-ai-digital-replicas-report",
    "usco-ai-copyrightability-report",
    "usco-ai-training-report",
    "usco-derivative-works-circular-14",
    "creative-commons-licenses",
    "aces-color-management-docs",
    "smpte-aces-standards-suite",
    "aces-amf-specification",
    "aces-common-lut-format",
    "aces-output-transform-structure",
    "opencolorio-color-management",
    "cinema-audio-society-about",
    "ebu-r128-loudness",
    "art-directors-guild-production-design",
    "costume-designers-guild-costume-design",
    "dga-craft-directing",
    "academy-nicholl-scoring-rubric",
    "bvr-script-supervisor-berufsbild",
    "yale-mise-en-scene-space",
    "cinetechbench",
    "filmaster",
    "camera-artist",
    "seed20-general-model-card",
    "av-phys-bench",
    "multi-robot-moving-actors-filming",
    "before-the-shutter-3d-portrait-planning",
    "csatf-safety-bulletins",
    "intimacy-on-set-guidelines",
    "sag-aftra-intimacy-coordinator-standards",
}

REQUIRED_CATEGORIES = {
    "provider_surface",
    "github_workflow",
    "blender_official_tooling",
    "film_studies",
    "cinematography_professional",
    "editing_professional",
    "acting_institute",
    "acting_secondary",
    "ai_video_research",
    "name_collision_watch",
    "legal_policy_watch",
    "copyright_policy",
    "copyright_registration_guidance",
    "open_license_framework",
    "color_management_standard",
    "color_pipeline_tooling",
    "sound_professional",
    "audio_delivery_standard",
    "production_design_professional",
    "costume_design_professional",
    "directing_professional",
    "screenwriting_evaluation",
    "script_supervision_professional",
    "stunt_action_safety",
    "performance_consent_safety",
}

REQUIRED_URLS = {
    "https://seed.bytedance.com/en/seedance2_0",
    "https://arxiv.org/abs/2604.14148",
    "https://docs.dev.runwayml.com/guides/models/",
    "https://github.com/Emily2040/seedance-2.0",
    "https://github.com/Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases",
    "https://docs.blender.org/manual/en/latest/render/cameras.html",
    "https://docs.blender.org/manual/en/latest/animation/keyframes/index.html",
    "https://docs.blender.org/api/current/bpy.types.Camera.html",
    "https://filmanalysis.yale.edu/",
    "https://theasc.com/about/",
    "https://americancinemaeditors.org/about-ace/",
    "https://strasberg.edu/about/what-is-method-acting/",
    "https://en.wikipedia.org/wiki/Stanislavski%27s_system",
    "https://en.wikipedia.org/wiki/Meisner_technique",
    "https://en.wikipedia.org/wiki/Stella_Adler",
    "https://en.wikipedia.org/wiki/Practical_aesthetics",
    "https://en.wikipedia.org/wiki/Michael_Chekhov",
    "https://www.neighborhoodplayhouse.org/",
    "https://atlanticactingschool.org/",
    "https://www.michaelchekhov.org/",
    "https://www.congress.gov/bill/119th-congress/senate-bill/1367",
    "https://www.copyright.gov/ai/",
    "https://www.copyright.gov/ai/ai_policy_guidance.pdf",
    "https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-1-Digital-Replicas-Report.pdf",
    "https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf",
    "https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-3-Generative-AI-Training-Report-Pre-Publication-Version.pdf",
    "https://www.copyright.gov/circs/circ14.pdf",
    "https://creativecommons.org/cc-licenses/",
    "https://docs.acescentral.com/",
    "https://www.smpte.org/standards/aces-standards",
    "https://docs.acescentral.com/amf/specification/",
    "https://docs.acescentral.com/clf/introduction/",
    "https://docs.acescentral.com/system-components/output-transforms/technical-details/rendering-overview/",
    "https://opencolorio.org/",
    "https://cinemaaudiosociety.org/about-us/",
    "https://tech.ebu.ch/publications/r128/",
    "https://adg.org/",
    "https://costumedesignersguild.com/what-is-costume-design/",
    "https://www.dga.org/Craft",
    "https://www.oscars.org/sites/oscars/files/2025-05/Nicholl_Scoring_Rubric_0.pdf?VersionId=aXuyjFCEk2BV.xAlWb9VJ2ubCenaKb82",
    "https://www.regieverband.de/berufsbild/script-supervisor",
    "https://filmanalysis.yale.edu/mise-en-scene/",
    "https://arxiv.org/abs/2505.15145",
    "https://arxiv.org/abs/2506.18899",
    "https://arxiv.org/abs/2604.09195",
    "https://arxiv.org/abs/2607.00248",
    "https://arxiv.org/abs/2605.07061",
    "https://arxiv.org/abs/2404.03103",
    "https://arxiv.org/abs/2605.30318",
    "https://www.csatf.org/production-affairs-safety/safety-bulletins/",
    "https://www.intimacyonset.com/intimacy-on-set-guidelines/",
    "https://www.intimacyonset.com/sag-aftra-standards-and-protocols-for-the-use-of-intimacy-coordinators/",
}


def main() -> int:
    if not BIBLIOGRAPHY_PATH.is_file():
        print(f"missing source bibliography: {BIBLIOGRAPHY_PATH.relative_to(KB)}")
        return 1

    from generate_obsidian_source_bibliography import build_bibliography

    bibliography = json.loads(BIBLIOGRAPHY_PATH.read_text(encoding="utf-8"))
    generated = build_bibliography()
    failures: list[str] = []

    if bibliography != generated:
        failures.append("source bibliography is out of date")

    if bibliography.get("id") != "ai-director-source-bibliography":
        failures.append("bibliography id mismatch")

    entries = bibliography.get("sources", [])
    source_ids = {entry.get("id") for entry in entries}
    categories = {entry.get("category") for entry in entries}
    urls = {entry.get("url") for entry in entries}

    missing_ids = REQUIRED_SOURCE_IDS - source_ids
    for source_id in sorted(missing_ids):
        failures.append(f"missing source id: {source_id}")

    missing_categories = REQUIRED_CATEGORIES - categories
    for category in sorted(missing_categories):
        failures.append(f"missing source category: {category}")

    missing_urls = REQUIRED_URLS - urls
    for url in sorted(missing_urls):
        failures.append(f"missing source URL: {url}")

    for entry in entries:
        source_id = entry.get("id", "<unknown>")
        if not entry.get("checked_on"):
            failures.append(f"{source_id}: missing checked_on")
        if not entry.get("quality_tier"):
            failures.append(f"{source_id}: missing quality_tier")
        if not entry.get("local_use"):
            failures.append(f"{source_id}: missing local_use")
        if not entry.get("do_not_infer"):
            failures.append(f"{source_id}: missing do_not_infer")
        if not entry.get("supports_notes"):
            failures.append(f"{source_id}: missing supports_notes")

    if failures:
        for failure in failures:
            print(failure)
        if "source bibliography is out of date" in failures:
            print("run: python3 scripts/generate_obsidian_source_bibliography.py --write")
        return 1

    print(f"obsidian source bibliography ok: {len(entries)} sources")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
