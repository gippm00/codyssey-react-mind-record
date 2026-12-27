import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="state-box">
      <p className="state-emoji" aria-hidden="true">🧭</p>
      <h1>페이지를 찾을 수 없어요</h1>
      <p>주소가 바뀌었거나 없는 페이지예요.</p>
      <Link className="btn btn-primary" to="/">홈으로 돌아가기</Link>
    </section>
  );
}
