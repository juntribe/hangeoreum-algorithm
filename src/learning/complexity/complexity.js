// 배우기 '시간 복잡도' 단원의 내용: 다섯 가지 복잡도의 걸음(프레임), 3D 배치, 퀴즈.
// 3D는 실험실과 같은 labScene.js가 그린다. 앞줄의 블록 하나가 코드가 한 걸음 일한 흔적이라, 블록 수가 곧 걸음 수다.
import { coreLines } from '../implementation/coreCode.js';
import { complexityHref } from '../../routes.js';

export const LESSON_TABS = [
  { id: 'steps', label: '1. 걸음 세기' },
  { id: 'growth', label: '2. N이 커지면' },
  { id: 'code', label: '3. 코드에서 읽기' },
  { id: 'limit', label: '4. 통과할까?' },
];
export const tabHref = index => complexityHref(LESSON_TABS[index].id);

const log2 = n => Math.log2(n);
export const KINDS = [
  {
    id: 'one', label: 'O(1)', color: '#3ecf8e', work: '첫 값 보기', steps: () => 1,
    about: '데이터가 몇 개든 정해진 횟수만 일해요. 번호를 알면 그 칸을 바로 열 수 있어요.',
    twice: ['그대로', '데이터가 늘어도 첫 칸만 보니까 걸음 수가 변하지 않아요.'],
    code: {
      java: coreLines('look|int first = a[0];'),
      py: coreLines('look|first = a[0]'),
    },
  },
  {
    id: 'log', label: 'O(log N)', color: '#5fb0ff', work: '정렬된 줄에서 값 찾기', steps: n => Math.round(log2(n)),
    about: '한 걸음마다 남은 후보가 절반이 돼요. N을 1이 될 때까지 2로 나누는 횟수가 log N이에요.',
    twice: ['1번만 늘어요', '후보가 2배여도 한 번 더 반으로 나누면 원래 크기가 돼요.'],
    code: {
      java: coreLines(`
|int lo = 0, hi = n;
|while (hi - lo > 1) {
look|    int mid = (lo + hi) / 2;
look|    if (a[mid] <= x) lo = mid;
look|    else hi = mid;
|}`),
      py: coreLines(`
|lo, hi = 0, n
|while hi - lo > 1:
look|    mid = (lo + hi) // 2
look|    if a[mid] <= x: lo = mid
look|    else: hi = mid`),
    },
  },
  {
    id: 'n', label: 'O(N)', color: '#ffd36e', work: '모두 더하기', steps: n => n,
    about: '데이터를 처음부터 끝까지 한 번씩 봐요. 데이터 수만큼 걸음이 생겨요.',
    twice: ['2배', '볼 데이터가 2배면 걸음도 2배예요.'],
    code: {
      java: coreLines(`
|int sum = 0;
|for (int i = 0; i < n; i++) {
look|    sum += a[i];
|}`),
      py: coreLines(`
|sum = 0
|for i in range(n):
look|    sum += a[i]`),
    },
  },
  {
    id: 'nlog', label: 'O(N log N)', color: '#ff9a66', work: '병합 정렬', steps: n => Math.round(n * log2(n)),
    about: '정렬된 묶음을 둘씩 합쳐요. 한 층에서 N개를 옮기고, 묶음이 2배씩 커지니 층은 log N개예요.',
    twice: ['2배보다 조금 더', '한 층에 옮길 값이 2배가 되고, 층도 하나 더 생겨요.'],
    note: 'merge는 이웃한 두 묶음을 합치는 함수예요. 한 번 부르면 두 묶음의 값을 하나씩 모두 옮겨요.',
    code: {
      java: coreLines(`
|for (int size = 1; size < n; size *= 2) {
|    for (int lo = 0; lo < n; lo += 2 * size) {
look|        merge(a, lo, size);
|    }
|}`),
      py: coreLines(`
|size = 1
|while size < n:
|    for lo in range(0, n, 2 * size):
look|        merge(a, lo, size)
|    size *= 2`),
    },
  },
  {
    id: 'square', label: 'O(N²)', color: '#ff6b6b', work: '모든 짝 보기', steps: n => n * n,
    about: '데이터 하나마다 데이터 전체를 다시 봐요. N개짜리 줄이 N줄이라 정사각형이 돼요.',
    twice: ['4배', '가로도 2배, 세로도 2배라서 걸음은 4배예요.'],
    code: {
      java: coreLines(`
|int count = 0;
|for (int i = 0; i < n; i++) {
|    for (int j = 0; j < n; j++) {
look|        if (a[i] + a[j] == x) count++;
|    }
|}`),
      py: coreLines(`
|count = 0
|for i in range(n):
|    for j in range(n):
look|        if a[i] + a[j] == x: count += 1`),
    },
  },
];
export const kindById = id => KINDS.find(kind => kind.id === id);

