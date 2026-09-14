import { useState, useEffect } from 'react'
import * as api from './api'
import { useTheme } from './hooks/useTheme'
import { useKeydown, isTypingTarget } from './hooks/useKeydown'
import TopBar from './components/TopBar'
import ErrorBanner from './components/ErrorBanner'
import NoteForm from './components/NoteForm'
import NotesList from './components/NotesList'
import GroupsList from './components/GroupsList'
import NoteDetail from './components/NoteDetail'
import GroupDetail from './components/GroupDetail'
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
      <a href="#main" className="skip-link">Skip to content</a>
      <TopBar
        view={view}
        listTab={listTab}
        theme={theme}
        onNavigate={(v, tab) => { setView(v); if (tab) setListTab(tab) }}
        onToggleTheme={toggleTheme}
      />

      <ErrorBanner message={error} onDismiss={() => setError('')} />

      <main id="main">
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

      {view === 'detail' && selectedNote && (
        <NoteDetail
          note={selectedNote}
          editing={editingNote}
          onEditToggle={() => setEditingNote((v) => !v)}
          onSave={updateNote}
          onDelete={() => deleteNote(selectedNote.id)}
          onBack={() => setView('list')}
          onError={setError}
        />
      )}

      {view === 'group-detail' && selectedGroup && (
        <GroupDetail
          group={selectedGroup}
          onDelete={() => deleteGroup(selectedGroup.id)}
          onBack={() => setView('list')}
          onError={setError}
        />
      )}
      </main>
    </div>
  )
}

export default App
