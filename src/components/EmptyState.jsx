import Button from './Button.jsx';

// 데이터가 없을 때 보여주는 빈 화면입니다. action으로 버튼을 바꿀 수 있습니다.
export default function EmptyState({ title = '아직 기록이 없어요', description, actionLabel, onAction }) {
  return (
    <div className="state-box">
      <p className="state-emoji" aria-hidden="true">🌿</p>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {actionLabel && <Button onClick={onAction}>{actionLabel}</Button>}
    </div>
  );
}
