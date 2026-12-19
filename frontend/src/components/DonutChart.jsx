import { COLORS } from '../utils/chart.js';

const R = 70;
const C = 2 * Math.PI * R;

export default function DonutChart({ data, title, centerLabel = 'total' }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  let acc = 0;

  return (
    <figure className="chart-fig chart-fig--donut">
      <svg className="chart chart--donut" viewBox="0 0 200 200" role="img" aria-label={title}>
        <circle cx="100" cy="100" r={R} fill="none" stroke="var(--surface-2)" strokeWidth="26" />
        {total > 0 &&
          data.map((d, i) => {
            const len = (d.value / total) * C;
            const seg = (
              <circle key={d.label} cx="100" cy="100" r={R} fill="none" stroke={d.color || COLORS[i % COLORS.length]} strokeWidth="26" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-acc} transform="rotate(-90 100 100)">
                <title>{`${d.label}: ${d.value}`}</title>
              </circle>
            );
            acc += len;
            return seg;
          })}
        <text className="donut__value" x="100" y="102" textAnchor="middle">{total}</text>
        <text x="100" y="120" textAnchor="middle">{centerLabel}</text>
      </svg>
      <ul className="legend legend--col">
        {data.map((d, i) => (
          <li key={d.label}>
            <i style={{ background: d.color || COLORS[i % COLORS.length] }} />
            {String(d.label).replace(/_/g, ' ')} <strong>{d.value}</strong>
          </li>
        ))}
      </ul>
    </figure>
  );
}