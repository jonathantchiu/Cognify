import { useLocalStorage } from '../../hooks/useLocalStorage'
import Icon from '../Icon'
import GeneratePrompt from './GeneratePrompt'

// `storageKey` scopes checked-off tasks to one note/group so progress survives
// reloads without needing a backend column.
export default function PlanPanel({ plan, loading, onGenerate, storageKey }) {
  const [done, setDone] = useLocalStorage(`plan-progress:${storageKey}`, {})

  const toggle = (id) => setDone((d) => ({ ...d, [id]: !d[id] }))

  const generate = () => {
    setDone({})
    onGenerate()
  }

  if (!plan || loading) {
    return (
      <GeneratePrompt
        icon="calendar"
        title="Study Plan"
        text="A day-by-day schedule for the next week, with tasks you can tick off."
        label="Generate 7-Day Plan"
        loading={loading}
        onGenerate={generate}
      />
    )
  }

  if (plan.length === 0) {
    return (
      <div className="gen-prompt">
        <p className="gen-text">No study plan came back. Try generating again.</p>
        <button type="button" className="btn btn-primary" onClick={generate}>Try Again</button>
      </div>
    )
  }

  const totalTasks = plan.reduce((n, day) => n + day.tasks.length, 0)
  const doneTasks = plan.reduce((n, day) => n + day.tasks.filter((_, ti) => done[`${day.day}:${ti}`]).length, 0)
  const pct = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0

  return (
    <div className="plan">
      <div className="plan-summary">
        <div className="plan-summary-copy">
          <span className="quiz-summary-big">{pct}%</span>
          <span className="quiz-summary-label">
            {doneTasks} of {totalTasks} tasks complete
          </span>
        </div>
        <div
          className="plan-bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-label="Plan progress"
        >
          <span style={{ transform: `scaleX(${pct / 100})` }} />
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={generate}>
          <Icon name="refresh" size={16} /> New Plan
        </button>
      </div>

      <ol className="timeline">
        {plan.map((day, di) => {
          const dayDone = day.tasks.length > 0 && day.tasks.every((_, ti) => done[`${day.day}:${ti}`])
          return (
            <li key={day.day} className={`timeline-day${dayDone ? ' is-done' : ''}`} style={{ '--i': Math.min(di, 10) }}>
              <span className="timeline-node" aria-hidden="true">
                {dayDone ? <Icon name="check" size={14} /> : day.day}
              </span>
              <div className="timeline-body">
                <p className="timeline-kicker">Day {day.day}</p>
                <h3 className="timeline-focus">{day.focus}</h3>
                <ul className="task-list">
                  {day.tasks.map((task, ti) => {
                    const id = `${day.day}:${ti}`
                    return (
                      <li key={ti}>
                        <label className={`task${done[id] ? ' done' : ''}`}>
                          <input type="checkbox" className="sr-only" checked={!!done[id]} onChange={() => toggle(id)} />
                          <span className="task-box" aria-hidden="true">
                            <Icon name="check" size={12} />
                          </span>
                          <span className="task-text">{task}</span>
                        </label>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
