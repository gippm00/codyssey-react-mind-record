import { memo } from 'react';
import Card from './Card.jsx';

function ItemList({ items }) {
  return (
    <div className="card-grid">
      {items.map((item) => <Card key={item.id} item={item} />)}
    </div>
  );
}
export default memo(ItemList);
