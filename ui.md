# AI 뉴스 수집기 — UI 가이드

## 디자인 원칙

- **깔끔함**: 불필요한 장식 없이 콘텐츠 중심
- **가독성**: 충분한 여백, 명확한 계층 구조
- **일관성**: 색상·간격·타이포그래피 규칙을 전체에 동일하게 적용

---

## 색상 팔레트

| 역할 | 클래스 | 값 |
|------|--------|----|
| 배경 (페이지) | `bg-gray-50` | `#F9FAFB` |
| 배경 (카드) | `bg-white` | `#FFFFFF` |
| 텍스트 (제목) | `text-gray-900` | `#111827` |
| 텍스트 (본문) | `text-gray-600` | `#4B5563` |
| 텍스트 (카드 보조 정보) | `text-gray-500` | `#6B7280` |
| 텍스트 (보조) | `text-gray-400` | `#9CA3AF` |
| 주 색상 | `bg-blue-600` / `text-blue-600` | `#2563EB` |
| 주 색상 (hover) | `hover:bg-blue-700` | `#1D4ED8` |
| 경계선 | `border-gray-200` | `#E5E7EB` |

### 다크 모드

헤더 오른쪽 위의 토글 버튼으로 전환하며, 모든 색상 클래스에 `dark:` 변형을 함께 적습니다.

| 라이트 | 다크 |
|--------|------|
| 페이지 배경 `bg-gray-50` | `#030712` (gray-950, `globals.css` 변수) |
| 카드·사이드바·헤더 `bg-white` | `dark:bg-gray-900` |
| 입력란 `bg-white` | `dark:bg-gray-800` 또는 `dark:bg-gray-900` |
| `text-gray-900` | `dark:text-gray-100` |
| `text-gray-600` / `text-gray-700` | `dark:text-gray-300` |
| `text-gray-500` | `dark:text-gray-400` |
| `text-gray-400` | `dark:text-gray-500` |
| `border-gray-200` | `dark:border-gray-800` (입력란은 `dark:border-gray-700`) |
| `hover:bg-gray-50` / `hover:bg-gray-100` | `dark:hover:bg-gray-800` |
| `bg-blue-50 text-blue-600` | `dark:bg-blue-500/15 dark:text-blue-400` |
| `text-blue-600` (링크) | `dark:text-blue-400` |
| `text-red-600` | `dark:text-red-400` |
| 스켈레톤 `bg-gray-200` / `bg-gray-100` | `dark:bg-gray-800` / `dark:bg-gray-800/60` |

주 색상 버튼(`bg-blue-600`)은 두 모드에서 같습니다. 선택된 카테고리 탭은 `dark:ring-offset-gray-950`으로 ring 간격을 배경색에 맞춥니다.

카테고리 태그 색상은 DB `categories.color` 컬럼에 저장된 HEX 값(`#RRGGBB`)을 인라인 스타일로 적용합니다. 뉴스 카드에서는 밝은 색도 읽기 어렵지 않도록 글자 대신 점에만 적용합니다.

---

## 타이포그래피

| 용도 | 클래스 |
|------|--------|
| 페이지 제목 | `text-2xl font-bold text-gray-900` |
| 카드 제목 | `text-lg font-bold text-gray-900 leading-snug tracking-tight` (썸네일이 없으면 `text-xl`) |
| 카드 본문 | `text-[15px] text-gray-600 leading-relaxed` (썸네일이 없으면 `text-base`) |
| 태그·레이블 | `text-xs font-medium` |
| 카드 출처 | `text-xs font-semibold text-gray-700` |
| 카드 날짜 | `text-xs text-gray-500 tabular-nums` |

카드의 한글은 단어 중간에서 줄이 바뀌지 않도록 `break-keep break-words`를 함께 씁니다.

폰트: Geist Sans (기본), Geist Mono (코드)

---

## 레이아웃

```
┌─────────────────────────────────────────────┐
│  사이드바 (좌)  │  메인 콘텐츠 영역 (우)      │
│  w-64           │  flex-1                     │
│  bg-white       │  bg-gray-50                 │
│  border-r       │  p-6 또는 p-8               │
└─────────────────────────────────────────────┘
```

- 최대 너비: `max-w-7xl mx-auto`
- 반응형: 모바일은 사이드바 숨김, 태블릿 이상(`md:`)에서 사이드바 표시

---

## 컴포넌트

### 1. 사이드바

```
bg-white border-r border-gray-200 w-64 h-screen sticky top-0
```

- 상단: 앱 로고 + 이름 `AI 뉴스 수집기`
- 메뉴 항목: `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm`
  - 활성: `bg-blue-50 text-blue-600 font-medium`
  - 비활성: `text-gray-600 hover:bg-gray-100`
- 하단: 사용자 프로필 (Clerk UserButton). 푸터와 경계선이 이어지도록 둘 다 `h-16`으로 맞춤

---

### 1-1. 헤더

메인 콘텐츠 맨 위(사이드바 오른쪽)에 둡니다. `h-16 border-b border-gray-200 bg-white`.

