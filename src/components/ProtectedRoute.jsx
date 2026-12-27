import { Navigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../context/AppContext.jsx';
import Loading from './Loading.jsx';

// 로그인한 사람만 들어갈 수 있는 페이지를 지키는 문지기 컴포넌트입니다.
export default function ProtectedRoute({ children }) {
  const { user, authLoading } = useAppContext();
  const location = useLocation();

  if (authLoading) return <Loading message="로그인 상태를 확인하고 있어요..." />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}
