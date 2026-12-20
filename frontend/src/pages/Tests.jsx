import { useState } from 'react';
import Badge from '../components/Badge.jsx';
import BarChart from '../components/BarChart.jsx';
import Card from '../components/Card.jsx';
import DataTable from '../components/DataTable.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Pagination from '../components/Pagination.jsx';
import QueryError from '../components/QueryError.jsx';
import Select from '../components/Select.jsx';
import Skeleton from '../components/Skeleton.jsx';
import StatCard from '../components/StatCard.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { useList } from '../hooks/useList.js';
import { fmtDate } from '../utils/format.js';

const RANGES = [7, 30, 90].map((d) => ({ value: String(d), label: `Last ${d} days` }));
const pct = (v) => (v == null ? '—' : `${(v * 100).toFixed(1)}%`);
const secs = (ms) => `${(ms / 1000).toFixed(1)}s`;
const rateTone = (v) => (v == null ? 'neutral' : v >= 0.98 ? 'success' : v >= 0.95 ? 'warning' : 'danger');

const suiteColumns = [
  { key: 'suite', label: 'Suite' },
  { key: 'runs', label: 'Runs', align: 'right' },
  { key: 'total', label: 'Tests', align: 'right' },
  { key: 'failed', label: 'Failed', align: 'right' },
  { key: 'pass_rate', label: 'Pass rate', align: 'right', render: (r) => <Badge tone={rateTone(r.pass_rate)}>{pct(r.pass_rate)}</Badge> },
  { key: 'avg_duration_ms', label: 'Avg duration', align: 'right', render: (r) => secs(r.avg_duration_ms) },
  { key: 'last_run', label: 'Last run', render: (r) => fmtDate(r.last_run) },
];

const runColumns = [
  { key: 'id', label: 'ID' },
  { key: 'suite', label: 'Suite' },
  { key: 'result', label: 'Result', render: (r) => <Badge tone={r.failed ? 'danger' : 'success'}>{r.failed ? 'failed' : 'passed'}</Badge> },
  { key: 'passed', label: 'Passed', align: 'right', render: (r) => `${r.passed} / ${r.total}` },
  { key: 'failed', label: 'Failed', align: 'right' },
  { key: 'duration_ms', label: 'Duration', align: 'right', render: (r) => secs(r.duration_ms) },
  { key: 'run_at', label: 'Run at', render: (r) => fmtDate(r.run_at) },
];

export default function Tests() {
  const [days, setDays] = useState('30');
  const summary = useFetch(`/tests/results?days=${days}&size=1`);
  const runs = useList('/tests/results', { size: 15, sort: { key: 'run_at', dir: 'desc' }, filters: { days: '30', suite: '' } });

  const changeDays = (v) => {
    setDays(v);
    runs.setFilter('days', v);
  };

  if (summary.error) return <QueryError error={summary.error} onRetry={summary.reload} />;
  const s = summary.data?.summary;
  const suites = summary.data?.by_suite ?? [];

  return (
    <div className="dash">
      <div className="page-head">
        <div>
          <h1>Test results</h1>
          <p className="muted">Automated suite runs across the platform.</p>
        </div>
        <Select id="t-days" label="Date range" options={RANGES} value={days} onChange={(e) => changeDays(e.target.value)} />
      </div>

      <section className="dash__kpis" aria-label="Test summary" aria-busy={summary.loading}>
        {summary.loading ? (
          [1, 2, 3, 4].map((i) => <Skeleton key={i} height={120} radius="var(--radius-lg)" />)
        ) : (
          <>
            <StatCard label="Suite runs" value={s.runs} />
            <StatCard label="Pass rate" value={(s.pass_rate ?? 0) * 100} decimals={1} suffix="%" tone={rateTone(s.pass_rate) === 'success' ? 'success' : 'warning'} />
            <StatCard label="Failed tests" value={s.failed} tone={s.failed ? 'danger' : 'success'} />
            <StatCard label="Avg duration" value={s.avg_duration_ms / 1000} decimals={1} suffix="s" tone="info" />
          </>
        )}
      </section>

      <Card title="Pass rate by suite" className="dash__panel">
        {summary.loading ? (
          <Skeleton height={200} />
        ) : suites.length ? (
          <BarChart title="Pass rate by suite" data={suites.map((x) => ({ label: x.suite, value: (x.pass_rate ?? 0) * 100 }))} fmt={(v) => `${v.toFixed(0)}%`} />
        ) : (
          <EmptyState title="No runs" description="No test runs in this date range." />
        )}
      </Card>

      <section aria-labelledby="suites-h">
        <h2 id="suites-h">Suites</h2>
        <DataTable caption="Suite summary" columns={suiteColumns} rows={suites} rowKey="suite" loading={summary.loading} skeletonRows={4}
          empty={<EmptyState title="No suites" description="No test runs in this date range." />} />
      </section>

      <section aria-labelledby="runs-h">
        <div className="page-head">
          <h2 id="runs-h">Runs</h2>
          <Select id="t-suite" label="Suite" placeholder="All suites" options={suites.map((x) => ({ value: x.suite, label: x.suite }))}
            value={runs.filters.suite} onChange={(e) => runs.setFilter('suite', e.target.value)} />
        </div>
        {runs.error ? (
          <QueryError error={runs.error} onRetry={runs.reload} />
        ) : (
          <>
            <DataTable caption="Test runs" columns={runColumns} rows={runs.rows} loading={runs.loading}
              empty={<EmptyState title="No runs" description="Try another suite or date range." />} />
            <Pagination page={runs.page} size={runs.size} total={runs.total} onPage={runs.setPage} />
          </>
        )}
      </section>
    </div>
  );
}
