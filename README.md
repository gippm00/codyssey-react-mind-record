# 마음 기록 (react-mind-record)

하루 마음 상태와 힐링 메모를 기록하는 React SPA입니다. 호흡, 상담, 독서, 일상 카테고리와 지금 기분을 골라 기록하고, 목록·상세·등록·수정·삭제까지 Supabase 원격 데이터로 동작합니다. 버튼을 누르면 화면 전체를 새로고침하지 않고 필요한 부분만 스르륵 바뀌는 SPA(Single Page Application) 방식입니다.

## 배포 주소

- 서비스: https://codyssey-react-mind-record.vercel.app
- 저장소: https://github.com/gippm00/codyssey-react-mind-record

## 배포 동작 확인

2026-12-27에 배포 주소(https://codyssey-react-mind-record.vercel.app)에 접속해 정상 응답(200)을 확인했고, 배포 환경에서 회원가입 → 기록 등록 → 목록 표시 → 상세 조회 → 수정 → 삭제까지 Supabase 원격 데이터로 동작하는 것을 확인했습니다. 아래 캡처는 배포 주소(https://codyssey-react-mind-record.vercel.app)에 직접 접속해 확인한 화면으로, 홈 → 목록 → 상세 → 등록 폼 순서가 위에서 확인한 CRUD 흐름과 같은 순서입니다. 즉 캡처의 목록에 보이는 기록이 등록·수정·삭제로 바뀐 그 원격 데이터입니다.

| 홈 | 기록 목록 |
| --- | --- |
| ![홈 화면](docs/screenshots/01-home.png) | ![기록 목록](docs/screenshots/02-items-list.png) |

| 기록 상세 | 등록 폼 |
| --- | --- |
| ![기록 상세](docs/screenshots/03-item-detail.png) | ![등록 폼](docs/screenshots/04-item-form.png) |

삭제 흐름: 상세 페이지에서 삭제 확인 창(Modal)에서 확인을 누르면 Supabase에서 삭제한 뒤 목록(`/items`)으로 이동하고, 목록 페이지는 마운트될 때 다시 조회하므로 삭제된 기록이 사라진 목록이 보입니다. 삭제에 실패하면 상세 페이지에 실패 메시지가 그대로 표시됩니다.

각 CRUD 화면의 사용자 흐름:

| 동작 | 사용자 흐름 |
| --- | --- |
| 등록 | 로그인 → 새 기록(`/items/new`)에서 제목·내용·카테고리·기분 입력(미리보기 확인) → 저장 → 상세 페이지로 이동 + 완료 알림 |
| 목록 | 기록 목록(`/items`)에서 카테고리 필터·검색으로 좁히고, 카드를 눌러 상세로 이동 |
| 상세 | 카드 클릭 → `/items/:id`에서 내용 확인 → 본인 기록이면 수정·삭제 버튼 표시 |
| 수정 | 상세에서 수정 → 기존 값이 채워진 폼(`/items/:id/edit`)에서 고쳐 저장 → 상세로 돌아감 |
| 삭제 | 상세에서 삭제 → 확인 창에서 확인 → 목록으로 이동해 삭제된 목록 확인 |

로딩·에러·빈 상태 화면도 배포 주소에서 확인한 모습입니다.

| 로딩 상태 | 빈 상태 | 에러 상태 |
| --- | --- | --- |
| ![로딩 상태](docs/screenshots/07-loading-state.png) | ![빈 상태](docs/screenshots/05-empty-state.png) | ![에러 상태](docs/screenshots/06-error-state.png) |

## 기술 스택

- React 18 + Vite (JavaScript)
- react-router-dom (페이지 이동)
- Supabase (`@supabase/supabase-js`) — 데이터베이스 CRUD + Auth 로그인/회원가입
- CSS 변수 기반 라이트/다크 테마, 반응형 레이아웃

### Supabase를 고른 이유와 연동하면서 어려웠던 점

Firebase와 비교해 Supabase를 골랐습니다. 기록 데이터는 제목·내용·카테고리·기분처럼 칸이 정해진 표(table) 모양이라 SQL 테이블 구조가 잘 맞고, 데이터베이스와 로그인(Auth)이 한 서비스 안에 있어 연동이 단순합니다. 무료 플랜으로 시작할 수 있고, RLS(Row Level Security, 행 단위 보안) 정책으로 "읽기는 누구나, 수정·삭제는 본인 기록만"처럼 데이터베이스 차원에서 제한할 수 있는 점도 이유입니다.

연동 난점도 있었습니다. 첫째, 환경변수(`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)를 Vercel에 등록하지 않으면 배포 화면은 떠도 데이터 기능이 동작하지 않습니다. 둘째, RLS 정책만으로는 부족하고 테이블에 대한 grant 권한까지 함께 설정해야 앱에서 접근할 수 있었습니다. 셋째, 회원가입 직후 바로 로그인되도록 Auth의 Confirm email(이메일 확인) 설정을 꺼야 했습니다. 넷째, anon key는 브라우저에 공개되는 키라 코드에 들어가도 되지만, 값 자체는 `.env` 파일에 두고 `.gitignore`로 GitHub에 올라가지 않게 관리했습니다.

항목별로 분리해 요약하면 이렇습니다.

| 구분 | 항목 | 내용 |
| --- | --- | --- |
| 선택 이유 | 데이터 모양 | 칸이 정해진 기록이라 SQL 표 구조가 맞음 |
| 선택 이유 | 인증 연결 | DB와 Auth가 한 서비스라 `auth.uid()`로 정책 연결이 쉬움 |
| 선택 이유 | 권한 | RLS로 "읽기는 누구나, 수정·삭제는 본인만"을 DB에서 제한 |
| 선택 이유 | 비용 | 무료 플랜으로 시작 가능 |
| 난점 | 환경변수 | Vercel에 등록하지 않으면 배포 화면은 떠도 데이터 기능이 동작하지 않음 |
| 난점 | 권한 설정 | RLS 정책과 grant 권한을 함께 설정해야 앱에서 접근 가능 |
| 난점 | 이메일 확인 | 가입 즉시 로그인을 위해 Confirm email 설정을 꺼야 했음 |
| 난점 | 키 관리 | anon key는 공개용이지만 값은 `.env`에 두고 git에서 제외 |

Supabase와 Firebase 장단점 비교:

| 항목 | Supabase (선택) | Firebase |
| --- | --- | --- |
| 데이터 구조 | SQL 표(table) — 칸이 정해진 기록 데이터에 잘 맞음 | 문서(document) 묶음 — 모양이 자유로운 데이터에 잘 맞음 |
| 인증 | Auth가 DB와 한 서비스, `auth.uid()`로 정책 연결 쉬움 | Auth 별도 서비스, 규칙에서 uid 참조 |
| 권한 | RLS 정책으로 행 단위 제한 (본인 기록만 수정·삭제) | Security Rules로 문서 단위 제한 |
| 무료 범위 | 무료 플랜으로 프로젝트 시작 가능 | 무료 플랜(Spark)으로 시작 가능 |
| 학습 난이도 | SQL을 알아야 하지만 표 구조가 눈에 보임 | SQL 없이 시작하기 쉽지만 문서 설계 감각이 필요 |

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
4. SPA는 주소가 바뀌어도 실제 파일은 `index.html` 하나뿐이라, `/items` 같은 주소에서 새로고침하면 서버가 그 파일을 못 찾아 404가 날 수 있습니다. 그래서 저장소 루트의 `vercel.json`에 아래 rewrite 설정을 넣어, 모든 경로 요청을 `index.html`로 보내 React Router가 주소를 해석하게 했습니다.

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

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

보호 라우트 흐름 예시: 로그인하지 않은 채 `/items/new`로 들어가면 라우터가 `ProtectedRoute`를 먼저 그리고, 전역 사용자 상태가 비어 있어 `/login`으로 보내면서 원래 주소(`/items/new`)를 기억합니다. 로그인에 성공하면 전역 사용자 상태가 바뀌고, 기억해 둔 `/items/new`로 돌아가 등록 폼이 그려집니다.

대표 라우트별 렌더 흐름:

| 주소 | 그려지는 페이지 | 상태 변화 |
| --- | --- | --- |
| `/` | `HomePage` | `useItems` 조회 → 로딩 → 통계·최근 기록 |
| `/items` | `ItemsPage` | `useItems(category)` → 필터·검색 상태에 따라 목록 변경 |
| `/items/new` | `ItemNewPage` | 폼 입력 state → 미리보기, 저장 성공 → 상세로 이동 |
| `/items/:id` | `ItemDetailPage` | `useItemDetail(id)` → 로딩 → 상세, 삭제 시 목록으로 이동 |
| `/items/:id/edit` | `ItemEditPage` | 기존 기록 조회 → 폼에 채움 → 저장 → 상세로 이동 |
| `/login` | `LoginPage` | 로그인 성공 → 전역 사용자 상태 변경 → 원래 페이지로 이동 |
| 없는 주소 | `NotFoundPage` | 안내 화면 표시 |

## 컴포넌트 목록

`src/components` 아래 재사용 컴포넌트입니다. 각각 prop으로 동작이나 표시가 달라집니다. 분할 기준은 네 가지입니다. 상태 표시(로딩/에러/빈 화면), 레이아웃(공통 틀·보호), 입력(폼 부품), 표시(카드·목록·이름표)입니다. 페이지마다 따로 만들지 않고 이 부품들을 조합합니다.

- 상태 표시: `Loading`, `ErrorState`, `EmptyState` — 홈·목록·상세·수정 페이지가 공통으로 씁니다. 판단 기준: "데이터 상태에 따라 바뀌는 화면"이면 상태 표시 부품으로 분리합니다.
- 레이아웃: `Layout`(헤더/네비게이션/알림), `ProtectedRoute`(로그인 보호), `SetupGuide`(환경변수 안내), `Modal`(삭제 확인 창). 판단 기준: "모든 페이지에 공통인 틀·규칙"이면 레이아웃으로 분리합니다.
- 입력: `Button`, `Input`, `Textarea`, `Select`, `ItemForm`(등록/수정 공용 폼). 판단 기준: "사용자가 값을 넣는 부품"이면 입력으로 분리하고, 등록·수정이 같은 폼을 공유합니다.
- 표시: `Card`(기록 한 건), `ItemList`(카드 목록), `Badge`(카테고리/기분 이름표). 판단 기준: "데이터를 보여주기만 하는 부품"이면 표시로 분리합니다.

분할 기준과 컴포넌트 1:1 대응:

| 분할 기준 | 판단 질문 | 컴포넌트 |
| --- | --- | --- |
| 상태 표시 | 데이터 상태(로딩/실패/빈)에 따라 바뀌는 화면인가 | `Loading`, `ErrorState`, `EmptyState` |
| 레이아웃 | 모든 페이지에 공통인 틀·규칙인가 | `Layout`, `ProtectedRoute`, `SetupGuide`, `Modal` |
| 입력 | 사용자가 값을 넣는 부품인가 | `Button`, `Input`, `Textarea`, `Select`, `ItemForm` |
| 표시 | 데이터를 보여주기만 하는 부품인가 | `Card`, `ItemList`, `Badge` |

페이지별 재사용 표 (어느 페이지가 어떤 공통 컴포넌트를 쓰는지):

| 페이지 | 쓰는 공통 컴포넌트 |
| --- | --- |
| 홈 `/` | `Loading`, `ErrorState`, `EmptyState`, `ItemList` |
| 목록 `/items` | `Loading`, `ErrorState`, `EmptyState`, `ItemList` |
| 상세 `/items/:id` | `Loading`, `ErrorState`, `Badge`, `Button`, `Modal` |
| 등록 `/items/new` | `ItemForm` |
| 수정 `/items/:id/edit` | `Loading`, `ErrorState`, `ItemForm` |
| 로그인 `/login` | `Input`, `Button` |
| 프로필 `/profile` | `Button` |
| 모든 페이지 | `Layout`(헤더/네비게이션), 환경변수 없을 때 `SetupGuide` |

props와 state의 차이: props는 부모가 자식에게 전달하는 값이라 자식이 바꿀 수 없고, state는 컴포넌트 내부에 보관하는 값이라 스스로 바꿀 수 있습니다. 예를 들어 `ItemForm`은 초기값과 제출 함수(onSubmit)를 props로 받고, 입력 중인 값은 내부 state로 들고 있습니다. 부모→자식 흐름으로 보면, 부모 페이지가 "무엇을 저장할지"를 props로 내려주고, 자식 폼은 입력 state를 스스로 바꾸다가 제출 때 부모 함수를 불러 값을 올려보냅니다.

## 상태 설계 설명

- 폼 상태: `ItemForm`이 controlled input으로 입력값을 상태에 들고 있어, 입력할 때마다 미리보기와 검증이 바로 반영됩니다.
- 데이터 상태: 커스텀 훅 `useItems`(목록), `useItemDetail`(상세)이 데이터, 로딩, 에러 상태를 함께 관리합니다. 조회 로직을 훅으로 분리한 이유는, 페이지가 "어떻게 불러오는지"를 몰라도 "불러온 결과와 상태"만 받아 화면을 그릴 수 있게 하기 위해서입니다. 홈과 목록이 같은 `useItems`를 재사용합니다. 예를 들어 나중에 Supabase 대신 다른 서버로 바꿔도 훅 내부만 고치면 되고, `{ items, loading, error }`를 받아 그리는 페이지는 한 줄도 바꿀 필요가 없습니다.

| 훅 | 맡는 일 | 받는 값 | 돌려주는 값 | 쓰는 페이지 |
| --- | --- | --- | --- | --- |
| `useItems` | 목록 조회 (카테고리 조건) | `category` | `items`, `loading`, `error`, `refetch` | 홈, 목록 |
| `useItemDetail` | 한 건 조회 | `id` | `item`, `loading`, `error`, `refetch` | 상세, 수정 |

- `useEffect` 갱신 조건: 훅 안의 `useEffect`는 페이지가 처음 나타날 때(마운트) 한 번 실행되고, 의존성이 바뀔 때 다시 실행되어 데이터를 새로 불러옵니다. 사례 1: 목록에서 카테고리를 "전체 → 호흡"으로 바꾸면 `category`가 바뀌어 `useItems`가 호흡 기록만 다시 조회합니다. 사례 2: 상세 주소가 `/items/abc`에서 `/items/xyz`로 바뀌면 `id`가 바뀌어 `useItemDetail`이 xyz 기록을 새로 불러옵니다.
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

상태별 화면 전환 순서는 한 줄로 이렇습니다: 조회 시작 → 로딩(`Loading`) → 성공하면 목록/상세, 데이터가 0건이면 빈 상태(`EmptyState`), 실패하면 에러(`ErrorState`)에서 다시 시도로 로딩으로 돌아갑니다.

- 이벤트 → 상태 → 렌더링 흐름
  1. 카테고리 필터 클릭 → category 상태 변경 → Supabase 재조회 → 목록 변경
  2. 폼 입력 → values 상태 변경 → 미리보기 카드 즉시 변경
  3. 저장 성공 → toast 상태 추가 → 화면 아래 알림 표시
  4. 테마 토글 클릭 → theme 상태 변경 → 전체 화면 색 변경 + localStorage 저장
  5. 검색어 입력 → search 상태 변경 → useMemo로 걸러진 목록만 표시
  6. 삭제 확인 클릭 → Supabase 삭제 → 목록 페이지로 이동 → 다시 조회된 목록 표시

  코드로 보면 순서는 "이벤트 → state 변경 → 다시 그리기(render)"입니다.

  ```jsx
  // 1) 이벤트: 카테고리 버튼 클릭
  <button onClick={() => setCategory('호흡')}>호흡</button>
  // 2) state 변경: category가 '호흡'으로 바뀌면 useItems가 다시 조회
  const { items, loading, error } = useItems(category);
  // 3) render: 상태에 따라 화면이 자동으로 바뀜
  {loading && <Loading />}
  {!loading && !error && <ItemList items={items} />}
  ```

  ```jsx
  // 폼 입력도 같은 순서: 입력 이벤트 → values state 변경 → 미리보기 다시 그리기
  <Input value={values.title} onChange={handleChange} />
  <h3>{values.title || '제목이 여기에 보여요'}</h3> {/* 입력할 때마다 미리보기가 즉시 바뀜 */}
  ```

- 폼 UX: 필수값 검증과 필드 근처 에러 문구, 제출 중 버튼 비활성화와 스피너, 요청 실패 시 화면에 실패 메시지 표시. 성공/실패 흐름을 정리하면 이렇습니다. 제출 중에는 버튼이 비활성화되어 같은 기록을 두 번 누르는 중복 제출을 막고, 성공하면 폼에 머물지 않고 상세 페이지로 이동해 재입력을 방지하면서 toast 알림이 뜹니다. 실패하면 입력값을 지우지 않은 채 폼 위에 실패 메시지가 남아, 고쳐서 다시 시도할 수 있습니다.

## 보너스 구현 설명

1. **전역 상태 Context** — `src/context/AppContext.jsx`가 로그인 사용자, 테마, 알림(toast)을 전역으로 관리합니다. 어느 페이지에서든 `useAppContext()`로 꺼내 씁니다.
2. **성능 최적화** — 통계와 검색 필터에 `useMemo`, 이벤트 핸들러에 `useCallback`, `Card`/`ItemList`/`Badge`/`Button`에 `React.memo`를 적용해 불필요한 다시 그리기를 줄였습니다.
3. **Supabase Auth + 보호 라우트** — 이메일 로그인/회원가입을 구현했고, 등록(`/items/new`), 수정(`/items/:id/edit`), 프로필(`/profile`)은 `ProtectedRoute`가 로그인하지 않은 사용자를 로그인 페이지로 보냅니다. 로그인 후에는 원래 가려던 페이지로 돌아갑니다.

## 폴더 구조

| 폴더 | 책임 | 대표 파일 |
| --- | --- | --- |
| `src/pages/` | 라우트별 화면 하나씩, 부품을 조합해 화면 완성 | `HomePage`, `ItemsPage`, `ItemDetailPage`, `ItemNewPage`, `ItemEditPage`, `LoginPage`, `ProfilePage`, `NotFoundPage` |
| `src/components/` | 여러 페이지가 함께 쓰는 재사용 부품 | `Button`, `Input`, `Card`, `ItemList`, `ItemForm`, `Loading`, `ErrorState`, `EmptyState`, `Layout`, `Modal`, `Badge`, `ProtectedRoute` |
| `src/hooks/` | 데이터 불러오기와 로딩/에러 상태 관리 | `useItems.js`, `useItemDetail.js` |
| `src/lib/` | 외부 서비스 연결과 상수 | `supabaseClient.js`, `constants.js`(카테고리·기분·날짜 포맷) |
| `src/context/` | 앱 전체가 공유하는 전역 상태 | `AppContext.jsx`(사용자·테마·알림) |

이렇게 나눈 이유: 화면(pages), 부품(components), 데이터 불러오기(hooks)의 역할을 분리하면, 고칠 곳을 찾기 쉽고 같은 부품을 여러 화면에서 재사용할 수 있습니다.

폴더 책임을 한 줄 도식으로 압축하면 이렇습니다.

```text
주소(URL) → pages(화면) ─┬─ components(부품 조합)
                         ├─ hooks(데이터·로딩·에러) → lib(Supabase 연결)
                         └─ context(사용자·테마·알림 전역 상태)
```
