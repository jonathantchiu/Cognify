import Icon, { Logo } from './Icon'

// Floating glass bar: brand, section switcher, new-note and theme controls.
export default function TopNav({ view, listTab, theme, noteCount, groupCount, onNavigate, onToggleTheme }) {
  const isNotes = (view === 'list' && listTab === 'notes') || view === 'detail'
  const isGroups = (view === 'list' && listTab === 'groups') || view === 'group-detail'
  const nextTheme = theme === 'dark' ? 'light' : 'dark'
  const tabIndex = isGroups ? 1 : 0

  return (
    <header className="topnav">
      <div className="topnav-inner">
        <button type="button" className="brand" onClick={() => onNavigate('list', 'notes')}>
          <Logo />
          <span className="brand-name" translate="no">Cognify</span>
        </button>

        <nav
          className={`nav-tabs${isNotes || isGroups ? '' : ' is-idle'}`}
          aria-label="Primary"
          style={{ '--seg-i': tabIndex, '--seg-n': 2 }}
        >
          <span className="nav-thumb" aria-hidden="true" />
          <button
            type="button"
            className={`nav-tab${isNotes ? ' active' : ''}`}
            aria-current={isNotes ? 'page' : undefined}
            onClick={() => onNavigate('list', 'notes')}
          >
            Notes <span className="nav-count">{noteCount}</span>
          </button>
          <button
            type="button"
            className={`nav-tab${isGroups ? ' active' : ''}`}
            aria-current={isGroups ? 'page' : undefined}
            onClick={() => onNavigate('list', 'groups')}
          >
            Groups <span className="nav-count">{groupCount}</span>
          </button>
        </nav>

        <div className="topnav-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={`Switch to ${nextTheme} mode`}
            title={`Switch to ${nextTheme} mode`}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm topnav-new"
            onClick={() => onNavigate('create')}
            aria-current={view === 'create' ? 'page' : undefined}
          >
            <Icon name="plus" size={16} />
            <span>New Note</span>
            <kbd aria-hidden="true">N</kbd>
          </button>
        </div>
      </div>
    </header>
  )
}
