import Icon from './Icon'
import { formatDate } from '../lib/time'
import { themeVars } from '../lib/noteTheme'

export default function GroupsList({ groups, onOpen, onDelete, onGoToNotes, themeFor }) {
  return (
    <section className="page">
      <header className="page-head">
        <h1 className="page-title">Groups</h1>
        <p className="page-sub">Study several related notes together.</p>
      </header>

      {groups.length === 0 ? (
        <div className="empty-state">
          <h2 className="empty-title">No groups yet</h2>
          <p className="empty-text">
            Open your notes, choose <strong>Select</strong>, and pick 2 or more notes to bundle them into a group.
          </p>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onGoToNotes}>
            Go to Notes <Icon name="arrowRight" size={16} />
          </button>
        </div>
      ) : (
        <ul className="group-grid" aria-label="Groups">
          {groups.map((group, i) => (
            <li key={group.id} className="group-card" style={{ '--i': Math.min(i, 12) }}>
              <button type="button" className="card-hit" onClick={() => onOpen(group.id)}>
                <span className="sr-only">Open {group.name}</span>
              </button>
              <div className="group-fan" aria-hidden="true">
                {group.notes.slice(0, 4).map((n, k) => (
                  <span key={n.id} style={{ '--k': k, ...themeVars(themeFor(n.id)) }} />
                ))}
              </div>
              <div className="group-card-body">
                <span className="note-card-date">{formatDate(group.created_at)}</span>
                <h2 className="group-card-title">{group.name}</h2>
                <p className="group-card-count">
                  {group.notes.length} {group.notes.length === 1 ? 'note' : 'notes'}
                </p>
                <ul className="chip-row" aria-label="Notes in group">
                  {group.notes.slice(0, 3).map((n) => (
                    <li key={n.id} className="chip chip-paper" style={themeVars(themeFor(n.id))}>{n.title}</li>
                  ))}
                  {group.notes.length > 3 && <li className="chip chip-more">+{group.notes.length - 3}</li>}
                </ul>
              </div>
              <button
                type="button"
                className="icon-btn icon-btn-danger group-card-delete"
                onClick={() => onDelete(group.id)}
                aria-label={`Ungroup ${group.name}`}
                title="Ungroup (keeps the notes)"
              >
                <Icon name="close" size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
