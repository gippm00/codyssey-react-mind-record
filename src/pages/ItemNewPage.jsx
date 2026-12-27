import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient.js';
import { useAppContext } from '../context/AppContext.jsx';
import ItemForm from '../components/ItemForm.jsx';

export default function ItemNewPage() {
  const navigate = useNavigate();
  const { user, showToast } = useAppContext();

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
