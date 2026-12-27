import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ItemsPage from './pages/ItemsPage.jsx';
import ItemDetailPage from './pages/ItemDetailPage.jsx';
import ItemNewPage from './pages/ItemNewPage.jsx';
import ItemEditPage from './pages/ItemEditPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

// 주소(URL)마다 어떤 페이지를 보여줄지 정하는 라우트 표입니다.
// 주의: /items/new 를 /items/:id 보다 먼저 적어야 "new"를 id로 착각하지 않습니다.
//
// 경로              페이지            역할                     보호(로그인 필요)
// /                 HomePage          소개·통계·최근 기록      아니요
// /login            LoginPage         로그인/회원가입          아니요
// /items            ItemsPage         기록 목록(필터·검색)     아니요
// /items/new        ItemNewPage       새 기록 등록             예 (ProtectedRoute)
// /items/:id        ItemDetailPage    기록 한 건 상세·삭제     아니요
// /items/:id/edit   ItemEditPage      기존 기록 수정           예 (ProtectedRoute)
// /profile          ProfilePage       내 정보·내 기록 통계     예 (ProtectedRoute)
// *                 NotFoundPage      없는 주소 안내(404)      아니요
// 모든 페이지는 Layout(공통 헤더/네비게이션) 안에 들어가고,
// 보호 라우트는 로그인하지 않으면 /login으로 보내며 원래 주소를 기억합니다.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/items" element={<ItemsPage />} />
        <Route path="/items/new" element={<ProtectedRoute><ItemNewPage /></ProtectedRoute>} />
        <Route path="/items/:id" element={<ItemDetailPage />} />
        <Route path="/items/:id/edit" element={<ProtectedRoute><ItemEditPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
