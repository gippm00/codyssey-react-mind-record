export default function Loading({ message = '불러오는 중이에요...' }) {
  return (
    <div className="state-box" role="status">
      <span className="spinner spinner-large" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}
