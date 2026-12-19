export const COLORS = ['var(--primary)', 'var(--success)', 'var(--warning)', 'var(--danger)', 'var(--info)'];

export const defaultFmt = (v) => (Math.abs(v) >= 100 ? v.toFixed(0) : String(Number(v.toFixed(2))));