export default function Card({ title, actions, hover = false, as: Tag = 'section', className = '', children, ...rest }) {
  return (
    <Tag className={`card${hover ? ' card--hover' : ''} ${className}`} {...rest}>
      {(title || actions) && (
        <header className="card__head">
          <h2 className="card__title">{title}</h2>
          {actions}
        </header>
      )}
      {children}
    </Tag>
  );
}