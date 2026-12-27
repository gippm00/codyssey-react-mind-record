import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js';

// 목록 데이터, 로딩, 에러 상태를 이 훅 하나로 관리합니다.
// 페이지(홈, 목록)는 불러오는 방법을 몰라도 결과와 상태만 받아 화면을 그립니다.
//
// 입력: category(기본값 '전체', 그 외에는 카테고리 이름)
// 출력: { items, loading, error, refetch } — 목록, 조회 중 여부, 에러 문구, 다시 조회 함수
// 사용 페이지: HomePage(전체), ItemsPage(선택한 카테고리)
// 교체 가능성: Supabase 대신 다른 서버로 바꿔도 이 훅 내부만 고치면 되고,
//   출력 모양이 같으면 페이지는 한 줄도 바꿀 필요가 없습니다.
export function useItems(category = '전체') {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchItems = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      setError('Supabase 환경변수가 설정되지 않았어요. .env 파일을 확인해 주세요.');
      return;
    }
    setLoading(true);
    setError('');
    let query = supabase.from('items').select('*').order('created_at', { ascending: false });
    if (category !== '전체') query = query.eq('category', category);
    const { data, error: queryError } = await query;
    if (queryError) {
      setError(`기록을 불러오지 못했어요: ${queryError.message}`);
      setItems([]);
    } else {
      setItems(data ?? []);
    }
    setLoading(false);
  }, [category]);

  // useEffect 실행 시점: 컴포넌트가 처음 나타날 때(마운트) 한 번,
  // 그리고 의존성인 fetchItems가 바뀔 때(category 변경 시) 다시 실행됩니다.
  // 의존성 규칙 한 줄: effect가 쓰는 값은 의존성 배열에 넣어야 하고,
  //   그 값이 바뀔 때마다 effect가 다시 실행되어 데이터를 새로 불러옵니다.
  useEffect(() => { fetchItems(); }, [fetchItems]);

  return { items, loading, error, refetch: fetchItems };
}
