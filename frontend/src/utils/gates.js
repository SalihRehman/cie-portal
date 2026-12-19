export const meets = (op, actual, threshold) =>
  actual != null && (op === '>=' ? actual >= threshold : actual <= threshold);

export const STATUS = {
  passing: { tone: 'success', text: 'Passing' },
  failing: { tone: 'danger', text: 'Failing' },
  no_data: { tone: 'neutral', text: 'No data' },
};

export const fmtValue = (v) => (v == null ? '—' : String(Number(Number(v).toFixed(4))));