// 생초보 입문 경로: 도구를 3D로 먼저 만나고(1), 객관식·예시 문장으로 단순 풀이를 세워 본 뒤(2),
// 체험 도구를 모두 익히면 도구 고르기와 빠른 판단 연습을 연다(3). 잠금 건너뛰기를 켜면 익힘과 상관없이 연다.
// 초보 수준은 단계 잠금 + 선택지 3~4개 안내형, 익숙한 수준은 자유 입력형 판단 양식을 쓴다.
import { JUDGMENTS, judgmentOf, toolLabel } from './judgments.js';
import { WEB_JUDGMENTS } from './webCases.js';

export const LEVELS = [
  { id: 'beginner', label: '처음이에요', about: '도구 이름을 몰라도 괜찮아요. 3D로 도구를 먼저 만나고, 선택지를 고르며 한 단계씩 판단해요.' },
  { id: 'familiar', label: '익숙해요', about: '판단 양식을 처음부터 자유롭게 써요. 빠른 판단 연습도 바로 열려요.' },
];


// 이름을 몰라도 고를 수 있도록 모든 도구에 쉬운 설명(plain)과 꺼낼 신호(signal)를 붙인다.
export const TOOL_GUIDE = {
  implement: { plain: '문제에 적힌 순서를 그대로 코드로 옮겨요.', signal: '시키는 대로 따라 하면 되고, 입력이 작아 반복이 많지 않을 때' },
  math: { plain: '하나씩 세는 반복 대신 공식 한 줄로 답을 계산해요.', signal: '규칙이 보여서 하나씩 더하지 않고 식으로 바로 구할 수 있을 때' },
  brute: { plain: '가능한 경우를 빠짐없이 모두 확인해요.', signal: '경우의 수가 적어서 다 해 봐도 시간 안에 끝날 때' },
  sort: { plain: '값을 기준에 맞게 줄 세워요.', signal: '순서대로 놓으면 비교하거나 고르기가 쉬워질 때' },
  'binary-search': { plain: '정렬된 목록에서 가운데를 보고 절반씩 버리며 찾아요.', signal: '정렬된 목록에서 값이나 위치를 찾아야 할 때' },
  parametric: { plain: '답이 될 값을 하나 정해 "이 값이면 되나?"를 확인하며 절반씩 좁혀요.', signal: '값이 커질수록 되던 것이 계속 되고, 가장 작은(큰) 값을 물을 때' },
  'two-pointer': { plain: '두 위치를 움직이며 목록을 한 번만 훑어요.', signal: '정렬된 목록이나 문자열에서 두 위치의 관계(합, 짝)를 볼 때' },
  'sliding-window': { plain: '같은 길이의 구간을 한 칸씩 밀며, 들어온 값과 나간 값만 계산해요.', signal: '연속한 구간의 합이나 개수를 구간을 옮겨 가며 볼 때' },
  'prefix-sum': { plain: '앞에서부터의 합을 미리 만들어 두고, 구간 합을 뺄셈 한 번으로 구해요.', signal: '바뀌지 않는 목록에 구간 합 질문이 많이 들어올 때' },
  stack: { plain: '마지막에 넣은 것을 먼저 꺼내요.', signal: '가장 최근 것과 짝을 맞추거나 최근 것부터 처리할 때' },
  queue: { plain: '먼저 넣은 것을 먼저 꺼내요. 덱은 양쪽 끝에서 모두 넣고 꺼내요.', signal: '들어온 순서대로 처리하거나 줄 맨 앞에서 꺼낼 때' },
  hash: { plain: '이름표로 값을 바로 찾아서 "있나?"를 한 번에 확인해요.', signal: '"이미 본 적 있나?", "몇 번 나왔나?"를 자주 확인할 때' },
  heap: { plain: '넣은 순서와 상관없이 가장 작은(큰) 것을 빨리 꺼내요.', signal: '계속 바뀌는 목록에서 가장 급한 것을 반복해서 꺼낼 때' },
  recursion: { plain: '큰 문제를 같은 모양의 작은 문제로 나눠 자기 자신을 다시 불러요.', signal: '문제 안에 같은 모양의 더 작은 문제가 들어 있을 때' },
  backtracking: { plain: '하나씩 골라 보다가 안 되면 되돌아가 다른 것을 골라요.', signal: '모든 선택을 해 봐야 하지만 안 되는 길은 일찍 끊을 수 있을 때' },
  greedy: { plain: '매번 지금 가장 좋아 보이는 것을 골라요.', signal: '매 순간 최선을 고르면 전체도 최선이라고 설명할 수 있을 때' },
  bfs: { plain: '가까운 곳부터 한 겹씩 넓혀 가며 찾아요.', signal: '한 번 이동하는 비용이 모두 같고, 가장 적은 이동 횟수를 물을 때' },
  dfs: { plain: '한 길을 끝까지 가 본 뒤 돌아와 다른 길로 가요.', signal: '이어진 것을 모두 찾거나 트리를 깊이 따라 내려갈 때' },
  dijkstra: { plain: '지금까지 가장 가까운 곳부터 거리를 확정해 나가요.', signal: '이동마다 비용이 다르고(음수 없음), 가장 적은 비용을 물을 때' },
  'topo-sort': { plain: '먼저 해야 하는 것이 없는 일부터 하나씩 꺼내며, 꺼낼 때마다 뒤 일의 기다림을 하나씩 줄여요.', signal: '"A가 B보다 먼저" 같은 순서 관계가 여러 개 있고, 전체 순서를 정해야 할 때' },
  'union-find': { plain: '같은 그룹끼리 대표 하나를 공유해서 그룹을 빨리 합치고 확인해요.', signal: '그룹이 계속 합쳐지고 "같은 그룹인가?"를 물을 때' },
  mst: { plain: '모든 곳을 가장 적은 비용으로 잇는 선만 골라요.', signal: '모든 지점을 이어야 하고 잇는 비용의 합을 최소로 할 때' },
  dp: { plain: '작은 문제의 답을 표에 적어 두고 큰 문제에서 다시 써요.', signal: '같은 작은 문제를 여러 번 다시 계산하게 될 때' },
};

