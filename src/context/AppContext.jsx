import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js';

// 전역 상태: 로그인 사용자, 테마, 알림(toast)을 한곳에서 관리합니다.
const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [theme, setTheme] = useState(() => localStorage.getItem('mind-theme') || 'light');
  const [toasts, setToasts] = useState([]);

  // 테마 상태가 바뀌면 화면 전체(data-theme)와 저장소가 함께 바뀝니다.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('mind-theme', theme);
  }, [theme]);

  // Supabase 로그인 상태를 처음 확인하고, 변화가 생길 때마다 반영합니다.
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthLoading(false);
      return undefined;
    }
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setAuthLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  // 테마 토글 흐름: 버튼 클릭(이벤트) → toggleTheme이 theme state를 바꿈
  // → 위 useEffect가 data-theme과 localStorage를 갱신 → 전체 화면 색이 다시 그려짐(render).
  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((toast) => toast.id !== id)), 3500);
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    showToast('로그아웃했어요.');
  }, [showToast]);

  const value = useMemo(
    () => ({ user, authLoading, theme, toggleTheme, toasts, showToast, signOut }),
    [user, authLoading, theme, toggleTheme, toasts, showToast, signOut],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext는 AppProvider 안에서만 쓸 수 있어요.');
  return context;
}