export const STEP_SIZES = [4, 8];
const VALUES = { 4: [7, 2, 9, 4], 8: [7, 2, 9, 4, 8, 1, 6, 3] };
const SORTED = { 4: [2, 4, 7, 9], 8: [1, 2, 3, 4, 6, 7, 8, 9] };
const FIND = 7; // 두 크기에 모두 있는 값

export const dataFor = (kindId, n) => (kindId === 'log' ? SORTED : VALUES)[n];

// 프레임 하나 = 한 걸음. look: 지금 보는 데이터 칸, live: 아직 후보인 칸([앞, 뒤)), put: 이번 걸음이 남기는 블록 {row, col, text}
export function stepFrames(kindId, n) {
  const a = dataFor(kindId, n);
  const frames = [{ look: [], live: [0, n], put: null, say: `데이터 ${n}개가 있어요. '다음'을 눌러 한 걸음씩 세어 봐요.` }];
  const add = (say, look, put, live = [0, n]) => frames.push({ say, look, live, put });
  if (kindId === 'one') add(`첫 칸을 열어 ${a[0]}을 봤어요. 나머지 칸은 볼 필요가 없어요.`, [0], { row: 0, col: 0, text: '1' });
  if (kindId === 'log') {
    let lo = 0, hi = n;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      const right = a[mid] <= FIND;
      if (right) lo = mid; else hi = mid;
      add(`${FIND} 찾기: 가운데 값 ${a[mid]}을 보고 ${right ? '왼쪽' : '오른쪽'} 절반을 버렸어요. 남은 후보는 ${hi - lo}개예요.`,
        [mid], { row: 0, col: mid, text: String(frames.length) }, [lo, hi]);
    }
  }
  if (kindId === 'n') {
    let sum = 0;
    a.forEach((value, i) => { sum += value; add(`${i + 1}번째 값 ${value}을 더해서 합이 ${sum}이 됐어요.`, [i], { row: 0, col: i, text: String(i + 1) }); });
  }
  if (kindId === 'nlog') {
    let values = [...a];
    for (let size = 1, row = 0; size < n; size *= 2, row++) {
      const next = [];
      for (let lo = 0; lo < n; lo += 2 * size) {
        let i = lo, j = lo + size;
        while (i < lo + size || j < lo + 2 * size) {
          const left = j >= lo + 2 * size || (i < lo + size && values[i] <= values[j]);
          const value = values[left ? i++ : j++];
          add(`${row + 1}층: ${size}개짜리 묶음 둘을 합치는 중이에요. 남은 값 중 작은 ${value}을 옮겼어요.`,
            [], { row, col: next.length, text: String(value) });
          next.push(value);
        }
      }
      values = next;
    }
  }
  if (kindId === 'square') {
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      add(`i = ${i}, j = ${j}: ${a[i]} + ${a[j]} 짝을 봤어요.`, i === j ? [i] : [i, j], { row: i, col: j, text: String(i * n + j + 1) });
    }
  }
  return frames;
}

export const rowsFor = (kindId, n) => (kindId === 'square' ? n : kindId === 'nlog' ? Math.round(log2(n)) : 1);

