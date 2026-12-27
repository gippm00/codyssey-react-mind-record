import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useItemDetail } from '../hooks/useItemDetail.js';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js';
import { formatDate } from '../lib/constants.js';
import { useAppContext } from '../context/AppContext.jsx';
import Badge from '../components/Badge.jsx';
import Button from '../components/Button.jsx';
import Loading from '../components/Loading.jsx';
import ErrorState from '../components/ErrorState.jsx';
import Modal from '../components/Modal.jsx';
import SetupGuide from '../components/SetupGuide.jsx';

// 상세 페이지(/items/:id): 기록 한 건을 보여주고, 본인 기록이면 수정·삭제를 제공합니다.
// 상태 분기: 조회 중이면 Loading, 실패하거나 없는 기록이면 ErrorState를 먼저 반환합니다.
export default function ItemDetailPage() {
  const { id } = useParams();
  const { item, loading, error, refetch } = useItemDetail(id);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const navigate = useNavigate();
  const { user, showToast } = useAppContext();

  if (!isSupabaseConfigured) return <SetupGuide />;
  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!item) return <ErrorState message="기록을 찾을 수 없어요." />;

  const isOwner = user && item.user_id === user.id;

  // 삭제 흐름(이벤트 → state → render):
  // 삭제 버튼 클릭 → modalOpen state가 true가 되어 확인 창이 열림(render)
  // → 확인 클릭 → deleting state로 버튼 비활성화, Supabase 삭제 요청
  // → 성공하면 toast 알림 + 목록(/items)으로 이동해 다시 조회된 목록 표시,
  //   실패하면 deleteError state에 문구를 넣어 이 화면에 그대로 표시합니다.
  // 삭제도 제출과 같은 "사용자 이벤트에서 시작하는 비동기"라, 조회(useEffect)와 다릅니다.
  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError('');
    const { error: deleteQueryError } = await supabase.from('items').delete().eq('id', id);
    setDeleting(false);
    if (deleteQueryError) {
      setDeleteError(`삭제에 실패했어요: ${deleteQueryError.message}`);
      setModalOpen(false);
      return;
    }
    showToast('기록을 삭제했어요.');
    navigate('/items');
  };

  return (
    <article className="narrow">
      <div className="card-badges">
        <Badge>{item.category}</Badge>
        <Badge tone="mood">{item.mood}</Badge>
      </div>
      <h1>{item.title}</h1>
      <p className="detail-date">
        {formatDate(item.created_at)}
        {item.updated_at && item.updated_at !== item.created_at && ` · 수정 ${formatDate(item.updated_at)}`}
      </p>
      <p className="detail-content">{item.content}</p>
      {deleteError && <p className="submit-error" role="alert">{deleteError}</p>}
      <div className="detail-actions">
        <Link className="btn btn-secondary" to="/items">목록으로</Link>
        {isOwner && (
          <>
            <Link className="btn btn-primary" to={`/items/${item.id}/edit`}>수정하기</Link>
            <Button variant="danger" onClick={() => setModalOpen(true)}>삭제하기</Button>
          </>
        )}
      </div>
      <Modal
        open={modalOpen}
        title="이 기록을 삭제할까요?"
        description="삭제한 기록은 되돌릴 수 없어요."
        confirmLabel="삭제하기"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setModalOpen(false)}
      />
    </article>
  );
}
