// 실험실 연산 하나를 "단계"로 쪼갠다. 시안(힙에 5 넣기)의 구조를 실험실마다 쓰려는 것이다:
//   단계 버튼 · "n / m단계" · 현재 줄이 강조되는 코드 · 배열로 보기 · 변수 표.
// 각 단계(프레임) = { state, mark, say, lines, row, slots }
//   state  그 단계의 자료구조 상태(3D와 배열이 이걸 그린다. 마지막 단계는 lab.apply의 결과 상태와 같다)
//   mark   3D에서 주황·빛낼 자리 ({ touched, slot, path, dist } — lab.items/labViews가 읽는 모양)
//   say    그 단계에서 하는 일 한 줄
//   lines  강조할 핵심 코드 줄의 이름들(labCore.js)
//   row    변수 표 한 줄(표 머리 cols 순서). 처음 칸은 "하는 일"
//   slots  이 단계가 가리키는 칸 번호들(표 줄·배열 칸·3D 블록이 서로 빛나게 이어 준다)
// 이 파일은 three.js 없이 계산만 한다.

import { GRAPH_NODES, HASH_SLOTS, adjacency, bstTree, codeSum, slotOf } from './labs.js';
import { LAB_CORE } from './labCore.js';

const show = list => (list.length ? list.join(' ') : '(비어 있음)');

// ---------- 표 머리(연산을 고르기만 해도 보여 줄 수 있게 따로 둔다) ----------
const STACK_COLS = ['값', '스택 (아래→위)'], QUEUE_COLS = ['값', '줄 (앞→뒤)'], HASH_COLS = ['key', '코드 합', '버킷', '결과'], BST_COLS = ['node', 'x', '결과'];
const COLS = {
  stack: { push: STACK_COLS, pop: STACK_COLS, peek: STACK_COLS },
  queue: { append: QUEUE_COLS, appendleft: QUEUE_COLS, popleft: QUEUE_COLS, pop: QUEUE_COLS },
  hash: { add: HASH_COLS, has: HASH_COLS, remove: HASH_COLS },
  heap: { push: ['i', 'p (부모)', 'h[i]', 'h[p]', '결과'], pop: ['i', 'c (자식)', 'h[i]', 'h[c]', '결과'], peek: ['i', 'h[i]'] },
  bst: { find: BST_COLS, insert: BST_COLS },
  graph: { neighbors: ['u', '이웃'], bfs: ['u (꺼낸 점)', '새로 알아낸 점', '알아낸 점 수'], connect: ['a', 'b', '결과'] },
};

export const traceMeta = (labId, op) => ({ code: LAB_CORE[labId]?.[op], cols: COLS[labId]?.[op] ?? [] });

const frame = (state, mark, say, lines, row, slots = []) => ({ state, mark, say, lines, row, slots });

// ---------- 스택·큐 ----------
function linearTrace(labId, state, op, value, result) {
  const n = state.length, after = result.state;
  const at = op === 'popleft' || op === 'appendleft' ? 0 : n - 1; // 건드릴 자리(빼는 쪽·보는 쪽)
  const fmt = list => show(list);
  if (op === 'push' || op === 'append' || op === 'appendleft') {
    const addAt = op === 'appendleft' ? 0 : after.length - 1;
    return [
      frame(state, {}, labId === 'stack' ? `스택은 맨 위에만 넣어요. 지금 맨 위는 ${n ? state[n - 1] : '(비어 있음)'}이에요. 배열이 꽉 찼다면 먼저 늘려요.` : '줄이 지금 이래요. 배열이 꽉 찼다면 먼저 늘리고, 넣을 값을 줄의 끝에 세워요.', ['room'], ['준비', String(value), fmt(state)]),
      frame(after, { touched: addAt }, result.note, ['put'], ['넣기', String(value), fmt(after)], [addAt]),
    ];
  }
  if (op === 'peek') {
    return [frame(state, { touched: at }, result.note, ['peek'], ['맨 위 보기', String(result.result), fmt(state)], [at])];
  }
  const word = op === 'popleft' ? '맨 앞' : labId === 'stack' ? '맨 위' : '맨 뒤';
  return [
    frame(state, { touched: at }, `${word}의 ${result.result}을(를) 볼게요.`, ['look'], [`${word} 보기`, String(result.result), fmt(state)], [at]),
    frame(after, {}, result.note, ['take'], ['꺼내기', String(result.result), fmt(after)]),
  ];
}

