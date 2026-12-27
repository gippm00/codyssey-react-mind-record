import Button from './Button.jsx';

// 실패했을 때 이유와 다시 시도 버튼을 보여줍니다.
export default function ErrorState({ message, onRetry }) {
  return (
    <div className="state-box state-error" role="alert">
      <p className="state-emoji" aria-hidden="true">⚠️</p>
      <h2>문제가 생겼어요</h2>
      <p>{message}</p>
      {onRetry && <Button variant="secondary" onClick={onRetry}>다시 시도</Button>}
    </div>
  );
}
