import Icon from '../layouts/Icon.jsx';

export default function Alert({ tone = 'info', title, onClose, children }) {
  return (
    <div className={`alert alert--${tone}`} role={tone === 'danger' ? 'alert' : 'status'}>
      <div className="alert__body">
        {title && <strong>{title}</strong>}
        <div>{children}</div>
      </div>
      {onClose && (
        <button type="button" className="alert__close" onClick={onClose} aria-label="Dismiss">
          <Icon d="M6 6l12 12M18 6L6 18" size={16} />
        </button>
      )}
    </div>
  );
}