// AI에게 보낼 질문을 만들고, 돌아온 답을 고정 형식으로 검사한다.
// 형식: 잘한 점 1개, 가장 효과가 큰 개선 1개(줄 번호 포함), 다시 확인할 테스트 1개. 고친 코드 조각은 선택.
// 모델 호출(aiClient.js)과 분리해 두어서 모델을 바꿔도 이 파일과 화면은 그대로 쓴다.

export const REVIEW_SCHEMA = {
  type: 'object',
  properties: {
    good: { type: 'string', description: '잘한 점 하나, 한두 문장' },
    kind: { type: 'string', enum: ['efficiency', 'robustness', 'readability', 'none'], description: '개선의 종류' },
    fixLine: { type: 'integer', description: '고칠 곳의 줄 번호(1부터). 고칠 곳이 없으면 0' },
    fixText: { type: 'string', description: '가장 효과가 큰 개선 하나와 그 이유, 두세 문장' },
    retest: { type: 'string', description: '고친 뒤 다시 확인할 새 테스트 하나와 확인할 점, 한 문장' },
    retestInput: { type: 'string', description: '그 테스트의 표준 입력 전체. 입력 형식과 제한을 지키고 20줄·300자 이하로 짧게' },
    code: { type: 'string', description: '고친 부분만 보여 주는 짧은 코드 조각(10줄 이하). 없으면 빈 문자열' },
  },
  required: ['good', 'kind', 'fixLine', 'fixText', 'retest', 'retestInput', 'code'],
};

const MAX_SOURCE = 4000;
const MAX_INPUT = 200;
const numbered = source => source.split('\n').map((line, i) => `${String(i + 1).padStart(3)}| ${line}`).join('\n');
const clip = text => (text.length > MAX_INPUT ? text.slice(0, MAX_INPUT) + '…' : text);

function testList(results) {
  return (results ?? []).map(r => {
    const head = `- ${r.label}: ${r.ok ? '통과' : '실패'}${r.description ? ` (${r.description})` : ''}`;
    return r.input === undefined ? head : `${head}\n  입력: ${JSON.stringify(clip(String(r.input).trim()))}`;
  }).join('\n');
}

