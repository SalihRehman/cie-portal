import { useState } from 'react';

export function useForm(initial, rules) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});

  const change = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => (er[name] ? { ...er, [name]: rules[name]?.(value) ?? '' } : er));
  };

  const blur = (e) => {
    const { name, value } = e.target;
    setErrors((er) => ({ ...er, [name]: rules[name]?.(value) ?? '' }));
  };

  const set = (name, value) => setValues((v) => ({ ...v, [name]: value }));

  const validate = () => {
    const next = Object.fromEntries(Object.keys(rules).map((k) => [k, rules[k](values[k])]));
    setErrors(next);
    return !Object.values(next).some(Boolean);
  };

  return { values, errors, change, blur, set, validate };
}