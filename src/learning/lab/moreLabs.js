// 실험실의 동적 배열·연결 리스트·유니온 파인드. 모양은 labs.js의 다른 실험실과 같다.
// 상태는 바꾸지 않고 늘 새 상태를 돌려준다. 노드 번호와 parent·next 배열은 구현 과정의 코드와 같다.
import { choices } from './labTools.js';

const HOT = '#ff5a1f', CREAM = '#f6f0e4', PIPE = '#3f5f66', CELL = '#5fa3a8';
const intOf = raw => (/^-?\d+$/.test(raw) ? Number(raw) : null);
const pairOf = raw => { const match = /^(\d+)\s*(?:-|,|→|\s)\s*(\d+)$/.exec(raw); return match && [Number(match[1]), Number(match[2])]; };
const picks = (list, count, ok) => list.slice(count % list.length).concat(list).find(ok);

// ---------- 동적 배열 ----------
const at = (state, index) => Number.isInteger(index) && index >= 0 && index < state.values.length;
const noSlot = state => (state.values.length ? { error: `0번부터 ${state.values.length - 1}번까지 값이 있어요. 그 안의 번호를 적어 주세요.` } : { error: '배열이 비어 있어요. 먼저 add로 넣어 보세요.' });

export const array = {
  id: 'array',
  tool: null,
  about: '몇 개를 담을지 미리 몰라도 돼요. 칸이 남으면 바로 넣고, 꽉 차면 넓은 곳으로 옮긴 뒤 넣어요.',
  web: '댓글 목록, 검색 결과, 장바구니처럼 순서대로 쌓아 두고 번호로 꺼내는 거의 모든 목록이 이렇게 움직여요. Java ArrayList, JS 배열, 파이썬 list가 동적 배열이에요.',
  legend: [[CELL, '배열의 칸 (비어 있을 수 있어요)'], [CREAM, '담긴 값'], [HOT, '방금 넣었거나 본 값']],
  reading: '낮은 단 하나가 배열의 한 칸이고 앞면의 [번호]가 칸 번호예요. 블록이 없는 단은 빈칸이에요. 꽉 찬 배열에 넣으면 칸이 두 배로 늘어나요. 가운데를 빼면 뒤의 블록이 한 칸씩 당겨져요.',
  valueHint: '값은 -999부터 999 사이의 정수로, 칸 번호는 0부터 세서 적어 주세요.',
  initial: () => ({ values: [7, 2, 9, 4], capacity: 4 }),
  ops: [
    { id: 'add', label: 'append (맨 뒤에 넣기)', java: 'add (맨 뒤에 넣기)', needsValue: true },
    { id: 'get', label: 'get (번호로 꺼내 보기)', needsValue: true },
    { id: 'remove', label: 'pop (그 번호 빼기)', java: 'remove (그 번호 빼기)', needsValue: true },
  ],
  suggest(state, count, op) {
    if (op === 'add') { const used = new Set(state.values); return picks([5, 1, 8, 3, 6, 11, 12, 13], count, value => !used.has(value)) ?? 10 + count; }
    return state.values.length ? count % state.values.length : 0;
  },
  parse(raw) { const value = intOf(raw); return value !== null && Math.abs(value) < 1000 ? value : null; },
  apply(state, op, value) {
    const { values, capacity } = state, n = values.length;
    if (op === 'add') {
      const grows = n === capacity;
      return { state: { values: [...values, value], capacity: grows ? capacity * 2 : capacity }, result: null, cost: grows ? n + 1 : 1, touched: n,
        py: `a.append(${value})`, java: `a.add(${value});`,
        note: grows ? `${n}칸이 꽉 차서 ${capacity * 2}칸으로 늘리며 값 ${n}개를 옮기고, ${value}을(를) [${n}]에 넣었어요. 두 배씩 늘리니 이렇게 옮기는 일은 가끔만 생겨요.`
          : `빈칸이 있어서 ${value}을(를) [${n}]에 바로 넣었어요.` };
    }
    if (!at(state, value)) return noSlot(state);
    if (op === 'get') {
      return { state, result: values[value], cost: 1, touched: value, py: `a[${value}]`, java: `a.get(${value});`,
        note: `[${value}]에는 ${values[value]}이(가) 있어요. 번호만 알면 그 칸을 바로 열어서 1걸음이에요.` };
    }
    const moved = n - 1 - value;
    return { state: { values: values.filter((_, i) => i !== value), capacity }, result: values[value], cost: 1 + moved, out: true,
      py: `a.pop(${value})`, java: `a.remove(${value});`,
      note: `[${value}]의 ${values[value]}을(를) 뺐어요. ` + (moved ? `빈자리가 생기지 않게 뒤의 값 ${moved}개를 한 칸씩 당겼어요.` : '맨 뒤라서 당길 값이 없어요.') };
  },
  predict(state, op, value) {
    const n = state.values.length;
    if (op === 'add') return n === state.capacity ? { q: `칸 ${n}개가 꽉 찼어요. 새 값을 넣기 전에 값을 몇 개 옮길까요?`, options: choices(n, [0, n * 2, 1], k => k + '개') } : null;
    if (!at(state, value)) return null;
    if (op === 'get') return { q: `[${value}]에서는 어떤 값이 나올까요?`, options: choices(state.values[value], [state.values[value - 1], state.values[value + 1], state.values[0]]) };
    const moved = n - 1 - value;
    return { q: `[${value}]의 값을 빼면 몇 개를 한 칸씩 당겨야 할까요?`, options: choices(moved, [moved + 1, value === moved ? undefined : value, moved ? 0 : n], k => k + '개') };
  },
};

