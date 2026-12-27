import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useItems } from '../hooks/useItems.js';
import { isSupabaseConfigured } from '../lib/supabaseClient.js';
import ItemList from '../components/ItemList.jsx';
import Loading from '../components/Loading.jsx';
import ErrorState from '../components/ErrorState.jsx';
import EmptyState from '../components/EmptyState.jsx';
import SetupGuide from '../components/SetupGuide.jsx';

export default function HomePage() {
  const { items, loading, error, refetch } = useItems();

  // useMemo: 목록이 바뀔 때만 통계를 다시 계산합니다.
  const stats = useMemo(() => ({
    total: items.length,
    breathing: items.filter((item) => item.category === '호흡').length,
    calm: items.filter((item) => item.mood === '평온해요').length,
  }), [items]);

  return (
    <section>
      <div className="hero">
        <h1>오늘 마음은 어땠나요?</h1>
        <p>호흡, 상담, 독서, 일상의 순간을 짧게 기록해 보세요. 기록이 쌓이면 내 마음의 흐름이 보여요.</p>
        <div className="hero-actions">
          <Link className="btn btn-primary" to="/items/new">새 기록 쓰기</Link>
          <Link className="btn btn-secondary" to="/items">기록 둘러보기</Link>
        </div>
      </div>

      {!isSupabaseConfigured && <SetupGuide />}

      {isSupabaseConfigured && (
        <>
          <div className="stats">
            <div className="stat"><strong>{stats.total}</strong><span>전체 기록</span></div>
            <div className="stat"><strong>{stats.breathing}</strong><span>호흡 기록</span></div>
            <div className="stat"><strong>{stats.calm}</strong><span>평온했던 날</span></div>
          </div>
          <h2 className="section-title">최근 기록</h2>
          {loading && <Loading />}
          {!loading && error && <ErrorState message={error} onRetry={refetch} />}
          {!loading && !error && items.length === 0 && (
            <EmptyState description="첫 마음 기록을 남겨 보세요." />
          )}
          {!loading && !error && items.length > 0 && <ItemList items={items.slice(0, 3)} />}
        </>
      )}
    </section>
  );
}
