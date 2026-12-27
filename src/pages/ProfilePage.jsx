import { useEffect, useMemo, useState } from 'react';
import { useAppContext } from '../context/AppContext.jsx';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js';
import Button from '../components/Button.jsx';
import SetupGuide from '../components/SetupGuide.jsx';

export default function ProfilePage() {
  const { user, theme, toggleTheme } = useAppContext();
  const [myItems, setMyItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured || !user) return;
    supabase.from('items').select('id, category, mood').eq('user_id', user.id)
      .then(({ data, error: queryError }) => {
        if (queryError) setError(`내 기록을 불러오지 못했어요: ${queryError.message}`);
        else setMyItems(data ?? []);
      });
  }, [user]);

  const summary = useMemo(() => ({
    total: myItems.length,
    topCategory: myItems.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {}),
  }), [myItems]);

  if (!isSupabaseConfigured) return <SetupGuide />;

  return (
    <section className="narrow">
      <h1>내 정보</h1>
      <div className="profile-card">
        <p><strong>이메일</strong> {user?.email}</p>
        <p><strong>내 기록</strong> {summary.total}개</p>
        {Object.entries(summary.topCategory).map(([category, count]) => (
          <p key={category}><strong>{category}</strong> {count}개</p>
        ))}
        {error && <p className="submit-error" role="alert">{error}</p>}
        <p><strong>현재 테마</strong> {theme === 'dark' ? '다크 모드' : '라이트 모드'}</p>
        <Button variant="secondary" onClick={toggleTheme}>테마 바꾸기</Button>
      </div>
    </section>
  );
}
