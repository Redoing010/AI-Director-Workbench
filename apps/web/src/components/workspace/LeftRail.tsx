export function LeftRail() {
  return (
    <aside className="left-rail">
      <div className="rail-tabs">
        <button className="active">Script</button>
        <button>Beats</button>
        <button>Shots</button>
      </div>
      <div className="scene-list">
        <button className="scene-item active">Scene 1 / Shot 1A</button>
        <button className="scene-item">Scene 2 / Shot 2A</button>
      </div>
    </aside>
  );
}
