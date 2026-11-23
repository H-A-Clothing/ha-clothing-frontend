export default function FormField({
  label, name, type = 'text', value, onChange, error, required, autoComplete,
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
        className={error ? 'acc-invalid' : ''}
      />
      {error && <span className="acc-field-error">{error}</span>}
    </div>
  );
}
