const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validators = {
  email: (v) => (EMAIL.test(v.trim()) ? '' : 'Enter a valid email address'),
  loginPassword: (v) => (v ? '' : 'Password is required'),
  password: (v) =>
    v.length >= 8 && v.length <= 72 && /[a-z]/.test(v) && /[A-Z]/.test(v) && /\d/.test(v)
      ? ''
      : 'Use 8+ characters with upper, lower and a number',
  orgName: (v) => (v.trim().length >= 2 && v.trim().length <= 120 ? '' : 'Organization name must be 2-120 characters'),
};

export const passwordChecks = (v) => [
  { label: 'At least 8 characters', ok: v.length >= 8 },
  { label: 'Lowercase letter', ok: /[a-z]/.test(v) },
  { label: 'Uppercase letter', ok: /[A-Z]/.test(v) },
  { label: 'Number', ok: /\d/.test(v) },
  { label: 'Symbol', ok: /[^A-Za-z0-9]/.test(v) },
];