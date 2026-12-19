import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Badge from '../components/Badge.jsx';
import Button from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import QueryError from '../components/QueryError.jsx';
import Select from '../components/Select.jsx';
import Skeleton from '../components/Skeleton.jsx';
import Timeline from '../components/Timeline.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { api } from '../services/api.js';
import { STATES, label } from '../utils/domain.js';
import { EDITOR_ROLES, opts } from '../utils/options.js';

export default function StateHistory() {
  const { contentId } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useFetch(`/state/history/${encodeURIComponent(contentId)}`);
  const [to, setTo] = useState('APPROVED');
  const [busy, setBusy] = useState(false);

  if (error) return <QueryError error={error} onRetry={reload} />;

  const check = async () => {
    setBusy(true);
    try {
      const from = data.current || 'DRAFT';
      const r = await api('/state/validate', { method: 'POST', body: { content_id: contentId, from_state: from, to_state: to } });
      if (r.valid) toast.success(`${label(from)} → ${label(to)} is valid`);
      else toast.error(`${label(from)} → ${label(to)} is invalid`);
      reload();
    } catch (ex) {
      toast.error(ex.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <h1>{contentId}</h1>
        <Link to="/state-machine">Back to state machine</Link>
      </div>

      <div className="grid grid--2">
        <Card title="History">
          {loading ? (
            <div className="form">{[1, 2, 3].map((i) => <Skeleton key={i} height={32} />)}</div>
          ) : (
            <>
              <p>Current state: {data.current ? <Badge tone="info">{data.current}</Badge> : <Badge tone="neutral">unknown</Badge>}</p>
              <Timeline
                items={data.data.map((t) => ({
                  id: t.id,
                  title: `${label(t.from_state)} → ${label(t.to_state)}`,
                  meta: t.valid ? 'Valid' : 'Invalid transition',
                  tone: t.valid ? 'success' : 'danger',
                  at: t.at,
                }))}
              />
            </>
          )}
        </Card>

        {EDITOR_ROLES.includes(user.role) && (
          <Card title="Check and record a transition">
            <div className="form">
              <Select id="to" label="Move to" value={to} onChange={(e) => setTo(e.target.value)} options={opts(STATES)} />
              <Button loading={busy} disabled={loading} onClick={check}>Check and record</Button>
            </div>
          </Card>
        )}
      </div>
    </>
  );
}