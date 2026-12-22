import { useEffect, useMemo, useRef, useState } from 'react'
import { studyFor } from '../../api'
import Icon from '../Icon'
import FlashcardsPanel from './FlashcardsPanel'
import QuizPanel from './QuizPanel'
import PlanPanel from './PlanPanel'

const TABS = [
  { key: 'flashcards', label: 'Flashcards', icon: 'cards' },
  { key: 'quiz', label: 'Quiz', icon: 'quiz' },
  { key: 'plan', label: 'Study Plan', icon: 'calendar' },
]

// Owns all study-material state for one note ('note') or group ('group').

export default function StudyTabs({ owner, id, onError }) {
  const study = useMemo(() => studyFor(owner, id), [owner, id])
  const [activeTab, setActiveTab] = useState('flashcards')
  const [data, setData] = useState({ flashcards: null, quiz: null, plan: null })
  const [loading, setLoading] = useState({ flashcards: false, quiz: false, plan: false })
  const tabRefs = useRef([])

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

  const activeIndex = TABS.findIndex((t) => t.key === activeTab)

  // Arrow keys move between tabs (WAI-ARIA tabs pattern).
  const onTabKeyDown = (e) => {
    let next = null
    if (e.key === 'ArrowRight') next = (activeIndex + 1) % TABS.length
    else if (e.key === 'ArrowLeft') next = (activeIndex - 1 + TABS.length) % TABS.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = TABS.length - 1
    if (next === null) return
    e.preventDefault()
    e.stopPropagation()
    setActiveTab(TABS[next].key)
    tabRefs.current[next]?.focus()
  }

  const ready = (key) => (Array.isArray(data[key]) && data[key].length > 0)

  return (
    <section className="study panel" aria-label="Study tools">
      <div className="study-head">
        <div
          className="segmented segmented-lg"
          role="tablist"
          aria-label="Study tools"
          style={{ '--seg-i': activeIndex, '--seg-n': TABS.length }}
        >
          <span className="segmented-thumb" aria-hidden="true" />
          {TABS.map((t, i) => (
            <button
              key={t.key}
              ref={(el) => { tabRefs.current[i] = el }}
              type="button"
              role="tab"
              id={`tab-${t.key}`}
              aria-controls={`panel-${t.key}`}
              aria-selected={activeTab === t.key}
              tabIndex={activeTab === t.key ? 0 : -1}
              className={`segmented-btn${activeTab === t.key ? ' active' : ''}`}
              onClick={() => setActiveTab(t.key)}
              onKeyDown={onTabKeyDown}
            >
              <Icon name={t.icon} size={16} />
              <span>{t.label}</span>
              {ready(t.key) && <span className="tab-dot" aria-label="(ready)" />}
            </button>
          ))}
        </div>
      </div>

      <div
        className="study-body"
        role="tabpanel"
        id={`panel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
        key={activeTab}
      >
        {activeTab === 'flashcards' && (
          <FlashcardsPanel
            flashcards={data.flashcards}
            loading={loading.flashcards}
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
    </section>
  )
}
