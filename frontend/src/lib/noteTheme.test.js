import { describe, it, expect } from 'vitest'
import { NOTE_THEMES, defaultThemeKey, resolveTheme } from './noteTheme'

describe('noteTheme', () => {
  it('gives every id a stable default theme', () => {
    expect(defaultThemeKey(3)).toBe(defaultThemeKey(3))
    for (let id = 1; id < 50; id++) {
      expect(NOTE_THEMES.some((t) => t.key === defaultThemeKey(id))).toBe(true)
    }
  })

  it('spreads defaults across colours', () => {
    const keys = new Set([1, 2, 3, 4, 5, 6, 7].map(defaultThemeKey))
    expect(keys.size).toBe(7)
  })

  it('uses the stored key when valid and falls back otherwise', () => {
    expect(resolveTheme('sky', 1).key).toBe('sky')
    expect(resolveTheme('nope', 1).key).toBe(defaultThemeKey(1))
    expect(resolveTheme(undefined, 2).key).toBe(defaultThemeKey(2))
  })
})
