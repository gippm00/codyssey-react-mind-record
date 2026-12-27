import { memo } from 'react';

// variant와 loading prop에 따라 모양과 동작이 달라지는 버튼입니다.
function Button({ children, variant = 'primary', loading = false, disabled = false, type = 'button', onClick }) {
  return (
    <button type={type} className={`btn btn-${variant}`} disabled={disabled || loading} onClick={onClick}>
      {loading && <span className="spinner" aria-hidden="true" />}
      {loading ? '처리 중...' : children}
    </button>
  );
}
export default memo(Button);
