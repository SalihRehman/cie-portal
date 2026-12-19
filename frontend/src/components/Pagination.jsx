export default function Pagination({ page, size, total, onPage }) {
  if (!total) return null;
  const pages = Math.ceil(total / size);
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const nums = Array.from({ length: Math.min(5, pages) }, (_, i) => start + i);
  const from = (page - 1) * size + 1;
  const to = Math.min(total, page * size);

  return (
    <nav className="pager" aria-label="Pagination">
      <p className="muted pager__info">{from}–{to} of {total}</p>
      <ul>
        <li><button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page">‹</button></li>
        {nums.map((n) => (
          <li key={n}>
            <button type="button" className={n === page ? 'active' : ''} aria-current={n === page ? 'page' : undefined} onClick={() => onPage(n)}>{n}</button>
          </li>
        ))}
        <li><button type="button" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page">›</button></li>
      </ul>
    </nav>
  );
}