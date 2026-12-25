# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md
@ui.md

기능, DB 스키마, API, 구현 단계의 기준 문서는 [PRD.md](PRD.md)다. 각 단계를 구현하기 전에 해당 부분을 읽는다.

## 구현 현황

- **완료**: Clerk 인증, Neon DB와 Drizzle 스키마, `/dashboard`의 카드 목록·카테고리 필터(`?category=<slug>`)·페이지 나누기(`?page=`, 9개씩). 조회·저장 함수는 `lib/db/queries.js`에 있다. `뉴스 가져오기` 버튼과 `POST /api/news/fetch`(최근 24시간 RSS 수집 → Claude 번역·요약·분류 → 저장). 카테고리 바의 `+ 카테고리 추가` 팝업과 `POST /api/categories`(입력 검사와 색상 자동 지정은 `lib/category.js`). 뉴스 카드의 `뉴스 저장` 버튼과 `POST /api/notion`(Notion API로 저장). 카테고리 바 오른쪽 끝의 키워드 검색(`?q=`, `components/news/SearchForm.js`). 번역 제목·요약과 원문 제목에서 대소문자 없이 찾고, 카테고리와 페이지 이동에서 검색어를 유지한다. 뉴스 카드 오른쪽 위의 X 버튼과 `DELETE /api/news/[id]`(확인 창을 거쳐 DB에서 지운 뒤 목록을 다시 불러온다). 카드 목록의 로딩 스켈레톤(`components/news/NewsGridSkeleton.js`). 처음 들어올 때는 `loading.js`가, 카테고리·검색어·페이지를 바꿀 때는 이 값을 `key`로 둔 `Suspense`가 보여 준다. 대시보드 레이아웃 맨 아래의 푸터(`components/layout/Footer.js`). 다크 모드: 헤더(대시보드)와 `/` 화면 오른쪽 위의 토글 버튼(`components/layout/ThemeToggle.js`)으로 전환한다.
- **미구현**: `lib/auth.js`, 그리고 `POST /api/news/fetch`, `POST /api/categories`, `POST /api/notion`, `DELETE /api/news/[id]`를 제외한 API(카테고리 수정·삭제 포함). 아래에서 이들을 설명하는 부분은 앞으로 만들 설계다.
- **미번역 기사**: Claude를 붙이기 전에 수집한 기사와 처리에 실패한 기사는 `translated_summary`에 영어 원문 요약이 들어 있고 `category_id`는 null이다. 사용자 결정에 따라 다시 처리하지 않는다. 번역 여부는 `translated_title`이 null인지로 판단한다.
- 단계를 마칠 때마다 이 항목을 갱신한다.

## 커스텀 슬래시 명령어

### `/news-workflow [브랜치명]`

새 기능 개발 시 브랜치 생성부터 main 병합까지 전체 흐름을 안내하는 명령어.
정의 파일: `.claude/commands/news-workflow.md`

```
/news-workflow keyword-filter   # 브랜치명 직접 지정
/news-workflow                  # 생략 시 기능 설명을 입력받아 이름 자동 제안
```

실행 순서:
1. 현재 브랜치 확인 → main이 아니면 경고 후 이동 여부 질문
2. 브랜치 생성 (`$ARGUMENTS` 또는 대화로 이름 결정)
3. 기술 스택·컨벤션 리마인드 후 개발 시작 안내
4. "완료" 또는 "done" 입력 시 → 변경 파일 확인 + 커밋 메시지 자동 제안 → 사용자 확인 후 커밋 + main 병합
5. 작업 요약 출력

- `.env.local`처럼 비밀값이 든 파일은 커밋에서 뺀다.
- 원격 저장소 push와 작업 브랜치 삭제는 하지 않는다. 사용자가 요청할 때만 한다.

---

## 개발 명령어

```bash
npm run dev      # 개발 서버 시작
npm run build    # 프로덕션 빌드
npm run lint     # ESLint 실행
npx eslint app/page.js        # 파일 하나만 검사
node scripts/seedCategories.js  # 기본 카테고리 7개만 저장
node scripts/seedSample.js    # 기본 카테고리 7개와 예제 기사 5건 저장
```

- 테스트 프레임워크는 없다.
- Node는 nvm(v24.22.0)으로 관리한다. `node`를 찾지 못하면 `$HOME/.nvm/versions/node/v24.22.0/bin`을 `PATH` 앞에 추가한다.

## 코드 컨벤션

- JavaScript만 사용 (TypeScript 사용 안 함)
- 카멜 케이스, 2칸 들여쓰기, 한글 주석
- Tailwind CSS. 라이트·다크 모드를 지원하며, 색상 클래스를 쓸 때 `dark:` 변형도 함께 적는다 (색상 대응은 `ui.md`)
- `src/` 디렉토리 없음, `@/*`는 프로젝트 루트

### DB 마이그레이션 (Drizzle)

