import Icon from '../layouts/Icon.jsx';

export default function Toast({ tone, message, onClose }) {
  return (
    <div className={`toast toast--${tone}`} role={tone === 'danger' ? 'alert' : 'status'}>
      <span className="toast__msg">{message}</span>
      <button type="button" className="icon-btn toast__close" onClick={onClose} aria-label="Dismiss notification">
        <Icon d="M6 6l12 12M18 6L6 18" size={16} />
      </button>
    </div>
  );
}