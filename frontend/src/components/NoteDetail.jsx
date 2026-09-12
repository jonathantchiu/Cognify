import NoteForm from './NoteForm'
import StudyTabs from './study/StudyTabs'
import { timeAgo, wasEdited } from '../lib/time'

export default function NoteDetail({ note, editing, onEditToggle, onSave, onDelete, onBack, onError }) {
  return (
    <section className="section">
      <div className="detail-header">
        <button className="btn btn-secondary" onClick={onBack}>
          &larr; Back
        </button>
        <div className="detail-header-actions">
          <button className="btn btn-secondary" onClick={onEditToggle}>
            {editing ? 'Cancel' : 'Edit'}
          </button>
          <button className="btn btn-danger" onClick={onDelete}>
            Delete Note
          </button>
        </div>
      </div>

      {editing ? (
        <NoteForm key={note.id} initial={note} submitLabel="Save" rows={8} onSubmit={onSave} />
      ) : (
        <>
          <h2>{note.title}</h2>
          <p className="detail-meta">
            Created {new Date(note.created_at).toLocaleDateString()}
            {wasEdited(note) && ` \u00b7 edited ${timeAgo(note.updated_at)}`}
          </p>
          <StudyTabs owner="note" id={note.id} title={note.title} onError={onError} />
          <div className="content-block">{note.content}</div>
        </>
      )}
    </section>
  )
}
