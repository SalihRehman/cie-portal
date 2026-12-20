import { useState } from 'react';
import { Link } from 'react-router-dom';
import BarChart from '../components/BarChart.jsx';
import Card from '../components/Card.jsx';
import DonutChart from '../components/DonutChart.jsx';
import EmptyState from '../components/EmptyState.jsx';
import LineChart from '../components/LineChart.jsx';
import QueryError from '../components/QueryError.jsx';
import Select from '../components/Select.jsx';
import Skeleton from '../components/Skeleton.jsx';
import StatCard from '../components/StatCard.jsx';
import Timeline from '../components/Timeline.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { GATES, label } from '../utils/domain.js';
import { toneFor } from '../utils/tones.js';

const RANGES = [7, 30, 90].map((d) => ({ value: String(d), label: `Last ${d} days` }));
const PLATFORMS = ['linkedin', 'x', 'instagram', 'facebook'].map((p) => ({ value: p, label: label(p) }));
const STAGES = GATES.map((g) => ({ value: g.key, label: g.label }));
const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low'];
const SEVERITY_COLOR = { critical: 'var(--danger)', high: 'var(--warning)', medium: 'var(--info)', low: 'var(--success)' };
const pct = (v) => `${Math.round(v * 100)}%`;
const shortDay = (d) => new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

const qs = (params) => new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();

const FEED = {
  defect: (a) => ({ title: `Defect: ${label(a.title)}`, meta: `${a.detail} · ${a.content_id}`, tone: toneFor(a.detail) }),
  gate: (a) => ({ title: `Gate ${label(a.title)} ${a.detail}`, meta: 'Gate run', tone: a.detail === 'passed' ? 'success' : 'danger' }),
  transition: (a) => ({ title: `${a.content_id}: ${a.title}`, meta: `${a.detail} transition`, tone: a.detail === 'valid' ? 'info' : 'warning' }),
  publish: (a) => ({ title: `Publish to ${label(a.title)} ${a.detail}`, meta: a.content_id, tone: toneFor(a.detail) }),
};

function Panel({ title, loading, empty, children, actions }) {
  return (
    <Card title={title} actions={actions} className="dash__panel">
      {loading ? <Skeleton height={200} /> : empty ? <EmptyState title="No data" description="Nothing recorded for this filter." /> : children}
    </Card>
  );
}

