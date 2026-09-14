import { useEffect, useMemo, useState } from 'react'
import { studyFor } from '../../api'
import FlashcardsPanel from './FlashcardsPanel'
import QuizPanel from './QuizPanel'
import PlanPanel from './PlanPanel'

const TABS = [
  { key: 'flashcards', label: 'Flashcards' },
  { key: 'quiz', label: 'Quiz' },
  { key: 'plan', label: 'Plan' },
]

// Owns all study-material state for one note ('note') or group ('group').
// `title` is shown on the flashcard set card.
export default function StudyTabs({ owner, id, title, onError }) {
  const study = useMemo(() => studyFor(owner, id), [owner, id])
  const [activeTab, setActiveTab] = useState('flashcards')
  const [data, setData] = useState({ flashcards: null, quiz: null, plan: null })
  const [loading, setLoading] = useState({ flashcards: false, quiz: false, plan: false })

  // Load whatever was previously generated for this owner.
  useEffect(() => {
    let cancelled = false
    setActiveTab('flashcards')
    setData({ flashcards: null, quiz: null, plan: null })

    const tryLoad = async (kind, key) => {
      try {
        const res = await study.latest(kind)
        if (!cancelled) setData((d) => ({ ...d, [key]: res[key] }))
      } catch {
        /* nothing saved yet */
      }
    }
    tryLoad('flashcards', 'flashcards')
    tryLoad('quiz', 'quiz')
    tryLoad('study-plan', 'plan')

    return () => { cancelled = true }
  }, [study])

  const generate = async (kind, key) => {
    setLoading((l) => ({ ...l, [key]: true }))
    onError('')
    try {
      const res = await study.generate(kind)
      setData((d) => ({ ...d, [key]: res[key] }))
    } catch (e) {
      onError(e.message)
    } finally {
      setLoading((l) => ({ ...l, [key]: false }))
    }
  }

  return (
    <>
      <div className="tabs" role="tablist" aria-label="Study tools">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={activeTab === t.key}
            className={`tab${activeTab === t.key ? ' active' : ''}`}
            onClick={() => setActiveTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="tab-content" role="tabpanel">
        {activeTab === 'flashcards' && (
          <FlashcardsPanel
            flashcards={data.flashcards}
            loading={loading.flashcards}
            title={title}
            onGenerate={() => generate('flashcards', 'flashcards')}
            onClear={() => setData((d) => ({ ...d, flashcards: null }))}
          />
        )}
        {activeTab === 'quiz' && (
          <QuizPanel quiz={data.quiz} loading={loading.quiz} onGenerate={() => generate('quiz', 'quiz')} />
        )}
        {activeTab === 'plan' && (
          <PlanPanel
            plan={data.plan}
            loading={loading.plan}
            onGenerate={() => generate('study-plan', 'plan')}
            storageKey={`${owner}:${id}`}
          />
        )}
      </div>
    </>
  )
}
