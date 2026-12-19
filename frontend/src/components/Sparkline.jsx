export default function Sparkline({ data, width = 120, height = 36, color = 'var(--primary)' }) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const span = Math.max(...data) - min || 1;
  const line = data
    .map((d, i) => `${((i / (data.length - 1)) * width).toFixed(1)},${(height - 2 - ((d - min) / span) * (height - 4)).toFixed(1)}`)
    .join(' ');

  return (
    <svg className="sparkline" viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true" focusable="false">
      <polygon points={`0,${height} ${line} ${width},${height}`} fill={color} opacity="0.12" />
      <polyline points={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}