// 입문 경로에서 먼저 만나는 도구와, 그 도구를 3D로 보여 주는 문제(풀이 따라가기).
export const STARTER_TOOLS = [
  { tool: 'math', problemId: 'sum-race', watch: '하나씩 더하는 반복이 얼마나 긴지 보고, 공식 한 줄과 비교해요.' },
  { tool: 'stack', problemId: 'bracket', watch: '여는 괄호 블록이 쌓이고, 닫는 괄호가 오면 맨 위 블록이 빠지는 모습을 봐요.' },
  { tool: 'queue', problemId: 'ride-queue', watch: '줄 맨 앞 사람이 타고, 더 탈 사람이 맨 뒤로 다시 서는 모습을 봐요.' },
  { tool: 'hash', problemId: 'attendance', watch: '이름을 집합에 넣고 "이미 있나?"를 한 번에 확인하는 모습을 봐요.' },
  { tool: 'two-pointer', problemId: 'two-boxes', watch: '양 끝의 두 손가락이 합에 따라 안쪽으로 다가오는 모습을 봐요.' },
  { tool: 'binary-search', problemId: 'locker-search', watch: '가운데를 보고 후보가 절반씩 줄어드는 모습을 봐요.' },
  { tool: 'prefix-sum', problemId: 'fast-queries', watch: '합을 한 번 만들어 두고, 질문마다 뺄셈 한 번으로 답하는 모습을 봐요.' },
];

// 자료구조를 더 만나 보는 카드. 잠금 판정(UNLOCK_COUNT)에는 세지 않아서, 입문 잠금 조건은 그대로다.
// 트리는 따로 도구가 없어서 DFS 카드에서 다룬다(트리를 깊이 따라 내려가는 것이 DFS).
export const MORE_TOOLS = [
  { tool: 'heap', problemId: 'er-heap', watch: '환자가 들어온 순서와 상관없이 가장 급한 환자가 맨 위로 올라와 먼저 나가는 모습을 봐요.' },
  { tool: 'bfs', problemId: 'maze-bfs', watch: '출발점에서 한 걸음, 두 걸음 거리의 칸이 한 겹씩 넓게 퍼지는 모습을 봐요.' },
  { tool: 'dfs', problemId: 'island-count', watch: '땅 한 칸에서 이어진 칸을 끝까지 따라가며 섬 하나를 다 칠하는 모습을 봐요.' },
];

// 도구 카드에 보여 줄 모든 도구: 입문 체험 도구 + 더 만나 보는 도구.
export const CARD_TOOLS = [...STARTER_TOOLS, ...MORE_TOOLS];

