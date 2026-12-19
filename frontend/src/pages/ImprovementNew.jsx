import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import FloatingField from '../components/FloatingField.jsx';
import Select from '../components/Select.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { useForm } from '../hooks/useForm.js';
import { api } from '../services/api.js';
import { IMPACTS, PRIORITIES, opts } from '../utils/options.js';

const len = (name) => (v) => (v.trim().length >= 5 && v.trim().length <= 500 ? '' : `${name} must be 5-500 characters`);
const rules = {
  observation: len('Observation'),
  recommendation: len('Recommendation'),
  impact: (v) => (v ? '' : 'Select an impact'),
  priority: (v) => (v ? '' : 'Select a priority'),
};

export default function ImprovementNew() {
  const navigate = useNavigate();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const { values, errors, change, blur, validate } = useForm(
    { observation: '', recommendation: '', impact: 'medium', priority: 'P2' },
    rules
  );
  const err = (n) => errors[n] && <p className="field__error" role="alert">{errors[n]}</p>;

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setBusy(true);
    try {
      await api('/improvements', {
        method: 'POST',
        body: { ...values, observation: values.observation.trim(), recommendation: values.recommendation.trim() },
      });
      toast.success('Improvement added');
      navigate('/improvements');
    } catch (ex) {
      toast.error(ex.message);
      setBusy(false);
    }
  };

  return (
    <>
      <h1>New improvement</h1>
      <Card className="form-card">
        <form className="form" onSubmit={submit}>
          <FloatingField as="textarea" id="observation" name="observation" label="Observation" required minLength={5} maxLength={500} rows={3} value={values.observation} onChange={change} onBlur={blur} error={errors.observation} />
          <FloatingField as="textarea" id="recommendation" name="recommendation" label="Recommendation" required minLength={5} maxLength={500} rows={3} value={values.recommendation} onChange={change} onBlur={blur} error={errors.recommendation} />
          <div>
            <Select id="impact" name="impact" label="Impact" required options={opts(IMPACTS)} value={values.impact} onChange={change} onBlur={blur} />
            {err('impact')}
          </div>
          <div>
            <Select id="priority" name="priority" label="Priority" required options={opts(PRIORITIES)} value={values.priority} onChange={change} onBlur={blur} />
            {err('priority')}
          </div>
          <div className="form__actions">
            <Button variant="ghost" onClick={() => navigate('/improvements')}>Cancel</Button>
            <Button type="submit" loading={busy}>Add improvement</Button>
          </div>
        </form>
      </Card>
    </>
  );
}