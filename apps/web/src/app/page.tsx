import { CreativeIntakePanel } from '../components/intake/CreativeIntakePanel';
import { ProjectCreatePanel } from '../components/projects/ProjectCreatePanel';

export default function HomePage() {
  return (
    <main className="entry-shell">
      <aside className="entry-sidebar">
        <div className="brand-lockup">
          <span className="brand-mark">D</span>
          <strong>导演制片</strong>
        </div>
        <nav className="entry-nav" aria-label="全局入口">
          <a className="active" href="/">新建</a>
          <a href="/recent">最近</a>
          <a href="/projects/demo">项目</a>
          <a href="/prompt-studio">Prompt Studio</a>
          <a href="/skills">Skill库</a>
          <a href="/history">历史</a>
          <a href="/settings">设置</a>
        </nav>
      </aside>
      <section className="new-project-panel" aria-label="新建导演项目">
        <p className="entry-greeting">下午好，导演</p>
        <h1>帮您处理剧本、镜头或从新想法开始？</h1>
        <div className="entry-prompt-box">
          <p>输入一句戏剧动作、场景片段或镜头问题</p>
          <button>添加文件</button>
        </div>
        <ProjectCreatePanel />
        <div className="entry-actions" aria-label="创作动作">
          <a href="/projects/demo">整理格式</a>
          <a href="/projects/demo">导演分析</a>
          <a href="/projects/demo">角色调度</a>
          <a href="/projects/demo">镜头设计</a>
          <a href="/prompt-studio">生成提示词</a>
          <a href="/skills">Skill优化</a>
          <a href="/history">查看历史</a>
        </div>
        <CreativeIntakePanel />
      </section>
    </main>
  );
}
