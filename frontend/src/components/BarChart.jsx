import { COLORS, defaultFmt } from '../utils/chart.js';

const W = 600;
const H = 240;
const P = { t: 16, r: 16, b: 40, l: 44 };

export default function BarChart({ data, title, fmt = defaultFmt }) {
  if (!data.length) return null;
  const max = Math.max(...data.map((d) => d.value), 1);
  const iw = W - P.l - P.r;
  const ih = H - P.t - P.b;
  const band = iw / data.length;
  const bw = Math.min(56, band * 0.62);
  const chars = Math.max(4, Math.floor(band / 6.5));
  const short = (s) => {
    const t = String(s).replace(/_/g, ' ');
    return t.length > chars ? `${t.slice(0, chars - 1)}…` : t;
  };

  return (
    <figure className="chart-fig">
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title}>
        {[0, 1, 2, 3, 4].map((i) => {
          const v = (max * i) / 4;
          const yy = P.t + ih - (v / max) * ih;
          return (
            <g key={i}>
              <line className="grid" x1={P.l} x2={W - P.r} y1={yy} y2={yy} />
              <text x={P.l - 8} y={yy + 4} textAnchor="end">{fmt(v)}</text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const h = (d.value / max) * ih;
          const cx = P.l + band * i + band / 2;
          return (
            <g key={d.label}>
              <rect className="bar" x={cx - bw / 2} y={P.t + ih - h} width={bw} height={h} rx="4" fill={d.color || COLORS[i % COLORS.length]}>
                <title>{`${d.label}: ${fmt(d.value)}`}</title>
              </rect>
              <text x={cx} y={H - 18} textAnchor="middle">{short(d.label)}</text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}