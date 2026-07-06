from __future__ import annotations

from obsidian_skill_knowledge_base_config import KB


REFRESH_LOG_PATH = KB / "50_Operations" / "source-refresh-log.md"

REQUIRED_MARKERS = [
    "checked: 2026-07-06",
    "ByteDance Seedance 2.0 page",
    "Seedance 2.0 arXiv model card",
    "Runway model list",
    "Yale Film Analysis Guide",
    "American Society of Cinematographers",
    "American Cinema Editors",
    "Lee Strasberg Method Acting",
    "Neighborhood Playhouse Meisner",
    "Atlantic Acting School Practical Aesthetics",
    "MICHA Michael Chekhov",
    "NO FAKES Act of 2025",
    "US Copyright Office AI Initiative",
    "USCO AI Registration Guidance",
    "USCO AI Digital Replicas Report",
    "USCO AI Copyrightability Report",
    "USCO AI Training Report",
    "USCO Derivative Works Circular 14",
    "Creative Commons Licenses",
    "ACES Documentation",
    "SMPTE ACES Standards",
    "ACES Metadata File",
    "Common LUT Format",
    "ACES Output Transform Structure",
    "OpenColorIO",
    "Cinema Audio Society",
    "EBU R 128",
    "Art Directors Guild",
    "Costume Designers Guild",
    "DGA Craft",
    "Nicholl Scoring Rubric",
    "BVR Script Supervisor",
    "Yale Mise-en-scene Space",
    "CineTechBench",
    "FilMaster",
    "Camera Artist",
    "Seed2.0 Model Card",
    "AV-Phys Bench",
    "Moving Actors Filming Planning",
    "Before the Shutter",
    "Blender Manual Cameras",
    "Blender Manual Keyframes",
    "Blender Python API Camera",
    "pending_live_refresh",
    "current web tool did not return page content",
    "Emily2040/seedance-2.0",
    "Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases",
    "Do Not Infer",
    "source-gated",
]

REQUIRED_URLS = [
    "https://seed.bytedance.com/en/seedance2_0",
    "https://arxiv.org/abs/2604.14148",
    "https://docs.dev.runwayml.com/guides/models/",
    "https://filmanalysis.yale.edu/",
    "https://theasc.com/about/",
    "https://americancinemaeditors.org/about-ace/",
    "https://strasberg.edu/about/what-is-method-acting/",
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
    "https://github.com/Emily2040/seedance-2.0",
    "https://github.com/Evolink-AI/Awesome-Blender-Seedance-Workflow-Usecases",
]


def main() -> int:
    if not REFRESH_LOG_PATH.is_file():
        print(f"missing source refresh log: {REFRESH_LOG_PATH.relative_to(KB)}")
        return 1

    text = REFRESH_LOG_PATH.read_text(encoding="utf-8")
    failures: list[str] = []
    for marker in REQUIRED_MARKERS:
        if marker not in text:
            failures.append(f"source refresh log missing marker: {marker}")

    for url in REQUIRED_URLS:
        if url not in text:
            failures.append(f"source refresh log missing URL: {url}")

    if failures:
        for failure in failures:
            print(failure)
        return 1

    print("obsidian skill source refresh ok")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