// ---------- 연결 리스트 ----------
// 노드는 번호로 부른다. values[노드] = 값(빈 노드는 null), next[노드] = 다음 노드(-1은 끝). 맨 앞은 늘 0번 노드다.
export const LIST_NODES = 6;
export function listOrder({ next }) {
  const order = [];
  for (let node = 0; node !== -1; node = next[node]) order.push(node);
  return order;
}
const nodeOf = (state, value) => listOrder(state).find(node => state.values[node] === value) ?? -1;
const nameOf = (state, node) => (node === -1 ? '없음(-1)' : String(state.values[node]));

export const linkedList = {
  id: 'linked-list',
  tool: null,
  about: '값은 제자리에 그대로 있고 연결만 바뀌어요. 그래서 끼워 넣거나 뺄 때 다른 값을 옮기지 않아요. 여기서는 바로 앞 노드를 알 때 그 뒤에 넣고 빼요.',
  web: '음악 재생 목록의 "다음 곡으로 추가", 최근에 쓴 것부터 남기는 LRU 캐시, 해시 테이블의 버킷 안이 이렇게 이어져 있어요.',
  legend: [[CELL, '노드 자리'], [CREAM, '노드에 담긴 값'], [HOT, '방금 보거나 바꾼 노드'], [PIPE, '관 = 다음 노드로 가는 연결']],
  reading: '블록은 넣은 자리에 그대로 있고, 위의 "몇 번째" 표시와 관이 순서를 나타내요. 앞면의 [번호]는 노드 번호예요. 넣고 뺄 때 블록이 움직이지 않고 관만 바뀌는 걸 보세요.',
  valueHint: '0부터 999 사이의 값을 적어 주세요. 넣을 때는 14-6처럼 적어요(14 뒤에 6 넣기).',
  initial: () => ({ values: [14, 9, 18, null, null, null], next: [2, -1, 1, -1, -1, -1] }),
  ops: [
    { id: 'insert', label: 'insert_after (뒤에 넣기, 예: 14-6)', java: 'insertAfter (뒤에 넣기, 예: 14-6)', needsValue: true },
    { id: 'remove', label: 'remove_after (그 값의 뒤를 빼기)', java: 'removeAfter (그 값의 뒤를 빼기)', needsValue: true },
    { id: 'find', label: 'find (자리 찾기)', needsValue: true },
  ],
  suggest(state, count, op) {
    const values = listOrder(state).map(node => state.values[node]);
    if (op === 'find') return values[(count + 1) % values.length];
    if (op === 'remove') return values[count % Math.max(1, values.length - 1)];
    return values[count % values.length] + '-' + (picks([6, 11, 5, 20, 3, 17, 25], count, value => !values.includes(value)) ?? 30 + count);
  },
  parse(raw, op) {
    if (op === 'insert') { const pair = pairOf(raw); return pair && pair.every(value => value < 1000) ? pair.join('-') : null; }
    const value = intOf(raw);
    return value !== null && value >= 0 && value < 1000 ? value : null;
  },
  apply(state, op, value) {
    if (op === 'find') {
      const order = listOrder(state), node = nodeOf(state, value);
      const path = node === -1 ? order : order.slice(0, order.indexOf(node) + 1);
      return { state, result: String(node), cost: path.length, path, py: `find(${value})`, java: `find(${value});`,
        note: node === -1 ? `끝까지 ${path.length}개를 봤지만 ${value}은(는) 없어요. 없으면 -1을 돌려줘요.` : `맨 앞부터 ${path.length}개를 보고 ${value}을(를) ${node}번 노드에서 찾았어요. 뒤에 있을수록 오래 따라가요.` };
    }
    const [anchorValue, added] = op === 'insert' ? String(value).split('-').map(Number) : [value];
    const anchor = nodeOf(state, anchorValue);
    if (anchor === -1) return { error: `${anchorValue}은(는) 이 연결 리스트에 없어요. 들어 있는 값을 적어 주세요.` };
    if (op === 'insert') {
      if (nodeOf(state, added) !== -1) return { error: `${added}은(는) 이미 있어요. 다른 값을 넣어 보세요.` };
      const node = state.values.indexOf(null);
      if (node === -1) return { error: `노드 ${LIST_NODES}개를 모두 썼어요. 먼저 빼 보세요.` };
      const values = [...state.values], next = [...state.next];
      values[node] = added;
      next[node] = next[anchor];
      next[anchor] = node;
      return { state: { values, next }, result: null, cost: 2, path: [anchor, node], py: `insert_after(${anchor}, ${node})`, java: `insertAfter(${anchor}, ${node});`,
        note: `${anchorValue} 뒤에 ${added}을(를) 이었어요. 연결 두 개만 바꿨고 다른 값은 하나도 움직이지 않았어요.` };
    }
    const target = state.next[anchor];
    const call = { py: `remove_after(${anchor})`, java: `removeAfter(${anchor});` };
    if (target === -1) return { ...call, state, result: '없음', cost: 1, path: [anchor], note: `${anchorValue}이(가) 맨 끝이라 뒤에 뺄 노드가 없어요.` };
    const values = [...state.values], next = [...state.next];
    next[anchor] = next[target];
    values[target] = null;
    next[target] = -1;
    return { ...call, state: { values, next }, result: state.values[target], cost: 1, path: [anchor], out: true,
      note: `${anchorValue}이(가) ${state.values[target]}을(를) 건너뛰고 ${nameOf(state, state.next[target])}을(를) 가리켜요. 연결 하나만 바꿔서 뺐어요.` };
  },
  predict(state, op, value) {
    if (op === 'find') {
      const { cost } = this.apply(state, op, value), size = listOrder(state).length;
      return { q: `${value}을(를) 찾으려면 맨 앞부터 노드를 몇 개 볼까요?`, options: choices(cost, [cost + 1, cost > 1 ? cost - 1 : undefined, size], k => k + '개') };
    }
    if (this.apply(state, op, value).error) return null;
    const [anchorValue, added] = String(value).split('-').map(Number);
    const anchor = nodeOf(state, anchorValue), after = state.next[anchor];
    if (op === 'insert') {
      return { q: `${anchorValue} 뒤에 ${added}을(를) 넣어요. ${added}의 next는 먼저 누구를 가리켜야 할까요?`,
        options: choices(nameOf(state, after), [nameOf(state, anchor), nameOf(state, -1), nameOf(state, 0)]) };
    }
    if (after === -1) return null;
    return { q: `${anchorValue}의 뒤를 빼면, ${anchorValue}은(는) 이제 누구를 가리킬까요?`,
      options: choices(nameOf(state, state.next[after]), [nameOf(state, after), nameOf(state, -1), nameOf(state, anchor)]) };
  },
};

