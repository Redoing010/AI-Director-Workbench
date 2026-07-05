import { sampleShotPackage } from '@aidir/core';

export function ShotLab() {
  return (
    <main className="shot-lab">
      <div className="center-tabs">
        <button>Outline</button>
        <button className="active">Shot Lab</button>
        <button>Actor</button>
        <button>Camera</button>
        <button>Blender</button>
        <button>Prompt</button>
      </div>
      <section className="shot-header">
        <p className="eyebrow">Current Shot</p>
        <h1>Shot 1A</h1>
        <p>One main action, one camera movement, motivated light.</p>
      </section>
      <div className="section-grid">
        {Object.entries(sampleShotPackage.sections).map(([key, section]) => (
          <article key={key} className="section-card">
            <h2>{key}</h2>
            <p>{section.content}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
