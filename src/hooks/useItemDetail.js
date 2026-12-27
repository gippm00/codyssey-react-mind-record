import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js';

// 상세 한 건의 데이터, 로딩, 에러 상태를 관리합니다.
export function useItemDetail(id) {
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchItem = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      setError('Supabase 환경변수가 설정되지 않았어요. .env 파일을 확인해 주세요.');
      return;
    }
    setLoading(true);
    setError('');
    const { data, error: queryError } = await supabase
      .from('items').select('*').eq('id', id).single();
    if (queryError) {
      setError(`기록을 불러오지 못했어요: ${queryError.message}`);
      setItem(null);
    } else {
      setItem(data);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => { fetchItem(); }, [fetchItem]);

  return { item, loading, error, refetch: fetchItem };
}
