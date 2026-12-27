// options prop으로 선택지가 달라지는 드롭다운입니다.
export default function Select({ id, label, options, error, ...props }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className={error ? 'invalid' : ''} aria-invalid={Boolean(error)} {...props}>
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
