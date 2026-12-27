import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient.js';
import { useAppContext } from '../context/AppContext.jsx';
import ItemForm from '../components/ItemForm.jsx';

// 등록 페이지(/items/new, 보호 라우트): 빈 ItemForm으로 새 기록을 만듭니다.
// 상태 분기: 조회가 없어 Loading/ErrorState/EmptyState는 없고, 폼 검증·제출 상태는 ItemForm이 맡습니다.
export default function ItemNewPage() {
  const navigate = useNavigate();
  const { user, showToast } = useAppContext();

  // 제출 비동기 흐름: 폼 제출 이벤트에서 시작해 insert 요청을 보내고,
  // 성공하면 상세 페이지로 이동합니다. 조회 비동기(화면이 뜰 때 자동 조회)와 다릅니다.
  const handleSubmit = async (values) => {
    const { data, error } = await supabase
      .from('items')
      .insert({ ...values, user_id: user.id })
      .select()
      .single();
    if (error) throw error;
    // 저장 성공 → 알림(toast) 상태 변경 → 화면에 알림 표시
    showToast('마음 기록을 저장했어요.');
    navigate(`/items/${data.id}`);
  };

  return (
    <section>
      <h1>새 마음 기록</h1>
      <p className="page-desc">오늘 마음 상태를 짧게 남겨 보세요.</p>
      <ItemForm
        initialValues={{ title: '', content: '', category: '호흡', mood: '평온해요' }}
        submitLabel="기록 저장하기"
        onSubmit={handleSubmit}
      />
    </section>
  );
}
