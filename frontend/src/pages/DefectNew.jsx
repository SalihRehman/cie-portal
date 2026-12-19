import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import FloatingField from '../components/FloatingField.jsx';
import Select from '../components/Select.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { useForm } from '../hooks/useForm.js';
import { api } from '../services/api.js';
import { GATES, TAXONOMY } from '../utils/domain.js';
import { SEVERITIES, opts } from '../utils/options.js';

const req = (msg) => (v) => (v ? '' : msg);
const rules = {
  category: req('Select a category'),
  code: req('Select a defect code'),
  stage: req('Select a stage'),
  severity: req('Select a severity'),
  content_id: (v) => (/^[A-Za-z0-9_-]{1,40}$/.test(v.trim()) ? '' : 'Use 1-40 letters, numbers, - or _'),
};
const stageOptions = GATES.map((g) => ({ value: g.key, label: g.label }));

export default function DefectNew() {
  const navigate = useNavigate();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const { values, errors, change, blur, set, validate } = useForm(
    { category: '', code: '', stage: '', severity: 'medium', content_id: '' },
    rules
  );
  const err = (n) => errors[n] && <p className="field__error" role="alert">{errors[n]}</p>;

  const onCategory = (e) => {
    change(e);
    set('code', '');
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setBusy(true);
    try {
      const { defect } = await api('/defects', { method: 'POST', body: { ...values, content_id: values.content_id.trim() } });
      toast.success('Defect logged');
      navigate(`/defects/${defect.id}`);
    } catch (ex) {
      toast.error(ex.message);
      setBusy(false);
    }
  };

  return (
    <>
      <h1>New defect</h1>
      <Card className="form-card">
        <form className="form" onSubmit={submit}>
          <div>
            <Select id="category" name="category" label="Category" required placeholder="Select…" options={opts(Object.keys(TAXONOMY))} value={values.category} onChange={onCategory} onBlur={blur} />
            {err('category')}
          </div>
          <div>
            <Select id="code" name="code" label="Defect code" required disabled={!values.category} placeholder="Select…" options={values.category ? opts(TAXONOMY[values.category]) : []} value={values.code} onChange={change} onBlur={blur} />
            {err('code')}
          </div>
          <div>
            <Select id="stage" name="stage" label="Stage" required placeholder="Select…" options={stageOptions} value={values.stage} onChange={change} onBlur={blur} />
            {err('stage')}
          </div>
          <div>
            <Select id="severity" name="severity" label="Severity" required options={opts(SEVERITIES)} value={values.severity} onChange={change} onBlur={blur} />
            {err('severity')}
          </div>
          <FloatingField id="content_id" name="content_id" label="Content ID" required maxLength={40} pattern="[A-Za-z0-9_\-]{1,40}" value={values.content_id} onChange={change} onBlur={blur} error={errors.content_id} hint="For example CNT-1001" />
          <div className="form__actions">
            <Button variant="ghost" onClick={() => navigate('/defects')}>Cancel</Button>
            <Button type="submit" loading={busy}>Log defect</Button>
          </div>
        </form>
      </Card>
    </>
  );
}