const GAP = 2.05, SHELF = 1.3, FRONT = 2.7;
// 병합 정렬은 층마다 놓인 값을 읽어야 해서 줄 사이를 벌린다. 짝 보기는 정사각형으로 보이게 촘촘히 둔다.
const rowGap = kindId => (kindId === 'nlog' ? 3 : GAP);
export function stepsView(kindId, n, at) {
  const frames = stepFrames(kindId, n), now = frames[at], rows = rowsFor(kindId, n);
  const xOf = i => (i - (n - 1) / 2) * GAP, zOf = row => FRONT + row * rowGap(kindId);
  const data = dataFor(kindId, n).flatMap((value, i) => (i < now.live[0] || i >= now.live[1] ? [] : [{
    id: 'data-' + i, text: String(value), x: xOf(i), y: SHELF, z: 0, hot: now.look.includes(i), tip: `데이터 ${i}번 칸\n값 ${value}`,
  }]));
  const work = frames.slice(1, at + 1).map(({ put }, k) => ({
    id: 'work-' + (k + 1), text: put.text, x: xOf(put.col), y: 0, z: zOf(put.row), hot: k + 1 === at, tip: `${k + 1}번째 걸음`,
  }));
  const half = (n * GAP) / 2, front = zOf(rows - 1) + 1.2, robotX = half + 1.6;
  const robot = { x: robotX, y: 0, z: now.put ? zOf(now.put.row) : FRONT };
  const box = [];
  for (const x of [-half - .3, robotX + 1]) box.push({ x, y: SHELF + 2.2, z: -1 }, { x, y: 0, z: front });
  return {
    platforms: [{ id: 'shelf', x: 0, z: 0, w: n * GAP + .6, d: 2.3, h: SHELF, color: '#5fa3a8' }],
    plates: [], marks: [], pipes: [], blocks: [...data, ...work], robot,
    // 블록이 하나씩 놓여도 카메라가 흔들리지 않게 늘 다 놓였을 때의 범위를 담는다.
    focus: { x: 0, y: 1, z: front / 2, box },
    bounds: { minX: -half - 1.5, maxX: robotX + 1.5, minZ: -2, maxZ: front + .8, maxY: SHELF + 2.2 },
  };
}

// 큰 수를 '1.7만', '100억'처럼 짧게
export function shortNumber(value) {
  const n = Math.round(value);
  for (const [unit, name] of [[1e12, '조'], [1e8, '억'], [1e4, '만']]) {
    if (n >= unit) { const v = n / unit; return (v >= 100 ? Math.round(v).toLocaleString('ko-KR') : String(Math.round(v * 10) / 10)) + name; }
  }
  return n.toLocaleString('ko-KR');
}

export const GROWTH_SIZES = [2, 4, 8, 16];
const BAR = { gap: 4.9, w: 2.6, max: 8 };
const barX = i => (i - (KINDS.length - 1) / 2) * BAR.gap;
const barBounds = maxY => ({ minX: barX(0) - 5, maxX: barX(KINDS.length - 1) + 4, minZ: -2.6, maxZ: 4, maxY });

// 다섯 막대를 같은 눈금으로 세운다. 눈금은 가장 큰 N의 O(N²)에 맞춰 고정해서, N을 키우면 정말로 자란다.
export function growthView(n) {
  const most = GROWTH_SIZES.at(-1) ** 2;
  return {
    platforms: [], plates: [], marks: [], blocks: [], pipes: [], focus: null,
    robot: { x: barX(0) - 4, y: 0, z: 0 }, // 막대를 가리지 않게 왼쪽 옆에 선다
    bars: KINDS.map((kind, i) => ({
      id: kind.id, x: barX(i), z: 0, w: BAR.w, d: BAR.w, h: Math.max(.12, BAR.max * kind.steps(n) / most),
      color: kind.color, text: kind.steps(n) + '걸음', name: kind.label,
    })),
    bounds: barBounds(BAR.max + 2),
  };
}

export const LIMIT = 1e8; // 1초에 약 1억 걸음(문제 '이 코드는 통과할까?'와 같은 기준)
export const LIMIT_SIZES = [100, 1000, 1e4, 1e5, 1e6, 1e7];
export const VERDICT = {
  ok: { label: '통과', color: '#3ecf8e' },
  edge: { label: '아슬아슬', color: '#ffd36e' },
  over: { label: '시간 초과', color: '#ff6b6b' },
};
export const verdict = steps => (steps > LIMIT ? 'over' : steps > LIMIT / 2 ? 'edge' : 'ok');