// 언어마다 다른 부분: 예시, 사소한 문법 취향 목록, 정확성 규칙.
// Java는 브라우저 안의 작은 해석기(src/runtimes/java.js)로 채점하므로, 그 해석기가 지원하는 문법 안에서만 제안하게 한다.
const LANG = {
  py: {
    name: 'Python',
    shrinking: 'len(q)',
    efficiency: '예) 리스트 앞에서 꺼내기→deque, 반복 안의 리스트 검색→set/dict, 같은 계산 반복→한 번만 계산하거나 메모.',
    trivial: '+= 같은 복합 대입, 비교 이어 쓰기(0 <= x < n), f-string, len(x) > 0 대신 x, 리스트 컴프리헨션으로 바꾸기, 변수 이름 한 글자 바꾸기, input()을 sys.stdin.readline으로 바꾸기(이 문제들은 입력이 작다)',
    rules: [
      'Python 정확성:',
      '- 실제로 그 자료형에 있는 기능만 말한다. 예) deque는 슬라이싱(q[a:b])을 지원하지 않는다. set은 순서를 지키지 않는다. dict는 넣은 순서를 지킨다.',
    ],
  },
  java: {
    name: 'Java',
    shrinking: 'q.size()',
    efficiency: '예) ArrayList.remove(0)으로 앞에서 꺼내기→ArrayDeque.poll(), 반복 안의 list.contains·indexOf→HashSet/HashMap, 같은 계산 반복→한 번만 계산하거나 배열에 메모.',
    trivial: '+= 같은 복합 대입, 향상된 for 문으로 바꾸기, 삼항 연산자, var, 중괄호 생략 여부, 변수 이름 한 글자 바꾸기, Scanner를 BufferedReader로 바꾸기(이 문제들은 입력이 작다)',
    rules: [
      'Java 정확성과 사이트 해석기:',
      '- 이 사이트는 브라우저 안의 작은 Java 해석기로 채점한다. 제안과 code 조각은 반드시 이 해석기가 지원하는 문법 안에서만 쓴다. 지원하지 않는 것을 권하면 학습자가 고친 코드가 컴파일 오류로 끝난다.',
      '- 쓸 수 있는 것: public class Main 하나 안의 static 메서드와 static 필드, int·long·double·char·boolean·String과 배열, if·for·향상된 for·while·do-while·break·continue, 삼항 연산자, ArrayList·LinkedList·ArrayDeque·Stack·HashMap·HashSet·TreeMap·TreeSet·LinkedHashMap·LinkedHashSet·PriorityQueue(기본 순서나 Collections.reverseOrder()만), StringBuilder, Scanner·BufferedReader·StringTokenizer, Math, Integer.parseInt, Arrays.sort·fill·toString, Collections.sort·reverse·max·min.',
      '- 쓰면 안 되는 것: 람다(->)와 메서드 참조(::), 스트림(stream()), Comparator나 compareTo로 정렬 기준 만들기, switch, try·catch·throw, Main 안이나 밖의 다른 클래스·record·interface·enum, 새 클래스나 객체로 값을 묶는 도전(값을 묶을 때는 int[] 배열을 쓴다), instanceof, List.of·Map.of·Arrays.asList, merge·computeIfAbsent·forEach·removeIf, 레이블 break.',
      '- Arrays.sort는 int[]·long[]·String[] 같은 1차원 배열에만 쓸 수 있다. 2차원 배열이나 객체 배열을 기준을 정해 정렬하는 것은 Comparator가 필요해서 안 된다(여러 기준은 한 정수로 묶어 1차원 배열로 정렬한다).',
      '- 실제로 그 자료형에 있는 메서드만 말한다. 예) ArrayDeque에는 get(i)이 없다. HashSet은 순서를 지키지 않고 LinkedHashSet은 넣은 순서를 지킨다. Stack을 ArrayDeque로 바꾸라고 할 때는 push·pop·peek을 그대로 쓸 수 있다고 말한다.',
    ],
  },
};

