import type { Locale } from '../../lib/i18n';
import { ShotLab } from '../shot-lab/ShotLab';
import { LeftRail } from './LeftRail';
import { RightPanel } from './RightPanel';

export function WorkspaceShell(props: { locale: Locale; projectTitle: string }) {
  return (
    <div className="workspace-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">AI Director OS</p>
          <h1>{props.projectTitle}</h1>
        </div>
        <div className="topbar-actions">
          <button>{props.locale === 'zh-CN' ? '中文 / EN' : 'EN / 中文'}</button>
          <button>Export</button>
          <button>Save</button>
        </div>
      </header>
      <div className="workspace-grid">
        <LeftRail />
        <ShotLab />
        <RightPanel />
      </div>
    </div>
  );
}
