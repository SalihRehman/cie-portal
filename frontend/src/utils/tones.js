const MAP = {
  critical: 'danger', high: 'danger', medium: 'warning', low: 'info',
  open: 'warning', in_progress: 'info', resolved: 'success', closed: 'neutral',
  published: 'success', failed: 'danger', queued: 'info', planned: 'info', done: 'success',
  P1: 'danger', P2: 'warning', P3: 'neutral',
};

export const toneFor = (v) => MAP[v] || 'neutral';