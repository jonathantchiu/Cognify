import { describe, expect, it } from 'vitest'
import { timeAgo, wasEdited } from './time'

const now = Date.UTC(2026, 8, 11, 12, 0, 0)
const at = (secondsAgo) => new Date(now - secondsAgo * 1000).toISOString()

describe('timeAgo', () => {
  it('treats under 45 seconds as just now', () => {
    expect(timeAgo(at(10), now)).toBe('just now')
  })
  it('picks the largest fitting unit', () => {
    expect(timeAgo(at(120), now)).toBe('2 minutes ago')
    expect(timeAgo(at(3 * 3600), now)).toBe('3 hours ago')
    expect(timeAgo(at(24 * 3600), now)).toBe('yesterday')
    expect(timeAgo(at(14 * 24 * 3600), now)).toBe('2 weeks ago')
  })
})

describe('wasEdited', () => {
  it('is false when updated_at is missing or within a minute of creation', () => {
    expect(wasEdited({ created_at: at(100) })).toBeFalsy()
    expect(wasEdited({ created_at: at(100), updated_at: at(70) })).toBe(false)
  })
  it('is true when updated well after creation', () => {
    expect(wasEdited({ created_at: at(3600), updated_at: at(10) })).toBe(true)
  })
})
