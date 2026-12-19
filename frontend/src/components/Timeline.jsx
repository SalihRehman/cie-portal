const fmt = (v) => new Date(v).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export default function Timeline({ items }) {
  return (
    <ol className="timeline">
      {items.map((it) => (
        <li key={it.id} className="timeline__item" data-tone={it.tone || 'primary'}>
          <span className="timeline__dot" aria-hidden="true" />
          <div>
            <p className="timeline__title">{it.title}</p>
            <p className="timeline__meta muted">
              {it.meta && <span>{it.meta} · </span>}
              <time dateTime={new Date(it.at).toISOString()}>{fmt(it.at)}</time>
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}