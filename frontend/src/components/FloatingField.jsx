export default function FloatingField({ id, label, error, hint, as: Tag = 'input', ...props }) {
  const descId = `${id}-desc`;
  return (
    <div className={`field${error ? ' field--error' : ''}`}>
      <Tag
        id={id}
        className="field__input"
        placeholder=" "
        aria-invalid={!!error}
        aria-describedby={error || hint ? descId : undefined}
        {...props}
      />
      <label htmlFor={id} className="field__label">{label}</label>
      {(error || hint) && (
        <p id={descId} className={error ? 'field__error' : 'field__hint'} role={error ? 'alert' : undefined}>
          {error || hint}
        </p>
      )}
    </div>
  );
}