// 해석기가 지원하지 않는 Java 문법. AI가 이런 조각을 주면 조각은 보여 주지 않는다.
const JAVA_UNSUPPORTED = /->|::|\.stream\s*\(|\bswitch\b|\btry\b|\bcatch\b|\bthrow\b|\brecord\b|\binterface\b|\benum\b|\binstanceof\b|\bComparator\b|\b(?:List|Map|Set)\.of\s*\(|\bArrays\.asList\b|\.(?:merge|computeIfAbsent|computeIfPresent|forEach|removeIf)\s*\(/;
export const javaSupported = code => !JAVA_UNSUPPORTED.test(String(code).replace(/\/\/[^\n]*|"(?:\\.|[^"\\\n])*"/g, ''));

// AI 문장이 학습자 코드에 없는 것을 '있는 것처럼' 말하는지 본다(예: 클래스가 없는 코드에 "클래스 대신").
// 1) 코드에 Main 말고 다른 클래스가 없는데 '클래스 대신'처럼 말하거나, Java에서 새 클래스·객체를 만들라고 할 때 2) "X 대신"의 X가 영어 코드 이름인데 코드에 없을 때.
const CLASS_WORD = /클래스\s*(?:를|을|는|은)?\s*(?:대신|없애|빼)|(?:만든|정의한|쓴|사용한|둔)\s*\S*\s*클래스/;
// Java 해석기는 Main 말고 다른 클래스를 지원하지 않으므로 새 클래스·객체를 만들라는 제안도 막는다.
const JAVA_NEW_CLASS = /(?:클래스|객체)\s*(?:를|을|로|나|이나)?\s*(?:\S+\s+)?(?:만들|만드|사용|정의|써|쓰|담)|객체\s*배열/;
// 코드에 글자로 안 나와도 되는 일반 자료형 이름
const GENERIC = new Set(['list', 'dict', 'set', 'tuple', 'str', 'int', 'array', 'List', 'Array', 'String', 'for', 'while', 'if']);
const INSTEAD = /([A-Za-z_][\w.]*)(?:\([^)]*\))?\s*(?:을|를|이나|나)?\s*대신/g;
export function mentionsAbsent(text, source, lang = 'py') {
  const src = String(source);
  const ownClass = lang === 'java' ? /\bclass\s+(?!Main\b)\w+/.test(src) : /\bclass\s+\w+/.test(src);
  if (CLASS_WORD.test(text) && !ownClass) return true;
  if (lang === 'java' && !ownClass && JAVA_NEW_CLASS.test(text)) return true;
  for (const [, name] of String(text).matchAll(INSTEAD)) {
    const last = name.split('.').pop();
    if (last && !GENERIC.has(last) && !src.includes(last)) return true;
  }
  return false;
}

export function buildReviewPrompt({ problem, config, source, results, lang = 'py' }) {
  const code = String(source).replace(/\r\n/g, '\n').slice(0, MAX_SOURCE);
  const L = LANG[lang] ?? LANG.py;
  const focus = (lang === 'java' && config?.focusJava) || config?.focus;
  return [
    '너는 코딩테스트를 준비하는 초보 학습자를 돕는 한국어 코드 리뷰어다.',
    `학습자의 ${L.name} 코드는 이미 아래 테스트를 모두 통과했다. 정답 여부는 다시 판단하지 않는다.`,
    '',
    '개선 하나를 고르는 순서(앞에서 찾으면 뒤는 보지 않는다):',
    `1. efficiency: 입력이 커질 때 반복 횟수나 시간 복잡도가 실제로 줄어드는 자료구조·알고리즘 선택(줄 수만 줄면 readability). 시간 복잡도의 차수(예: O(n²)→O(n))가 바뀔 때만 efficiency다. 반복문 두 개를 하나로 합치기, Python range(...) 안의 식처럼 이미 한 번만 계산되는 식을 변수로 빼기, 작은 값의 비교 한 번 줄이기는 차수가 같으므로 efficiency가 아니다. 아래에 "기준 시간 복잡도"가 있으면, 학습자 코드가 이미 그 차수와 같거나 더 빠를 때는 efficiency를 고르지 않는다. ${L.efficiency}`,
    '2. robustness: 아래 "입력 제한과 보장" 안에서 학습자 코드가 실제로 틀린 답을 내거나 오류가 나는 경계(빈 자료구조, 최소·최대 크기, 같은 값 반복). 고르기 전에 제한의 최솟값·최댓값을 넣어 실제로 틀리는지 계산해 보고, 틀리지 않으면 고르지 않는다. robustness를 고르면 retestInput에는 제한을 지키면서 학습자 코드가 실제로 틀리는 바로 그 입력을 적는다. 그런 입력을 만들 수 없으면 robustness가 아니다. 답은 맞는데 반복만 줄이는 것은 robustness가 아니다.',
    '- 입력 제한 밖에서만 생기는 경계는 어느 종류로도 지적하지 않는다. 예) 제한상 생길 수 없는 정수 오버플로, 제한보다 큰 N·정점 번호·값, 음수나 0이 들어오지 않는데 음수·0 대비, 형식이 틀린 입력·빈 입력 대비, 보장된 조건(서로 다르다, 항상 도착할 수 있다 등)이 깨지는 경우. 값의 상한은 제한의 최댓값끼리 곱하거나 더해 직접 계산한다(예: 정점 7개 이하·간선 비용 20 이하이면 최단 거리는 6×20=120 이하라서 10000 같은 큰 수를 무한대로 쓰거나 거리×100+정점처럼 묶어도 안전하다).',
    '3. readability: 위 둘이 정말 없을 때만. 이때도 흐름이 한눈에 들어오게 바꾸는 것(중복된 분기 합치기, 하는 일이 드러나는 함수·변수)만 말한다.',
    `- 다음처럼 사소한 문법 취향은 개선으로 고르지 않는다: ${L.trivial}.`,
    '- 문제 설명이 풀이 방법(예: 이중 반복문으로 세기, 정해진 mid 식, 특정 정렬 직접 구현)을 정해 두었으면 그 방법을 다른 방법으로 바꾸라는 제안은 하지 않는다.',
    '- 출력을 모으거나 찍는 방식(StringBuilder, print, join, 줄 바꿈)을 바꾸는 것은 어느 종류로도 고르지 않는다. 이런 것밖에 없으면 none이다.',
    '- 고칠 만한 것이 정말 없으면 kind를 none, fixLine을 0으로 하고, fixText에는 이 문제를 맞게 풀 수 있는 다른 방법 하나를 "도전으로, ~ 풀어 보세요"처럼 적는다. "그대로 유지하세요"나 "이 입력으로 확인해 보세요"는 도전이 아니다.',
    '- 도전으로 고르지 않는 것: 답이 틀릴 수 있는 방법(예: 최단 거리 문제에 DFS), 지금보다 시간 복잡도가 나쁜 방법(예: 그리디·DP 문제에 완전탐색, 경로 수 세기에 BFS), 입력 읽기·출력 방식 바꾸기(Scanner→BufferedReader, sys.stdin), 람다·함수로 나누기 같은 문법·구조 바꾸기, 비트마스킹처럼 이 단계보다 지나치게 어려운 기법.',
    '- 개선이든 도전이든 학습자 코드에 실제로 있는 것만 "~ 대신"으로 말한다. 코드에 없는 클래스·함수·자료구조를 학습자가 쓴 것처럼 말하지 않는다. 도전은 "지금은 A로 했는데, B로도 풀어 보세요"처럼 지금 코드의 A를 정확히 짚는다.',
    '',
    ...L.rules,
    '- code의 조각은 학습자 코드의 변수 이름을 그대로 쓰고, 그대로 붙여도 문법 오류가 없어야 한다.',
    `- 고친 코드는 이미 통과한 테스트를 똑같이 통과해야 한다. 바꾸기 전에 한 줄씩 따라가 보고, 반복하는 동안 값이 바뀌는 식(예: 꺼내는 중인 ${L.shrinking})을 반복 조건에 넣지 않는다.`,
    '',
    '다시 확인할 테스트:',
    '- 아래 "이미 통과한 테스트"와 입력이 다른 새 경우를 고른다. 고친 부분이 깨지기 쉬운 경우를 고른다.',
    '- retestInput에는 그 경우의 표준 입력 전체를 적고, 문제의 입력 형식과 제한을 반드시 지킨다. retest 문장은 그 입력이 어떤 경우인지 정확히 말한다.',
    '- retestInput은 손으로 따라갈 수 있게 20줄·300자 이하로 짧게 만든다. 최대 크기를 시험하고 싶어도 입력을 길게 늘어놓지 말고, 작은 입력으로 같은 경계(같은 값 반복, 한쪽 끝 등)를 만든다.',
    '',
    '형식: 잘한 점 하나, 개선 하나(학습자 코드 왼쪽의 줄 번호), 테스트 하나. 모든 문장은 해요체(~해요, ~예요)로 짧게 쓰고 ~습니다는 쓰지 않는다. 전체 정답 코드는 다시 쓰지 않는다.',
    '',
    `문제: ${problem.title}`,
    `설명: ${problem.statement}`,
    `입력 제한과 보장(입력 형식과 범위. 실제 채점 입력은 이 안에서만 나온다): ${problem.input}`,
    `출력: ${problem.output}`,
    ...[
      problem.stage || problem.tags?.length ? `단계·주제: ${[problem.stage, (problem.tags ?? []).join(', ')].filter(Boolean).join(' · ')}` : '',
      config?.targetTime ? `기준 시간 복잡도: ${config.targetTime}` : '',
      focus ? `살펴볼 점: ${focus}` : '',
      config?.caution ? `이 주제에서 지킬 점: ${config.caution}` : '',
    ].filter(Boolean),
    '',
    '이미 통과한 테스트:',
    testList(results) || '- 모두 통과',
    '',
    '학습자 코드:',
    numbered(code),
  ].join('\n');
}

const CHALLENGE_WORDS = /도전|풀어 보|풀어보|방법으로/;
// 입력 읽기 방식·람다처럼 문법만 바꾸는 제안. 프롬프트로 막아도 도전 문장으로 가끔 나온다.
const SYNTAX_TOPIC = /BufferedReader|StringTokenizer|sys\.stdin|람다|lambda/;
const OUTPUT_TOPIC = /StringBuilder|System\.out|print|join|출력/;
// '다른 문제를 풀어 보세요'는 이 문제의 다른 방법이 아니다.
const OTHER_PROBLEM = /다른 문제(?:를|도|로)/;
// 종류와 상관없이 '이 코드가 틀릴 수 있다'고 말하는 문장. 이런 말은 실행으로 확인된 것만 보여 준다(review.js).
const BOUNDARY_CLAIM = /틀려|틀릴|틀리게|틀린 답|잘못된|잘못 (?:계산|나오|나올|처리)|오류가|예외가|못할 수|겹칠 수|겹치면|섞여|섞일|넘칠|오버플로/;
export const claimsBoundary = text => BOUNDARY_CLAIM.test(text);
const KINDS = new Set(['efficiency', 'robustness', 'readability', 'none']);
const sameInput = (a, b) => String(a).trim().replace(/\s+/g, ' ') === String(b).trim().replace(/\s+/g, ' ');

// 모델 답(JSON 문자열)을 화면이 쓰는 모양으로 바꾼다. 형식이 틀리면 null.
// fallback이 있으면(문제 설정의 challenge) 코드에 없는 것을 말한 답을 그 도전 문장으로 바꾼다.
export function parseReview(text, source = '', results = [], lang = 'py', fallback = '') {
  let data;
  try {
    data = typeof text === 'string' ? JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, '')) : text;
  } catch {
    return null;
  }
  if (!data || typeof data !== 'object') return null;
  const str = v => (typeof v === 'string' ? v.trim() : '');
  const good = str(data.good), fixText = str(data.fixText), retest = str(data.retest);
  if (!good || !fixText || !retest) return null;
  const lineCount = String(source).split('\n').length;
  const line = Number.isInteger(data.fixLine) && data.fixLine >= 1 && data.fixLine <= lineCount ? data.fixLine : null;
  let code = str(data.code).split('\n').slice(0, 12).join('\n');
  if (lang === 'java' && code && !javaSupported(code)) code = '';
  const kind = KINDS.has(data.kind) ? data.kind : null;
  // 이미 통과한 테스트와 같은 입력이면 불러오기 버튼을 주지 않는다.
  let retestInput = typeof data.retestInput === 'string' ? data.retestInput.replace(/\r\n/g, '\n').trim() : '';
  if (retestInput && results.some(r => r.input !== undefined && sameInput(r.input, retestInput))) retestInput = '';
  // 출력 방식만 바꾸자는 readability 제안은 사소하므로 도전 문장으로 바꾼다(프롬프트로 막아도 가끔 나온다).
  const outputOnly = kind === 'readability' && OUTPUT_TOPIC.test(fixText);
  // none인데 다른 방법을 권하지 않고 '그대로 두세요'나 '이 입력으로 확인해 보세요'로 끝난 답도 도전 문장으로 바꾼다.
  const noChallenge = kind === 'none' && (!CHALLENGE_WORDS.test(fixText) || SYNTAX_TOPIC.test(fixText) || OTHER_PROBLEM.test(fixText));
  if (fallback && (outputOnly || noChallenge || mentionsAbsent(fixText, source, lang))) return { good, kind: 'none', fix: { line: null, text: fallback }, retest, retestInput, code: '' };
  return { good, kind, fix: { line, text: fixText }, retest, retestInput, code };
}
