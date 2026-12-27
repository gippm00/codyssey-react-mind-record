# 마음 기록 (react-mind-record)

하루 마음 상태와 힐링 메모를 기록하는 React SPA입니다. 호흡, 상담, 독서, 일상 카테고리와 지금 기분을 골라 기록하고, 목록·상세·등록·수정·삭제까지 Supabase 원격 데이터로 동작합니다. 버튼을 누르면 화면 전체를 새로고침하지 않고 필요한 부분만 스르륵 바뀌는 SPA(Single Page Application) 방식입니다.

## 배포 주소

- 서비스: https://codyssey-react-mind-record.vercel.app
- 저장소: https://github.com/gippm00/codyssey-react-mind-record

## 기술 스택

- React 18 + Vite (JavaScript)
- react-router-dom (페이지 이동)
- Supabase (`@supabase/supabase-js`) — 데이터베이스 CRUD + Auth 로그인/회원가입
- CSS 변수 기반 라이트/다크 테마, 반응형 레이아웃

## 로컬 실행 방법

```bash
npm install
cp .env.example .env   # .env 파일에 Supabase 값 입력
npm run dev
```

`.env`에는 아래 두 값이 필요합니다. Supabase 대시보드 > Project Settings > API 에서 복사하세요.

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

환경변수가 없으면 앱이 설정 안내 에러 화면을 보여줍니다. `.env`는 `.gitignore`에 포함되어 있어 GitHub에 올라가지 않습니다.

## Supabase 테이블 생성 SQL

Supabase 대시보드 > SQL Editor에서 실행하세요.

```sql
create table public.items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  category text not null check (category in ('호흡', '상담', '독서', '일상')),
  mood text not null,
  user_id uuid references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.items enable row level security;

-- 누구나 목록과 상세를 읽을 수 있습니다.
create policy "items are readable by everyone"
  on public.items for select
  using (true);

-- 로그인한 사용자만 자기 기록을 등록할 수 있습니다.
create policy "users can insert own items"
  on public.items for insert
  with check (auth.uid() = user_id);

-- 자기 기록만 수정할 수 있습니다.
create policy "users can update own items"
  on public.items for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 자기 기록만 삭제할 수 있습니다.
create policy "users can delete own items"
  on public.items for delete
  using (auth.uid() = user_id);
```

## 배포 방법 (Vercel)

1. GitHub 저장소를 Vercel에 연결합니다. Framework Preset은 Vite로 자동 인식됩니다.
2. Vercel 프로젝트 > Settings > Environment Variables에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`를 등록합니다.
3. Deploy를 누릅니다. 환경변수를 바꾼 뒤에는 재배포해야 반영됩니다.
4. SPA 라우팅을 위해 새로고침 시 404가 나면, Vercel의 Rewrites 설정으로 모든 경로를 `index.html`로 보내도록 합니다.

## 라우트 목록

| 경로 | 페이지 | 로그인 필요 |
| --- | --- | --- |
| `/` | 홈 (소개, 통계, 최근 기록) | 아니요 |
| `/login` | 로그인 / 회원가입 | 아니요 |
| `/items` | 기록 목록 (카테고리 필터, 검색) | 아니요 |
| `/items/new` | 새 기록 등록 | 예 |
| `/items/:id` | 기록 상세 (삭제 확인 모달) | 아니요 |
| `/items/:id/edit` | 기록 수정 | 예 |
| `/profile` | 내 정보 (내 기록 통계, 테마) | 예 |
| `*` | Not Found | 아니요 |

## 컴포넌트 목록

`src/components` 아래 재사용 컴포넌트입니다. 각각 prop으로 동작이나 표시가 달라집니다.

- `Button` — variant(primary/secondary/danger/ghost), loading 스피너, disabled
- `Input`, `Textarea`, `Select` — label, error 문구, options
- `Card` — 기록 한 건 표시 (React.memo)
- `ItemList` — 카드 목록
- `ItemForm` — 등록/수정 공용 폼, 실시간 미리보기, 검증
- `Badge` — 카테고리/기분 이름표, tone으로 색 변경
- `Modal` — 삭제 확인 창
- `EmptyState`, `ErrorState`, `Loading` — 빈 화면, 실패, 로딩 상태
- `Layout` — 공통 헤더/네비게이션/푸터/알림 영역
- `ProtectedRoute` — 로그인 필요 페이지 보호
- `SetupGuide` — Supabase 환경변수 없을 때 설정 안내

## 상태 설계 설명

- 폼 상태: `ItemForm`이 controlled input으로 입력값을 상태에 들고 있어, 입력할 때마다 미리보기와 검증이 바로 반영됩니다.
- 데이터 상태: 커스텀 훅 `useItems`(목록), `useItemDetail`(상세)이 데이터, 로딩, 에러 상태를 함께 관리합니다.
- 이벤트 → 상태 → 렌더링 흐름
  1. 카테고리 필터 클릭 → category 상태 변경 → Supabase 재조회 → 목록 변경
  2. 폼 입력 → values 상태 변경 → 미리보기 카드 즉시 변경
  3. 저장 성공 → toast 상태 추가 → 화면 아래 알림 표시
  4. 테마 토글 클릭 → theme 상태 변경 → 전체 화면 색 변경 + localStorage 저장
- 폼 UX: 필수값 검증과 필드 근처 에러 문구, 제출 중 버튼 비활성화와 스피너, 요청 실패 시 화면에 실패 메시지 표시.

## 보너스 구현 설명

1. **전역 상태 Context** — `src/context/AppContext.jsx`가 로그인 사용자, 테마, 알림(toast)을 전역으로 관리합니다. 어느 페이지에서든 `useAppContext()`로 꺼내 씁니다.
2. **성능 최적화** — 통계와 검색 필터에 `useMemo`, 이벤트 핸들러에 `useCallback`, `Card`/`ItemList`/`Badge`/`Button`에 `React.memo`를 적용해 불필요한 다시 그리기를 줄였습니다.
3. **Supabase Auth + 보호 라우트** — 이메일 로그인/회원가입을 구현했고, 등록(`/items/new`), 수정(`/items/:id/edit`), 프로필(`/profile`)은 `ProtectedRoute`가 로그인하지 않은 사용자를 로그인 페이지로 보냅니다. 로그인 후에는 원래 가려던 페이지로 돌아갑니다.

## 폴더 구조

```text
src/
  pages/       페이지 컴포넌트 (라우트별 화면)
  components/  재사용 컴포넌트
  hooks/       useItems, useItemDetail 커스텀 훅
  lib/         supabaseClient, 상수와 날짜 포맷
  context/     AppContext 전역 상태
```
