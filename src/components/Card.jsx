import { memo } from 'react';
import { Link } from 'react-router-dom';
import Badge from './Badge.jsx';
import { formatDate } from '../lib/constants.js';

// 기록 한 건을 카드로 보여줍니다. React.memo로 불필요한 다시 그리기를 줄입니다.
function Card({ item }) {
  return (
    <article className="card">
      <div className="card-badges">
        <Badge>{item.category}</Badge>
        <Badge tone="mood">{item.mood}</Badge>
      </div>
      <h3><Link to={`/items/${item.id}`}>{item.title}</Link></h3>
      <p className="card-content">{item.content}</p>
      <time>{formatDate(item.created_at)}</time>
    </article>
  );
}
export default memo(Card);
