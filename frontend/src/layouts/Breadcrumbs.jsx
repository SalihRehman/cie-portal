import { Link, useLocation } from 'react-router-dom';

const pretty = (s) => s.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

export default function Breadcrumbs() {
  const parts = useLocation().pathname.split('/').filter(Boolean);
  if (!parts.length) return null;

  return (
    <nav aria-label="Breadcrumb" className="breadcrumbs">
      <ol>
        <li><Link to="/">Home</Link></li>
        {parts.map((part, i) => {
          const to = '/' + parts.slice(0, i + 1).join('/');
          const last = i === parts.length - 1;
          return (
            <li key={to}>
              {last ? <span aria-current="page">{pretty(decodeURIComponent(part))}</span> : <Link to={to}>{pretty(part)}</Link>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}