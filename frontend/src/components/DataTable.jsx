import EmptyState from './EmptyState.jsx';
import Skeleton from './Skeleton.jsx';

export default function DataTable({ columns, rows, loading, sort, onSort, onRowClick, rowKey = 'id', skeletonRows = 8, caption = 'Data table', empty }) {
  if (!loading && !rows.length) {
    return empty ?? <EmptyState title="No results" description="Try adjusting your search or filters." />;
  }

  return (
    <div className="table-wrap" role="region" aria-label={caption} aria-busy={loading} tabIndex={0}>
      <table className="table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => {
              const active = sort?.key === c.key;
              return (
                <th key={c.key} scope="col" aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined} style={{ textAlign: c.align }}>
                  {c.sortable && onSort ? (
                    <button type="button" className="th-btn" onClick={() => onSort(c.key)}>
                      {c.label}
                      <span aria-hidden="true">{active ? (sort.dir === 'asc' ? '▲' : '▼') : '↕'}</span>
                    </button>
                  ) : (
                    c.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading
            ? Array.from({ length: skeletonRows }, (_, i) => (
                <tr key={i}>
                  {columns.map((c) => (
                    <td key={c.key}><Skeleton height={14} /></td>
                  ))}
                </tr>
              ))
            : rows.map((r) => (
                <tr
                  key={r[rowKey]}
                  className={onRowClick ? 'clickable' : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  onClick={onRowClick ? () => onRowClick(r) : undefined}
                  onKeyDown={onRowClick ? (e) => e.key === 'Enter' && onRowClick(r) : undefined}
                >
                  {columns.map((c) => (
                    <td key={c.key} style={{ textAlign: c.align }}>{c.render ? c.render(r) : r[c.key]}</td>
                  ))}
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}