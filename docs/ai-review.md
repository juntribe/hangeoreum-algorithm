# 내 코드 개선 방향 보기 (AI)

채점을 모두 통과한 Python·Java 코드에 **잘한 점 1개, 가장 효과가 큰 개선 1개(줄 번호), 다시 확인할 테스트 1개**를 보여 줍니다.
사이트의 **모든 문제**에서 보입니다.

- `topics.js`가 문제의 태그·제목으로 주제(정렬 직접 구현, 다익스트라, 유니온 파인드, BFS, DP, 완전탐색, 그리디, 이분 탐색, 누적 합 등 23개)를 고릅니다. 주제마다 AI에게 줄 관찰 포인트(`focus`, `focusJava`), 그 주제에 어울리지 않는 제안을 막는 문장(`caution`, 예: 버블 정렬 문제에 내장 sort 권하지 않기, 다익스트라를 BFS로 바꾸라 하지 않기, 완전탐색 문제에 DP 권하지 않기), 대체 도전 문장, 3D 실험 링크가 있습니다.
- 프롬프트에는 문제 설명·입출력과 함께 단계·태그와 문제의 기준 시간 복잡도(`complexity.time`)가 자동으로 들어갑니다. 학습자 코드가 이미 기준 차수면 efficiency를 고르지 않습니다.
- `reviewProblems.js`의 10문제(놀이기구 대기줄, 미로 최단 거리, 출석부, 괄호, 마트료시카, 질문 Q개, 응급실 힙, 더 따뜻한 날, 같은 그룹, 계단)는 손으로 다듬은 설정이 주제 설정보다 앞섭니다. 이 문제들만 기본 안내에 '이 입력 불러오기' 새 테스트가 있습니다.

## 동작 순서

1. **규칙 검사** (`src/learning/review/rules.js`): Python은 `pop(0)`, `insert(0, x)`, 반복 안의 `x in 리스트`, Java는 `ArrayList.remove(0)`, `ArrayList.add(0, x)`, 반복 안의 `list.contains`·`indexOf`를 브라우저 안에서 찾습니다. 걸리면 AI를 부르지 않고, 코드도 밖으로 나가지 않습니다.
2. **AI** (`src/learning/review/aiClient.js`): 규칙에 안 걸리고 Firebase 설정이 있으면, 문제 조건·내 코드·채점 결과를 Gemini로 보냅니다. 답은 JSON 형식으로 고정하고(`prompt.js`의 `REVIEW_SCHEMA`), 형식이 틀리면 기본 안내로 바꿉니다. Java는 사이트의 작은 해석기(`src/runtimes/java.js`)로 채점하므로 프롬프트에 쓸 수 있는 문법·클래스와 쓰면 안 되는 문법(람다, 스트림, switch, try 등)을 적어 두고, 그래도 지원하지 않는 문법이 든 코드 조각이 오면 조각은 숨깁니다(`javaSupported`).
   - **거짓 지적 막기**: 모델은 "정점 번호가 10 이상이면 틀려요"처럼 입력 제한상 일어날 수 없는 경계를 자주 지적합니다. 그래서 틀린다는 지적(`robustness`이거나 문장이 그렇게 말하는 답)은 모델이 내놓은 입력이 문제의 제한을 지키고(`limits.js`의 `withinLimits`), 그 입력에서 학습자 코드가 모범 풀이와 실제로 다르게 동작할 때만(`review.js`의 `makeVerifier`) 보여 줍니다. 아니거나 확인하지 못하면 주제 도전 문장으로 바꿉니다. 제한 밖 입력은 '다시 확인할 테스트'로도 권하지 않습니다.
   - 문제를 새로 추가하면 `limits.js`에 같은 id로 입력 제한을 한 줄 넣어야 합니다. 빠지면 테스트가 실패합니다.
3. **기본 안내**: 설정이 없거나, 오늘 횟수를 다 썼거나, AI 호출이 실패하면 문제(주제)별 기본 문장을 보여 줍니다. 무료 한도(프로젝트 전체 분당 15회)에 걸린 429 실패는 오늘 횟수를 돌려주고 1분 뒤 다시 누르라고 안내합니다.

피드백 아래에는 주제에 맞는 3D 실험·경주 링크(큐·덱, 해시, 스택, 힙, 그래프, 호출 스택, 구간 합·같은 그룹 경주)가 붙고, 맞는 실험이 없는 주제(그리디, 이분 탐색 등)는 링크 없이 보입니다. 학습자는 직접 고친 뒤 기존 채점기로 다시 확인합니다.

**Firebase 설정이 없으면** 규칙 검사와 기본 안내만 동작하고 Firebase SDK도 불러오지 않습니다. 사이트는 그대로 동작합니다.

## 모델 바꾸기

모델 호출은 `src/learning/review/aiClient.js`의 `requestReview(prompt)` 한 곳에만 있습니다.

