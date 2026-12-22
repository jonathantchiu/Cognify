import NoteForm from './NoteForm'
import StudyTabs from './study/StudyTabs'
import Icon from './Icon'
import { timeAgo, wasEdited, formatDate } from '../lib/time'
import { wordCount, readMinutes } from '../lib/notes'
import { NOTE_THEMES, themeVars } from '../lib/noteTheme'

export default function NoteDetail({ note, editing, onEditToggle, onSave, onDelete, onBack, onError, theme, onSetTheme }) {
  return (
    <article className="page">
      <header className="page-head">
        <div className="detail-bar">
          <button type="button" className="back-link" onClick={onBack}>
            <Icon name="back" size={16} /> All Notes
          </button>
          <div className="detail-actions">
            <button type="button" className="btn btn-ghost btn-sm" onClick={onEditToggle} aria-pressed={editing}>
              <Icon name={editing ? 'close' : 'edit'} size={16} />
              {editing ? 'Cancel Edit' : 'Edit'}
              {!editing && <kbd className="btn-kbd" aria-hidden="true">E</kbd>}
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={onDelete}>
              <Icon name="trash" size={16} /> Delete Note
            </button>
          </div>
        </div>
        {!editing && (
          <div className="note-hero paper-card" style={themeVars(theme)}>
            <p className="paper-date">
              {formatDate(note.created_at)}
              {wasEdited(note) && <> · edited {timeAgo(note.updated_at)}</>}
            </p>
            <h1 className="note-hero-title">{note.title}</h1>
            <div className="note-hero-foot">
              <span className="paper-foot">
                {wordCount(note.content).toLocaleString()} words · {readMinutes(note.content)} min read
              </span>
              <fieldset className="swatches swatches-sm">
                <legend className="sr-only">Card colour</legend>
                {NOTE_THEMES.map((t) => (
                  <label key={t.key} className="swatch" style={themeVars(t)} title={t.label}>
                    <input
                      type="radio"
                      name="note-theme"
                      className="sr-only"
                      checked={theme.key === t.key}
                      onChange={() => onSetTheme(t.key)}
                    />
                    <span className="sr-only">{t.label}</span>
                  </label>
                ))}
              </fieldset>
            </div>
          </div>
        )}
      </header>

      {editing ? (
        <NoteForm key={note.id} initial={note} submitLabel="Save Changes" onSubmit={onSave} onCancel={onEditToggle} />
      ) : (
        <div className="detail-layout">
          <StudyTabs owner="note" id={note.id} onError={onError} />
          <section className="source panel" aria-labelledby="source-heading">
            <h2 id="source-heading" className="source-label">Source note</h2>
            <div className="prose">{note.content}</div>
          </section>
        </div>
      )}
    </article>
  )
}
