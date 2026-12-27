import { Link } from 'react-router-dom';

// 없는 주소 안내 페이지(*): 라우트 표에 없는 주소로 오면 이 화면을 보여줍니다.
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
