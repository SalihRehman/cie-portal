import Badge from '../components/Badge.jsx';
import Card from '../components/Card.jsx';
import { GATES, TAXONOMY, label } from '../utils/domain.js';

const unit = (k, v) => (k.endsWith('_ms') ? `${v} ms` : v);

export default function QualityModel() {
  return (
    <>
      <h1>Quality model</h1>
      <p className="muted">The thresholds every stage must meet and the defect codes used to classify failures.</p>

      <section aria-labelledby="gates-h" className="block">
        <h2 id="gates-h">Gate thresholds</h2>
        <div className="grid grid--2">
          {GATES.map((g) => (
            <Card key={g.key} title={g.label} hover>
              <p className="muted">{g.blurb}</p>
              <dl className="specs">
                {g.metrics.map((m) => (
                  <div key={m.key} className="specs__row">
                    <dt>{label(m.key)}</dt>
                    <dd><code>{m.op} {unit(m.key, m.threshold)}</code></dd>
                  </div>
                ))}
              </dl>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="tax-h" className="block">
        <h2 id="tax-h">Defect taxonomy</h2>
        <div className="grid grid--2">
          {Object.entries(TAXONOMY).map(([cat, codes]) => (
            <Card key={cat} title={label(cat)} hover>
              <ul className="chips">
                {codes.map((c) => <li key={c}><Badge tone="neutral">{c}</Badge></li>)}
              </ul>
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}