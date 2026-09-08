export default function TopBar({ view, listTab, theme, onNavigate, onToggleTheme }) {
  const linkClass = (active) => `topbar-link${active ? ' active' : ''}`

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div
            className="topbar-brand"
            onClick={() => onNavigate('list', 'notes')}
            onKeyDown={(e) => e.key === 'Enter' && onNavigate('list', 'notes')}
            role="button"
            tabIndex={0}
          >
            <span className="topbar-logo">C</span>
            <div className="topbar-title">
              <span className="topbar-name">Cognify Notes</span>
              <span className="topbar-tagline">AI-powered study tools</span>
            </div>
          </div>
          <nav className="topbar-nav" aria-label="Primary">
            <button
              className={linkClass(view === 'list' && listTab === 'notes')}
              onClick={() => onNavigate('list', 'notes')}
            >
              Notes
            </button>
            <button
              className={linkClass(view === 'list' && listTab === 'groups')}
              onClick={() => onNavigate('list', 'groups')}
            >
              Groups
            </button>
            <button className={linkClass(view === 'create')} onClick={() => onNavigate('create')}>
              + Create
            </button>
            <button
              className="theme-toggle"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? '☀' : '\u{1F319}'}
            </button>
          </nav>
        </div>
      </header>
      <div className="topbar-spacer" />
    </>
  )
}
