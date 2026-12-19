import { Link, useNavigate } from 'react-router-dom';
import Badge from '../components/Badge.jsx';
import Button from '../components/Button.jsx';
import DataTable from '../components/DataTable.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Pagination from '../components/Pagination.jsx';
import QueryError from '../components/QueryError.jsx';
import SearchInput from '../components/SearchInput.jsx';
import Select from '../components/Select.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useList } from '../hooks/useList.js';
import { GATES, TAXONOMY, label } from '../utils/domain.js';
import { fmtDate } from '../utils/format.js';
import { DEFECT_STATUSES, EDITOR_ROLES, SEVERITIES, opts } from '../utils/options.js';
import { toneFor } from '../utils/tones.js';

const columns = [
  { key: 'id', label: 'ID', sortable: true },
  { key: 'code', label: 'Code', sortable: true, render: (r) => label(r.code) },
  { key: 'category', label: 'Category', sortable: true, render: (r) => <Badge tone="neutral">{r.category}</Badge> },
  { key: 'stage', label: 'Stage', sortable: true, render: (r) => label(r.stage) },
  { key: 'content_id', label: 'Content', sortable: true },
  { key: 'severity', label: 'Severity', sortable: true, render: (r) => <Badge tone={toneFor(r.severity)}>{r.severity}</Badge> },
  { key: 'status', label: 'Status', sortable: true, render: (r) => <Badge tone={toneFor(r.status)}>{r.status}</Badge> },
  { key: 'created_at', label: 'Created', sortable: true, render: (r) => fmtDate(r.created_at) },
];

const stageOptions = GATES.map((g) => ({ value: g.key, label: g.label }));

export default function Defects() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const list = useList('/defects', {
    sort: { key: 'created_at', dir: 'desc' },
    filters: { category: '', severity: '', status: '', stage: '' },
  });
  const filtered = list.filters.category || list.filters.severity || list.filters.status || list.filters.stage;
  const bind = (name) => ({ id: `f-${name}`, value: list.filters[name], onChange: (e) => list.setFilter(name, e.target.value), placeholder: 'All' });

  return (
    <>
      <div className="page-head">
        <h1>Defects</h1>
        {EDITOR_ROLES.includes(user.role) && <Button as={Link} to="/defects/new">New defect</Button>}
      </div>

      <div className="toolbar">
        <SearchInput onSearch={list.search} label="Search defects" placeholder="Search code or content ID…" />
        <Select label="Category" options={opts(Object.keys(TAXONOMY))} {...bind('category')} />
        <Select label="Severity" options={opts(SEVERITIES)} {...bind('severity')} />
        <Select label="Status" options={opts(DEFECT_STATUSES)} {...bind('status')} />
        <Select label="Stage" options={stageOptions} {...bind('stage')} />
      </div>

      {list.error ? (
        <QueryError error={list.error} onRetry={list.reload} />
      ) : (
        <>
          <DataTable
            caption="Defects"
            columns={columns}
            rows={list.rows}
            loading={list.loading}
            sort={list.sort}
            onSort={list.toggleSort}
            onRowClick={(r) => navigate(`/defects/${r.id}`)}
            empty={
              <EmptyState
                title={filtered ? 'No matching defects' : 'No defects yet'}
                description={filtered ? 'Try clearing a filter or changing your search.' : 'Logged defects will appear here.'}
              />
            }
          />
          <Pagination page={list.page} size={list.size} total={list.total} onPage={list.setPage} />
        </>
      )}
    </>
  );
}