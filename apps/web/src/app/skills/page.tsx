import { SkillLibraryPanel } from '../../components/skills/SkillLibraryPanel';

export default function SkillLibraryPage() {
  return (
    <main className="entry-shell">
      <aside className="entry-sidebar">
        <div className="brand-lockup">
          <span className="brand-mark">D</span>
          <strong>导演制片</strong>
        </div>
        <nav className="entry-nav" aria-label="全局入口">
          <a href="/">新建</a>
          <a href="/recent">最近</a>
          <a href="/projects/demo">项目</a>
          <a href="/prompt-studio">Prompt Studio</a>
          <a className="active" href="/skills">Skill库</a>
          <a href="/history">历史</a>
          <a href="/settings">设置</a>
        </nav>
      </aside>

      <SkillLibraryPanel />
    </main>
  );
}