const LINE = 6; // 제한선(1억 걸음)의 높이
export function limitView(n) {
  const z = BAR.w / 2 + .5, ends = [barX(0) - 3.6, barX(KINDS.length - 1) + 3.6], top = .35 + LINE - .1;
  return {
    platforms: ends.map((x, i) => ({ id: 'post-' + i, x, z, w: .9, d: .9, h: top, color: '#5fa3a8' })),
    plates: [], marks: [], focus: null,
    robot: { x: ends[0] - 1.6, y: 0, z: 3.4 },
    blocks: ends.map((x, i) => ({ id: 'line-' + i, text: '1억', x, y: top, z, hot: false, tip: '제한선\n1초에 할 수 있는 약 1억 걸음' })),
    pipes: [{ id: 'line', from: 'line-0', to: 'line-1', low: true, hot: true }],
    bars: KINDS.map((kind, i) => {
      const steps = kind.steps(n);
      return {
        id: kind.id, x: barX(i), z: 0, w: BAR.w, d: BAR.w, h: Math.max(.12, LINE * Math.min(1.3, steps / LIMIT)),
        color: VERDICT[verdict(steps)].color, text: shortNumber(steps), name: kind.label,
      };
    }),
    bounds: { ...barBounds(LINE * 1.3 + 2), minX: ends[0] - 3.4, maxX: ends[1] + 1.4 },
  };
}

const TWICE = KINDS.map(kind => kind.twice[0]);
export const GROWTH_QUIZ = KINDS.map(kind => ({
  q: `N이 2배가 되면 ${kind.label}의 걸음 수는 어떻게 될까요?`, options: TWICE, answer: kind.twice[0], why: kind.twice[1],
}));

const LABELS = KINDS.map(kind => kind.label);
export const CODE_QUIZ = [
  {
    q: '반복문이 하나예요.', answer: 'O(N)', why: '반복문이 N번 돌고, 한 번 돌 때 하는 일은 정해져 있어요.',
    java: 'for (int i = 0; i < n; i++) {\n    sum += a[i];\n}',
    py: 'for i in range(n):\n    sum += a[i]',
  },
  {
    q: '반복문 안에 반복문이 있어요. 안쪽은 i 다음부터 돌아요.', answer: 'O(N²)', why: '정확히는 N × (N - 1) ÷ 2번이에요. 절반이어도 N이 2배면 약 4배로 늘어서 O(N²)이에요. ÷ 2 같은 상수는 버려요.',
    java: 'for (int i = 0; i < n; i++) {\n    for (int j = i + 1; j < n; j++) {\n        if (a[i] == a[j]) same++;\n    }\n}',
    py: 'for i in range(n):\n    for j in range(i + 1, n):\n        if a[i] == a[j]: same += 1',
  },
  {
    q: '반복문 두 개가 나란히 있어요.', answer: 'O(N)', why: '겹친 것이 아니라 이어진 것이라 곱하지 않고 더해요. N + N = 2N이고, 상수 2는 버려요.',
    java: 'for (int i = 0; i < n; i++) sum += a[i];\nfor (int i = 0; i < n; i++) max = Math.max(max, a[i]);',
    py: 'for i in range(n): total += a[i]\nfor i in range(n): best = max(best, a[i])',
  },
  {
    q: 'i가 1씩 늘지 않고 2배씩 커져요.', answer: 'O(log N)', why: '1, 2, 4, 8…로 커져서 N에 금방 닿아요. N이 100만이어도 20번이면 끝나요.',
    java: 'for (int i = 1; i < n; i *= 2) {\n    count++;\n}',
    py: 'i = 1\nwhile i < n:\n    count += 1\n    i *= 2',
  },
  {
    q: '안쪽 반복문이 늘 10번만 돌아요.', answer: 'O(N)', why: '반복문이 겹쳤다고 무조건 O(N²)은 아니에요. 안쪽이 N과 상관없이 10번이니 10N이고, 상수 10은 버려요.',
    java: 'for (int i = 0; i < n; i++) {\n    for (int d = 0; d < 10; d++) {\n        if (a[i] == d) count[d]++;\n    }\n}',
    py: 'for i in range(n):\n    for d in range(10):\n        if a[i] == d: count[d] += 1',
  },
  {
    q: '바깥은 N번, 안쪽은 k가 2배씩 커져요.', answer: 'O(N log N)', why: '겹친 반복문은 곱해요. 바깥 N번 × 안쪽 log N번이에요.',
    java: 'for (int i = 0; i < n; i++) {\n    for (int k = 1; k < n; k *= 2) {\n        count++;\n    }\n}',
    py: 'for i in range(n):\n    k = 1\n    while k < n:\n        count += 1\n        k *= 2',
  },
  {
    q: '반복문이 없어요.', answer: 'O(1)', why: '두 칸만 열어 보니 N이 커져도 걸음이 늘지 않아요.',
    java: 'int gap = a[n - 1] - a[0];',
    py: 'gap = a[n - 1] - a[0]',
  },
].map(item => ({ ...item, options: LABELS }));

