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
