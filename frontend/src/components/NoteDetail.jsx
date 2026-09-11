import NoteForm from './NoteForm'
import StudyTabs from './study/StudyTabs'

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
          <StudyTabs owner="note" id={note.id} title={note.title} onError={onError} />
          <div className="content-block">{note.content}</div>
        </>
      )}
    </section>
  )
}