- 오른쪽 위: 테마 토글 버튼(`components/layout/ThemeToggle.js`, `size-9 rounded-lg text-gray-500 hover:bg-gray-100`). 라이트 모드에서는 달, 다크 모드에서는 해 아이콘을 표시합니다.
- 모바일에서만 왼쪽에 앱 이름, 오른쪽에 사용자 버튼과 로그아웃 버튼을 함께 표시합니다.
- 로그인 전 화면(`/`)에는 헤더가 없어 토글 버튼을 `fixed right-4 top-4`에 둡니다.

---

### 2. 카테고리 바

뉴스 카드 목록 바로 위에 위치합니다.

```
flex items-center gap-2 flex-wrap mb-6
```

#### 카테고리 탭 (개별)

```html
<button
  class="px-4 py-1.5 rounded-full text-sm font-medium transition-colors"
  style="background-color: {color}20; color: {color}"
>
  카테고리 이름
</button>
```

- 선택된 탭: `ring-2 ring-offset-1` + 해당 카테고리 색상의 ring
- 전체 탭 (기본): `bg-gray-100 text-gray-700 hover:bg-gray-200`

#### 카테고리 추가 버튼

카테고리 목록 끝에 위치합니다.

```html
<button
  class="flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium
         text-gray-400 border border-dashed border-gray-300
         hover:text-blue-600 hover:border-blue-400 transition-colors"
>
  <svg><!-- + 아이콘 --></svg>
  카테고리 추가
</button>
```

---

### 3. 뉴스 카드

카드 목록은 그리드로 배치합니다.

```
grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5
```

#### 카드 구조

```
┌──────────────────────────────┐
│  [썸네일 이미지 - 선택]    (X) │  aspect-5/2 object-cover
├──────────────────────────────┤
│  ● 카테고리                   │  text-xs font-medium text-gray-700
│  제목 (최대 3줄)              │  text-lg font-bold
│  출처  날짜                   │  text-xs
│                              │
│  요약 (3줄, 썸네일 없으면 7줄) │  text-[15px] text-gray-600
│                              │
│  원문 보기 ↗      [뉴스 저장]  │  하단 액션
└──────────────────────────────┘
```

구현은 `components/news/NewsCard.js`를 기준으로 합니다.

- **카드**: `group relative flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white`, 본문은 `p-5 pb-3.5`. 평소에는 그림자를 두지 않습니다.
- **썸네일이 없는 카드**: 빈자리가 크게 남지 않도록 제목(`text-xl`)과 요약(`text-base`, 7줄)을 키웁니다. 이미지를 불러오지 못한 경우에도 적용되도록 `group-has-[img]:`로 구분합니다.
- **카테고리**: 색상 점(`size-2 rounded-full`)과 회색 글자로 표시합니다. 미분류는 `bg-gray-400` 점을 씁니다.
- **원문 링크**: 제목이 링크이며 `after:absolute after:inset-0`으로 카드 전체를 누를 수 있게 합니다. `원문 보기`는 화면에만 보이는 안내이고, 저장·삭제 버튼은 `z-10`으로 링크 위에 둡니다.
- **hover**: 테두리가 `border-gray-300`으로 진해지고 옅은 그림자가 생기며, 제목이 `text-blue-700`으로 바뀌고 화살표가 살짝 움직입니다(200ms). 카드 자체는 움직이지 않으며 `motion-reduce:`에서는 전환 효과를 끕니다.
- **키보드 포커스**: 카드 안쪽에 `ring-2 ring-blue-600`을 표시합니다.

삭제 버튼: 카드 오른쪽 위에 X 아이콘 버튼(`absolute right-2 top-2 size-7 rounded-full bg-white/90 text-gray-500 shadow-sm ring-1 ring-gray-200 hover:text-gray-900`)을 둡니다. 마우스를 쓰는 기기에서는 카드에 올리거나 포커스가 있을 때만 나타나고, 터치 기기에서는 항상 보입니다. 썸네일이 없으면 카테고리 줄에 `pr-8`을 줘 겹치지 않게 합니다. 누르면 확인 창을 띄우고, 지우는 동안 `disabled` 처리하며, 실패하면 버튼 아래에 `text-xs text-red-600` 안내 문구를 표시합니다.

저장 버튼: 책갈피 아이콘과 글자로 표시하고 저장되면 아이콘을 채웁니다. `뉴스 저장` → `저장 중...` → `저장됨` 순서로 바뀌며, 저장 중이거나 저장된 뒤에는 `disabled` 처리합니다. 실패하면 버튼 아래에 `text-xs text-red-600`으로 안내 문구를 표시합니다.

---

#### 로딩 상태

