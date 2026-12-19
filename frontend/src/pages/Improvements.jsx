import { Link } from 'react-router-dom';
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
import { EDITOR_ROLES, IMPACTS, IMPROVEMENT_STATUSES, PRIORITIES, opts } from '../utils/options.js';
import { toneFor } from '../utils/tones.js';

const columns = [
  { key: 'id', label: 'ID', sortable: true },
  { key: 'observation', label: 'Observation', sortable: true, render: (r) => <span className="cell-wrap">{r.observation}</span> },
  { key: 'recommendation', label: 'Recommendation', render: (r) => <span className="cell-wrap">{r.recommendation}</span> },
  { key: 'impact', label: 'Impact', sortable: true, render: (r) => <Badge tone={toneFor(r.impact)}>{r.impact}</Badge> },
  { key: 'priority', label: 'Priority', sortable: true, render: (r) => <Badge tone={toneFor(r.priority)}>{r.priority}</Badge> },
  { key: 'status', label: 'Status', sortable: true, render: (r) => <Badge tone={toneFor(r.status)}>{r.status}</Badge> },
];

export default function Improvements() {
  const { user } = useAuth();
  const list = useList('/improvements', { sort: { key: 'id', dir: 'desc' }, filters: { impact: '', priority: '', status: '' } });
  const filtered = list.filters.impact || list.filters.priority || list.filters.status;
  const bind = (name) => ({ id: `f-${name}`, value: list.filters[name], onChange: (e) => list.setFilter(name, e.target.value), placeholder: 'All' });

  return (
    <>
      <div className="page-head">
        <h1>Improvements</h1>
        {EDITOR_ROLES.includes(user.role) && <Button as={Link} to="/improvements/new">New improvement</Button>}
      </div>

      <div className="toolbar">
        <SearchInput onSearch={list.search} label="Search improvements" placeholder="Search observations…" />
        <Select label="Impact" options={opts(IMPACTS)} {...bind('impact')} />
        <Select label="Priority" options={opts(PRIORITIES)} {...bind('priority')} />
        <Select label="Status" options={opts(IMPROVEMENT_STATUSES)} {...bind('status')} />
      </div>

      {list.error ? (
        <QueryError error={list.error} onRetry={list.reload} />
      ) : (
        <>
          <DataTable
            caption="Improvements"
            columns={columns}
            rows={list.rows}
            loading={list.loading}
            sort={list.sort}
            onSort={list.toggleSort}
            empty={
              <EmptyState
                title={filtered ? 'No matching improvements' : 'No improvements yet'}
                description={filtered ? 'Try clearing a filter or changing your search.' : 'Recommended improvements will appear here.'}
              />
            }
          />
          <Pagination page={list.page} size={list.size} total={list.total} onPage={list.setPage} />
        </>
      )}
    </>
  );
}