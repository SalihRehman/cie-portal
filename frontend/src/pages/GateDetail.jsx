import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import Badge from '../components/Badge.jsx';
import Button from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import DataTable from '../components/DataTable.jsx';
import FloatingField from '../components/FloatingField.jsx';
import Pagination from '../components/Pagination.jsx';
import QueryError from '../components/QueryError.jsx';
import Select from '../components/Select.jsx';
import Skeleton from '../components/Skeleton.jsx';
import Timeline from '../components/Timeline.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { useForm } from '../hooks/useForm.js';
import { useList } from '../hooks/useList.js';
import NotFound from './NotFound.jsx';
import { api } from '../services/api.js';
import { GATES, label } from '../utils/domain.js';
import { fmtDate } from '../utils/format.js';
import { STATUS, fmtValue, meets } from '../utils/gates.js';
import { EDITOR_ROLES, opts } from '../utils/options.js';

const num = (v) => (v.trim() !== '' && Number.isFinite(Number(v)) && Number(v) >= 0 ? '' : 'Enter a non-negative number');

const historyColumns = [
  { key: 'metric', label: 'Metric', sortable: true, render: (r) => label(r.metric) },
  { key: 'value', label: 'Value', sortable: true, align: 'right', render: (r) => fmtValue(r.value) },
  { key: 'recorded_at', label: 'Recorded', sortable: true, render: (r) => fmtDate(r.recorded_at) },
];

function EvaluateForm({ gate, busy, onEvaluate }) {
  const rules = Object.fromEntries(gate.metrics.map((m) => [m.key, num]));
  const { values, errors, change, blur, validate } = useForm(Object.fromEntries(gate.metrics.map((m) => [m.key, ''])), rules);

  const submit = (e) => {
    e.preventDefault();
    if (validate()) onEvaluate(Object.fromEntries(gate.metrics.map((m) => [m.key, Number(values[m.key])])));
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      {gate.metrics.map((m) => (
        <FloatingField key={m.key} id={`ev-${m.key}`} name={m.key} type="number" step="any" min="0" required label={label(m.key)} hint={`Must be ${m.op} ${m.threshold}`} value={values[m.key]} onChange={change} onBlur={blur} error={errors[m.key]} />
      ))}
      <div className="form__actions">
        <Button type="submit" loading={busy}>Evaluate these values</Button>
      </div>
    </form>
  );
}

