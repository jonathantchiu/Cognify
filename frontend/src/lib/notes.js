export const SORTS = [
  { key: 'newest', label: 'Newest' },
  { key: 'oldest', label: 'Oldest' },
  { key: 'alpha', label: 'A–Z' },
]

export function sortNotes(notes, order) {
  return [...notes].sort((a, b) => {
    if (order === 'oldest') return new Date(a.created_at) - new Date(b.created_at)
    if (order === 'alpha') return a.title.localeCompare(b.title)
    return new Date(b.created_at) - new Date(a.created_at)
  })
}

export function filterNotes(notes, query) {
  const q = query.trim().toLowerCase()
  if (!q) return notes
  return notes.filter(
    (n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q),
  )
}

// Mirrors MAX_NOTE_CONTENT on the backend.
export const MAX_CONTENT = 50_000

export const wordCount = (text) => (text.trim() ? text.trim().split(/\s+/).length : 0)
