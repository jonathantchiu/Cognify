export default function GroupsList({ groups, onOpen, onDelete }) {
  return (
    <section className="section">
      <div className="list-header">
        <h2>Groups</h2>
      </div>

      {groups.length === 0 ? (
        <p className="empty">No groups yet. Select 2+ notes from the Notes tab to create a group.</p>
      ) : (
        <div className="card-stack">
          {groups.map((group) => (
            <div
              key={group.id}
              className="note-card group-card"
              role="button"
              tabIndex={0}
              onClick={() => onOpen(group.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onOpen(group.id)
                }
              }}
            >
              <div className="note-card-body">
                <span className="group-icon" aria-hidden="true">&#128194;</span>
                <div className="note-card-info">
                  <span className="note-card-title">{group.name}</span>
                  <span className="note-card-meta">{group.notes.length} notes</span>
                </div>
              </div>
              <button
                className="btn btn-danger btn-sm"
                onClick={(e) => { e.stopPropagation(); onDelete(group.id) }}
              >
                Ungroup
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
