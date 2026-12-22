import { useState } from 'react'
import { MAX_CONTENT, wordCount } from '../lib/notes'
import { useUnsavedWarning } from '../hooks/useUnsavedWarning'

// Shared by the create view and the in-place editor on the detail view.
export default function NoteForm({
  initial = { title: '', content: '' },
  submitLabel,
  onSubmit,
  onCancel,
  rows = 14,
}) {
  const [title, setTitle] = useState(initial.title)
  const [content, setContent] = useState(initial.content)
  const [submitting, setSubmitting] = useState(false)

  const dirty = title !== initial.title || content !== initial.content
  useUnsavedWarning(dirty && !submitting)

  const usage = content.length / MAX_CONTENT
  const words = wordCount(content)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await onSubmit({ title, content })
    } finally {
      setSubmitting(false)
    }
  }

  // Cmd/Ctrl + Enter saves from anywhere in the form.
  const onKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      e.currentTarget.requestSubmit()
    }
  }

  return (
    <form onSubmit={handleSubmit} onKeyDown={onKeyDown} className="editor panel">
      <label className="sr-only" htmlFor="note-title">Title</label>
      <input
        id="note-title"
        name="title"
        className="editor-title"
        placeholder="Untitled note…"
        autoComplete="off"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={255}
        required
      />
      <label className="sr-only" htmlFor="note-content">Content</label>
      <textarea
        id="note-content"
        name="content"
        className="editor-body"
        placeholder="Start typing or paste your notes, e.g. “Photosynthesis converts light energy into chemical energy…”"
        autoComplete="off"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={rows}
        maxLength={MAX_CONTENT}
        required
      />
      <div className="editor-foot">
        <div className="editor-meter">
          <span className={`editor-stats${usage > 0.9 ? ' is-warn' : ''}`}>
            {words.toLocaleString()} words
            <span aria-hidden="true"> · </span>
            {content.length.toLocaleString()}&thinsp;/&thinsp;{MAX_CONTENT.toLocaleString()}
          </span>
        </div>
        <div className="editor-actions">
          <span className="hint-kbd" aria-hidden="true"><kbd>⌘</kbd><kbd>↵</kbd> to save</span>
          {onCancel && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel}>
              Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
            {submitting && <span className="spinner" aria-hidden="true" />}
            {submitting ? 'Saving…' : submitLabel}
          </button>
        </div>
      </div>
    </form>
  )
}