- 같은 Firebase 안에서 모델만 바꾸기: 환경 변수 `VITE_AI_MODEL` (기본 `gemini-3.5-flash-lite`).
- 다른 서비스로 바꾸기: `requestReview`가 프롬프트 문자열을 받아 JSON 문자열을 돌려주게만 맞추면 화면과 검사 코드는 그대로 씁니다.

## Firebase 콘솔 설정 (직접 해야 하는 단계)

1. [Firebase 콘솔](https://console.firebase.google.com/)에서 프로젝트를 만듭니다. 결제 계정을 연결하지 않은 **Spark 플랜**으로 시작합니다.
2. **AI Logic** 메뉴에서 시작하기 → **Gemini Developer API**를 고릅니다. (API 키는 Firebase가 만들고 관리합니다. 사이트 코드에 Gemini 키를 넣지 않습니다.)
3. 프로젝트 설정 → 내 앱 → **웹 앱 추가**. 나오는 설정에서 `apiKey`, `authDomain`, `projectId`, `appId`를 적어 둡니다. 이 값들은 공개되어도 되는 웹 식별자입니다.
4. **App Check** (공개 사이트에서는 꼭 켜기)
   1. [reCAPTCHA Enterprise](https://console.cloud.google.com/security/recaptcha)에서 웹 사이트 키를 만들고 도메인에 `juntribe.github.io`를 넣습니다. `localhost`는 넣지 않습니다.
   2. Firebase 콘솔 → 보안 → **App Check** → 앱 → 웹 앱에 reCAPTCHA Enterprise 제공자로 그 사이트 키를 등록합니다.
   3. 사이트에 반영해 잘 동작하는지 확인한 뒤, App Check → **API** 탭 → Firebase AI Logic → 기본 보호 **적용(Enforce)**. 재전송 보호는 코드에서 제한 사용 토큰(`useLimitedUseAppCheckTokens`)을 이미 켜 두었으므로 나중에 '모니터링'→'적용'으로 올릴 수 있습니다.
   4. 로컬 개발: `.env.local`에 `VITE_APPCHECK_DEBUG=true`를 두면 브라우저 콘솔에 디버그 토큰이 찍힙니다. App Check → 앱 → **디버그 토큰 관리**에 등록합니다.
5. **사용자당 한도 낮추기**: Google Cloud 콘솔 → Firebase AI Logic API → 관리 → **할당량 및 시스템 한도** → "Generate content requests" 사용자당 분당 한도(기본 100)를 5 정도로 낮춥니다.
6. GitHub 저장소 → Settings → Secrets and variables → Actions → **Variables** 탭에 아래 값을 넣습니다. `pages.yml`이 빌드할 때 읽습니다.

| 변수 | 값 |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | 3단계 `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | 3단계 `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | 3단계 `projectId` |
| `VITE_FIREBASE_APP_ID` | 3단계 `appId` |
| `VITE_RECAPTCHA_SITE_KEY` | 4단계 사이트 키 (없으면 App Check 없이 호출) |
| `VITE_AI_MODEL` | 비워 두면 `gemini-3.5-flash-lite` |

로컬에서는 같은 이름으로 `.env.local`에 적습니다(`.gitignore`에 들어 있음).

## 횟수 제한

| 울타리 | 어디서 | 무엇을 막나 |
| --- | --- | --- |
| 하루 5회 | 브라우저 저장소 (`quota.js`, `DAILY_LIMIT`) | 평범한 사용자가 무료 한도를 혼자 다 쓰는 것. 저장소를 지우면 초기화되는 약한 제한입니다. |
| 사용자당 분당 한도 | Google Cloud 할당량 (5단계) | 짧은 시간에 몰아서 보내는 요청 |
| App Check | Firebase (4단계) | 이 사이트가 아닌 곳에서 키를 가져다 쓰는 요청 |

서버에서 세는 "진짜 하루 횟수"가 필요해지면 Firebase 익명 로그인 + Cloud Functions(Blaze 플랜 필요)를 붙이는 것이 다음 단계입니다.

## 데이터 안내

무료 구간(Gemini Developer API, 결제 미연결)에서는 보낸 코드와 답변이 Google 제품 개선에 쓰일 수 있습니다. 그래서 버튼 아래에 "문제 조건, 내 코드, 채점 결과가 Google Gemini로 전송된다"는 안내를 항상 보여 줍니다. 규칙으로 잡힌 경우에는 아무것도 보내지 않습니다. 피드백 이력은 저장하지 않습니다.

참고: [Firebase AI Logic 웹 시작](https://firebase.google.com/docs/ai-logic/get-started?platform=web) · [App Check](https://firebase.google.com/docs/ai-logic/app-check) · [할당량](https://firebase.google.com/docs/ai-logic/quotas) · [지원 모델](https://firebase.google.com/docs/ai-logic/models) · [무료 사용 조건](https://firebase.google.com/docs/ai-logic/pricing?api=dev)
