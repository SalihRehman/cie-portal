import { Link } from 'react-router-dom';
import Badge from '../components/Badge.jsx';
import Button from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import QueryError from '../components/QueryError.jsx';
import Skeleton from '../components/Skeleton.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { GATES, label } from '../utils/domain.js';
import { fmtDate } from '../utils/format.js';
import { STATUS, fmtValue, meets } from '../utils/gates.js';

export default function Gates() {
  const { data, loading, error, reload } = useFetch('/gates');
  if (error) return <QueryError error={error} onRetry={reload} />;

  return (
    <>
      <h1>Quality gates</h1>
      <p className="muted">Status is computed from the latest recorded value of each metric.</p>

      <div className="grid grid--2 block">
        {GATES.map((g) => {
          const d = data?.data.find((x) => x.stage === g.key);
          const status = d ? STATUS[d.status] : null;
          return (
            <Card key={g.key} title={g.label} hover actions={loading ? <Skeleton width={70} height={22} /> : <Badge tone={status.tone}>{status.text}</Badge>}>
              {loading ? (
                <div className="form">{[1, 2, 3].map((i) => <Skeleton key={i} height={18} />)}</div>
              ) : (
                <>
                  <dl className="specs">
                    {g.metrics.map((m) => {
                      const v = d.metrics[m.key];
                      return (
                        <div key={m.key} className="specs__row">
                          <dt>{label(m.key)}</dt>
                          <dd>
                            <span className={v == null ? 'muted' : meets(m.op, v, m.threshold) ? 'ok' : 'bad'}>{fmtValue(v)}</span>{' '}
                            <span className="muted">{m.op} {m.threshold}</span>
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                  <div className="card__foot">
                    <span className="muted">
                      {d.latest_run ? `Last run ${d.latest_run.passed ? 'passed' : 'failed'} · ${fmtDate(d.latest_run.run_at)}` : 'Never evaluated'}
                    </span>
                    <Button as={Link} to={`/gates/${g.slug}`} size="sm" variant="ghost">Open</Button>
                  </div>
                </>
              )}
            </Card>
          );
        })}
      </div>
    </>
  );
}