import { useState, useEffect } from 'react'
import * as api from './api'
import { useTheme } from './hooks/useTheme'
import { useKeydown, isTypingTarget } from './hooks/useKeydown'
import TopNav from './components/TopNav'
import { useLocalStorage } from './hooks/useLocalStorage'
import { resolveTheme } from './lib/noteTheme'
import Icon from './components/Icon'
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
  const [noteThemes, setNoteThemes] = useLocalStorage('note-themes', {})
  const themeFor = (id) => resolveTheme(noteThemes[id], id)
  const setNoteTheme = (id, key) => setNoteThemes((t) => ({ ...t, [id]: key }))

  const navigate = (v, tab) => {
    setView(v)
    if (tab) setListTab(tab)
    window.scrollTo({ top: 0 })
  }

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

    if (e.metaKey || e.ctrlKey || e.altKey) return

    if (e.key.toLowerCase() === 'n' && view !== 'create') {
      navigate('create')
      e.preventDefault()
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
      window.scrollTo({ top: 0 })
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
      window.scrollTo({ top: 0 })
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
      <a href="#main" className="skip-link">Skip to Content</a>

      <TopNav
        view={view}
        listTab={listTab}
        theme={theme}
        noteCount={notes.length}
        groupCount={groups.length}
        onNavigate={navigate}
        onToggleTheme={toggleTheme}
      />

      <main id="main" className={`main${view === 'list' && listTab === 'notes' ? ' main-wide' : ''}`} tabIndex={-1}>
        <ErrorBanner message={error} onDismiss={() => setError('')} />

        {view === 'create' && (
          <section className="page" key="create">
            <header className="page-head">
              <button type="button" className="back-link" onClick={() => navigate('list', 'notes')}>
                <Icon name="back" size={16} /> Notes
              </button>
              <h1 className="page-title">New note</h1>
              <p className="page-sub">You can generate flashcards, a quiz and a study plan after saving.</p>
            </header>
            <NoteForm submitLabel="Save Note" onSubmit={createNote} onCancel={() => navigate('list', 'notes')} />
          </section>
        )}

        {view === 'list' && listTab === 'notes' && (
          <NotesList
            key="notes"
            notes={notes}
            groupCount={groups.length}
            onOpen={openNote}
            onDelete={deleteNote}
            onCreate={() => navigate('create')}
            onCreateGroup={createGroup}
            themeFor={themeFor}
            onSetTheme={setNoteTheme}
          />
        )}

        {view === 'list' && listTab === 'groups' && (
          <GroupsList
            key="groups"
            groups={groups}
            onOpen={openGroup}
            onDelete={deleteGroup}
            onGoToNotes={() => navigate('list', 'notes')}
            themeFor={themeFor}
          />
        )}

        {view === 'detail' && selectedNote && (
          <NoteDetail
            key={`note-${selectedNote.id}`}
            note={selectedNote}
            editing={editingNote}
            onEditToggle={() => setEditingNote((v) => !v)}
            onSave={updateNote}
            onDelete={() => deleteNote(selectedNote.id)}
            onBack={() => navigate('list', 'notes')}
            onError={setError}
            theme={themeFor(selectedNote.id)}
            onSetTheme={(key) => setNoteTheme(selectedNote.id, key)}
          />
        )}

        {view === 'group-detail' && selectedGroup && (
          <GroupDetail
            key={`group-${selectedGroup.id}`}
            group={selectedGroup}
            onDelete={() => deleteGroup(selectedGroup.id)}
            onBack={() => navigate('list', 'groups')}
            onOpenNote={openNote}
            themeFor={themeFor}
            onError={setError}
          />
        )}
      </main>
    </div>
  )
}

export default App
