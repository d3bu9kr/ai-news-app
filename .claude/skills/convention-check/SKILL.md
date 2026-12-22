---
name: convention-check
description: 커밋 전 변경된 코드를 검토한다. 코딩 컨벤션 준수 여부와 코드 품질을 점검한다.
disable-model-invocation: true
allowed-tools: Bash(git*)
---

# 커밋 전 코드 검토

커밋하기 전에 변경된 코드가 코딩 컨벤션을 지키는지, 품질에 문제가 없는지 검토한다.

## 참조 파일

- 검토 기준: [conventions.md](conventions.md)

## 진행 순서

### 1. 변경된 코드 가져오기

현재 브랜치에서 바뀐 코드를 모두 모은다.

```bash
git branch --show-current          # 현재 브랜치
git status --short                 # 변경·추가된 파일 목록
git diff main...HEAD               # main에서 갈라진 뒤 커밋한 변경 (main 브랜치면 생략)
git diff --cached                  # 스테이징한 변경
git diff                           # 스테이징하지 않은 변경
git ls-files --others --exclude-standard   # 새로 만든 파일
```

- 새로 만든 파일은 diff에 나오지 않으므로 `git diff --no-index /dev/null <파일>`로 내용을 본다.
- `.env.local` 같은 비밀값 파일, `package-lock.json`, `drizzle/`의 자동 생성 파일은 검토하지 않는다.
- 변경된 코드가 없으면 "검토할 변경 사항이 없습니다."라고 알리고 끝낸다.

### 2. 규칙별로 검토하기

[conventions.md](conventions.md)를 읽고, 변경된 줄을 기준으로 각 규칙을 `통과` 또는 `개선 필요`로 표시한다. 변경되지 않은 기존 코드는 판단에 넣지 않는다.

다음 형식의 표로 보여 준다.

| 구분 | 규칙 | 결과 | 위치 |
|------|------|------|------|
| 네이밍 | 변수명·함수명 카멜 케이스 | ✅ 통과 | |
| 코드 품질 | console.log 제거 | ⚠️ 개선 필요 | `app/api/news/fetch/route.js:42` |

- 위치는 `파일:줄번호`로 적는다.
- 해당하는 코드가 없는 규칙(예: DB 코드를 바꾸지 않았는데 try-catch 규칙)은 `통과`로 표시하고 위치 칸에 "해당 없음"이라고 적는다.

### 3. 개선 방법 안내하기

`개선 필요` 항목마다 아래를 알려 준다.

- 무엇이 규칙에 어긋나는지
- 현재 코드와 고친 코드 예시

```js
// 현재 코드
const max_count = 9;

// 고친 코드
const MAX_NEWS_COUNT = 9;
```

코드는 직접 고치지 않는다. 사용자가 요청할 때만 고친다.

### 4. 결과 정리하기

- 모든 항목이 `통과`라면 다음 문장을 출력한다.

  **커밋 준비가 완료되었습니다!**

- `개선 필요` 항목이 있으면 그 개수를 알리고, 고친 뒤 다시 `/convention-check`를 실행하라고 안내한다.
