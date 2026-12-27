// label, error prop으로 이름표와 에러 문구가 달라지는 입력 칸입니다.
export default function Input({ id, label, error, ...props }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} className={error ? 'invalid' : ''} aria-invalid={Boolean(error)} {...props} />
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
