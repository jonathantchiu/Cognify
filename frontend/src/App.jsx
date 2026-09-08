import { useState, useEffect } from 'react'
import * as api from './api'
import { useTheme } from './hooks/useTheme'
import { useKeydown, isTypingTarget } from './hooks/useKeydown'
import StudyTabs from './components/study/StudyTabs'
import './App.css'

function App() {
  const [view, setView] = useState('list')
  const [notes, setNotes] = useState([])
  const [selectedNote, setSelectedNote] = useState(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [error, setError] = useState('')

  const [groups, setGroups] = useState([])
  const [selectedGroup, setSelectedGroup] = useState(null)
  const [checkedNotes, setCheckedNotes] = useState(new Set())
  const [showGroupForm, setShowGroupForm] = useState(false)
  const [groupName, setGroupName] = useState('')
  const [listTab, setListTab] = useState('notes')
  const [selectMode, setSelectMode] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortOrder, setSortOrder] = useState('newest')

  const { theme, toggleTheme } = useTheme()
  const [editingNote, setEditingNote] = useState(false)
  const [editTitle, setEditTitle] = useState('')
  const [editContent, setEditContent] = useState('')

  useKeydown((e) => {
    const inInput = isTypingTarget()
    if (inInput && !['Escape'].includes(e.key)) return

    if (e.key === 'Escape') {
      if (editingNote) {
        setEditingNote(false)
        e.preventDefault()
      } else if (view === 'detail' || view === 'group-detail') {
        setView('list')
        e.preventDefault()
      }
      return
    }

    if (view === 'detail' && selectedNote && e.key.toLowerCase() === 'e' && !inInput) {
      if (editingNote) setEditingNote(false)
      else { setEditTitle(selectedNote.title); setEditContent(selectedNote.content); setEditingNote(true) }
      e.preventDefault()
    }
  })


  const fetchNotes = async () => {
    try {
      setNotes(await api.notes.list())
    } catch (e) {
      setError(e.message)
    }
  }

  const fetchGroups = async () => {
    try {
      setGroups(await api.groups.list())
    } catch (e) {
      setError(e.message)
    }
  }

  const createNote = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.notes.create({ title, content })
      setTitle('')
      setContent('')
      await fetchNotes()
      setView('list')
    } catch (e) {
      setError(e.message)
    }
  }

  const deleteNote = async (noteId, ev) => {
    if (ev) ev.stopPropagation()
    if (!window.confirm('Delete this note? This will also remove its flashcards, quizzes, and study plans.')) return
    setError('')
    try {
      await api.notes.remove(noteId)
      if (view === 'detail' && selectedNote?.id === noteId) {
        setSelectedNote(null)
        setView('list')
      }
      await fetchNotes()
      await fetchGroups()
    } catch (e) {
      setError(e.message)
    }
  }

  const openNote = async (noteId) => {
    setError('')
    setEditingNote(false)
    try {
      const note = await api.notes.get(noteId)
      setSelectedNote(note)
      setEditTitle(note.title)
      setEditContent(note.content)
      setView('detail')
    } catch (e) {
      setError(e.message)
    }
  }

  const updateNote = async (e) => {
    e.preventDefault()
    if (!selectedNote) return
    setError('')
    try {
      const updated = await api.notes.update(selectedNote.id, { title: editTitle, content: editContent })
      setSelectedNote(updated)
      setEditingNote(false)
      await fetchNotes()
      await fetchGroups()
    } catch (e) {
      setError(e.message)
    }
  }

  const toggleCheck = (noteId) => {
    setCheckedNotes((prev) => {
      const next = new Set(prev)
      if (next.has(noteId)) next.delete(noteId)
      else next.add(noteId)
      return next
    })
  }

  const createGroup = async (e) => {
    e.preventDefault()
    if (!groupName.trim()) return
    setError('')
    try {
      await api.groups.create({ name: groupName.trim(), note_ids: [...checkedNotes] })
      setCheckedNotes(new Set())
      setGroupName('')
      setShowGroupForm(false)
      await fetchGroups()
    } catch (e) {
      setError(e.message)
    }
  }

  const openGroup = async (groupId) => {
    setError('')
    try {
      setSelectedGroup(await api.groups.get(groupId))
      setView('group-detail')
    } catch (e) {
      setError(e.message)
    }
  }

  const deleteGroup = async (groupId, ev) => {
    if (ev) ev.stopPropagation()
    if (!window.confirm('Ungroup these notes? The notes themselves will not be deleted.')) return
    setError('')
    try {
      await api.groups.remove(groupId)
      if (view === 'group-detail' && selectedGroup?.id === groupId) {
        setSelectedGroup(null)
        setView('list')
      }
      await fetchGroups()
    } catch (e) {
      setError(e.message)
    }
  }

  useEffect(() => {
    const load = async () => {
      await Promise.all([fetchNotes(), fetchGroups()])
    }
    load()
  }, [])

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="topbar-brand" onClick={() => setView('list')} role="button" tabIndex={0}>
            <span className="topbar-logo">C</span>
            <div className="topbar-title">
              <span className="topbar-name">Cognify Notes</span>
              <span className="topbar-tagline">AI-powered study tools</span>
            </div>
          </div>
          <nav className="topbar-nav">
            <button
              className={`topbar-link${view === 'list' && listTab === 'notes' ? ' active' : ''}`}
              onClick={() => { setView('list'); setListTab('notes') }}
            >
              Notes
            </button>
            <button
              className={`topbar-link${view === 'list' && listTab === 'groups' ? ' active' : ''}`}
              onClick={() => { setView('list'); setListTab('groups') }}
            >
              Groups
            </button>
            <button
              className={`topbar-link${view === 'create' ? ' active' : ''}`}
              onClick={() => setView('create')}
            >
              + Create
            </button>
            <button
              className="theme-toggle"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? '\u2600' : '\u{1F319}'}
            </button>
          </nav>
        </div>
      </header>
      <div className="topbar-spacer" />

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button className="error-dismiss" onClick={() => setError('')}>&times;</button>
        </div>
      )}

      {/* ── Create view ── */}
      {view === 'create' && (
        <section className="section">
          <h2>Create Note</h2>
          <form onSubmit={createNote} className="form">
            <label className="form-label">
              Title
              <input
                className="form-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </label>
            <label className="form-label">
              Content
              <textarea
                className="form-textarea"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={6}
                required
              />
            </label>
            <button type="submit" className="btn btn-primary">Save Note</button>
          </form>
        </section>
      )}

      {/* ── Notes tab ── */}
      {view === 'list' && listTab === 'notes' && (() => {
        const q = searchQuery.toLowerCase()
        const filtered = q
          ? notes.filter((n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q))
          : notes
        const sorted = [...filtered].sort((a, b) => {
          if (sortOrder === 'oldest') return new Date(a.created_at) - new Date(b.created_at)
          if (sortOrder === 'alpha') return a.title.localeCompare(b.title)
          return new Date(b.created_at) - new Date(a.created_at)
        })

        return (
        <section className="section">
          <div className="stats-bar">
            <div className="stat-card">
              <span className="stat-value">{notes.length}</span>
              <span className="stat-label">Notes</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">{groups.length}</span>
              <span className="stat-label">Groups</span>
            </div>
          </div>

          <input
            type="text"
            className="search-bar"
            placeholder="Search notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <div className="list-header">
            <h2>Notes</h2>
            <div className="list-header-actions">
              <div className="sort-group">
                {['newest', 'oldest', 'alpha'].map((key) => (
                  <button
                    key={key}
                    className={`sort-btn${sortOrder === key ? ' active' : ''}`}
                    onClick={() => setSortOrder(key)}
                  >
                    {key === 'newest' ? 'Newest' : key === 'oldest' ? 'Oldest' : 'A\u2013Z'}
                  </button>
                ))}
              </div>
              {selectMode && checkedNotes.size >= 2 && !showGroupForm && (
                <button className="btn btn-primary" onClick={() => setShowGroupForm(true)}>
                  Group ({checkedNotes.size})
                </button>
              )}
              <button
                className={`btn ${selectMode ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => {
                  setSelectMode((m) => !m)
                  setCheckedNotes(new Set())
                  setShowGroupForm(false)
                  setGroupName('')
                }}
              >
                {selectMode ? 'Done' : 'Select'}
              </button>
            </div>
          </div>

          {showGroupForm && (
            <form onSubmit={createGroup} className="group-form">
              <input
                className="form-input"
                placeholder="Group name"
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
            <p className="empty">No notes match &ldquo;{searchQuery}&rdquo;</p>
          ) : (
            <div className="card-stack">
              {sorted.map((note) => (
                <div
                  key={note.id}
                  className="note-card"
                  onClick={() => selectMode ? toggleCheck(note.id) : openNote(note.id)}
                >
                  <div className="note-card-body">
                    {selectMode && (
                      <input
                        type="checkbox"
                        className="note-checkbox"
                        checked={checkedNotes.has(note.id)}
                        onChange={() => toggleCheck(note.id)}
                        onClick={(e) => e.stopPropagation()}
                      />
                    )}
                    <div className="note-card-info">
                      <span className="note-card-title">{note.title}</span>
                      <span className="note-card-meta">
                        {new Date(note.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  {selectMode && (
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={(e) => deleteNote(note.id, e)}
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
      })()}

      {/* ── Groups tab ── */}
      {view === 'list' && listTab === 'groups' && (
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
                  onClick={() => openGroup(group.id)}
                >
                  <div className="note-card-body">
                    <span className="group-icon">&#128194;</span>
                    <div className="note-card-info">
                      <span className="note-card-title">{group.name}</span>
                      <span className="note-card-meta">{group.notes.length} notes</span>
                    </div>
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={(e) => deleteGroup(group.id, e)}
                  >
                    Ungroup
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ── Note detail view ── */}
      {view === 'detail' && selectedNote && (
        <section className="section">
          <div className="detail-header">
            <button className="btn btn-secondary" onClick={() => setView('list')}>
              &larr; Back
            </button>
            <div className="detail-header-actions">
              {!editingNote ? (
                <button
                  className="btn btn-secondary"
                  onClick={() => { setEditTitle(selectedNote.title); setEditContent(selectedNote.content); setEditingNote(true) }}
                >
                  Edit
                </button>
              ) : (
                <button className="btn btn-secondary" onClick={() => setEditingNote(false)}>
                  Cancel
                </button>
              )}
              <button className="btn btn-danger" onClick={() => deleteNote(selectedNote.id)}>
                Delete Note
              </button>
            </div>
          </div>
          {editingNote ? (
            <form onSubmit={updateNote} className="form">
              <label className="form-label">
                Title
                <input
                  className="form-input"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                />
              </label>
              <label className="form-label">
                Content
                <textarea
                  className="form-textarea"
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  rows={8}
                  required
                />
              </label>
              <button type="submit" className="btn btn-primary">Save</button>
            </form>
          ) : (
            <>
              <h2>{selectedNote.title}</h2>
              <StudyTabs owner="note" id={selectedNote.id} title={selectedNote.title} onError={setError} />
              <div className="content-block">{selectedNote.content}</div>
            </>
          )}
        </section>
      )}

      {/* ── Group detail view ── */}
      {view === 'group-detail' && selectedGroup && (
        <section className="section">
          <div className="detail-header">
            <button className="btn btn-secondary" onClick={() => setView('list')}>
              &larr; Back
            </button>
            <button className="btn btn-danger" onClick={() => deleteGroup(selectedGroup.id)}>
              Ungroup
            </button>
          </div>
          <h2>
            <span className="group-icon">&#128194;</span> {selectedGroup.name}
          </h2>
          <div className="group-notes-list">
            {selectedGroup.notes.map((note) => (
              <span key={note.id} className="group-note-chip">{note.title}</span>
            ))}
          </div>
          <StudyTabs owner="group" id={selectedGroup.id} title={selectedGroup.name} onError={setError} />
          <div className="content-block">
            {selectedGroup.notes.map((note, i) => (
              <div key={note.id}>
                {i > 0 && <hr className="content-divider" />}
                <h3>{note.title}</h3>
                <p>{note.content}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default App