// 웹 개발자가 이미 매일 만나는 곳(web)과, 평소 쓰는 기능의 정체(everyday).
// "자료구조는 자주 하는 동작을 싸게 만드는 것"이라는 감각을 실무와 잇기 위한 문장이다.
export const TOOL_WEB = {
  math: {
    web: '페이지 수 계산(전체 개수 ÷ 한 페이지 개수), 남은 시간 표시처럼 반복 없이 식 한 줄로 끝나는 계산',
    everyday: 'Math.ceil(total / size)처럼 이미 쓰는 식이 바로 이 도구예요.',
  },
  stack: {
    web: '브라우저 뒤로 가기, 편집기의 되돌리기(undo), 함수 호출 스택(에러 로그의 stack trace), JSON·HTML 괄호 검사',
    everyday: '배열에 push와 pop만 쓰면 그게 스택이에요. 맨 끝에서 넣고 빼서 빨라요.',
  },
  queue: {
    web: '작업 큐, 메시지 큐, 들어온 요청을 순서대로 처리하기, 최근 본 상품 N개만 남기기',
    everyday: 'JS 배열 shift()는 대개 뒤의 값을 모두 한 칸씩 당겨서 길어지면 느려요. Python은 collections.deque의 popleft()를 써요.',
  },
  hash: {
    web: '캐시, 세션 저장소, 같은 결제 요청이 두 번 오면 막기, 장바구니에 이미 담았는지 확인',
    everyday: 'JS Map·Set과 객체 키, Python dict·set이 해시예요. list에서 찾으면 하나씩 비교하지만 해시는 이름표로 바로 찾아요.',
  },
  'two-pointer': {
    web: '정렬된 두 목록 합치기(병합), 두 시간표에서 겹치는 시간 찾기',
    everyday: '이중 for문 대신 인덱스 두 개(i, j)를 하나의 while문에서 움직이는 코드예요.',
  },
  'binary-search': {
    web: 'DB 인덱스로 찾기, git bisect로 버그가 생긴 커밋 찾기, 정렬된 목록에서 날짜 범위 찾기',
    everyday: 'Python bisect 모듈, Java Collections.binarySearch가 이 도구예요.',
  },
  'prefix-sum': {
    web: '대시보드의 기간별 합계(누적 매출), 로그 개수를 미리 모아 두고 구간만 빼서 보여 주기',
    everyday: '합계를 미리 저장해 두는 "누적" 열이에요. 질문마다 다시 더하지 않아요.',
  },
  heap: {
    web: '작업 스케줄러(가장 먼저 실행할 작업), 급한 알림부터 보내기, 인기 글 상위 K개',
    everyday: 'Python heapq, Java PriorityQueue가 힙이에요. JS에는 기본으로 없어서 직접 만들거나 라이브러리를 써요.',
  },
  bfs: {
    web: '팔로우 관계에서 "몇 다리 건너 아는 사이"인지 찾기, 지도에서 가장 적게 갈아타는 길, 웹 크롤러가 링크를 가까운 것부터 방문하기',
    everyday: '{ 노드: [이웃들] } 모양의 Map(그래프)과 큐 하나면 만들 수 있어요.',
  },
  dfs: {
    web: 'DOM 트리 훑기, 폴더 안의 파일 모두 찾기, 댓글·대댓글 펼치기, npm 의존성 따라가기(트리와 그래프)',
    everyday: '중첩된 JSON을 재귀 함수로 끝까지 따라가는 코드가 바로 DFS예요.',
  },
};

// 카드 도구마다 더 풀어 볼 문제: 모범 판단의 도구가 같은 문제 중에서 체험 문제를 뺀 것.
export function practiceFor(item, count = 2) {
  return Object.entries(JUDGMENTS)
    .filter(([id, model]) => model.tool === item.tool && id !== item.problemId)
    .slice(0, count)
    .map(([id]) => id);
}

// 도구 이름 뒤에 붙는 조사를 받침에 맞게 고른다. 괄호 설명은 빼고 마지막 한글 글자로 판단한다.
export function withJosa(word, batchim, plain) {
  const last = word.replace(/\s*\([^)]*\)\s*$/, '').slice(-1);
  const code = last.charCodeAt(0) - 0xac00;
  return word + (code >= 0 && code < 11172 && code % 28 !== 0 ? batchim : plain);
}

// 체험 도구를 모두 익혀야 초보 수준에서도 도구 고르기와 빠른 판단 연습이 열린다.
export const UNLOCK_COUNT = STARTER_TOOLS.length;

export const starterFor = problemId => CARD_TOOLS.find(item => item.problemId === problemId) ?? null;

