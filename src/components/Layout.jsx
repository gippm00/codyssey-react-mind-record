import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext.jsx';
import Button from './Button.jsx';

// 모든 페이지가 함께 쓰는 헤더와 네비게이션입니다.
export default function Layout() {
  const { user, theme, toggleTheme, signOut, toasts } = useAppContext();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="app">
      <header className="header">
        <Link to="/" className="logo">🌿 마음 기록</Link>
        <nav className="nav" aria-label="주요 메뉴">
          <NavLink to="/" end>홈</NavLink>
          <NavLink to="/items">기록 목록</NavLink>
          <NavLink to="/items/new">새 기록</NavLink>
          <NavLink to="/profile">내 정보</NavLink>
        </nav>
        <div className="header-actions">
          {/* 테마 토글: 클릭 이벤트 → 전역 상태 변경 → 전체 화면 색 변경 */}
          <Button variant="ghost" onClick={toggleTheme}>
            {theme === 'dark' ? '☀️ 라이트' : '🌙 다크'}
          </Button>
          {user ? (
            <Button variant="secondary" onClick={handleSignOut}>로그아웃</Button>
          ) : (
            <Link className="btn btn-primary" to="/login">로그인</Link>
          )}
        </div>
      </header>

      <main className="main">
        <Outlet />
      </main>

      <footer className="footer">
        <p>마음 기록 — 하루 한 번, 내 마음을 살펴보는 시간</p>
      </footer>

      {/* 저장 성공 같은 알림이 화면 아래에 잠깐 나타납니다. */}
      <div className="toast-area" aria-live="polite">
        {toasts.map((toast) => (
          <p key={toast.id} className={`toast toast-${toast.type}`}>{toast.message}</p>
        ))}
      </div>
    </div>
  );
}
