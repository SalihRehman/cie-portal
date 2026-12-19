import { COLORS, defaultFmt } from '../utils/chart.js';

const W = 600;
const H = 240;
const P = { t: 16, r: 16, b: 28, l: 44 };

export default function LineChart({ labels, series, title, threshold, fmt = defaultFmt }) {
  const all = series.flatMap((s) => s.values);
  if (!all.length) return null;
  const bounds = threshold == null ? all : [...all, threshold];
  let min = Math.min(...bounds);
  let max = Math.max(...bounds);
  if (min === max) { min -= 1; max += 1; }
  const pad = (max - min) * 0.08;
  min -= pad;
  max += pad;

  const iw = W - P.l - P.r;
  const ih = H - P.t - P.b;
  const x = (i) => P.l + (labels.length > 1 ? (i / (labels.length - 1)) * iw : iw / 2);
  const y = (v) => P.t + ih - ((v - min) / (max - min)) * ih;
  const step = Math.ceil(labels.length / 6);

  return (
    <figure className="chart-fig">
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title}>
        {[0, 1, 2, 3, 4].map((i) => {
          const v = min + ((max - min) * i) / 4;
          return (
            <g key={i}>
              <line className="grid" x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} />
              <text x={P.l - 8} y={y(v) + 4} textAnchor="end">{fmt(v)}</text>
            </g>
          );
        })}
        {labels.map((l, i) => i % step === 0 && <text key={i} x={x(i)} y={H - 8} textAnchor="middle">{l}</text>)}
        {threshold != null && <line className="threshold" x1={P.l} x2={W - P.r} y1={y(threshold)} y2={y(threshold)} />}
        {series.map((s, si) => {
          const color = s.color || COLORS[si % COLORS.length];
          return (
            <g key={s.name}>
              <polyline fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" points={s.values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')} />
              {s.values.map((v, i) => (
                <circle key={i} cx={x(i)} cy={y(v)} r="3" fill={color}><title>{`${s.name}: ${fmt(v)} (${labels[i]})`}</title></circle>
              ))}
            </g>
          );
        })}
      </svg>
      {series.length > 1 && (
        <ul className="legend">
          {series.map((s, i) => (
            <li key={s.name}><i style={{ background: s.color || COLORS[i % COLORS.length] }} />{s.name}</li>
          ))}
        </ul>
      )}
    </figure>
  );
}