function RecordForm({ gate, onDone }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const { values, errors, change, blur, set, validate } = useForm(
    { metric: gate.metrics[0].key, value: '' },
    { metric: (v) => (v ? '' : 'Select a metric'), value: num }
  );

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setBusy(true);
    try {
      await api('/quality/metrics', { method: 'POST', body: { stage: gate.key, metric: values.metric, value: Number(values.value) } });
      toast.success('Metric recorded');
      set('value', '');
      onDone();
    } catch (ex) {
      toast.error(ex.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <Select id="rec-metric" name="metric" label="Metric" value={values.metric} onChange={change} options={gate.metrics.map((m) => ({ value: m.key, label: label(m.key) }))} />
      <FloatingField id="rec-value" name="value" type="number" step="any" min="0" required label="Value" value={values.value} onChange={change} onBlur={blur} error={errors.value} />
      <div className="form__actions">
        <Button type="submit" loading={busy}>Record metric</Button>
      </div>
    </form>
  );
}

function GateView({ gate }) {
  const { user } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useFetch(`/gates/${gate.key}`);
  const history = useList('/quality/metrics', { size: 8, sort: { key: 'recorded_at', dir: 'desc' }, filters: { stage: gate.key } });
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const canEdit = EDITOR_ROLES.includes(user.role);

  if (error) return <QueryError error={error} onRetry={reload} />;

  const evaluate = async (values) => {
    setBusy(true);
    try {
      const r = await api(`/gates/${gate.key}/evaluate`, { method: 'POST', body: values ? { values } : {} });
      setResult(r);
      if (r.passed) toast.success('Gate passed');
      else toast.error('Gate failed');
      reload();
    } catch (ex) {
      toast.error(ex.message);
    } finally {
      setBusy(false);
    }
  };

  const status = data ? STATUS[data.status] : null;
  const latest = (key) => data?.metrics.find((m) => m.metric === key)?.value;

  return (
    <>
      <div className="page-head">
        <h1>{gate.label}</h1>
        <Link to="/gates">Back to gates</Link>
      </div>
      <p className="muted">{gate.blurb}</p>

      <div className="grid grid--2 block">
        <Card title="Thresholds and latest values" actions={loading ? <Skeleton width={70} height={22} /> : <Badge tone={status.tone}>{status.text}</Badge>}>
          <dl className="specs">
            {gate.metrics.map((m) => {
              const v = latest(m.key);
              return (
                <div key={m.key} className="specs__row">
                  <dt>{label(m.key)}</dt>
                  <dd>
                    {loading ? <Skeleton width={90} height={14} /> : (
                      <>
                        <span className={v == null ? 'muted' : meets(m.op, v, m.threshold) ? 'ok' : 'bad'}>{fmtValue(v)}</span>{' '}
                        <span className="muted">{m.op} {m.threshold}</span>
                      </>
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
          {canEdit && (
            <div className="card__foot">
              <span className="muted">Uses the latest recorded values.</span>
              <Button variant="ghost" size="sm" loading={busy} disabled={loading} onClick={() => evaluate()}>Evaluate latest</Button>
            </div>
          )}
        </Card>

        {canEdit && (
          <Card title="Evaluate custom values">
            <EvaluateForm gate={gate} busy={busy} onEvaluate={evaluate} />
          </Card>
        )}
      </div>

      {result && (
        <div className="block">
          <Alert tone={result.passed ? 'success' : 'danger'} title={result.passed ? 'Gate passed' : 'Gate failed'} onClose={() => setResult(null)}>
            {result.passed ? (
              'All thresholds were met.'
            ) : (
              <ul>
                {result.failures.map((f) => (
                  <li key={f.metric}>{label(f.metric)}: {f.actual == null ? 'no data' : fmtValue(f.actual)} (needs {f.op} {f.threshold})</li>
                ))}
              </ul>
            )}
          </Alert>
        </div>
      )}

      <div className="grid grid--2 block">
        {canEdit && (
          <Card title="Record a metric">
            <RecordForm gate={gate} onDone={() => { reload(); history.reload(); }} />
          </Card>
        )}
        <Card title="Recent gate runs">
          {loading ? (
            <div className="form">{[1, 2, 3].map((i) => <Skeleton key={i} height={32} />)}</div>
          ) : data.runs.length ? (
            <Timeline
              items={data.runs.map((r) => ({
                id: r.id,
                title: r.passed ? 'Passed' : 'Failed',
                meta: r.failures_json.length ? r.failures_json.map((f) => label(f.metric)).join(', ') : 'All thresholds met',
                tone: r.passed ? 'success' : 'danger',
                at: r.run_at,
              }))}
            />
          ) : (
            <p className="muted">No runs yet. Evaluate this gate to create one.</p>
          )}
        </Card>
      </div>

      <section aria-labelledby="hist-h" className="block">
        <h2 id="hist-h">Metric history</h2>
        {history.error ? (
          <QueryError error={history.error} onRetry={history.reload} />
        ) : (
          <>
            <DataTable caption={`${gate.label} metric history`} columns={historyColumns} rows={history.rows} loading={history.loading} sort={history.sort} onSort={history.toggleSort} skeletonRows={5} />
            <Pagination page={history.page} size={history.size} total={history.total} onPage={history.setPage} />
          </>
        )}
      </section>
    </>
  );
}

export default function GateDetail() {
  const { stage } = useParams();
  const gate = GATES.find((g) => g.slug === stage);
  if (!gate) return <NotFound />;
  return <GateView key={gate.slug} gate={gate} />;
}