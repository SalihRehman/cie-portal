import { Link } from 'react-router-dom';
import Button from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useCountUp } from '../hooks/useCountUp.js';
import { GATES, STATES, TAXONOMY } from '../utils/domain.js';

function Counter({ value, label }) {
  const v = useCountUp(value, 1200);
  return (
    <div className="counter">
      <p className="counter__value" aria-hidden="true">{Math.round(v)}</p>
      <p className="counter__value sr-only">{value}</p>
      <p className="muted">{label}</p>
    </div>
  );
}

const counters = [
  { value: GATES.length, label: 'Quality gates' },
  { value: GATES.reduce((n, g) => n + g.metrics.length, 0), label: 'Tracked metrics' },
  { value: Object.values(TAXONOMY).flat().length, label: 'Defect codes' },
  { value: STATES.length, label: 'Content states' },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <>
      <section className="hero">
        <p className="hero__eyebrow">Content Intelligence Engine</p>
        <h1 className="hero__title">Know the quality of every post before it ships.</h1>
        <p className="hero__lead">
          CIE Portal tracks quality metrics, gate results, defects and publishing health for your AI-generated social content, with role-based access for your whole team.
        </p>
        <div className="hero__cta">
          {user ? (
            <Button as={Link} to="/dashboard">Open dashboard</Button>
          ) : (
            <>
              <Button as={Link} to="/register">Get started</Button>
              <Button as={Link} to="/login" variant="ghost">Log in</Button>
            </>
          )}
          <Button as={Link} to="/quality-model" variant="ghost">Quality model</Button>
        </div>
      </section>

      <section aria-label="Key figures" className="counters">
        {counters.map((c) => <Counter key={c.label} {...c} />)}
      </section>

      <section aria-labelledby="pipeline-h" className="block">
        <h2 id="pipeline-h">The content pipeline</h2>
        <p className="muted">Every item passes four gates. Each gate has hard thresholds.</p>
        <ol className="pipeline">
          {GATES.map((g, i) => (
            <li key={g.slug} className="pipeline__step">
              <Link to={`/gates/${g.slug}`} className="pipeline__card">
                <span className="pipeline__num">{i + 1}</span>
                <strong>{g.label}</strong>
                <span className="muted">{g.blurb}</span>
              </Link>
              {i < GATES.length - 1 && <span className="pipeline__arrow" aria-hidden="true">→</span>}
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="why-h" className="block">
        <h2 id="why-h">What you can do</h2>
        <div className="grid grid--3">
          <Card hover title="Monitor"><p className="muted">Live KPIs, trends and gate status per stage.</p></Card>
          <Card hover title="Triage"><p className="muted">Log and track defects against a fixed taxonomy.</p></Card>
          <Card hover title="Improve"><p className="muted">Turn observations into prioritized improvements.</p></Card>
        </div>
      </section>
    </>
  );
}