import Icon from './Icon'

// Always mounted so screen readers pick up new messages via the live region.
export default function ErrorBanner({ message, onDismiss }) {
  return (
    <div className="toast-region" aria-live="polite" role="status">
      {message && (
        <div className="toast toast-error" role="alert">
          <span className="toast-dot" aria-hidden="true" />
          <p className="toast-text">{message}</p>
          <button type="button" className="icon-btn" onClick={onDismiss} aria-label="Dismiss error">
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
    </div>
  )
}
