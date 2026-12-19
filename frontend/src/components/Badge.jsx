export default function Badge({ tone = 'primary', children }) {
  return <span className={`badge badge--${tone}`}>{typeof children === 'string' ? children.replace(/_/g, ' ') : children}</span>;
}