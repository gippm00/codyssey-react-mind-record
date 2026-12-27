import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js';

// 목록 데이터, 로딩, 에러 상태를 이 훅 하나로 관리합니다.
// 페이지(홈, 목록)는 불러오는 방법을 몰라도 결과와 상태만 받아 화면을 그립니다.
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
  useEffect(() => { fetchItems(); }, [fetchItems]);

  return { items, loading, error, refetch: fetchItems };
}
