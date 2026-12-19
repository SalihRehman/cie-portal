import { GATE_RULES } from '../utils/domain.js';

export const check = (stage, values) => {
  const results = GATE_RULES[stage].map(({ metric, op, threshold }) => {
    const actual = values[metric] ?? null;
    const ok = actual !== null && (op === '>=' ? actual >= threshold : actual <= threshold);
    return { metric, op, threshold, actual, ok };
  });
  const failures = results
    .filter((r) => !r.ok)
    .map(({ metric, op, threshold, actual }) => ({ metric, op, threshold, actual }));
  return { passed: failures.length === 0, results, failures };
};