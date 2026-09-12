import { describe, expect, it } from 'vitest'
import { filterNotes, sortNotes, wordCount } from './notes'

const notes = [
  { id: 1, title: 'Zebra', content: 'stripes', created_at: '2026-09-01T00:00:00Z' },
  { id: 2, title: 'apple', content: 'Fruit with SEEDS', created_at: '2026-09-03T00:00:00Z' },
  { id: 3, title: 'Mango', content: 'tropical', created_at: '2026-09-02T00:00:00Z' },
]

describe('sortNotes', () => {
  it('defaults to newest first', () => {
    expect(sortNotes(notes, 'newest').map((n) => n.id)).toEqual([2, 3, 1])
  })
  it('sorts oldest first', () => {
    expect(sortNotes(notes, 'oldest').map((n) => n.id)).toEqual([1, 3, 2])
  })
  it('sorts alphabetically, case-insensitive', () => {
    expect(sortNotes(notes, 'alpha').map((n) => n.title)).toEqual(['apple', 'Mango', 'Zebra'])
  })
  it('does not mutate the input', () => {
    const copy = [...notes]
    sortNotes(notes, 'alpha')
    expect(notes).toEqual(copy)
  })
})

describe('filterNotes', () => {
  it('returns everything for a blank query', () => {
    expect(filterNotes(notes, '   ')).toBe(notes)
  })
  it('matches title or content case-insensitively', () => {
    expect(filterNotes(notes, 'seeds').map((n) => n.id)).toEqual([2])
    expect(filterNotes(notes, 'ZEB').map((n) => n.id)).toEqual([1])
  })
})

describe('wordCount', () => {
  it('counts whitespace-separated words', () => {
    expect(wordCount('')).toBe(0)
    expect(wordCount('   ')).toBe(0)
    expect(wordCount('one two\n three')).toBe(3)
  })
})
