import { useState } from 'react'
import { SORTS, sortNotes, filterNotes } from '../lib/notes'
import { timeAgo, wasEdited } from '../lib/time'
import { useDebounce } from '../hooks/useDebounce'

export default function NotesList({ notes, groupCount, onOpen, onDelete, onCreateGroup }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [sortOrder, setSortOrder] = useState('newest')
  const [selectMode, setSelectMode] = useState(false)
  const [checked, setChecked] = useState(new Set())
  const [showGroupForm, setShowGroupForm] = useState(false)
  const [groupName, setGroupName] = useState('')

  const debouncedQuery = useDebounce(searchQuery)
  const sorted = sortNotes(filterNotes(notes, debouncedQuery), sortOrder)

  const toggleCheck = (id) =>
    setChecked((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const exitSelectMode = () => {
    setSelectMode(false)
    setChecked(new Set())
    setShowGroupForm(false)
    setGroupName('')
  }

  const submitGroup = async (e) => {
    e.preventDefault()
    if (!groupName.trim()) return
    const ok = await onCreateGroup(groupName.trim(), [...checked])
    if (ok) exitSelectMode()
  }

  return (
    <section className="section">
      <div className="stats-bar">
        <div className="stat-card">
          <span className="stat-value">{notes.length}</span>
          <span className="stat-label">Notes</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{groupCount}</span>
          <span className="stat-label">Groups</span>
        </div>
      </div>

      <input
        type="search"
        className="search-bar"
        placeholder="Search notes..."
        aria-label="Search notes"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />

      <div className="list-header">
        <h2>Notes</h2>
        <div className="list-header-actions">
          <div className="sort-group" role="group" aria-label="Sort notes">
            {SORTS.map(({ key, label }) => (
              <button
                key={key}
                className={`sort-btn${sortOrder === key ? ' active' : ''}`}
                aria-pressed={sortOrder === key}
                onClick={() => setSortOrder(key)}
              >
                {label}
              </button>
            ))}
          </div>
          {selectMode && checked.size >= 2 && !showGroupForm && (
            <button className="btn btn-primary" onClick={() => setShowGroupForm(true)}>
              Group ({checked.size})
            </button>
          )}
          <button
            className={`btn ${selectMode ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => (selectMode ? exitSelectMode() : setSelectMode(true))}
          >
            {selectMode ? 'Done' : 'Select'}
          </button>
        </div>
      </div>

      {showGroupForm && (
        <form onSubmit={submitGroup} className="group-form">
          <input
            className="form-input"
            placeholder="Group name"
            aria-label="Group name"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            autoFocus
            required
          />
          <button type="submit" className="btn btn-primary">Create Group</button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => { setShowGroupForm(false); setGroupName('') }}
          >
            Cancel
          </button>
        </form>
      )}

      {notes.length === 0 ? (
        <p className="empty">No notes yet. Create one to get started!</p>
      ) : sorted.length === 0 ? (
        <p className="empty">No notes match &ldquo;{debouncedQuery}&rdquo;</p>
      ) : (
        <div className="card-stack">
          {sorted.map((note) => (
            <div
              key={note.id}
              className="note-card"
              role="button"
              tabIndex={0}
              onClick={() => (selectMode ? toggleCheck(note.id) : onOpen(note.id))}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  selectMode ? toggleCheck(note.id) : onOpen(note.id)
                }
              }}
            >
              <div className="note-card-body">
                {selectMode && (
                  <input
                    type="checkbox"
                    className="note-checkbox"
                    aria-label={`Select ${note.title}`}
                    checked={checked.has(note.id)}
                    onChange={() => toggleCheck(note.id)}
                    onClick={(e) => e.stopPropagation()}
                  />
                )}
                <div className="note-card-info">
                  <span className="note-card-title">{note.title}</span>
                  <span className="note-card-meta" title={new Date(note.created_at).toLocaleString()}>
                    {new Date(note.created_at).toLocaleDateString()}
                    {wasEdited(note) && ` \u00b7 edited ${timeAgo(note.updated_at)}`}
                  </span>
                </div>
              </div>
              {selectMode && (
                <button
                  className="btn btn-danger btn-sm"
                  onClick={(e) => { e.stopPropagation(); onDelete(note.id) }}
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
