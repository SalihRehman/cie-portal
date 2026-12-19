import Sparkline from './Sparkline.jsx';
import { useCountUp } from '../hooks/useCountUp.js';

export default function StatCard({ label, value, decimals = 0, suffix = '', delta, series, tone = 'primary' }) {
  const shown = useCountUp(value);

  return (
    <article className="stat" style={{ '--tone': `var(--${tone})` }}>
      <p className="stat__label">{label}</p>
      <p className="stat__value">
        <span className="sr-only">{value.toFixed(decimals)}{suffix}</span>
        <span aria-hidden="true">{shown.toFixed(decimals)}{suffix}</span>
      </p>
      <div className="stat__foot">
        {delta != null && (
          <span className={`stat__delta ${delta >= 0 ? 'up' : 'down'}`}>
            {delta >= 0 ? '▲' : '▼'} {Math.abs(delta).toFixed(1)}%
          </span>
        )}
        <Sparkline data={series} color="var(--tone)" />
      </div>
    </article>
  );
}