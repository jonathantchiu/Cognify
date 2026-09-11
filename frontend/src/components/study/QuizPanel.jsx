import { useState } from 'react'
import { findCorrectChoice } from '../../lib/quiz'

export default function QuizPanel({ quiz, loading, onGenerate }) {
  const [selected, setSelected] = useState({})
  const [revealed, setRevealed] = useState({})

  const generate = () => {
    setSelected({})
    setRevealed({})
    onGenerate()
  }

  const revealedCount = quiz ? quiz.filter((_, qi) => revealed[qi]).length : 0
  const correctCount = quiz
    ? quiz.filter((q, qi) => revealed[qi] && selected[qi] === findCorrectChoice(q)).length
    : 0
  const finished = quiz && quiz.length > 0 && revealedCount === quiz.length

  const revealAll = () => {
    setRevealed(Object.fromEntries(quiz.map((_, qi) => [qi, true])))
  }

  const retry = () => {
    setSelected({})
    setRevealed({})
  }

  return (
    <>
      <button className="btn btn-primary" onClick={generate} disabled={loading}>
        {loading ? 'Generating…' : 'Generate Quiz'}
      </button>

      {quiz && quiz.length === 0 && <p className="empty">No quiz questions returned.</p>}

      {quiz && quiz.length > 0 && (
        <div className="quiz-summary">
          <span className="quiz-summary-score">
            {finished ? `Score: ${correctCount} / ${quiz.length}` : `${revealedCount} / ${quiz.length} answered`}
          </span>
          <div className="quiz-summary-actions">
            {finished ? (
              <button className="btn btn-secondary btn-sm" onClick={retry}>Retry</button>
            ) : (
              <button className="btn btn-secondary btn-sm" onClick={revealAll}>Reveal all</button>
            )}
          </div>
        </div>
      )}

      {quiz && quiz.length > 0 && (
        <div className="card-stack" style={{ marginTop: '1rem' }}>
          {quiz.map((q, qi) => {
            const picked = selected[qi]
            const isRevealed = revealed[qi]
            const correctChoice = findCorrectChoice(q)
            const isCorrect = picked === correctChoice

            return (
              <div key={qi} className="card">
                <p className="quiz-question">{qi + 1}. {q.question}</p>

                <div className="choices">
                  {q.choices.map((choice) => {
                    let cls = 'choice'
                    if (picked === choice && !isRevealed) cls += ' selected'
                    if (isRevealed && choice === correctChoice) cls += ' correct'
                    if (isRevealed && picked === choice && !isCorrect) cls += ' wrong'

                    return (
                      <button
                        key={choice}
                        className={cls}
                        onClick={() => !isRevealed && setSelected((p) => ({ ...p, [qi]: choice }))}
                        disabled={isRevealed}
                      >
                        {choice}
                      </button>
                    )
                  })}
                </div>

                {picked && !isRevealed && (
                  <button
                    className="btn btn-secondary"
                    onClick={() => setRevealed((p) => ({ ...p, [qi]: true }))}
                  >
                    Show Answer
                  </button>
                )}

                {isRevealed && (
                  <p className={`quiz-result ${isCorrect ? 'correct' : 'wrong'}`}>
                    {isCorrect ? 'Correct!' : `Wrong — the answer is: ${correctChoice}`}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}
