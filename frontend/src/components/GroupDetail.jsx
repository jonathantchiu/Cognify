import StudyTabs from './study/StudyTabs'
import Icon from './Icon'
import { themeVars } from '../lib/noteTheme'

export default function GroupDetail({ group, onDelete, onBack, onOpenNote, onError, themeFor }) {
  return (
    <article className="page">
      <header className="page-head">
        <div className="detail-bar">
          <button type="button" className="back-link" onClick={onBack}>
            <Icon name="back" size={16} /> All Groups
          </button>
          <button type="button" className="btn btn-danger btn-sm" onClick={onDelete}>
            <Icon name="close" size={16} /> Ungroup
          </button>
        </div>
        <h1 className="page-title page-title-lg">{group.name}</h1>
        <p className="meta-row"><span>Group</span><span>{group.notes.length} notes</span></p>
        <ul className="chip-row" aria-label="Notes in this group">
          {group.notes.map((note) => (
            <li key={note.id}>
              <button
                type="button"
                className="chip chip-btn chip-paper"
                style={themeVars(themeFor(note.id))}
                onClick={() => onOpenNote(note.id)}
              >
                <Icon name="notes" size={14} /> {note.title}
              </button>
            </li>
          ))}
        </ul>
      </header>

      <div className="detail-layout">
        <StudyTabs owner="group" id={group.id} onError={onError} />
        <section className="source panel" aria-labelledby="source-heading">
          <h2 id="source-heading" className="source-label">Source notes</h2>
          {group.notes.map((note) => (
            <div key={note.id} className="source-item">
              <h3 className="source-title">{note.title}</h3>
              <div className="prose">{note.content}</div>
            </div>
          ))}
        </section>
      </div>
    </article>
  )
}
