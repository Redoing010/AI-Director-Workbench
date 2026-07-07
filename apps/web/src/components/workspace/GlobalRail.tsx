import { dict, type Locale } from '../../lib/i18n';

const globalItems = [
  { key: 'new', href: '/' },
  { key: 'recent', href: '/recent' },
  { key: 'projects', href: '/projects/demo' },
  { key: 'promptStudio', href: '/prompt-studio' },
  { key: 'skills', href: '/skills' },
  { key: 'history', href: '/history' },
  { key: 'settings', href: '/settings' }
] as const;

export function GlobalRail(props: {
  locale: Locale;
  projectHref?: string | undefined;
  promptStudioHref?: string | undefined;
}) {
  const labels = dict[props.locale];

  return (
    <aside className="global-rail" aria-label="全局入口">
      <div className="brand-lockup compact">
        <span className="brand-mark">D</span>
      </div>
      <nav>
        {globalItems.map((item) => {
          const href =
            item.key === 'projects'
              ? props.projectHref ?? item.href
              : item.key === 'promptStudio'
                ? props.promptStudioHref ?? item.href
                : item.href;

          return (
            <a className={item.key === 'projects' ? 'active' : ''} href={href} key={item.key}>
              {labels[item.key]}
            </a>
          );
        })}
      </nav>
    </aside>
  );
}
