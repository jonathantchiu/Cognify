import { useState } from 'react'
import { shuffle } from '../../lib/shuffle'
import { useKeydown, isTypingTarget } from '../../hooks/useKeydown'

export default function FlashcardsPanel({ flashcards, loading, title, onGenerate, onClear }) {
  const [studyMode, setStudyMode] = useState(false)
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  // null = original order; otherwise a shuffled copy of the current set.
  const [order, setOrder] = useState(null)

  const deck = order ?? flashcards
  const total = deck?.length ?? 0

  const goTo = (i) => {
    setIndex(Math.max(0, Math.min(total - 1, i)))
    setFlipped(false)
  }

  const reshuffle = () => {
    setOrder(shuffle(flashcards))
    goTo(0)
  }

  const restoreOrder = () => {
    setOrder(null)
    goTo(0)
  }

  useKeydown((e) => {
    if (!studyMode || total === 0 || isTypingTarget()) return
    if (e.key === 'ArrowLeft') {
      goTo(index - 1)
      e.preventDefault()
    } else if (e.key === 'ArrowRight') {
      goTo(index + 1)
      e.preventDefault()
    } else if (e.key === ' ' || e.key === 'Enter') {
      setFlipped((f) => !f)
      e.preventDefault()
    } else if (e.key.toLowerCase() === 's') {
      reshuffle()
      e.preventDefault()
    }
  })

  if (!flashcards) {
    return (
      <button className="btn btn-primary" onClick={onGenerate} disabled={loading}>
        {loading ? 'Generating…' : 'Generate Flashcards'}
      </button>
    )
  }

  if (total === 0) return <p className="empty">No flashcards returned.</p>

  if (!studyMode) {
    return (
      <div className="set-card">
        <div className="set-card-top">
          <div className="set-card-info">
            <span className="set-card-badge">{total} cards</span>
            <h3 className="set-card-title">{title}</h3>
            <span className="set-card-meta">Flashcard set &middot; Ready to study</span>
          </div>
          <button className="btn btn-secondary" onClick={() => { setStudyMode(true); goTo(0) }}>
            Preview
          </button>
        </div>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => { setStudyMode(false); setOrder(null); goTo(0); onClear() }}
        >
          Regenerate
        </button>
      </div>
    )
  }

  const card = deck[index]

  return (
    <div className="flashcard-study">
      <div className="flashcard-progress">
        <span>{index + 1} / {total}{order && ' · shuffled'}</span>
        <div className="flashcard-progress-actions">
          <button
            className="btn btn-secondary btn-sm"
            onClick={order ? restoreOrder : reshuffle}
            title="Shuffle (S)"
          >
            {order ? 'Unshuffle' : 'Shuffle'}
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => setStudyMode(false)}>
            &larr; Back to set
          </button>
        </div>
      </div>

      <div
        className={`flashcard-container${flipped ? ' flipped' : ''}`}
        onClick={() => setFlipped((f) => !f)}
        role="button"
        tabIndex={0}
        aria-label={flipped ? 'Show question' : 'Show answer'}
        aria-pressed={flipped}
      >
        <div className="flashcard-inner">
          <div className="flashcard-face flashcard-front">
            <div className="flashcard-content-area">
              <span className="flashcard-label">Question</span>
              <h3 className="flashcard-text">{card.question}</h3>
            </div>
            <div className="flashcard-action-strip">
              <span>Tap to reveal answer</span>
            </div>
          </div>
          <div className="flashcard-face flashcard-back">
            <div className="flashcard-content-area">
              <span className="flashcard-label">Answer</span>
              <h3 className="flashcard-text">{card.answer}</h3>
            </div>
            <div className="flashcard-action-strip">
              <span>Tap to see question</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flashcard-nav">
        <button className="btn btn-secondary" disabled={index === 0} onClick={() => goTo(index - 1)}>
          &larr; Previous
        </button>
        <button className="btn btn-primary" disabled={index === total - 1} onClick={() => goTo(index + 1)}>
          Next &rarr;
        </button>
      </div>
    </div>
  )
}