// ---------- 해시 테이블 ----------
// 구현 과정과 같은 순서로 걷는다: 번호 계산 → 버킷 열기 → 버킷 안의 키와 하나씩 비교 → 잇기·빼기.
function hashTrace(state, op, value, result) {
  const key = String(value), sum = codeSum(key), slot = slotOf(key);
  const chain = state.order.filter(item => slotOf(item) === slot);
  const row = (doing, outcome) => [doing, key, String(sum), String(slot), outcome];
  const frames = [
    frame(state, {}, `"${key}"의 글자 코드를 모두 더하면 ${sum}이에요.`, ['sum'], ['코드 합', key, String(sum), '–', '–']),
    frame(state, { slot }, `${sum} % ${HASH_SLOTS} = ${slot}이라서 ${slot}번 버킷을 열어요.`, ['bucket'], row('버킷 번호', '–'), [slot]),
  ];
  for (const item of chain) {
    if (item !== key) {
      frames.push(frame(state, { slot }, `"${item}"와(과) 비교해요. 다르니 다음 키로 가요.`, ['compare', 'next'], row(`"${item}"와 비교`, '달라요'), [slot]));
      continue;
    }
    if (op !== 'remove') {
      frames.push(frame(state, { slot }, result.note, ['compare'], row(`"${item}"와 비교`, op === 'has' ? result.result : '이미 있음'), [slot]));
      return frames;
    }
    frames.push(frame(state, { slot }, `"${item}"와(과) 비교해요. 찾았어요.`, ['compare'], row(`"${item}"와 비교`, '같아요'), [slot]));
    frames.push(frame(result.state, { slot }, result.note, [chain[0] === key ? 'head' : 'link', 'found'], row('연결에서 빼기', '뺌'), [slot]));
    return frames;
  }
  const end = { add: ['끝에 잇기', '넣음'], has: ['끝까지 확인', result.result], remove: ['끝까지 확인', '없음'] }[op];
  frames.push(frame(result.state, { slot }, result.note, ['miss'], row(...end), [slot]));
  return frames;
}

