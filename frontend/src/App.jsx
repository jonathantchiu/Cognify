import { useState, useEffect } from 'react'
import * as api from './api'
import { useTheme } from './hooks/useTheme'
import { useKeydown, isTypingTarget } from './hooks/useKeydown'
import StudyTabs from './components/study/StudyTabs'
import TopBar from './components/TopBar'
import ErrorBanner from './components/ErrorBanner'
import NoteForm from './components/NoteForm'
import NotesList from './components/NotesList'
import GroupsList from './components/GroupsList'
import './App.css'

function App() {
  const [view, setView] = useState('list')
  const [notes, setNotes] = useState([])
  const [selectedNote, setSelectedNote] = useState(null)
  const [error, setError] = useState('')

  const [groups, setGroups] = useState([])
  const [selectedGroup, setSelectedGroup] = useState(null)
  const [listTab, setListTab] = useState('notes')

  const { theme, toggleTheme } = useTheme()
  const [editingNote, setEditingNote] = useState(false)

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
      setEditingNote((v) => !v)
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

  const createNote = async (data) => {
    setError('')
    try {
      await api.notes.create(data)
      await fetchNotes()
      setView('list')
    } catch (e) {
      setError(e.message)
    }
  }

  const deleteNote = async (noteId) => {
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
      setSelectedNote(await api.notes.get(noteId))
      setView('detail')
    } catch (e) {
      setError(e.message)
    }
  }

  const updateNote = async (data) => {
    if (!selectedNote) return
    setError('')
    try {
      const updated = await api.notes.update(selectedNote.id, data)
      setSelectedNote(updated)
      setEditingNote(false)
      await fetchNotes()
      await fetchGroups()
    } catch (e) {
      setError(e.message)
    }
  }

  const createGroup = async (name, noteIds) => {
    setError('')
    try {
      await api.groups.create({ name, note_ids: noteIds })
      await fetchGroups()
      return true
    } catch (e) {
      setError(e.message)
      return false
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

  const deleteGroup = async (groupId) => {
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
      <TopBar
        view={view}
        listTab={listTab}
        theme={theme}
        onNavigate={(v, tab) => { setView(v); if (tab) setListTab(tab) }}
        onToggleTheme={toggleTheme}
      />

      <ErrorBanner message={error} onDismiss={() => setError('')} />

      {/* ── Create view ── */}
      {view === 'create' && (
        <section className="section">
          <h2>Create Note</h2>
          <NoteForm submitLabel="Save Note" onSubmit={createNote} />
        </section>
      )}

      {view === 'list' && listTab === 'notes' && (
        <NotesList
          notes={notes}
          groupCount={groups.length}
          onOpen={openNote}
          onDelete={deleteNote}
          onCreateGroup={createGroup}
        />
      )}

      {view === 'list' && listTab === 'groups' && (
        <GroupsList groups={groups} onOpen={openGroup} onDelete={deleteGroup} />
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
                <button className="btn btn-secondary" onClick={() => setEditingNote(true)}>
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
            <NoteForm
              key={selectedNote.id}
              initial={selectedNote}
              submitLabel="Save"
              rows={8}
              onSubmit={updateNote}
            />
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
