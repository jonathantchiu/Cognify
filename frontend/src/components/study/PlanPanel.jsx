export default function PlanPanel({ plan, loading, onGenerate }) {
  return (
    <>
      <button className="btn btn-primary" onClick={onGenerate} disabled={loading}>
        {loading ? 'Generating…' : 'Generate 7-Day Plan'}
      </button>

      {plan && plan.length === 0 && <p className="empty">No study plan returned.</p>}

      {plan && plan.length > 0 && (
        <div className="card-stack" style={{ marginTop: '1rem' }}>
          {plan.map((day) => (
            <div key={day.day} className="card">
              <p className="plan-day">Day {day.day}: {day.focus}</p>
              <ul className="plan-tasks">
                {day.tasks.map((task, ti) => (
                  <li key={ti}>{task}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
