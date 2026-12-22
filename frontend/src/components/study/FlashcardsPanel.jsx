import { useState } from 'react'
import { shuffle } from '../../lib/shuffle'
import { useKeydown, isTypingTarget } from '../../hooks/useKeydown'
import Icon from '../Icon'
import GeneratePrompt from './GeneratePrompt'

export default function FlashcardsPanel({ flashcards, loading, onGenerate, onClear }) {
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
    if (e.metaKey || e.ctrlKey || e.altKey) return
    // Let focused buttons handle their own Space/Enter.
    const onControl = document.activeElement?.tagName === 'BUTTON' &&
      !document.activeElement.classList.contains('flashcard')
    if (e.key === 'ArrowLeft') {
      goTo(index - 1)
      e.preventDefault()
    } else if (e.key === 'ArrowRight') {
      goTo(index + 1)
      e.preventDefault()
    } else if ((e.key === ' ' || e.key === 'Enter') && !onControl) {
      setFlipped((f) => !f)
      e.preventDefault()
    } else if (e.key.toLowerCase() === 's') {
      reshuffle()
      e.preventDefault()
    }
  })

  if (!flashcards || loading) {
    return (
      <GeneratePrompt
        icon="cards"
        title="Flashcards"
        text="Turn this material into question-and-answer cards you can flip through."
        label="Generate Flashcards"
        loading={loading}
        onGenerate={onGenerate}
      />
    )
  }

  if (total === 0) {
    return (
      <div className="gen-prompt">
        <p className="gen-text">No flashcards came back. Try generating again, or add more detail to the note.</p>
        <button type="button" className="btn btn-primary" onClick={onGenerate}>Try Again</button>
      </div>
    )
  }

  if (!studyMode) {
    return (
      <div className="set-hero">
        <div className="set-hero-copy">
          <h3 className="gen-title">{total} flashcards</h3>
          <p className="gen-text set-hero-first">{deck[0].question}</p>
        </div>
        <div className="set-hero-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => { setStudyMode(true); goTo(0) }}>
              Study Cards
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => { setStudyMode(false); setOrder(null); goTo(0); onClear() }}
            >
              <Icon name="refresh" size={16} /> Regenerate
            </button>
        </div>
      </div>
    )
  }

  const card = deck[index]

  return (
    <div className="flash-study">
      <div className="flash-top">
        <button type="button" className="back-link" onClick={() => setStudyMode(false)}>
          <Icon name="back" size={16} /> Deck
        </button>
        <span className="flash-count">
          <strong>{index + 1}</strong>&thinsp;/&thinsp;{total}
          {order && <span className="flash-shuffled">· shuffled</span>}
        </span>
        <button
          type="button"
          className={`btn btn-sm ${order ? 'btn-active' : 'btn-ghost'}`}
          onClick={order ? restoreOrder : reshuffle}
          aria-pressed={!!order}
          title="Shuffle (S)"
        >
          <Icon name="shuffle" size={16} /> {order ? 'Unshuffle' : 'Shuffle'}
        </button>
      </div>

      <div className="flash-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${(index + 1) / total})` }} />
      </div>

      <div className="flash-stage">
        <button
          type="button"
          className={`flashcard${flipped ? ' flipped' : ''}`}
          onClick={() => setFlipped((f) => !f)}
          aria-label={flipped ? `Answer: ${card.answer}. Show question` : `Question: ${card.question}. Show answer`}
          aria-pressed={flipped}
        >
          <span className="flashcard-inner" key={`${order ? 's' : 'o'}-${index}`}>
            <span className="flashcard-face flashcard-front">
              <span className="flashcard-label">Question</span>
              <span className="flashcard-text">{card.question}</span>
              <span className="flashcard-hint">Click or press Space to reveal</span>
            </span>
            <span className="flashcard-face flashcard-back">
              <span className="flashcard-label">Answer</span>
              <span className="flashcard-text">{card.answer}</span>
              <span className="flashcard-hint">Click or press Space to flip back</span>
            </span>
          </span>
        </button>
      </div>

      <div className="flash-nav">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={index === 0}
          onClick={() => goTo(index - 1)}
        >
          <Icon name="arrowLeft" size={16} /> Previous
        </button>
        <span className="hint-kbd" aria-hidden="true">
          <kbd>←</kbd><kbd>→</kbd> navigate · <kbd>Space</kbd> flip · <kbd>S</kbd> shuffle
        </span>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={index === total - 1}
          onClick={() => goTo(index + 1)}
        >
          Next <Icon name="arrowRight" size={16} />
        </button>
      </div>
    </div>
  )
}
