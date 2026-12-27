export default function Textarea({ id, label, error, rows = 6, ...props }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <textarea id={id} rows={rows} className={error ? 'invalid' : ''} aria-invalid={Boolean(error)} {...props} />
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
