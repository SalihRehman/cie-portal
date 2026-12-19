import Icon from '../layouts/Icon.jsx';

const BOX = 'M3 7h18v13H3zM3 7l3-4h12l3 4M9 12h6';

export default function EmptyState({ title, description, action, icon = BOX }) {
  return (
    <div className="empty">
      <span className="empty__icon"><Icon d={icon} size={28} /></span>
      <h2 className="empty__title">{title}</h2>
      {description && <p className="muted">{description}</p>}
      {action}
    </div>
  );
}