```bash
npx drizzle-kit generate   # 마이그레이션 파일 생성
npx drizzle-kit migrate    # 마이그레이션 실행
npx drizzle-kit studio     # DB 브라우저 실행
```

## 아키텍처

**Next.js 15 App Router** 기반 AI 뉴스 수집 웹앱. 해외 AI 뉴스를 RSS로 수집하고 Claude API로 한국어 번역/요약 후 카드 형태로 표시.

### 라우트 그룹 구조

- `app/(auth)/` — Clerk 로그인/회원가입 페이지 (인증 불필요)
- `app/(main)/` — 대시보드 레이아웃 (Clerk 인증 필요, `middleware.js`가 `/dashboard` 보호)
- `app/api/` — REST API 엔드포인트

### 데이터 흐름

1. `POST /api/news/fetch` → `lib/rss/parser.js`로 RSS 피드 2개를 병렬 수집 → `filterNewArticles()`로 저장된 기사 제외 → `lib/claude/processor.js`로 번역/요약/카테고리 분류 → Neon DB 저장
2. `GET /api/news` → DB에서 기사 조회 (카테고리 필터, 페이지네이션)
3. `POST /api/notion` → `lib/notion/client.js`로 Notion 데이터베이스에 저장

### 핵심 라이브러리 위치

| 역할 | 파일 |
|------|------|
| DB 연결 | `lib/db/index.js` |
| DB 스키마 | `lib/db/schema.js` (`categories`, `articles` 테이블) |
| RSS 파싱 | `lib/rss/parser.js` |
| Claude 처리 | `lib/claude/processor.js` |
| Notion 저장 | `lib/notion/client.js` |

### 중복 수집 방지

기사 URL(`articles.source_url`)을 기준으로 막는다. 저장 전에 `utm_*`와 `#` 뒷부분을 제거하며, `source_url`과 `guid`에 unique 제약이 있어 겹치는 기사는 `onConflictDoNothing()`으로 건너뛴다.

## 환경변수 (.env.local)

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/dashboard
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/dashboard
DATABASE_URL=
ANTHROPIC_API_KEY=
NOTION_API_KEY=       # Notion 연결(connection)의 API token (ntn_...)
NOTION_DATABASE_ID=
ADMIN_USER_IDS=       # 쓰기 API를 허용할 Clerk userId (쉼표로 여러 개). 미설정 시 관리자 전용 요청이 모두 403
```

### 권한 모델

읽기 API(`GET /api/news`, `/api/news/count`, `/api/categories`)와 `POST /api/news/fetch`, `POST /api/categories`, `POST /api/notion`, `DELETE /api/news/[id]`는 로그인만 요구 (뉴스 가져오기, 카테고리 추가, Notion 저장, 뉴스 삭제는 사용자 결정에 따라 누구나 실행).
나머지 쓰기 API(`POST /api/news/process`, `PUT`·`DELETE /api/categories/[id]`)는
`lib/auth.js`의 `requireAdmin()`으로 `ADMIN_USER_IDS`에 포함된 userId만 허용.

## 주의사항

### 인증 (Clerk)

- 로그인과 회원가입은 `/`에서 자동으로 열리는 모달 하나(`components/auth/LoginModal.js`)로 처리한다. 사용자 결정에 따라 PRD의 별도 로그인/회원가입 페이지를 대신한다.
- `app/(auth)/sign-in/[[...sign-in]]`은 지우지 않는다. Google 인증 후 Clerk가 `/sign-in#/sso-callback`으로 돌아오며, 이 페이지의 `<SignIn>`이 있어야 로그인과 첫 가입이 끝난다. 없으면 신규 Google 사용자에게 "Account not found"가 표시된다.
- `middleware.js`는 `/`와 `/sign-in`만 공개한다. 비로그인 상태의 페이지 요청은 `/`로 보내고 `/api/*` 요청에는 401 JSON을 응답한다. 로그인한 사용자가 `/`에 오면 `/dashboard`로 보낸다. 페이지와 API에서도 `auth()`를 직접 확인한다.
- PRD의 `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL`, `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL`은 설치된 Clerk 버전이 읽지 않는다. 위의 `FALLBACK_REDIRECT_URL` 변수를 쓴다. `NEXT_PUBLIC_CLERK_SIGN_UP_URL`은 설정하지 않는다 (회원가입이 `/sign-in`에 합쳐져 있다).
- Clerk 7에는 `SignedIn`, `SignedOut`, `Protect`가 없다. `Show` 또는 `auth()`를 쓴다.
- `@clerk/nextjs`는 일반 Node에서 직접 import할 수 없다. `next build`나 `next dev`로 확인한다.

### 데이터베이스

