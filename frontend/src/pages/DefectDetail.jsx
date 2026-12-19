import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Badge from '../components/Badge.jsx';
import Card from '../components/Card.jsx';
import QueryError from '../components/QueryError.jsx';
import Select from '../components/Select.jsx';
import Skeleton from '../components/Skeleton.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { api } from '../services/api.js';
import { label } from '../utils/domain.js';
import { fmtDate } from '../utils/format.js';
import { DEFECT_STATUSES, EDITOR_ROLES, opts } from '../utils/options.js';
import { toneFor } from '../utils/tones.js';

export default function DefectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const { data, loading, error, setData, reload } = useFetch(`/defects/${id}`);
  const [saving, setSaving] = useState(false);

  if (error) return <QueryError error={error} onRetry={reload} />;

  const changeStatus = async (e) => {
    setSaving(true);
    try {
      setData(await api(`/defects/${id}`, { method: 'PATCH', body: { status: e.target.value } }));
      toast.success('Status updated');
    } catch (ex) {
      toast.error(ex.message);
    } finally {
      setSaving(false);
    }
  };

  const d = data?.defect;

  return (
    <>
      <div className="page-head">
        <h1>{loading ? 'Defect' : `Defect #${d.id}`}</h1>
        <Link to="/defects">Back to defects</Link>
      </div>
      <Card title={loading ? undefined : label(d.code)} className="form-card">
        {loading ? (
          <div className="form">
            {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} height={18} />)}
          </div>
        ) : (
          <dl className="specs">
            <div className="specs__row"><dt>Category</dt><dd><Badge tone="neutral">{d.category}</Badge></dd></div>
            <div className="specs__row"><dt>Stage</dt><dd>{label(d.stage)}</dd></div>
            <div className="specs__row"><dt>Content</dt><dd><Link to={`/state-machine/${encodeURIComponent(d.content_id)}`}>{d.content_id} (history)</Link></dd></div>
            <div className="specs__row"><dt>Severity</dt><dd><Badge tone={toneFor(d.severity)}>{d.severity}</Badge></dd></div>
            <div className="specs__row">
              <dt>Status</dt>
              <dd>
                {EDITOR_ROLES.includes(user.role) ? (
                  <Select id="status" label="Status" value={d.status} disabled={saving} onChange={changeStatus} options={opts(DEFECT_STATUSES)} />
                ) : (
                  <Badge tone={toneFor(d.status)}>{d.status}</Badge>
                )}
              </dd>
            </div>
            <div className="specs__row"><dt>Created</dt><dd>{fmtDate(d.created_at)}</dd></div>
          </dl>
        )}
      </Card>
    </>
  );
}