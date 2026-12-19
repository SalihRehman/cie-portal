export default function Select({ id, label, options, placeholder, ...rest }) {
  return (
    <div className="select">
      <label htmlFor={id} className="select__label">{label}</label>
      <select id={id} className="select__control" {...rest}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}