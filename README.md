# AI 뉴스 수집기

해외 AI 뉴스를 RSS로 모아 Claude로 번역·요약·분류하고, 한국어 카드로 보여 주는 웹 애플리케이션입니다.

## 주요 기능

- **뉴스 가져오기**: 버튼을 누르면 TechCrunch AI와 The Verge AI에서 최근 24시간의 기사를 수집합니다. 이미 저장된 기사는 건너뜁니다.
- **번역·요약·분류**: Claude가 제목과 내용을 한국어로 옮기고, 등록된 카테고리 중 하나로 분류합니다. 요약에는 RSS에 담긴 내용만 사용합니다.
- **카테고리**: 카테고리별로 뉴스를 골라 보고, 새 카테고리를 추가할 수 있습니다.
- **Notion 저장**: 카드의 `뉴스 저장` 버튼으로 기사를 Notion 데이터베이스에 보관합니다.
- **로그인**: Clerk로 로그인한 사용자만 대시보드와 API를 사용할 수 있습니다.

## 기술 스택

| 구분 | 기술 |
|------|------|
| 프레임워크 | Next.js 15 (App Router), React 19 |
| 언어 | JavaScript |
| 스타일링 | Tailwind CSS 4 |
| 인증 | Clerk |
| 데이터베이스 | Neon (PostgreSQL), Drizzle ORM |
| AI 처리 | Claude API |
| 외부 저장 | Notion API |

## 시작하기

### 준비물

- Node.js (v24에서 개발했습니다)
- [Clerk](https://clerk.com), [Neon](https://neon.com), [Claude Platform](https://platform.claude.com) 계정
- [Notion](https://www.notion.com) 계정 (Notion 저장 기능을 쓸 때만 필요)

### 1. 설치

```bash
git clone https://github.com/d3bu9kr/ai-news-app.git
cd ai-news-app
npm install
```

### 2. 환경변수 설정

프로젝트 루트에 `.env.local` 파일을 만들고 값을 채웁니다. 이 파일은 Git에 올라가지 않습니다.

```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/dashboard
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/dashboard
DATABASE_URL=
ANTHROPIC_API_KEY=
NOTION_API_KEY=
NOTION_DATABASE_ID=
```

| 변수 | 설명 |
|------|------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Clerk API 키 |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` 등 경로 3개 | 로그인 경로와 로그인·가입 후 이동할 경로. 위의 값을 그대로 사용 |
| `DATABASE_URL` | Neon 데이터베이스 연결 문자열 |
| `ANTHROPIC_API_KEY` | Claude API 키. 뉴스를 가져올 때 사용량에 따라 요금이 발생 |
| `NOTION_API_KEY` | Notion 연결(connection)의 API 토큰 |
| `NOTION_DATABASE_ID` | 기사를 저장할 Notion 데이터베이스 ID |

### 3. 데이터베이스 준비

테이블을 만들고 기본 카테고리 7개를 저장합니다.

```bash
npx drizzle-kit migrate
node scripts/seedCategories.js
```

> **주의**: 두 명령은 `DATABASE_URL`이 가리키는 데이터베이스에 바로 반영됩니다. 운영 데이터베이스가 연결되어 있지 않은지 먼저 확인하세요.

### 4. 실행

```bash
npm run dev
```

<http://localhost:3000>에서 로그인한 뒤 `뉴스 가져오기` 버튼을 누르면 뉴스가 표시됩니다.

## Notion 저장 설정

1. Notion에서 연결(connection)을 만들고 API 토큰을 `NOTION_API_KEY`에 넣습니다.
2. 아래 칼럼이 있는 데이터베이스를 만듭니다. 이름이나 유형이 다르면 저장에 실패합니다.

   | 칼럼 | 유형 |
   |------|------|
   | 제목 | 제목 (title) |
   | 요약 | 텍스트 (rich_text) |
   | 출처 | URL (url) |
   | 카테고리 | 선택 (select) |
   | 날짜 | 날짜 (date) |

3. 데이터베이스에 1번의 연결을 추가하고, 데이터베이스 ID를 `NOTION_DATABASE_ID`에 넣습니다.

모든 사용자가 저장한 기사는 이 데이터베이스 하나에 모입니다.

## 명령어

| 명령어 | 설명 |
|--------|------|
| `npm run dev` | 개발 서버 시작 |
| `npm run build` | 프로덕션 빌드 |
| `npm run start` | 빌드한 앱 실행 |
| `npm run lint` | ESLint 검사 |
| `npx drizzle-kit generate --name <변경명>` | 스키마 변경으로 마이그레이션 파일 생성 |
| `npx drizzle-kit migrate` | 마이그레이션 실행 |
| `npx drizzle-kit studio` | 데이터베이스 브라우저 실행 |

## 프로젝트 구조

```
app/
├── (auth)/         # 로그인 페이지
├── (main)/         # 대시보드
└── api/            # API
components/         # 화면 컴포넌트
lib/
├── claude/         # 번역·요약·분류
├── db/             # DB 연결, 스키마, 조회·저장 함수
├── notion/         # Notion 저장
└── rss/            # RSS 수집
drizzle/            # 마이그레이션 파일
scripts/            # 초기 데이터 저장 스크립트
middleware.js       # 로그인 확인
```

수집할 RSS 피드는 [lib/rss/parser.js](lib/rss/parser.js)의 `FEEDS`에서 관리합니다.

## API

모든 API는 로그인이 필요합니다.

| 메서드 | 경로 | 설명 |
|--------|------|------|
| `POST` | `/api/news/fetch` | 최근 24시간의 뉴스를 수집·처리해 저장 |
| `POST` | `/api/categories` | 카테고리 추가 (`name`, `slug`, `color`) |
| `POST` | `/api/notion` | 기사를 Notion에 저장 (`articleId`) |

## 앞으로 할 일

- 카테고리 수정·삭제
- 기사 삭제
- 관리자 권한

## 관련 문서

- [PRD.md](PRD.md): 기능 요구사항과 설계
- [ui.md](ui.md): UI 가이드

## 사용한 플러그인

- Frontend Design: UI 디자인 품질 향상
- commit-commands: 깃 워크플로 자동화