const PASS = '통과', OVER = '시간 초과';
// steps: 답을 확인할 걸음 수. 테스트가 1억과 비교해서 정답을 검사한다.
export const LIMIT_QUIZ = [
  { q: '학생이 최대 1,000명이에요. 모든 두 명 짝을 비교하면?', steps: 1e3 ** 2, why: '1,000 × 1,000 = 100만 걸음이에요. 1억보다 훨씬 작아요.' },
  { q: '학생이 최대 10만 명이에요. 모든 두 명 짝을 비교하면?', steps: 1e5 ** 2, why: '10만 × 10만 = 100억 걸음이에요. 1억의 100배라서 O(N log N)이나 O(N) 풀이를 찾아야 해요.' },
  { q: '점수가 최대 10만 개예요. 정렬한 뒤 한 번 훑으면?', steps: 1e5 * log2(1e5) + 1e5, why: '정렬이 10만 × 17 = 약 170만 걸음이고, 훑기 10만을 더해도 넉넉해요.' },
  { q: 'N이 최대 10억이에요. 1부터 N까지 반복문으로 더하면?', steps: 1e9, why: 'O(N)이어도 N이 10억이면 10억 걸음이에요. N × (N + 1) ÷ 2 공식을 쓰면 O(1)이에요.' },
  { q: '숫자 10만 개에 질문이 10만 번 와요. 질문마다 처음부터 끝까지 찾으면?', steps: 1e5 * 1e5, why: '질문 10만 × 찾기 10만 = 100억 걸음이에요. 질문 횟수도 꼭 곱해야 해요.' },
  { q: '정렬된 숫자 10만 개에 질문이 10만 번 와요. 질문마다 이분 탐색을 하면?', steps: 1e5 * log2(1e5), why: '질문 10만 × 찾기 17 = 약 170만 걸음이에요.' },
].map(item => ({ ...item, options: [PASS, OVER], answer: item.steps <= LIMIT ? PASS : OVER }));

// 문제의 N을 보고 거꾸로 고르는 표. most(N의 최댓값)에서 steps가 1억을 넘지 않는지 테스트가 검사한다.
export const LIMIT_TABLE = [
  { n: '20 이하', label: 'O(2^N)', most: 20, steps: n => 2 ** n, tools: '모든 경우 해 보기(부분집합)' },
  { n: '400 이하', label: 'O(N³)', most: 400, steps: n => n ** 3, tools: '3중 반복문' },
  { n: '5,000 이하', label: 'O(N²)', most: 5000, steps: n => n ** 2, tools: '이중 반복문, 표 채우기 DP' },
  { n: '100만 이하', label: 'O(N log N)', most: 1e6, steps: n => n * log2(n), tools: '정렬, 힙, 이분 탐색 여러 번' },
  { n: '1,000만 이하', label: 'O(N)', most: 1e7, steps: n => n, tools: '한 번 훑기, 투 포인터, 누적 합' },
  { n: '그보다 크면', label: 'O(log N), O(1)', most: 1e18, steps: log2, tools: '이분 탐색, 공식' },
];

export const PRACTICE = [
  { id: 'handshake', text: '악수 횟수를 직접 세며 O(N²) 만나기' },
  { id: 'sum-race', text: 'O(N)을 O(1)로 바꾸기' },
  { id: 'pass-check', text: 'N과 복잡도로 통과 판정하기' },
  { id: 'fast-queries', text: '질문이 많을 때 O(N + Q)로 줄이기' },
];
