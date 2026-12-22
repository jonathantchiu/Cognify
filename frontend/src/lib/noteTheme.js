// Paper colours a note can wear. `paper` is the card fill, `ink` the text on
// it. Stored per note in localStorage, so no backend column is needed.
export const NOTE_THEMES = [
  { key: 'butter', label: 'Butter', paper: '#f5e6a3', ink: '#3b3005' },
  { key: 'lime', label: 'Lime', paper: '#dff27e', ink: '#2c3800' },
  { key: 'sage', label: 'Sage', paper: '#cddfc0', ink: '#22351b' },
  { key: 'sky', label: 'Sky', paper: '#c8dbee', ink: '#14304a' },
  { key: 'lilac', label: 'Lilac', paper: '#dcd1ef', ink: '#2e2150' },
  { key: 'blush', label: 'Blush', paper: '#f2cdc1', ink: '#4a1e14' },
  { key: 'clay', label: 'Clay', paper: '#e6d1b8', ink: '#45301a' },
  { key: 'paper', label: 'Paper', paper: '#fbf9f3', ink: '#1c1a14' },
]

const BY_KEY = Object.fromEntries(NOTE_THEMES.map((t) => [t.key, t]))

// Stable default per note so colours don't shuffle between visits.
export function defaultThemeKey(id) {
  return NOTE_THEMES[Math.abs(Number(id) * 3) % (NOTE_THEMES.length - 1)].key
}

export function resolveTheme(key, id) {
  return BY_KEY[key] ?? BY_KEY[defaultThemeKey(id)]
}

// Inline CSS custom properties for an element themed as this note.
export const themeVars = (theme) => ({ '--paper': theme.paper, '--ink': theme.ink })