// 익힌 체험 도구 수. 목록에 없는 도구는 세지 않는다.
export const learnedCount = learned => STARTER_TOOLS.filter(item => learned.includes(item.tool)).length;

// skip(잠금 건너뛰기)은 익힘 기록을 바꾸지 않고 잠금 판정에서만 익힘 조건을 무시한다.
export const isUnlocked = (level, learned, skip = false) => level === 'familiar' || skip || learnedCount(learned) >= UNLOCK_COUNT;

// 빠른 판단 연습: 익숙해요만 바로 열린다. 처음이에요이거나 아직 수준을 고르지 않았으면 도구를 모두 익히거나 잠금 건너뛰기를 켜야 열린다.
export const drillLocked = (level, learned, skip = false) => level !== 'familiar' && !isUnlocked(level, learned, skip);

function readJSON(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be unavailable. */ }
}

export function readLevel() {
  const level = readJSON('hg-level', null);
  return LEVELS.some(item => item.id === level) ? level : null;
}

export const writeLevel = level => writeJSON('hg-level', level);

export function readLearnedTools() {
  const saved = readJSON('hg-tools-learned', []);
  const known = new Set(CARD_TOOLS.map(item => item.tool));
  return Array.isArray(saved) ? [...new Set(saved.filter(tool => known.has(tool)))] : [];
}

export const writeLearnedTools = tools => writeJSON('hg-tools-learned', tools);

// 잠금 건너뛰기 설정. 켜도 익힘 기록(hg-tools-learned)은 그대로 둔다.
export const readSkipLock = () => readJSON('hg-skip-lock', false) === true;
export const writeSkipLock = skip => writeJSON('hg-skip-lock', Boolean(skip));

// 문자열로 정해지는 섞기: 같은 문제는 늘 같은 순서라 다시 와도 헷갈리지 않는다.
function hashOf(text) {
  let hash = 2166136261;
  for (const char of text) hash = Math.imul(hash ^ char.codePointAt(0), 16777619) >>> 0;
  return hash;
}

function shuffled(items, seed) {
  return items
    .map((item, index) => ({ item, key: hashOf(seed + ':' + index + ':' + (item.t ?? item.tool ?? '')) }))
    .sort((a, b) => a.key - b.key)
    .map(entry => entry.item);
}

// 도구를 체험한 뒤 푸는 확인 문제: "이 도구는 언제 꺼내나요?"
// 다시 풀 때(attempt)마다 선택지를 한 칸씩 돌려서, 앞에서 본 정답 위치를 외워 누를 수 없게 한다.
export function toolCheck(tool, attempt = 0) {
  const index = CARD_TOOLS.findIndex(item => item.tool === tool);
  const others = [1, 2].map(step => CARD_TOOLS[(index + step) % CARD_TOOLS.length].tool);
  const check = {
    q: withJosa(toolLabel(tool), '은', '는') + ' 언제 꺼내는 도구일까요?',
    opts: shuffled([
      { t: TOOL_GUIDE[tool].signal, ok: true, why: '맞아요. ' + TOOL_GUIDE[tool].plain },
      ...others.map(other => ({ t: TOOL_GUIDE[other].signal, ok: false, why: '이건 ' + withJosa(toolLabel(other), '을', '를') + ' 꺼낼 때예요. ' + TOOL_GUIDE[other].plain })),
    ], 'check-' + tool),
  };
  const shift = attempt % check.opts.length;
  return { ...check, opts: [...check.opts.slice(shift), ...check.opts.slice(0, shift)] };
}

// 다른 문제의 같은 칸에서 오답 선택지를 가져온다. 모범 도구가 다른 문제만 골라 헷갈릴 만큼 비슷한 문장을 피한다.
// 실무 상황 카드는 다른 실무 카드에서, 코테 문제는 다른 코테 문제에서 가져와야 문장 결이 맞는다.
const poolOf = problemId => (WEB_JUDGMENTS[problemId] ? WEB_JUDGMENTS : JUDGMENTS);

function distractors(problemId, field, count) {
  const model = judgmentOf(problemId);
  const correct = [model[field]].flat()[0];
  return Object.entries(poolOf(problemId))
    .filter(([id, other]) => id !== problemId && other.tool !== model.tool)
    .map(([id, other]) => ({ id, text: [other[field]].flat()[0] }))
    .filter(item => item.text && item.text !== correct)
    .sort((a, b) => hashOf(problemId + field + a.id) - hashOf(problemId + field + b.id))
    .slice(0, count)
    .map(item => item.text);
}

