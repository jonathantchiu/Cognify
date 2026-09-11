import StudyTabs from './study/StudyTabs'

export default function GroupDetail({ group, onDelete, onBack, onError }) {
  return (
    <section className="section">
      <div className="detail-header">
        <button className="btn btn-secondary" onClick={onBack}>
          &larr; Back
        </button>
        <button className="btn btn-danger" onClick={onDelete}>
          Ungroup
        </button>
      </div>
      <h2>
        <span className="group-icon" aria-hidden="true">&#128194;</span> {group.name}
      </h2>
      <div className="group-notes-list">
        {group.notes.map((note) => (
          <span key={note.id} className="group-note-chip">{note.title}</span>
        ))}
      </div>
      <StudyTabs owner="group" id={group.id} title={group.name} onError={onError} />
      <div className="content-block">
        {group.notes.map((note, i) => (
          <div key={note.id}>
            {i > 0 && <hr className="content-divider" />}
            <h3>{note.title}</h3>
            <p>{note.content}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