// ---------- 힙 ----------
function heapTrace(state, op, value, result) {
  const frames = [];
  const n = state.length;
  const mk = (arr, touched, say, lines, row, slots, comparison) => {
    const step = frame([...arr], { touched }, say, lines, row, slots);
    if (comparison) step.comparison = comparison;
    frames.push(step);
  };
  if (op === 'peek') {
    mk(state, 0, result.note, ['top'], ['맨 위 보기', '0', String(state[0])], [0]);
    return frames;
  }
  if (op === 'push') {
    const arr = [...state, value];
    let i = n;
    mk(arr, i, `${value}을(를) 맨 끝 [${i}]에 붙였어요.`, ['put'], ['맨 끝에 넣기', String(i), '–', String(value), '–', `i = ${i}`], [i]);
    while (i > 0) {
      const p = (i - 1) >> 1;
      const comparison = { current: i, candidates: [p], chosen: p };
      if (arr[p] <= arr[i]) {
        mk(arr, i, `부모 [${p}]의 ${arr[p]}이(가) ${arr[i]}보다 작거나 같아서 여기서 멈춰요.`, ['pick', 'compare'], ['부모와 비교', String(i), String(p), String(arr[i]), String(arr[p]), `${arr[p]} ≤ ${arr[i]} → 멈춤`], [i, p], comparison);
        return frames;
      }
      mk(arr, i, `부모 [${p}]의 ${arr[p]}와 비교해요. ${arr[i]} < ${arr[p]}이니 바꿔야 해요.`, ['pick', 'compare'], ['부모와 비교', String(i), String(p), String(arr[i]), String(arr[p]), `${arr[i]} < ${arr[p]} → 바꾼다`], [i, p], comparison);
      [arr[p], arr[i]] = [arr[i], arr[p]];
      mk(arr, p, `${arr[p]}을(를) 위 [${p}]로 올리고, ${arr[i]}은(는) [${i}]로 내려요.`, ['swap'], ['자리 바꾸기', `${i} → ${p}`, '–', '–', '–', `h[${p}] = ${arr[p]}, h[${i}] = ${arr[i]}`], [i, p]);
      i = p;
    }
    mk(arr, 0, 'i가 0, 맨 위까지 올라왔어요. 가장 작은 값이 맨 위에 있어요.', ['loop'], ['끝', '0', '–', String(arr[0]), '–', 'i = 0 → 반복 끝'], [0]);
    return frames;
  }
  // pop
  const top = state[0];
  mk(state, 0, `가장 작은 ${top}을(를) 꺼낼 거예요.`, ['top'], ['맨 위 꺼내기', '0', '–', String(top), '–', `top = ${top}`], [0]);
  const arr = state.slice(0, -1);
  if (!arr.length) {
    mk(arr, null, result.note, ['last', 'return'], ['끝', '–', '–', '–', '–', '힙이 비었어요'], []);
    return frames;
  }
  arr[0] = state[n - 1];
  let i = 0;
  mk(arr, 0, `맨 끝 값 ${arr[0]}을(를) 맨 위로 옮겨요.`, ['last'], ['맨 끝을 맨 위로', '0', '–', String(arr[0]), '–', `h[0] = ${arr[0]}`], [0]);
  for (;;) {
    const candidates = [2 * i + 1, 2 * i + 2].filter(child => child < arr.length);
    if (!candidates.length) {
      mk(arr, i, `[${i}]에는 자식이 없어서 여기서 멈춰요.`, ['loop', 'return'], ['자식 비교', String(i), '–', String(arr[i]), '–', '자식 없음 → 멈춤'], [i]);
      return frames;
    }
    const [left, right] = candidates;
    const c = right !== undefined && arr[right] < arr[left] ? right : left;
    const comparison = { current: i, candidates, chosen: c };
    if (arr[i] <= arr[c]) {
      mk(arr, i, `자식 [${c}]의 ${arr[c]}보다 ${arr[i]}이(가) 작거나 같아서 멈춰요.`, ['pick', 'compare', 'return'], ['자식 비교', String(i), String(c), String(arr[i]), String(arr[c]), `${arr[i]} ≤ ${arr[c]} → 멈춤`], [i, c], comparison);
      return frames;
    }
    mk(arr, i, `자식 [${c}]의 ${arr[c]}와 비교해요. ${arr[c]} < ${arr[i]}이니 바꿔야 해요.`, ['pick', 'compare'], ['자식 비교', String(i), String(c), String(arr[i]), String(arr[c]), `${arr[c]} < ${arr[i]} → 바꾼다`], [i, c], comparison);
    [arr[i], arr[c]] = [arr[c], arr[i]];
    mk(arr, c, `${arr[i]}을(를) 위 [${i}]로 올리고, ${arr[c]}은(는) [${c}]로 내려요.`, ['swap'], ['자리 바꾸기', `${i} → ${c}`, '–', '–', '–', `h[${i}] = ${arr[i]}, h[${c}] = ${arr[c]}`], [i, c]);
    i = c;
  }
}

// ---------- 이진 탐색 트리 ----------
function bstTrace(state, op, value, result) {
  const frames = [];
  const found = state.includes(value);
  const { nodes } = bstTree(state);
  const compared = [];
  let cur = state.length ? state[0] : null;
  while (cur !== null) {
    compared.push(cur);
    const side = value < cur ? 'left' : 'right';
    const verdict = cur === value ? '같아요' : value < cur ? '작아서 왼쪽' : '커서 오른쪽';
    const idx = state.indexOf(cur);
    frames.push(frame(state, { path: [...compared] }, `${cur}와 비교해요. ${value}은(는) ${cur}보다 ${cur === value ? '같아서 찾았어요.' : value < cur ? '작으니 왼쪽으로 가요.' : '크니 오른쪽으로 가요.'}`,
      cur !== value ? ['compare', side] : op === 'find' ? ['match'] : ['compare', 'return'], ['비교', String(cur), String(value), verdict], [idx]));
    if (cur === value) break;
    const next = nodes.get(cur)[side];
    cur = next ? next.value : null;
  }
  if (op === 'find') {
    if (!found) frames.push(frame(state, { path: [...compared] }, `더 갈 곳이 없어서 ${value}은(는) 없다는 걸 알았어요.`, ['empty'], ['끝', '–', String(value), 'False'], [state.indexOf(compared[compared.length - 1])]));
    return frames;
  }
  if (!found) {
    const k = result.state.indexOf(value);
    frames.push(frame(result.state, { path: result.path }, result.note, ['empty'], ['빈 자리에 달기', '–', String(value), '넣음'], [k]));
  }
  return frames;
}