// ---------- 유니온 파인드 ----------
// parent[x] = x면 대표다. size는 대표일 때만 뜻이 있다(그 무리의 크기).
export function climb(parent, x) {
  const path = [x];
  while (parent[path.at(-1)] !== path.at(-1)) path.push(parent[path.at(-1)]);
  return path;
}
// 구현 과정의 find처럼 대표를 찾고, 지나온 원소를 모두 대표 바로 아래로 옮긴다.
export function findRoot(state, x) {
  const path = climb(state.parent, x), root = path.at(-1);
  const parent = [...state.parent];
  for (const node of path) parent[node] = root;
  return { path, root, state: { ...state, parent }, moved: path.filter(node => state.parent[node] !== root) };
}
const PAIRS = ['2-5', '6-3', '1-4', '6-0', '2-3', '5-6'];

export const unionFind = {
  id: 'union-find',
  tool: 'union-find',
  about: '0번부터 6번까지 일곱 명이 있어요. 무리를 합치고, 대표가 누구인지, 둘이 같은 무리인지 물어봐요. 대표를 찾고 나면 지나온 사람을 대표 바로 아래로 옮겨서 다음에는 더 빨리 찾아요.',
  web: '같은 사람의 여러 계정 합치기, 연결된 서버 묶음 찾기, 사진에서 이어진 영역 묶기에 이 방법을 써요.',
  legend: [[CREAM, '원소 (블록 하나 = 한 명)'], [HOT, '방금 따라간 원소'], [PIPE, '관 = 부모와 자식']],
  reading: '맨 위 단에 있는 블록이 무리의 대표예요. 관을 따라 위로 올라가면 대표가 나와요. 관으로 이어진 블록끼리 한 무리예요. 대표를 찾은 뒤 블록이 대표 바로 아래로 옮겨 가는 걸 보세요.',
  valueHint: '0부터 6까지의 번호를 적어 주세요. 두 개를 적을 때는 2-5처럼 적어요.',
  initial: () => ({ parent: [0, 0, 1, 0, 4, 4, 6], size: [4, 2, 1, 1, 2, 1, 1] }),
  ops: [
    { id: 'find', label: 'find (대표 찾기)', needsValue: true },
    { id: 'unite', label: 'unite (합치기, 예: 2-5)', needsValue: true },
    { id: 'same', label: 'same (같은 무리인지 묻기, 예: 2-3)', needsValue: true },
  ],
  suggest(state, count, op) {
    if (op === 'find') return [2, 5, 3, 1, 6][count % 5];
    if (op === 'same') return ['2-3', '2-5', '4-5', '1-6'][count % 4];
    return picks(PAIRS, count, pair => { const [a, b] = pair.split('-').map(Number); return findRoot(state, a).root !== findRoot(state, b).root; }) ?? '2-5';
  },
  parse(raw, op) {
    if (op === 'find') { const x = intOf(raw); return x !== null && x >= 0 && x <= 6 ? x : null; }
    const pair = pairOf(raw);
    return pair && pair.every(x => x <= 6) && pair[0] !== pair[1] ? pair.join('-') : null;
  },
  apply(state, op, value) {
    if (op === 'find') {
      const { path, root, state: after, moved } = findRoot(state, value);
      return { state: after, result: root, cost: path.length, path, py: `find(${value})`, java: `find(${value});`,
        note: `${value}번의 대표는 ${root}번이에요. ` + (moved.length ? `지나온 ${moved.join(', ')}번을 대표 바로 아래로 옮겨서, 다음에는 한 번에 대표에 닿아요.` : '이미 대표이거나 대표 바로 아래라서 옮길 것이 없어요.') };
    }
    const [x, y] = String(value).split('-').map(Number);
    const first = findRoot(state, x), second = findRoot(first.state, y);
    const cost = first.path.length + second.path.length;
    if (op === 'same') {
      const same = first.root === second.root;
      return { state: second.state, result: same ? 'True' : 'False', cost, path: [...new Set([first.root, second.root])], py: `same(${x}, ${y})`, java: `same(${x}, ${y});`,
        note: `${x}번의 대표는 ${first.root}번, ${y}번의 대표는 ${second.root}번이에요. 대표가 ${same ? '같으니 같은 무리예요.' : '다르니 다른 무리예요.'}` };
    }
    const call = { py: `unite(${x}, ${y})`, java: `unite(${x}, ${y});` };
    if (first.root === second.root) return { ...call, state: second.state, result: 'False', cost, path: [first.root], note: `둘 다 대표가 ${first.root}번이라 이미 같은 무리예요. 새로 이을 것이 없어요.` };
    let [a, b] = [first.root, second.root];
    if (state.size[a] < state.size[b]) [a, b] = [b, a];
    const parent = [...second.state.parent], size = [...state.size];
    parent[b] = a;
    size[a] += size[b];
    return { ...call, state: { parent, size }, result: 'True', cost: cost + 1, path: [a, b],
      note: `${state.size[b]}명 무리의 대표 ${b}번을 ${state.size[a]}명 무리의 대표 ${a}번 아래에 이었어요. 연결 하나로 두 무리가 합쳐졌어요.` };
  },
  predict(state, op, value) {
    if (op === 'find') {
      const { root } = findRoot(state, value);
      return { q: `${value}번에서 위로 따라가면 대표는 몇 번일까요?`, options: choices(root, [state.parent[value], value, (root + 4) % 7], k => k + '번') };
    }
    const [x, y] = String(value).split('-').map(Number);
    if (op === 'same') {
      const same = findRoot(state, x).root === findRoot(state, y).root;
      return { q: `${x}번과 ${y}번은 같은 무리일까요?`, options: choices(same ? '같은 무리예요' : '다른 무리예요', [same ? '다른 무리예요' : '같은 무리예요']) };
    }
    const after = findRoot(this.apply(state, op, value).state, x).root;
    return { q: `${x}번과 ${y}번의 무리를 합치면 대표는 몇 번일까요? (사람이 많은 쪽의 대표가 남고, 같으면 앞에 적은 쪽이 남아요)`,
      options: choices(after, [findRoot(state, x).root, findRoot(state, y).root, x, y, (after + 1) % 7], k => k + '번') };
  },
};