카드 목록을 불러오는 동안 같은 그리드에 스켈레톤 카드 9개(`components/news/NewsGridSkeleton.js`)를 표시합니다. 카드와 같은 테두리에 카테고리, 제목 2줄, 출처, 요약 5줄, 하단 줄 자리를 `bg-gray-200`/`bg-gray-100` 막대와 `animate-pulse`로 보여 줍니다. 대시보드에 처음 들어올 때와 카테고리·검색어·페이지를 바꿀 때 모두 나타나며, 화면 읽기 프로그램에는 `뉴스를 불러오는 중입니다.`를 알립니다.

---

#### 페이지 번호

카드 그리드 아래 가운데에 배치합니다. 한 페이지에 카드 9개를 표시하고, 한 페이지뿐이면 숨깁니다.

- 형태: `처음 이전 1 ... 48 49 [50] 51 52 ... 100 다음 끝`
- 첫 페이지, 마지막 페이지, 현재 페이지 앞뒤 2개씩을 표시하고 번호가 이어지지 않는 자리에만 `...`를 넣음
- 1페이지에서는 `처음`·`이전`, 마지막 페이지에서는 `다음`·`끝`을 비활성화
- 기본: `bg-white border-gray-200 text-gray-600 hover:bg-gray-50`
- 현재 페이지: `bg-blue-600 border-blue-600 text-white`

---

### 4. 뉴스 가져오기 버튼

페이지 제목 우측에 배치합니다.

```html
<button
  class="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
         bg-blue-600 text-white hover:bg-blue-700 transition-colors
         disabled:opacity-50 disabled:cursor-not-allowed"
>
  뉴스 가져오기
</button>
```

로딩 중: 텍스트를 `가져오는 중...`으로 변경 + `disabled` 처리

---

### 4-1. 키워드 검색창

카테고리 바와 같은 줄의 오른쪽 끝에 배치합니다. 둘을 `mb-6 flex flex-wrap items-center gap-x-4 gap-y-3`로 감싸고 검색창에 `ml-auto`를 주며, 폭이 좁으면 다음 줄 오른쪽으로 내려갑니다. `검색` 버튼이나 Enter로 제출하며 검색어는 주소(`?q=`)에 담습니다.

```
form: ml-auto flex items-center gap-2
입력: w-48 sm:w-64 px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white
      focus:outline-none focus:ring-2 focus:ring-blue-500
검색 버튼: px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700
```

- 검색어가 있을 때만 버튼 오른쪽에 `검색어 지우기` 링크(`text-sm text-gray-400 hover:text-gray-600`)를 표시
- 결과가 없으면 빈 상태에 `'검색어'에 대한 검색 결과가 없습니다.`를 표시

---

### 5. 빈 상태 (Empty State)

뉴스가 없을 때 카드 그리드 자리에 표시합니다.

```html
<div class="flex flex-col items-center justify-center py-20 text-center">
  <div class="text-gray-300 text-5xl mb-4">📭</div>
  <p class="text-gray-500 text-sm">아직 수집된 뉴스가 없습니다.</p>
  <p class="text-gray-400 text-xs mt-1">위의 버튼을 눌러 뉴스를 가져오세요.</p>
</div>
```

---

### 6. 카테고리 추가 모달

카테고리 추가 버튼 클릭 시 표시되는 모달입니다.

```
배경 딤: fixed inset-0 bg-black/40 z-40
모달: bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm z-50
```

**입력 필드 공통 스타일:**
```
w-full px-3 py-2 text-sm rounded-lg border border-gray-200
focus:outline-none focus:ring-2 focus:ring-blue-500
```

**입력 항목:** 이름, 슬러그, 색상 순서로 배치합니다. 색상은 기존 카테고리와 구분되는 값을 자동으로 정해 작은 네모(`size-5 rounded border border-gray-200`)와 색상 코드(`font-mono text-sm text-gray-600`)로 보여 주며 수정할 수 없습니다.

모달 내 버튼:
- 취소: `px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50`
- 저장: `px-4 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700`

---

### 7. 푸터

메인 콘텐츠 영역 맨 아래(사이드바 오른쪽)에 배치합니다. 내용이 짧아도 화면 아래쪽에 붙습니다. 구현은 `components/layout/Footer.js`입니다.

```
flex h-16 items-center justify-center border-t border-gray-200 px-6 md:px-8 text-center text-xs text-gray-500
```

문구: `Copyright 2026 AI 뉴스 수집기. Powered by Claude.`

---

## 간격 규칙

| 용도 | 값 |
|------|----|
| 섹션 간 | `mb-6` / `gap-6` |
| 카드 그리드 간격 | `gap-5` |
| 카드 내부 패딩 | `p-5` (아래쪽은 `pb-3.5`) |
| 카테고리 바 하단 여백 | `mb-6` |
| 인라인 요소 간격 | `gap-2` |

---

## 반응형 중단점

| 중단점 | 설명 |
|--------|------|
| 기본 (모바일) | 카드 1열, 사이드바 숨김 |
| `sm:` (640px+) | 카드 2열 |
| `md:` (768px+) | 사이드바 표시, 카드 1열 (사이드바만큼 폭이 줄기 때문) |
| `lg:` (1024px+) | 카드 2열 |
| `xl:` (1280px+) | 카드 3열 |