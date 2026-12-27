import { useNavigate, useParams } from 'react-router-dom';
import { useItemDetail } from '../hooks/useItemDetail.js';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js';
import { useAppContext } from '../context/AppContext.jsx';
import ItemForm from '../components/ItemForm.jsx';
import Loading from '../components/Loading.jsx';
import ErrorState from '../components/ErrorState.jsx';
import SetupGuide from '../components/SetupGuide.jsx';

// 수정 페이지(/items/:id/edit, 보호 라우트): 기존 기록을 조회해 ItemForm에 채우고 고쳐 저장합니다.
// 상태 분기: 조회 중이면 Loading, 실패하거나 없는 기록이면 ErrorState를 먼저 반환합니다.
export default function ItemEditPage() {
  const { id } = useParams();
  const { item, loading, error, refetch } = useItemDetail(id);
  const navigate = useNavigate();
  const { showToast } = useAppContext();

  if (!isSupabaseConfigured) return <SetupGuide />;
  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!item) return <ErrorState message="기록을 찾을 수 없어요." />;

  // 제출 비동기 흐름: 폼 제출 이벤트에서 시작해 update 요청을 보내고,
  // 성공하면 상세 페이지로 돌아갑니다. 조회 비동기(useItemDetail)와 역할이 다릅니다.
  const handleSubmit = async (values) => {
    const { error: updateError } = await supabase
      .from('items')
      .update({ ...values, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (updateError) throw updateError;
    showToast('기록을 수정했어요.');
    navigate(`/items/${id}`);
  };

  return (
    <section>
      <h1>기록 수정하기</h1>
      <p className="page-desc">바꾼 내용은 미리보기에서 바로 확인할 수 있어요.</p>
      <ItemForm
        initialValues={{
          title: item.title, content: item.content,
          category: item.category, mood: item.mood,
        }}
        submitLabel="수정 저장하기"
        onSubmit={handleSubmit}
      />
    </section>
  );
}
