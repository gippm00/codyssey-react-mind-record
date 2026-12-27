// Supabase 환경변수가 없을 때 보여주는 설정 안내 화면입니다.
export default function SetupGuide() {
  return (
    <section className="state-box state-error" role="alert">
      <p className="state-emoji" aria-hidden="true">🛠️</p>
      <h2>Supabase 설정이 필요해요</h2>
      <p>프로젝트 폴더에 <code>.env</code> 파일을 만들고 아래 두 값을 넣어 주세요.</p>
      <pre className="code-box">{`VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key`}</pre>
      <p><code>.env.example</code> 파일을 복사해서 쓰면 편해요. 값을 넣은 뒤 개발 서버를 다시 시작해 주세요.</p>
    </section>
  );
}
