import RecentProjects from '../../components/projects/RecentProjects';

export default function RecentPage() {
  return (
    <main className="entry-shell">
      <aside className="entry-sidebar">
        <div className="brand-lockup">
          <span className="brand-mark">D</span>
          <strong>导演制片</strong>
        </div>
        <nav className="entry-nav" aria-label="全局入口">
          <a href="/">新建</a>
          <a className="active" href="/recent">最近</a>
          <a href="/projects/demo">项目</a>
          <a href="/prompt-studio">Prompt Studio</a>
          <a href="/skills">Skill库</a>
          <a href="/history">历史</a>
          <a href="/settings">设置</a>
        </nav>
      </aside>
      <section className="recent-board">
        <h1>最近</h1>
        <div className="project-card-grid">
          <a className="project-card create-card" href="/">
            <span>+</span>
            <strong>新剧本</strong>
            <p>整理专业格式，建立场次与人物</p>
          </a>
          <a className="project-card create-card" href="/projects/demo">
            <span>+</span>
            <strong>新建导演制片项目</strong>
            <p>以逐镜头为核心建立导演工作台</p>
          </a>
          <RecentProjects />
        </div>
      </section>
    </main>
  );
}