// ---------- 그래프 ----------
function graphTrace(state, op, value, result) {
  const idxOf = node => GRAPH_NODES.indexOf(node);
  if (op === 'neighbors') return [frame(state, { path: result.path }, result.note, ['look'], ['이웃 읽기', String(value), result.result], [idxOf(value)])];
  if (op === 'connect') {
    const [a, b] = String(value).split('-');
    const exists = result.result === '이미 있음';
    const frames = [frame(state, { path: [a, b] }, `${a}와 ${b}를 이을 거예요.`, ['check'], ['이으려는 두 점', a, b, '–'], [idxOf(a), idxOf(b)])];
    frames.push(frame(result.state, { path: [a, b] }, result.note, exists ? ['check'] : ['link'], ['목록에 적기', a, b, exists ? '이미 있음' : '이었음'], [idxOf(a), idxOf(b)]));
    return frames;
  }
  // bfs: 점 하나를 꺼낼 때마다 한 단계
  const graph = adjacency(state.edges);
  const dist = { [value]: 0 };
  const queue = [value];
  const known = [value];
  const frames = [frame(state, { path: [...known], dist: { ...dist } }, `${value}에서 시작해요. 거리 0이에요.`, ['start'], ['시작', value, value, '1'], [idxOf(value)])];
  for (let k = 0; k < queue.length; k += 1) {
    const v = queue[k], fresh = [];
    for (const w of graph[v]) if (dist[w] === undefined) { dist[w] = dist[v] + 1; queue.push(w); known.push(w); fresh.push(w); }
    frames.push(frame(state, { path: [...known], dist: { ...dist } },
      fresh.length ? `${v}을(를) 꺼내 이웃을 봐요. 새로 ${fresh.map(w => `${w}(거리 ${dist[w]})`).join(', ')}을(를) 알아냈어요.` : `${v}을(를) 꺼내 이웃을 봐요. 새로 알아낼 점은 없어요.`,
      fresh.length ? ['take', 'look', 'found'] : ['take', 'look'], ['점 꺼내기', v, fresh.join(' ') || '–', String(known.length)], [idxOf(v), ...fresh.map(idxOf)]));
  }
  return frames;
}

// lab.apply가 돌려준 result(오류 아님)를 단계들로 풀어낸다.
export function traceFrames(lab, state, op, value, result) {
  switch (lab.id) {
    case 'stack': case 'queue': return linearTrace(lab.id, state, op, value, result);
    case 'hash': return hashTrace(state, op, value, result);
    case 'heap': return heapTrace(state, op, value, result);
    case 'bst': return bstTrace(state, op, value, result);
    case 'graph': return graphTrace(state, op, value, result);
    default: return [frame(result.state, {}, result.note, [], null)];
  }
}

// ---------- 배열로 보기 ----------
// 배열 칸 하나 = { label, text, slots, hot }. slots는 3D 블록의 slot과 같은 번호다.
export function arrayCells(labId, state, mark = {}) {
  const onPath = new Set(mark.path ?? []);
  switch (labId) {
    case 'stack': case 'queue': case 'heap':
      return state.map((value, i) => ({ label: `[${i}]`, text: String(value), slots: [i], hot: i === mark.touched }));
    case 'hash': {
      const drawers = Array.from({ length: HASH_SLOTS }, () => []);
      for (const key of state.order) drawers[slotOf(key)].push(key);
      return drawers.map((drawer, i) => ({ label: `${i}번`, text: drawer.join(', ') || '·', slots: [i], hot: i === mark.slot, empty: !drawer.length }));
    }
    case 'bst': return state.map((value, k) => ({ label: `${k + 1}번째`, text: String(value), slots: [k], hot: onPath.has(value) }));
    case 'graph': {
      const adj = adjacency(state.edges);
      return GRAPH_NODES.map((node, i) => ({ label: node, text: adj[node].join(' ') || '·', slots: [i], hot: onPath.has(node), empty: !adj[node].length }));
    }
    default: return [];
  }
}

export const ARRAY_TITLE = {
  stack: '배열로 보면 (아래→위)', queue: '줄 순서로 보면 (앞→뒤)', heap: '배열로 보면 (나무를 위에서 아래로, 왼쪽에서 오른쪽으로 적은 것)',
  hash: '버킷으로 보면 (칸 = 버킷 번호)', bst: '넣은 순서로 보면', graph: '인접 리스트로 보면 (점: 이웃들)',
};