const wrongWhy = {
  conditions: '이 문제 글에서는 찾을 수 없는 조건이에요. 입력 크기, 질문 횟수, 정렬 여부처럼 문제에 실제로 적힌 것을 찾아보세요.',
  naive: '다른 문제의 풀이예요. 이 문제에서 묻는 것을 반복문으로 하나씩 확인한다면 어떻게 할지 떠올려 보세요.',
  cost: '다른 문제의 반복 비용이에요. 앞에서 고른 단순 풀이에서 무엇이 몇 번 반복되는지 세어 보세요.',
};

function textStep(problemId, field, q, hint) {
  const correct = [judgmentOf(problemId)[field]].flat()[0];
  return {
    field, q, hint,
    opts: shuffled([
      { t: correct, ok: true },
      ...distractors(problemId, field, 2).map(text => ({ t: text, ok: false, why: wrongWhy[field] })),
    ], problemId + field),
  };
}

// 확인된 모범 판단이 있는 문제만 안내형 단계를 만들 수 있다. 없으면 null.
// withTool이 false면 단순 풀이까지만(입문 경로 2단계) 만든다.
export function guidedSteps(problem, { withTool = true } = {}) {
  const model = judgmentOf(problem.id);
  if (!model) return null;
  const steps = [
    textStep(problem.id, 'conditions', '이 문제에서 풀이를 바꾸는 조건은 무엇일까요?',
      '입력이 얼마나 큰지, 같은 질문이 몇 번 오는지, 값이 정렬돼 있거나 바뀌지 않는지를 문제에서 찾아보세요.'),
    textStep(problem.id, 'naive', '도구 없이 가장 단순하게 풀면 어떻게 할까요?',
      '느려도 괜찮아요. 반복문으로 하나씩 다 확인하는 방법을 떠올려 보세요.'),
    textStep(problem.id, 'cost', '그 단순 풀이는 입력이 커지면 무엇이 몇 번 반복될까요?',
      '반복문 안에 반복문이 있으면 곱해져요. 1초에 약 1억 번 연산할 수 있다고 생각하고 비교해 보세요.'),
  ];
  if (model.prediction) {
    const { input, answer, wrong, why } = model.prediction;
    steps.unshift({
      field: 'prediction', input, q: '이 입력을 받으면 무엇을 출력할까요?', hint: '문제의 출력 규칙을 이 작은 입력에 적용해 보세요.',
      opts: shuffled([
        { t: answer, ok: true, why },
        ...wrong.map(t => ({ t, ok: false, why: '입력값을 첫 값부터 차례대로 확인해 보세요.' })),
      ], problem.id + ':prediction'),
    });
  }
  if (!withTool) return steps;
  const tools = [model.tool, ...(model.alternatives ?? []).slice(0, 1).map(item => item.tool),
    ...(model.rejected ?? []).slice(0, 2).map(item => item.tool)];
  for (const { tool } of STARTER_TOOLS) {
    if (tools.length >= 4) break;
    if (!tools.includes(tool)) tools.push(tool);
  }
  steps.push({
    field: 'tool',
    q: model.prediction ? '고른 풀이를 코드로 옮길 때 어떤 접근이 맞을까요?' : '그 반복을 줄이려면 어떤 도구를 꺼낼까요?',
    hint: '도구 이름 아래 설명을 읽고, 앞에서 찾은 조건과 맞는 신호를 가진 도구를 고르세요.',
    opts: shuffled(tools.slice(0, 4).map(tool => {
      const alternative = model.alternatives?.find(item => item.tool === tool);
      const rejected = model.rejected?.find(item => item.tool === tool);
      return {
        tool, t: toolLabel(tool), plain: TOOL_GUIDE[tool].plain,
        ok: tool === model.tool || Boolean(alternative),
        why: alternative?.why ?? rejected?.why ?? (tool === model.tool ? '' : '이 문제의 조건과는 신호가 맞지 않아요. ' + TOOL_GUIDE[tool].signal + ' 꺼내는 도구예요.'),
      };
    }), problem.id + 'tool'),
  });
  return steps;
}

// 근거 칸에 넣어 볼 수 있는 예시 문장. 모범 근거의 첫 문장만 보여 주고 나머지는 직접 쓰게 한다.
export function reasonExample(problem) {
  const reason = judgmentOf(problem.id)?.reason ?? '';
  const first = reason.split(/(?<=\.)\s/)[0];
  return first || reason;
}
