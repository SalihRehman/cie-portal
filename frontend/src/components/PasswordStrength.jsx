import { passwordChecks } from '../utils/validators.js';

const LEVELS = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong', 'Strong'];

export default function PasswordStrength({ password }) {
  const checks = passwordChecks(password);
  const score = checks.filter((c) => c.ok).length;
  const level = password ? LEVELS[score] : 'Enter a password';

  return (
    <div className="strength" data-level={password ? score : 0}>
      <div className="strength__bar" role="meter" aria-label="Password strength" aria-valuemin={0} aria-valuemax={5} aria-valuenow={score} aria-valuetext={level}>
        <span style={{ width: `${password ? score * 20 : 0}%` }} />
      </div>
      <p className="strength__label" aria-live="polite">{level}</p>
      <ul className="strength__list">
        {checks.map((c) => (
          <li key={c.label} className={c.ok ? 'ok' : ''}>
            <span aria-hidden="true">{c.ok ? '✓' : '○'}</span> {c.label}
          </li>
        ))}
      </ul>
    </div>
  );
}