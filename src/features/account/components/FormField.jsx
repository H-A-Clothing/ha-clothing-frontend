export default function FormField({
  label, name, type = 'text', value, onChange, error, required, autoComplete, disabled, hint,
}) {
  return (
    <div className="acc-field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        autoComplete={autoComplete}
        disabled={disabled}
        className={error ? 'acc-invalid' : ''}
      />
      {hint && !error && <span className="acc-hint">{hint}</span>}
      {error && <span className="acc-field-error">{error}</span>}
    </div>
  );
}
