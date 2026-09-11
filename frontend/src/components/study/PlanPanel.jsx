import { useLocalStorage } from '../../hooks/useLocalStorage'

// `storageKey` scopes checked-off tasks to one note/group so progress survives
// reloads without needing a backend column.
export default function PlanPanel({ plan, loading, onGenerate, storageKey }) {
  const [done, setDone] = useLocalStorage(`plan-progress:${storageKey}`, {})

  const toggle = (id) => setDone((d) => ({ ...d, [id]: !d[id] }))

  const generate = () => {
    setDone({})
    onGenerate()
  }

  const totalTasks = plan ? plan.reduce((n, day) => n + day.tasks.length, 0) : 0
  const doneTasks = plan
    ? plan.reduce((n, day) => n + day.tasks.filter((_, ti) => done[`${day.day}:${ti}`]).length, 0)
    : 0
  const pct = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0

  return (
    <>
      <button className="btn btn-primary" onClick={generate} disabled={loading}>
        {loading ? 'Generating…' : 'Generate 7-Day Plan'}
      </button>

      {plan && plan.length === 0 && <p className="empty">No study plan returned.</p>}

      {plan && plan.length > 0 && (
        <>
          <div className="plan-progress" aria-label={`${doneTasks} of ${totalTasks} tasks done`}>
            <div className="plan-progress-bar">
              <div className="plan-progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <span className="plan-progress-label">{doneTasks} / {totalTasks} tasks &middot; {pct}%</span>
          </div>

          <div className="card-stack" style={{ marginTop: '1rem' }}>
            {plan.map((day) => {
              const dayDone = day.tasks.every((_, ti) => done[`${day.day}:${ti}`])
              return (
                <div key={day.day} className={`card${dayDone ? ' plan-day-done' : ''}`}>
                  <p className="plan-day">Day {day.day}: {day.focus}</p>
                  <ul className="plan-tasks">
                    {day.tasks.map((task, ti) => {
                      const id = `${day.day}:${ti}`
                      return (
                        <li key={ti} className={done[id] ? 'done' : ''}>
                          <label className="plan-task">
                            <input type="checkbox" checked={!!done[id]} onChange={() => toggle(id)} />
                            <span>{task}</span>
                          </label>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )
            })}
          </div>
        </>
      )}
    </>
  )
}
