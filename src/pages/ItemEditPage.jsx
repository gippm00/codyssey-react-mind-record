import { useNavigate, useParams } from 'react-router-dom';
import { useItemDetail } from '../hooks/useItemDetail.js';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js';
import { useAppContext } from '../context/AppContext.jsx';
import ItemForm from '../components/ItemForm.jsx';
import Loading from '../components/Loading.jsx';
import ErrorState from '../components/ErrorState.jsx';
import SetupGuide from '../components/SetupGuide.jsx';

export default function ItemEditPage() {
  const { id } = useParams();
  const { item, loading, error, refetch } = useItemDetail(id);
  const navigate = useNavigate();
  const { showToast } = useAppContext();

  if (!isSupabaseConfigured) return <SetupGuide />;
  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!item) return <ErrorState message="기록을 찾을 수 없어요." />;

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
