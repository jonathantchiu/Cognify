import Icon from '../Icon'

// Empty/loading state shared by the three study panels.
export default function GeneratePrompt({ icon, title, text, label, loading, onGenerate }) {
  if (loading) {
    return (
      <div className="generating" role="status">
        <p className="generating-text">
          <span className="spinner" aria-hidden="true" /> Generating {title.toLowerCase()}…
        </p>
        <div className="skeleton-stack" aria-hidden="true">
          <span /><span /><span />
        </div>
      </div>
    )
  }
  return (
    <div className="gen-prompt">
      <div className="gen-icon" aria-hidden="true">
        <Icon name={icon} size={22} />
      </div>
      <div className="gen-copy">
        <h3 className="gen-title">{title}</h3>
        <p className="gen-text">{text}</p>
      </div>
      <button type="button" className="btn btn-primary btn-sm" onClick={onGenerate}>
        {label}
      </button>
    </div>
  )
}
