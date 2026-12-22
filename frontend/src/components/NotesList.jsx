import { useRef, useState } from 'react'
import { SORTS, sortNotes, filterNotes, excerpt, wordCount, readMinutes } from '../lib/notes'
import { timeAgo, wasEdited, formatDate, formatDateTime } from '../lib/time'
import { useDebounce } from '../hooks/useDebounce'
import { useKeydown, isTypingTarget } from '../hooks/useKeydown'
import Icon from './Icon'
import NoteSpiral from './NoteSpiral'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { themeVars } from '../lib/noteTheme'

export default function NotesList({ notes, groupCount, onOpen, onDelete, onCreate, onCreateGroup, themeFor, onSetTheme }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [sortOrder, setSortOrder] = useState('newest')
  const [selectMode, setSelectMode] = useState(false)
  const [checked, setChecked] = useState(new Set())
  const [showGroupForm, setShowGroupForm] = useState(false)
  const [groupName, setGroupName] = useState('')
  const searchRef = useRef(null)
  const [layout, setLayout] = useLocalStorage('notes-layout', 'spiral')
  const isSpiral = layout === 'spiral' && !selectMode

  const debouncedQuery = useDebounce(searchQuery)
  const sorted = sortNotes(filterNotes(notes, debouncedQuery), sortOrder)
  const totalWords = notes.reduce((n, note) => n + wordCount(note.content), 0)
  const sortIndex = SORTS.findIndex((s) => s.key === sortOrder)

  useKeydown((e) => {
    if (e.key === '/' && !isTypingTarget()) {
      e.preventDefault()
      searchRef.current?.focus()
    } else if (e.key === 'Escape' && document.activeElement === searchRef.current) {
      setSearchQuery('')
      searchRef.current.blur()
    }
  })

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
    <section className={`page${isSpiral && sorted.length > 0 ? ' page-scene' : ''}`}>
      <header className="page-head page-head-row notes-head">
        <div>
          <h1 className="page-title">Notes</h1>
          <p className="page-sub">
            {notes.length} {notes.length === 1 ? 'note' : 'notes'} · {groupCount}{' '}
            {groupCount === 1 ? 'group' : 'groups'} · {totalWords.toLocaleString()} words
          </p>
        </div>

      <div className="toolbar">
        <div className="search">
          <Icon name="search" />
          <input
            ref={searchRef}
            type="search"
            name="q"
            className="input search-input"
            placeholder="Search titles and content…"
            aria-label="Search notes"
            autoComplete="off"
            spellCheck={false}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <kbd className="search-kbd" aria-hidden="true">/</kbd>
        </div>

        <div className="segmented" role="group" aria-label="Sort notes" style={{ '--seg-i': sortIndex, '--seg-n': SORTS.length }}>
          <span className="segmented-thumb" aria-hidden="true" />
          {SORTS.map(({ key, label }) => (
            <button
              type="button"
              key={key}
              className={`segmented-btn${sortOrder === key ? ' active' : ''}`}
              aria-pressed={sortOrder === key}
              onClick={() => setSortOrder(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div
          className="segmented"
          role="group"
          aria-label="Layout"
          style={{ '--seg-i': isSpiral ? 0 : 1, '--seg-n': 2 }}
        >
          <span className="segmented-thumb" aria-hidden="true" />
          <button
            type="button"
            className={`segmented-btn${isSpiral ? ' active' : ''}`}
            aria-pressed={isSpiral}
            onClick={() => { exitSelectMode(); setLayout('spiral') }}
          >
            <Icon name="spiral" size={15} /> Spiral
          </button>
          <button
            type="button"
            className={`segmented-btn${!isSpiral ? ' active' : ''}`}
            aria-pressed={!isSpiral}
            onClick={() => setLayout('grid')}
          >
            <Icon name="grid" size={15} /> Grid
          </button>
        </div>

        <button
          type="button"
          className={`btn btn-sm ${selectMode ? 'btn-active' : 'btn-ghost'}`}
          aria-pressed={selectMode}
          onClick={() => (selectMode ? exitSelectMode() : setSelectMode(true))}
          disabled={notes.length === 0}
        >
          <Icon name="select" size={16} />
          {selectMode ? 'Done' : 'Select'}
        </button>
      </div>

      </header>

      {notes.length === 0 ? (
        <div className="empty-state">
          <h2 className="empty-title">No notes yet</h2>
          <p className="empty-text">Create a note to generate flashcards, quizzes and study plans from it.</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={onCreate}>
            <Icon name="plus" size={16} /> New Note
          </button>
        </div>
      ) : sorted.length === 0 ? (
        <div className="empty-state">
          <h2 className="empty-title">No matches</h2>
          <p className="empty-text">
            Nothing matches &ldquo;{debouncedQuery}&rdquo;. Try a different word or clear the search.
          </p>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSearchQuery('')}>
            Clear Search
          </button>
        </div>
      ) : isSpiral ? (
        <NoteSpiral
          key={`${sortOrder}:${debouncedQuery}`}
          notes={sorted}
          themeFor={themeFor}
          onSetTheme={onSetTheme}
          onOpen={onOpen}
          onDelete={onDelete}
        />
      ) : (
        <ul className="note-grid" aria-label="Notes">
          {sorted.map((note, i) => {
            const isChecked = checked.has(note.id)
            return (
              <li
                key={note.id}
                className={`note-card paper-card${isChecked ? ' is-checked' : ''}${selectMode ? ' is-selecting' : ''}`}
                style={{ '--i': Math.min(i, 12), ...themeVars(themeFor(note.id)) }}
              >
                {selectMode ? (
                  <label className="card-hit">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={isChecked}
                      onChange={() => toggleCheck(note.id)}
                    />
                    <span className="sr-only">Select {note.title}</span>
                  </label>
                ) : (
                  <button type="button" className="card-hit" onClick={() => onOpen(note.id)}>
                    <span className="sr-only">Open {note.title}</span>
                  </button>
                )}

                <div className="note-card-top">
                  <span className="paper-date" title={formatDateTime(note.created_at)}>
                    {formatDate(note.created_at)}
                  </span>
                  {selectMode ? (
                    <span className={`check${isChecked ? ' on' : ''}`} aria-hidden="true">
                      <Icon name="check" size={14} />
                    </span>
                  ) : null}
                </div>
                <h2 className="paper-title">{note.title}</h2>
                <p className="paper-excerpt">{excerpt(note.content)}</p>
                <div className="paper-foot">
                  <span>{readMinutes(note.content)} min read</span>
                  {wasEdited(note) && <span>Edited {timeAgo(note.updated_at)}</span>}
                  {selectMode && (
                    <button
                      type="button"
                      className="icon-btn icon-btn-danger note-card-delete"
                      onClick={() => onDelete(note.id)}
                      aria-label={`Delete ${note.title}`}
                      title="Delete note"
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {selectMode && (
        <div className="action-bar" role="region" aria-label="Selection actions">
          <span className="action-bar-count">
            <strong>{checked.size}</strong> selected
          </span>
          {showGroupForm ? (
            <form onSubmit={submitGroup} className="action-bar-form">
              <label className="sr-only" htmlFor="group-name">Group name</label>
              <input
                id="group-name"
                name="group-name"
                className="input input-sm"
                placeholder="e.g. Biology Midterm…"
                autoComplete="off"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                autoFocus
                required
              />
              <button type="submit" className="btn btn-primary btn-sm">Create Group</button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => { setShowGroupForm(false); setGroupName('') }}
              >
                Cancel
              </button>
            </form>
          ) : (
            <>
              <span className="action-bar-hint">
                {checked.size < 2 ? 'Pick 2 or more notes to study them together' : 'Ready to group'}
              </span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={checked.size < 2}
                onClick={() => setShowGroupForm(true)}
              >
                <Icon name="layers" size={16} /> Group Notes
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={exitSelectMode}>
                Done
              </button>
            </>
          )}
        </div>
      )}
    </section>
  )
}