- `DATABASE_URL`은 Neon 프로젝트 `ai-news`의 유일한 브랜치인 `production`을 가리킨다. 로컬에서 실행한 마이그레이션, 시드, 삭제가 운영 DB에 바로 반영된다.
- 스키마는 `npx drizzle-kit generate --name <변경명>`과 `migrate`로 바꾸고 `drizzle/`도 커밋한다. `drizzle-kit push`는 마이그레이션 기록을 남기지 않으므로 쓰지 않는다.
- `lib/db/index.js`는 서버 전용이며 import 시점에 `DATABASE_URL`을 확인한다. 스크립트는 `scripts/seedSample.js`처럼 `.env.local`을 먼저 읽고 동적으로 import한다. `drizzle.config.js`도 `dotenv`로 직접 읽는다.
- 예제 기사는 가상의 내용이며 `guid`가 `sample-`로 시작한다. 실제 뉴스를 수집하기 전에 `DELETE FROM articles WHERE guid LIKE 'sample-%'`로 지운다.

### 뉴스 수집과 카테고리

- RSS 피드 하나가 실패해도 나머지는 계속 처리한다.
- DB에 이미 있는 기사(`source_url` 기준)는 Claude를 호출하기 **전에** 제외한다. 저장할 때 unique 제약으로만 막으면 API 비용이 중복으로 든다.
- Claude 처리는 기사마다 요청 한 번으로 하고 5개씩 병렬로 한다. 모델은 사용자가 고른 `claude-haiku-5-5`다.
- 일부 기사만 실패하면 영어로 저장하고, API 오류로 모두 실패하면 아무것도 저장하지 않고 502를 응답한다.
- 요약에는 RSS 내용만 쓴다. 두 사이트의 robots.txt가 AI 봇의 기사 페이지 수집을 막고 있어 페이지 본문은 가져오지 않는다.
- 뉴스를 삭제하면 행이 지워지므로, 최근 24시간 안의 기사는 다음 `뉴스 가져오기`에서 다시 수집된다.
- 카테고리는 DB에 있는 것 중에서 고르고, 맞는 것이 없으면 `기타`로 분류한다.
- 카테고리는 사용자가 바꾸는 데이터이므로 프롬프트나 UI에 목록을 고정하지 않는다. 카테고리를 삭제하면 기사는 미분류로 남는다 (`category_id`는 nullable, `ON DELETE SET NULL`).
- RSS 피드는 TechCrunch AI와 The Verge AI 2개이며 `lib/rss/parser.js`의 `FEEDS`에서 관리한다.
- TechCrunch는 `rss-parser`의 `parseURL()`과 Node 기본 User-Agent에 403을 응답한다. User-Agent를 지정한 `fetch`로 받고 `parseString()`으로 해석한다.

### 다크 모드

- `app/globals.css`의 `@custom-variant dark`로 `<html>`의 `dark` 클래스가 있을 때 `dark:` 변형이 적용된다. 운영체제 설정(`prefers-color-scheme`)은 처음 방문해 선택이 없을 때만 따른다.
- 선택은 `localStorage`의 `theme` 키(`dark`/`light`)에 저장한다. `app/layout.js`의 `<head>`에서 `lib/theme.js`의 스크립트가 화면을 그리기 전에 클래스를 붙여 깜박임을 막는다. 그래서 `<html>`에 `suppressHydrationWarning`이 있다.
- 토글 버튼은 상태 없이 `dark:` 클래스로 아이콘과 문구를 고른다. 서버와 첫 화면이 어긋나지 않도록 테마를 React 상태로 옮기지 않는다.
- Clerk 컴포넌트 색은 `ClerkProvider`의 `appearance.variables`에 `globals.css`의 `--clerk-*` 변수를 넘겨 맞춘다.

### Notion 저장

- 사용자 결정에 따라 MCP 서버가 아니라 Notion API(`@notionhq/client`)를 쓴다. Claude Code에 설치한 `notion` MCP 서버는 앱과 관계없다.
- 모든 사용자의 저장은 `NOTION_DATABASE_ID`의 데이터베이스 하나로 모인다. 칼럼은 제목(title), 요약(rich_text), 출처(url, 원문 주소), 카테고리(select), 날짜(date)이며 이름이나 유형을 바꾸면 저장이 실패한다.
- `articles.notion_page_id`에 값이 있으면 저장된 기사다. Notion에서 페이지를 지워도 이 값은 남으므로 앱에는 계속 `저장됨`으로 표시된다.
- 같은 기사를 동시에 저장하지 않도록 `notion_saving_at`으로 2분 동안 선점한다. Notion 요청의 제한 시간과 재시도를 늘릴 때는 이 시간 안에 끝나는지 확인한다.

### 버전

- PRD에 따라 Next.js 15를 유지한다. `npm audit fix --force`는 Next.js를 16으로 올리고 `drizzle-kit`을 낮추므로 실행하지 않는다. 알려진 audit 경고는 Next.js에 포함된 `postcss`와 `drizzle-kit`의 `esbuild`에서 나온다.
- `@clerk/nextjs` 7에는 React `~19.1.4`(19.1 안에서 그 이상)가 필요하다. 19.1.0으로 되돌리지 않는다.
