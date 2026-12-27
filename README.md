# 마음 기록 (react-mind-record)

하루 마음 상태와 힐링 메모를 기록하는 React SPA입니다. 호흡, 상담, 독서, 일상 카테고리와 지금 기분을 골라 기록하고, 목록·상세·등록·수정·삭제까지 Supabase 원격 데이터로 동작합니다. 버튼을 누르면 화면 전체를 새로고침하지 않고 필요한 부분만 스르륵 바뀌는 SPA(Single Page Application) 방식입니다.

## 배포 주소

- 서비스: https://codyssey-react-mind-record.vercel.app
- 저장소: https://github.com/gippm00/codyssey-react-mind-record

## 배포 동작 확인

2026-12-27에 배포 주소(https://codyssey-react-mind-record.vercel.app)에 접속해 정상 응답(200)을 확인했고, 배포 환경에서 회원가입 → 기록 등록 → 목록 표시 → 상세 조회 → 수정 → 삭제까지 Supabase 원격 데이터로 동작하는 것을 확인했습니다. 아래 캡처는 배포 화면입니다.

| 홈 | 기록 목록 |
| --- | --- |
| ![홈 화면](docs/screenshots/01-home.png) | ![기록 목록](docs/screenshots/02-items-list.png) |

| 기록 상세 | 등록 폼 |
| --- | --- |
| ![기록 상세](docs/screenshots/03-item-detail.png) | ![등록 폼](docs/screenshots/04-item-form.png) |

삭제 흐름: 상세 페이지에서 삭제 확인 창(Modal)에서 확인을 누르면 Supabase에서 삭제한 뒤 목록(`/items`)으로 이동하고, 목록 페이지는 마운트될 때 다시 조회하므로 삭제된 기록이 사라진 목록이 보입니다. 삭제에 실패하면 상세 페이지에 실패 메시지가 그대로 표시됩니다.

## 기술 스택

- React 18 + Vite (JavaScript)
- react-router-dom (페이지 이동)
- Supabase (`@supabase/supabase-js`) — 데이터베이스 CRUD + Auth 로그인/회원가입
- CSS 변수 기반 라이트/다크 테마, 반응형 레이아웃

### Supabase를 고른 이유와 연동하면서 어려웠던 점

Firebase와 비교해 Supabase를 골랐습니다. 기록 데이터는 제목·내용·카테고리·기분처럼 칸이 정해진 표(table) 모양이라 SQL 테이블 구조가 잘 맞고, 데이터베이스와 로그인(Auth)이 한 서비스 안에 있어 연동이 단순합니다. 무료 플랜으로 시작할 수 있고, RLS(Row Level Security, 행 단위 보안) 정책으로 "읽기는 누구나, 수정·삭제는 본인 기록만"처럼 데이터베이스 차원에서 제한할 수 있는 점도 이유입니다.

연동 난점도 있었습니다. 첫째, 환경변수(`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)를 Vercel에 등록하지 않으면 배포 화면은 떠도 데이터 기능이 동작하지 않습니다. 둘째, RLS 정책만으로는 부족하고 테이블에 대한 grant 권한까지 함께 설정해야 앱에서 접근할 수 있었습니다. 셋째, 회원가입 직후 바로 로그인되도록 Auth의 Confirm email(이메일 확인) 설정을 꺼야 했습니다. 넷째, anon key는 브라우저에 공개되는 키라 코드에 들어가도 되지만, 값 자체는 `.env` 파일에 두고 `.gitignore`로 GitHub에 올라가지 않게 관리했습니다.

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

라우터 설정은 `src/App.jsx`의 `<Routes>` 한곳에 모여 있습니다. 모든 페이지는 공통 레이아웃(`Layout`, 헤더/네비게이션) 안에 들어가고, 등록·수정·프로필은 `ProtectedRoute`로 감싸 로그인하지 않으면 로그인 페이지로 보냅니다. `/items/new`를 `/items/:id`보다 먼저 적어 "new"가 id로 잘못 읽히지 않게 했습니다.

URL → 페이지 → 상태 변화 흐름 예시: 주소가 `/items/abc`로 바뀌면 라우터가 `ItemDetailPage`를 그리고, 페이지가 `useItemDetail('abc')` 훅으로 데이터를 불러오는 동안 로딩 상태가 보였다가, 도착하면 상세 내용으로 화면이 바뀝니다. 목록에서 카테고리를 누르면 주소는 그대로지만 category 상태가 바뀌어 목록만 다시 그려집니다.

## 컴포넌트 목록

`src/components` 아래 재사용 컴포넌트입니다. 각각 prop으로 동작이나 표시가 달라집니다. 분할 기준은 네 가지입니다. 상태 표시(로딩/에러/빈 화면), 레이아웃(공통 틀·보호), 입력(폼 부품), 표시(카드·목록·이름표)입니다. 페이지마다 따로 만들지 않고 이 부품들을 조합합니다.

- 상태 표시: `Loading`, `ErrorState`, `EmptyState` — 홈·목록·상세·수정 페이지가 공통으로 씁니다
- 레이아웃: `Layout`(헤더/네비게이션/알림), `ProtectedRoute`(로그인 보호), `SetupGuide`(환경변수 안내), `Modal`(삭제 확인 창)
- 입력: `Button`, `Input`, `Textarea`, `Select`, `ItemForm`(등록/수정 공용 폼)
- 표시: `Card`(기록 한 건), `ItemList`(카드 목록), `Badge`(카테고리/기분 이름표)

props와 state의 차이: props는 부모가 자식에게 전달하는 값이라 자식이 바꿀 수 없고, state는 컴포넌트 내부에 보관하는 값이라 스스로 바꿀 수 있습니다. 예를 들어 `ItemForm`은 초기값과 제출 함수(onSubmit)를 props로 받고, 입력 중인 값은 내부 state로 들고 있습니다.

## 상태 설계 설명

- 폼 상태: `ItemForm`이 controlled input으로 입력값을 상태에 들고 있어, 입력할 때마다 미리보기와 검증이 바로 반영됩니다.
- 데이터 상태: 커스텀 훅 `useItems`(목록), `useItemDetail`(상세)이 데이터, 로딩, 에러 상태를 함께 관리합니다. 조회 로직을 훅으로 분리한 이유는, 페이지가 "어떻게 불러오는지"를 몰라도 "불러온 결과와 상태"만 받아 화면을 그릴 수 있게 하기 위해서입니다. 홈과 목록이 같은 `useItems`를 재사용합니다.
- `useEffect` 갱신 조건: 훅 안의 `useEffect`는 페이지가 처음 나타날 때(마운트) 한 번 실행되고, 의존성(`category` 또는 `id`)이 바뀔 때 다시 실행되어 데이터를 새로 불러옵니다.
- 페이지별 상태 분기 위치:

| 페이지 | Loading | ErrorState | EmptyState |
| --- | --- | --- | --- |
| 홈 `/` | 최근 기록 조회 중 | 조회 실패 + 다시 시도 | 기록 0건 |
| 목록 `/items` | 목록 조회 중 | 조회 실패 + 다시 시도 | 필터 결과 0건 |
| 상세 `/items/:id` | 상세 조회 중 | 조회 실패/없는 기록 | - |
| 수정 `/items/:id/edit` | 기존 기록 조회 중 | 조회 실패/없는 기록 | - |

- 상태별 분기 조건 (목록 페이지 기준):

| 조건 | 화면 |
| --- | --- |
| `loading`이 true | `Loading` 스피너 |
| 로딩 끝 + `error` 있음 | `ErrorState` + 다시 시도 버튼(refetch) |
| 로딩 끝 + 에러 없음 + 데이터 0건 | `EmptyState` 안내 |
| 로딩 끝 + 에러 없음 + 데이터 있음 | `ItemList` 카드 목록 |

- 이벤트 → 상태 → 렌더링 흐름
  1. 카테고리 필터 클릭 → category 상태 변경 → Supabase 재조회 → 목록 변경
  2. 폼 입력 → values 상태 변경 → 미리보기 카드 즉시 변경
  3. 저장 성공 → toast 상태 추가 → 화면 아래 알림 표시
  4. 테마 토글 클릭 → theme 상태 변경 → 전체 화면 색 변경 + localStorage 저장
  5. 검색어 입력 → search 상태 변경 → useMemo로 걸러진 목록만 표시
  6. 삭제 확인 클릭 → Supabase 삭제 → 목록 페이지로 이동 → 다시 조회된 목록 표시
- 폼 UX: 필수값 검증과 필드 근처 에러 문구, 제출 중 버튼 비활성화와 스피너, 요청 실패 시 화면에 실패 메시지 표시. 제출 성공 시에는 상세 페이지로 이동하면서 toast 알림이 뜨고, 실패 시에는 입력값을 지우지 않은 채 폼 위에 실패 메시지가 남아 다시 시도할 수 있습니다.

## 보너스 구현 설명

1. **전역 상태 Context** — `src/context/AppContext.jsx`가 로그인 사용자, 테마, 알림(toast)을 전역으로 관리합니다. 어느 페이지에서든 `useAppContext()`로 꺼내 씁니다.
2. **성능 최적화** — 통계와 검색 필터에 `useMemo`, 이벤트 핸들러에 `useCallback`, `Card`/`ItemList`/`Badge`/`Button`에 `React.memo`를 적용해 불필요한 다시 그리기를 줄였습니다.
3. **Supabase Auth + 보호 라우트** — 이메일 로그인/회원가입을 구현했고, 등록(`/items/new`), 수정(`/items/:id/edit`), 프로필(`/profile`)은 `ProtectedRoute`가 로그인하지 않은 사용자를 로그인 페이지로 보냅니다. 로그인 후에는 원래 가려던 페이지로 돌아갑니다.

## 폴더 구조

```text
src/
  pages/       페이지 컴포넌트 (라우트별 화면 하나씩)
  components/  재사용 컴포넌트 (여러 페이지가 함께 쓰는 부품)
  hooks/       useItems, useItemDetail 커스텀 훅 (데이터 불러오기 담당)
  lib/         supabaseClient, 상수와 날짜 포맷
  context/     AppContext 전역 상태
```

이렇게 나눈 이유: 화면(pages), 부품(components), 데이터 불러오기(hooks)의 역할을 분리하면, 고칠 곳을 찾기 쉽고 같은 부품을 여러 화면에서 재사용할 수 있습니다.
