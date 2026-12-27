import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js';
import { useAppContext } from '../context/AppContext.jsx';
import Button from '../components/Button.jsx';
import Input from '../components/Input.jsx';
import SetupGuide from '../components/SetupGuide.jsx';

// 로그인 페이지(/login): 로그인/회원가입을 한 폼에서 mode state로 바꿔 처리합니다.
// 상태 분기: 데이터 조회가 없어 Loading/ErrorState/EmptyState는 없고,
//   검증 에러(errors)와 제출 실패(submitError), 제출 중(submitting)을 폼 안에서 표시합니다.
export default function LoginPage() {
  const [mode, setMode] = useState('login'); // login 또는 signup
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useAppContext();

  if (!isSupabaseConfigured) return <SetupGuide />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = '이메일 형식이 맞지 않아요.';
    if (password.length < 6) nextErrors.password = '비밀번호는 6자 이상으로 입력해 주세요.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError('');
    const action = mode === 'login'
      ? supabase.auth.signInWithPassword({ email, password })
      : supabase.auth.signUp({ email, password });
    const { data, error } = await action;
    setSubmitting(false);

    if (error) {
      setSubmitError(`실패했어요: ${error.message}`);
      return;
    }
    if (mode === 'signup' && !data.session) {
      showToast('가입 확인 메일을 보냈어요. 메일함을 확인해 주세요.');
      setMode('login');
      return;
    }
    showToast(mode === 'login' ? '로그인했어요.' : '가입하고 로그인했어요.');
    navigate(location.state?.from || '/items', { replace: true });
  };

  return (
    <section className="narrow">
      <h1>{mode === 'login' ? '로그인' : '회원가입'}</h1>
      <p className="page-desc">기록을 쓰고 수정하려면 로그인이 필요해요.</p>
      <form className="item-form" onSubmit={handleSubmit} noValidate>
        <Input id="email" type="email" label="이메일" autoComplete="email"
          value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <Input id="password" type="password" label="비밀번호" autoComplete="current-password"
          value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
        {submitError && <p className="submit-error" role="alert">{submitError}</p>}
        <Button type="submit" loading={submitting}>{mode === 'login' ? '로그인' : '가입하기'}</Button>
      </form>
      <p className="switch-mode">
        {mode === 'login' ? '아직 계정이 없나요?' : '이미 계정이 있나요?'}{' '}
        <button type="button" className="text-button"
          onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
          {mode === 'login' ? '회원가입' : '로그인'}
        </button>
      </p>
    </section>
  );
}