export default function Dashboard() {
  const [days, setDays] = useState('30');
  const [stage, setStage] = useState('');
  const [platform, setPlatform] = useState('');
  const trendGate = GATES.find((g) => g.key === (stage || 'quality_check'));
  const [metricKey, setMetricKey] = useState(trendGate.metrics[0].key);
  const metric = trendGate.metrics.find((m) => m.key === metricKey) || trendGate.metrics[0];

  const pub = useFetch(`/publishing/success-rate?${qs({ days, platform })}`);
  const def = useFetch(`/defects/summary?${qs({ days, stage })}`);
  const tests = useFetch(`/tests/results?${qs({ days, size: 1 })}`);
  const gates = useFetch('/gates');
  const trend = useFetch(`/dashboard/trend?${qs({ days, stage: trendGate.key, metric: metric.key })}`);
  const feed = useFetch('/dashboard/activity?limit=12');

  const failed = [pub, def, tests, gates, trend, feed].find((r) => r.error);
  if (failed) return <QueryError error={failed.error} onRetry={failed.reload} />;

  const daily = pub.data?.daily.filter((d) => d.success_rate != null) ?? [];
  const passing = gates.data?.data.filter((g) => g.status === 'passing').length ?? 0;
  const kpisLoading = pub.loading || def.loading || tests.loading || gates.loading;

  const onStage = (v) => {
    setStage(v);
    setMetricKey(GATES.find((g) => g.key === (v || 'quality_check')).metrics[0].key);
  };

  return (
    <div className="dash">
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">Pipeline health for your organization.</p>
        </div>
      </div>

      <form className="toolbar dash__filters" onSubmit={(e) => e.preventDefault()} aria-label="Dashboard filters">
        <Select id="f-days" label="Date range" options={RANGES} value={days} onChange={(e) => setDays(e.target.value)} />
        <Select id="f-stage" label="Stage" options={STAGES} placeholder="All stages" value={stage} onChange={(e) => onStage(e.target.value)} />
        <Select id="f-platform" label="Platform" options={PLATFORMS} placeholder="All platforms" value={platform} onChange={(e) => setPlatform(e.target.value)} />
      </form>

      <section className="dash__kpis" aria-label="Key indicators" aria-busy={kpisLoading}>
        {kpisLoading ? (
          [1, 2, 3, 4].map((i) => <Skeleton key={i} height={120} radius="var(--radius-lg)" />)
        ) : (
          <>
            <StatCard label="Publish success rate" value={(pub.data.overall.success_rate ?? 0) * 100} decimals={1} suffix="%" series={daily.map((d) => d.success_rate)} tone={(pub.data.overall.success_rate ?? 0) >= 0.95 ? 'success' : 'danger'} />
            <StatCard label="Open defects" value={def.data.open} tone={def.data.critical_open ? 'danger' : 'warning'} />
            <StatCard label="Gates passing" value={passing} suffix={` / ${GATES.length}`} tone={passing === GATES.length ? 'success' : 'warning'} />
            <StatCard label="Test pass rate" value={(tests.data.summary.pass_rate ?? 0) * 100} decimals={1} suffix="%" tone="info" />
          </>
        )}
      </section>

      <div className="dash__charts">
        <Panel title="Publish success rate" loading={pub.loading} empty={!daily.length}>
          <LineChart title="Daily publish success rate" labels={daily.map((d) => shortDay(d.day))} series={[{ name: 'Success rate', values: daily.map((d) => d.success_rate) }]} threshold={0.95} fmt={pct} />
        </Panel>

        <Panel
          title={`${trendGate.label} trend`}
          loading={trend.loading}
          empty={!trend.data?.data.length}
          actions={
            <label className="dash__inline">
              <span className="sr-only">Metric</span>
              <select className="select__control" value={metric.key} onChange={(e) => setMetricKey(e.target.value)}>
                {trendGate.metrics.map((m) => <option key={m.key} value={m.key}>{label(m.key)}</option>)}
              </select>
            </label>
          }
        >
          <LineChart title={`${label(metric.key)} over time`} labels={trend.data?.data.map((d) => shortDay(d.day)) ?? []} series={[{ name: label(metric.key), values: trend.data?.data.map((d) => d.value) ?? [] }]} threshold={metric.threshold} />
        </Panel>

        <Panel title="Defects by category" loading={def.loading} empty={!def.data?.by_category.length}>
          <BarChart title="Defects by category" data={def.data?.by_category.map((c) => ({ label: c.category, value: c.count })) ?? []} fmt={(v) => v.toFixed(0)} />
        </Panel>

        <Panel title="Defects by severity" loading={def.loading} empty={!def.data?.total}>
          <DonutChart
            title="Defects by severity"
            centerLabel="defects"
            data={SEVERITY_ORDER.map((s) => ({ label: s, value: def.data?.by_severity.find((x) => x.severity === s)?.count ?? 0, color: SEVERITY_COLOR[s] }))}
          />
        </Panel>
      </div>

      <Card title="Recent activity" actions={<Link to="/defects">All defects</Link>} className="dash__feed">
        {feed.loading ? (
          <div className="form">{[1, 2, 3, 4].map((i) => <Skeleton key={i} height={28} />)}</div>
        ) : feed.data.data.length ? (
          <Timeline items={feed.data.data.map((a) => ({ id: `${a.type}-${a.id}`, at: a.at, ...FEED[a.type](a) }))} />
        ) : (
          <EmptyState title="No activity yet" description="Events will appear here as the pipeline runs." />
        )}
      </Card>
    </div>
  );
}
