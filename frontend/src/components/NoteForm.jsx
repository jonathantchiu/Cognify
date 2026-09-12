import { useState } from 'react'
import { MAX_CONTENT, wordCount } from '../lib/notes'

// Shared by the create view and the in-place editor on the detail view.
export default function NoteForm({ initial = { title: '', content: '' }, submitLabel, onSubmit, rows = 6 }) {
  const [title, setTitle] = useState(initial.title)
  const [content, setContent] = useState(initial.content)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await onSubmit({ title, content })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <label className="form-label">
        Title
        <input
          className="form-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={255}
          required
        />
      </label>
      <label className="form-label">
        Content
        <textarea
          className="form-textarea"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={rows}
          maxLength={MAX_CONTENT}
          required
        />
        <span className={`form-hint${content.length > MAX_CONTENT * 0.9 ? ' form-hint-warn' : ''}`}>
          {wordCount(content)} words &middot; {content.length.toLocaleString()} / {MAX_CONTENT.toLocaleString()} characters
        </span>
      </label>
      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Saving…' : submitLabel}
      </button>
    </form>
  )
}
