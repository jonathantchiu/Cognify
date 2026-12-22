import { useState } from 'react'
import { findCorrectChoice } from '../../lib/quiz'
import Icon from '../Icon'
import GeneratePrompt from './GeneratePrompt'

const LETTERS = 'ABCDEFGH'

function ScoreRing({ value, total }) {
  const pct = total ? value / total : 0
  const r = 26
  const c = 2 * Math.PI * r
  return (
    <svg className="score-ring" width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r={r} className="score-ring-track" />
      <g className="score-ring-g">
        <circle
          cx="32"
          cy="32"
          r={r}
          className="score-ring-fill"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
        />
      </g>
    </svg>
  )
}

export default function QuizPanel({ quiz, loading, onGenerate }) {
  const [selected, setSelected] = useState({})
  const [revealed, setRevealed] = useState({})

  const generate = () => {
    setSelected({})
    setRevealed({})
    onGenerate()
  }

  if (!quiz || loading) {
    return (
      <GeneratePrompt
        icon="quiz"
        title="Quiz"
        text="Multiple-choice questions that check what you actually remember."
        label="Generate Quiz"
        loading={loading}
        onGenerate={generate}
      />
    )
  }

  if (quiz.length === 0) {
    return (
      <div className="gen-prompt">
        <p className="gen-text">No quiz questions came back. Try generating again.</p>
        <button type="button" className="btn btn-primary" onClick={generate}>Try Again</button>
      </div>
    )
  }

  const revealedCount = quiz.filter((_, qi) => revealed[qi]).length
  const correctCount = quiz.filter((q, qi) => revealed[qi] && selected[qi] === findCorrectChoice(q)).length
  const finished = revealedCount === quiz.length

  const revealAll = () => setRevealed(Object.fromEntries(quiz.map((_, qi) => [qi, true])))
  const retry = () => {
    setSelected({})
    setRevealed({})
  }

  return (
    <div className="quiz">
      <div className={`quiz-summary${finished ? ' is-finished' : ''}`}>
        <ScoreRing value={finished ? correctCount : revealedCount} total={quiz.length} />
        <div className="quiz-summary-copy" aria-live="polite">
          <span className="quiz-summary-big">
            {finished ? `${correctCount} / ${quiz.length}` : `${revealedCount} / ${quiz.length}`}
          </span>
          <span className="quiz-summary-label">
            {finished
              ? correctCount === quiz.length ? 'Perfect score' : 'Final score'
              : 'Questions answered'}
          </span>
        </div>
        <div className="quiz-summary-actions">
          {finished ? (
            <button type="button" className="btn btn-ghost btn-sm" onClick={retry}>
              <Icon name="refresh" size={16} /> Retry
            </button>
          ) : (
            <button type="button" className="btn btn-ghost btn-sm" onClick={revealAll}>
              <Icon name="eye" size={16} /> Reveal All
            </button>
          )}
          <button type="button" className="btn btn-ghost btn-sm" onClick={generate}>
            New Quiz
          </button>
        </div>
      </div>

      <ol className="quiz-list">
        {quiz.map((q, qi) => {
          const picked = selected[qi]
          const isRevealed = revealed[qi]
          const correctChoice = findCorrectChoice(q)
          const isCorrect = picked === correctChoice

          return (
            <li key={qi} className={`quiz-card${isRevealed ? (isCorrect ? ' is-right' : ' is-wrong') : ''}`} style={{ '--i': Math.min(qi, 10) }}>
              <p className="quiz-q">
                <span className="quiz-num">{String(qi + 1).padStart(2, '0')}</span>
                {q.question}
              </p>

              <div className="choices" role="group" aria-label={`Choices for question ${qi + 1}`}>
                {q.choices.map((choice, ci) => {
                  let cls = 'choice'
                  if (picked === choice && !isRevealed) cls += ' selected'
                  if (isRevealed && choice === correctChoice) cls += ' correct'
                  if (isRevealed && picked === choice && !isCorrect) cls += ' wrong'

                  return (
                    <button
                      type="button"
                      key={choice}
                      className={cls}
                      aria-pressed={picked === choice}
                      onClick={() => !isRevealed && setSelected((p) => ({ ...p, [qi]: choice }))}
                      disabled={isRevealed}
                    >
                      <span className="choice-letter" aria-hidden="true">{LETTERS[ci]}</span>
                      <span className="choice-text">{choice}</span>
                      {isRevealed && choice === correctChoice && <Icon name="check" size={16} className="choice-mark" />}
                      {isRevealed && picked === choice && !isCorrect && <Icon name="close" size={16} className="choice-mark" />}
                    </button>
                  )
                })}
              </div>

              <div className="quiz-foot">
                {!isRevealed && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={!picked}
                    onClick={() => setRevealed((p) => ({ ...p, [qi]: true }))}
                  >
                    Check Answer
                  </button>
                )}
                {isRevealed && (
                  <p className={`quiz-result ${isCorrect ? 'correct' : 'wrong'}`}>
                    {isCorrect ? 'Correct.' : <>Not quite. The answer is <strong>{correctChoice}</strong>.</>}
                  </p>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
