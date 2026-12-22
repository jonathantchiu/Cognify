import { useEffect, useRef, useState } from 'react'
import { excerpt, readMinutes, wordCount } from '../lib/notes'
import { formatDate, timeAgo, wasEdited } from '../lib/time'
import { NOTE_THEMES, themeVars } from '../lib/noteTheme'
import Icon from './Icon'

const WHEEL_STEP = 70 // px of wheel travel per note
const DRAG_STEP = 46 // px of vertical drag per note

// Notes laid out on a 3D helix. The helix turns so the active note faces the
// reader; wheel, drag, arrow keys, the slider and clicks all move it.
export default function NoteSpiral({ notes, themeFor, onSetTheme, onOpen, onDelete }) {
  const [active, setActive] = useState(0)
  const stageRef = useRef(null)
  const wheelAcc = useRef(0)
  const drag = useRef(null)
  const suppressClick = useRef(false)

  const count = notes.length
  const index = Math.min(active, Math.max(0, count - 1))
  const current = notes[index]

  const go = (i) => setActive(Math.max(0, Math.min(count - 1, i)))

  // Latest index for the native wheel listener below.
  const indexRef = useRef(index)
  useEffect(() => {
    indexRef.current = index
  })

  // Wheel needs a non-passive listener so the page doesn't scroll while the
  // helix turns; at either end we let the page scroll normally.
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const onWheel = (e) => {
      const a = indexRef.current
      const dir = Math.sign(e.deltaY)
      if ((dir < 0 && a === 0) || (dir > 0 && a === count - 1)) return
      e.preventDefault()
      wheelAcc.current += e.deltaY
      if (Math.abs(wheelAcc.current) < WHEEL_STEP) return
      const steps = Math.trunc(wheelAcc.current / WHEEL_STEP)
      wheelAcc.current -= steps * WHEEL_STEP
      setActive(Math.max(0, Math.min(count - 1, a + steps)))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [count])

  const onPointerDown = (e) => {
    if (e.button !== 0) return
    drag.current = { y: e.clientY, start: index, moved: false }
    suppressClick.current = false
  }

  const onPointerMove = (e) => {
    const d = drag.current
    if (!d) return
    const dy = d.y - e.clientY
    if (!d.moved && Math.abs(dy) > 6) {
      d.moved = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    if (d.moved) go(d.start + Math.round(dy / DRAG_STEP))
  }

  const onPointerUp = () => {
    if (drag.current?.moved) suppressClick.current = true
    drag.current = null
  }

  const onKeyDown = (e) => {
    const keys = {
      ArrowDown: index + 1,
      ArrowRight: index + 1,
      ArrowUp: index - 1,
      ArrowLeft: index - 1,
      PageDown: index + 5,
      PageUp: index - 5,
      Home: 0,
      End: count - 1,
    }
    if (e.key in keys) {
      e.preventDefault()
      go(keys[e.key])
    } else if (e.key === 'Enter' && current) {
      e.preventDefault()
      onOpen(current.id)
    }
  }

  const onCardClick = (i, id) => {
    if (suppressClick.current) {
      suppressClick.current = false
      return
    }
    if (i === index) onOpen(id)
    else go(i)
  }

  if (!current) return null
  const theme = themeFor(current.id)

  return (
    <div className="spiral-scene">
      <div
        ref={stageRef}
        className="spiral-stage"
        role="listbox"
        tabIndex={0}
        aria-label="Notes spiral. Use arrow keys to turn, Enter to open."
        aria-activedescendant={`spiral-opt-${current.id}`}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="spiral-glow" aria-hidden="true" />
        <div className="helix" style={{ '--a': index }}>
          {notes.map((note, i) => {
            const d = Math.abs(i - index)
            const t = themeFor(note.id)
            return (
              <div
                key={note.id}
                id={`spiral-opt-${note.id}`}
                role="option"
                aria-selected={i === index}
                className={`spiral-card paper-card${i === index ? ' is-active' : ''}`}
                style={{ '--n': i, '--d': d, ...themeVars(t) }}
                data-far={d > 7 || undefined}
                onClick={() => onCardClick(i, note.id)}
              >
                <span className="paper-date">{formatDate(note.created_at)}</span>
                <span className="paper-title">{note.title}</span>
                <span className="paper-excerpt">{excerpt(note.content, 160)}</span>
                <span className="paper-foot">
                  {String(i + 1).padStart(2, '0')}
                  <span aria-hidden="true">·</span>
                  {readMinutes(note.content)} min
                </span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="spiral-rail">
        <span className="spiral-count">
          <strong>{String(index + 1).padStart(2, '0')}</strong>
          <span>{String(count).padStart(2, '0')}</span>
        </span>
        <button
          type="button"
          className="icon-btn"
          onClick={() => go(index - 1)}
          disabled={index === 0}
          aria-label="Previous note"
        >
          <Icon name="arrowUp" size={17} />
        </button>
        {count <= 40 ? (
          <ol className="rail-ticks">
            {notes.map((note, i) => (
              <li key={note.id}>
                <button
                  type="button"
                  className={`rail-tick${i === index ? ' active' : ''}`}
                  style={themeVars(themeFor(note.id))}
                  onClick={() => go(i)}
                  aria-label={`Go to ${note.title}`}
                  aria-current={i === index ? 'true' : undefined}
                />
              </li>
            ))}
          </ol>
        ) : (
          <input
            type="range"
            className="rail-range"
            min={0}
            max={count - 1}
            value={index}
            onChange={(e) => go(Number(e.target.value))}
            aria-label="Note position"
            aria-valuetext={`${index + 1} of ${count}: ${current.title}`}
          />
        )}
        <button
          type="button"
          className="icon-btn"
          onClick={() => go(index + 1)}
          disabled={index === count - 1}
          aria-label="Next note"
        >
          <Icon name="arrowDown" size={17} />
        </button>
      </div>

      <aside className="spiral-detail glass" aria-live="polite">
        <div className="spiral-detail-body" key={current.id}>
        <span className="spiral-detail-swatch" style={themeVars(theme)} aria-hidden="true" />
        <p className="spiral-detail-meta">
          {formatDate(current.created_at)}
          {wasEdited(current) && <> · edited {timeAgo(current.updated_at)}</>}
        </p>
        <h2 className="spiral-detail-title">{current.title}</h2>
        <p className="spiral-detail-stats">
          {wordCount(current.content).toLocaleString()} words · {readMinutes(current.content)} min read
        </p>
        <p className="spiral-detail-excerpt">{excerpt(current.content, 360)}</p>

        <fieldset className="swatches">
          <legend>Card colour</legend>
          {NOTE_THEMES.map((t) => (
            <label key={t.key} className="swatch" style={themeVars(t)} title={t.label}>
              <input
                type="radio"
                name="spiral-theme"
                className="sr-only"
                checked={theme.key === t.key}
                onChange={() => onSetTheme(current.id, t.key)}
              />
              <span className="sr-only">{t.label}</span>
            </label>
          ))}
        </fieldset>

        <div className="spiral-detail-actions">
          <button type="button" className="btn btn-primary" onClick={() => onOpen(current.id)}>
            Open Note <Icon name="arrowRight" size={16} />
          </button>
          <button
            type="button"
            className="icon-btn icon-btn-lg icon-btn-danger"
            onClick={() => onDelete(current.id)}
            aria-label={`Delete ${current.title}`}
            title="Delete note"
          >
            <Icon name="trash" size={17} />
          </button>
        </div>
        <p className="spiral-hint">
          <kbd>↑</kbd><kbd>↓</kbd> or scroll to turn · <kbd>↵</kbd> to open
        </p>
        </div>
      </aside>
    </div>
  )
}
