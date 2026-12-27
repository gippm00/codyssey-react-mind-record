import { useCallback, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useItems } from '../hooks/useItems.js';
import { CATEGORIES } from '../lib/constants.js';
import { isSupabaseConfigured } from '../lib/supabaseClient.js';
import ItemList from '../components/ItemList.jsx';
import Loading from '../components/Loading.jsx';
import ErrorState from '../components/ErrorState.jsx';
import EmptyState from '../components/EmptyState.jsx';
import SetupGuide from '../components/SetupGuide.jsx';

const FILTERS = ['전체', ...CATEGORIES];

// 목록 페이지(/items): 카테고리 필터와 검색으로 기록 목록을 보여줍니다.
// 상태 분기: 목록 자리에 Loading / ErrorState / EmptyState / ItemList 중 하나를 표시합니다.
export default function ItemsPage() {
  // 필터 버튼 클릭(이벤트) → category 상태 변경 → 목록 다시 불러오기(렌더링)
  const [category, setCategory] = useState('전체');
  const [keyword, setKeyword] = useState('');
  const { items, loading, error, refetch } = useItems(category);
  const navigate = useNavigate();

  const handleFilter = useCallback((next) => setCategory(next), []);

  // 검색어는 이미 불러온 목록 안에서 useMemo로 걸러냅니다.
  const visibleItems = useMemo(() => {
    const word = keyword.trim().toLowerCase();
    if (!word) return items;
    return items.filter((item) =>
      item.title.toLowerCase().includes(word) || item.content.toLowerCase().includes(word));
  }, [items, keyword]);

  if (!isSupabaseConfigured) return <SetupGuide />;

  return (
    <section>
      <div className="page-head">
        <h1>마음 기록 목록</h1>
        <Link className="btn btn-primary" to="/items/new">새 기록</Link>
      </div>

      <div className="filter-bar">
        {FILTERS.map((filter) => (
          <button key={filter} type="button"
            className={`filter-chip ${category === filter ? 'active' : ''}`}
            onClick={() => handleFilter(filter)}>
            {filter}
          </button>
        ))}
        <input className="search-input" type="search" placeholder="제목이나 내용 검색"
          value={keyword} onChange={(e) => setKeyword(e.target.value)} aria-label="기록 검색" />
      </div>

      {/* 상태 분기 위치: 조회 중 Loading, 실패 ErrorState, 결과 0건 EmptyState, 있으면 목록 */}
      {loading && <Loading />}
      {!loading && error && <ErrorState message={error} onRetry={refetch} />}
      {!loading && !error && visibleItems.length === 0 && (
        <EmptyState
          title="보여줄 기록이 없어요"
          description={keyword ? '검색어를 바꿔 보세요.' : '이 카테고리의 첫 기록을 남겨 보세요.'}
          actionLabel="새 기록 쓰기"
          onAction={() => navigate('/items/new')}
        />
      )}
      {!loading && !error && visibleItems.length > 0 && <ItemList items={visibleItems} />}
    </section>
  );
}
