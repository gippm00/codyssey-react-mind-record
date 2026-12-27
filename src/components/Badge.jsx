import { memo } from 'react';

// tone prop에 따라 색이 달라지는 작은 이름표입니다.
function Badge({ children, tone = 'category' }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}
export default memo(Badge);
