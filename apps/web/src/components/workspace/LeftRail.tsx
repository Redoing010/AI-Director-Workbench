import { dict, type Locale } from '../../lib/i18n';

const projectItems = [
  'directorProduction',
  'script',
  'scenes',
  'beats',
  'shots',
  'finalPromptDelivery',
  'characters',
  'locations',
  'props',
  'assets'
] as const;

const projectItemAnchors: Partial<Record<(typeof projectItems)[number], string>> = {
  finalPromptDelivery: 'final-prompt-delivery'
};

export type ProjectStructureShot = {
  sceneId: string;
  beatId: string;
  shotId: string;
  navLabel: string;
  summary: string;
};

function uniqueCount(values: string[]) {
  return new Set(values.filter(Boolean)).size;
}

export function LeftRail(props: {
  locale: Locale;
  projectTitle: string;
  selectedShotId: string;
  shots: ProjectStructureShot[];
  onShotSelect: (shotId: string) => void;
}) {
  const labels = dict[props.locale];
  const structureSummary = {
    scenes: uniqueCount(props.shots.map((shot) => shot.sceneId)),
    beats: uniqueCount(props.shots.map((shot) => shot.beatId)),
    shots: props.shots.length
  };

  return (
    <aside className="left-rail" aria-label="项目结构">
      <div className="project-switcher">
        <span>{labels.project}</span>
        <strong>{props.projectTitle}</strong>
      </div>
      <nav className="project-nav">
        {projectItems.map((item) => (
          <button
            className={item === 'directorProduction' ? 'active' : ''}
            key={item}
            onClick={() => {
              const targetId = projectItemAnchors[item];

              if (!targetId) {
                return;
              }

              document.getElementById(targetId)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
            }}
          >
            {labels[item]}
          </button>
        ))}
      </nav>
      <section className="structure-summary" aria-label="项目结构摘要">
        <span>{`${labels.scenes} ${structureSummary.scenes}`}</span>
        <span>{`${labels.beats} ${structureSummary.beats}`}</span>
        <span>{`${labels.shots} ${structureSummary.shots}`}</span>
      </section>
      <section className="shot-list" aria-label="镜头列表">
        <p>{labels.currentShot}</p>
        {props.shots.map((shot) => (
          <button
            aria-pressed={shot.shotId === props.selectedShotId}
            className={shot.shotId === props.selectedShotId ? 'shot-pill active' : 'shot-pill'}
            key={shot.shotId}
            onClick={() => props.onShotSelect(shot.shotId)}
            title={shot.summary}
          >
            {shot.navLabel}
          </button>
        ))}
      </section>
    </aside>
  );
}
