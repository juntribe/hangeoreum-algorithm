// 3D 자료구조 실험실: 자료구조 하나를 골라 넣기·빼기·찾기를 직접 해 본다.
// 연산마다 (1) 실행 전에 결과를 예측하고 (2) 자료구조가 쓴 걸음과 같은 일을 list로 했을 때의 걸음을 나란히 세고
// (3) 그 연산을 Python·Java 코드 한 줄로 보여 준다. 상태는 바꾸지 않고 늘 새 상태를 돌려준다.

export const LAB_COLOR = { base: '#9aa5ae', hot: '#2f6fed', out: '#f08a24', ok: '#00a862', shelf: '#e2ecf7' };

const q = text => JSON.stringify(text);

// 이름표 계산: 글자 코드를 모두 더해 서랍 수로 나눈 나머지. 실제 해시 함수보다 단순하지만 "값으로 자리를 바로 계산한다"는 생각은 같다.
export const HASH_SLOTS = 7;
export const codeSum = key => [...String(key)].reduce((sum, char) => sum + char.codePointAt(0), 0);
export const slotOf = key => codeSum(key) % HASH_SLOTS;

// 오답 선택지를 정답과 겹치지 않게 만든다.
function choices(right, wrongs, labelOf = String) {
  const seen = new Set([String(right)]);
  const options = [{ t: labelOf(right), ok: true }];
  for (const wrong of wrongs) {
    if (options.length >= 3) break;
    if (wrong === undefined || seen.has(String(wrong))) continue;
    seen.add(String(wrong));
    options.push({ t: labelOf(wrong), ok: false });
  }
  // 값이 하나뿐이면 오답 후보가 없으니 "비었다"는 착각을 오답으로 둔다.
  if (options.length < 2) options.push({ t: '아무것도 안 나와요', ok: false });
  // 정답 위치가 늘 첫째가 되지 않게 값으로 정해진 순서로 돌린다.
  const shift = codeSum(String(right)) % options.length;
  return [...options.slice(shift), ...options.slice(0, shift)];
}

const stack = {
  id: 'stack',
  tool: 'stack',
  title: '스택',
  about: '맨 위에만 넣고 맨 위에서만 꺼내요. 마지막에 넣은 것이 먼저 나와요.',
  web: '브라우저 뒤로 가기, 되돌리기(Ctrl+Z), 함수 호출 스택이 이렇게 움직여요.',
  // 3D 읽는 법: 색 뜻과 이름표 뜻. 장면 아래 범례로 보여 준다.
  legend: [[LAB_COLOR.base, '쌓여 있는 값'], [LAB_COLOR.hot, '방금 넣었거나 본 맨 위 값']],
  reading: '블록 하나가 값 하나예요. 위로 갈수록 나중에 넣은 값이고, 넣고 꺼내는 건 "맨 위" 표시가 붙은 블록에서만 일어나요.',
  legend3d: [['#f6f0e4', '쌓여 있는 값 (블록 하나 = 값 하나)'], ['#ff5a1f', '방금 넣었거나 본 맨 위 값']],
  reading3d: '블록을 위로 쌓은 탑이에요. 위로 갈수록 나중에 넣은 값이고, 넣고 꺼내는 건 "맨 위 →" 표시가 붙은 블록에서만 일어나요. 블록에 마우스를 올리면 몇 번째 값인지 알려 줘요.',
  initial: () => [3, 8],
  ops: [
    { id: 'push', label: 'push (맨 위에 넣기)', needsValue: true },
    { id: 'pop', label: 'pop (맨 위에서 꺼내기)' },
    { id: 'peek', label: 'peek (맨 위 보기)' },
  ],
  apply(state, op, value) {
    if (op === 'push') {
      return { state: [...state, value], result: null, cost: 1, listCost: 1, touched: state.length,
        py: `st.append(${value})`, java: `stack.push(${value});`, note: `${value}을(를) 맨 위에 올렸어요. 아래 값은 그대로라 1걸음이에요.` };
    }
    if (!state.length) return { error: '스택이 비어 있어요. 먼저 push로 넣어 보세요.' };
    const top = state[state.length - 1];
    if (op === 'pop') {
      return { state: state.slice(0, -1), result: top, cost: 1, listCost: 1, touched: state.length - 1, out: true,
        py: 'st.pop()', java: 'stack.pop();', note: `맨 위의 ${top}이(가) 나왔어요. 파이썬 list도 끝에서 빼면 1걸음이라 그대로 스택으로 써요.` };
    }
    return { state, result: top, cost: 1, listCost: 1, touched: state.length - 1,
      py: 'st[-1]', java: 'stack.peek();', note: `맨 위는 ${top}이에요. 꺼내지 않고 보기만 했어요.` };
  },
  predict(state, op) {
    if (op === 'push' || !state.length) return null;
    const top = state[state.length - 1];
    return { q: op === 'pop' ? 'pop을 하면 어떤 값이 나올까요?' : 'peek을 하면 어떤 값이 보일까요?', options: choices(top, [state[0], state[1], state[state.length - 2]]) };
  },
  items(state, mark = {}) {
    return state.flatMap((value, i) => {
      const color = i === mark.touched ? LAB_COLOR.hot : LAB_COLOR.base;
      const y = .5 + i * .95;
      return [
        { id: 'cell-' + i, free: true, x: 0, y, z: 0, sx: 1.4, sy: 1, sz: 1.4, color },
        { id: 'cell-' + i + ':label', free: true, tag: String(value), x: 0, y: y + .1, z: 0 },
        // 넣고 꺼내는 곳을 바로 알 수 있게 맨 위 블록 옆에 이름표를 단다.
        ...(i === state.length - 1 ? [{ id: 'top-tag', free: true, tag: '맨 위', x: 1.5, y: y + .1, z: 0 }] : []),
      ];
    });
  },
};

const queue = {
  id: 'queue',
  tool: 'queue',
  title: '큐·덱',
  about: '줄처럼 한쪽 끝에 넣고 반대쪽 끝에서 꺼내요. 덱은 양쪽 끝에서 모두 넣고 꺼내요.',
  web: '작업 큐, 메시지 큐, 최근 본 상품 N개만 남기기가 이렇게 움직여요.',
  legend: [[LAB_COLOR.base, '줄 서 있는 값'], [LAB_COLOR.hot, '방금 줄에 선 값']],
  legend3d: [['#f6f0e4', '줄 서 있는 값 (블록 하나 = 값 하나)'], ['#ff5a1f', '방금 줄에 선 값']],
  reading3d: '블록이 왼쪽(앞)부터 오른쪽(뒤)까지 한 줄로 서 있어요. 앞에서 넣고 빼는 건 "앞" 표시 쪽에서, 뒤에서 넣고 빼는 건 "뒤" 표시 쪽에서 일어나요. 앞에서 빼면 줄 전체가 한 칸씩 당겨지는 게 보여요.',
  reading: '블록 하나가 줄 선 값 하나예요. 앞에서 넣고 빼는 건 "앞" 표시 쪽에서, 뒤에서 넣고 빼는 건 "뒤" 표시 쪽에서 일어나요. 앞에서 빼면 줄 전체가 한 칸씩 당겨져요.',
  initial: () => [4, 9, 2],
  ops: [
    { id: 'append', label: 'append (뒤에 넣기)', java: 'offerLast (뒤에 넣기)', needsValue: true },
    { id: 'popleft', label: 'popleft (앞에서 꺼내기)', java: 'pollFirst (앞에서 꺼내기)' },
    { id: 'appendleft', label: 'appendleft (앞에 넣기)', java: 'offerFirst (앞에 넣기)', needsValue: true },
    { id: 'pop', label: 'pop (뒤에서 꺼내기)', java: 'pollLast (뒤에서 꺼내기)' },
  ],
  // list로 같은 일을 하면: 앞에서 넣고 빼면 뒤의 값이 모두 한 칸씩 움직인다.
  apply(state, op, value) {
    const n = state.length;
    if (op === 'append') {
      return { state: [...state, value], cost: 1, listCost: 1, touched: n, result: null,
        py: `dq.append(${value})`, java: `queue.offerLast(${value});`, note: `${value}이(가) 줄 맨 뒤에 섰어요. list.append도 1걸음이에요.` };
    }
    if (op === 'appendleft') {
      return { state: [value, ...state], cost: 1, listCost: n + 1, touched: 0, result: null,
        py: `dq.appendleft(${value})`, java: `queue.offerFirst(${value});`,
        note: `${value}이(가) 줄 맨 앞에 섰어요. 덱은 1걸음이지만, list.insert(0, x)였다면 ${n}개가 한 칸씩 밀려 ${n + 1}걸음이에요.` };
    }
    if (!n) return { error: '줄이 비어 있어요. 먼저 넣어 보세요.' };
    if (op === 'popleft') {
      return { state: state.slice(1), cost: 1, listCost: n, touched: -1, out: 'front', result: state[0],
        py: 'dq.popleft()', java: 'queue.pollFirst();',
        note: `맨 앞의 ${state[0]}이(가) 나왔어요. 덱은 1걸음이지만, list.pop(0)이었다면 남은 ${n - 1}개가 한 칸씩 당겨져 ${n}걸음이에요.` };
    }
    return { state: state.slice(0, -1), cost: 1, listCost: 1, touched: -1, out: 'back', result: state[n - 1],
      py: 'dq.pop()', java: 'queue.pollLast();', note: `맨 뒤의 ${state[n - 1]}이(가) 나왔어요. 끝에서 빼는 건 list도 1걸음이에요.` };
  },
  predict(state, op) {
    if (!state.length || (op !== 'popleft' && op !== 'pop')) return null;
    const right = op === 'popleft' ? state[0] : state[state.length - 1];
    const wrong = op === 'popleft' ? state[state.length - 1] : state[0];
    return { q: (op === 'popleft' ? '앞' : '뒤') + '에서 꺼내면 어떤 값이 나올까요?', options: choices(right, [wrong, state[1], state[state.length - 2]]) };
  },
  items(state, mark = {}) {
    const n = state.length;
    const xOf = i => (i - (n - 1) / 2) * 1.3;
    // 같은 값이 여럿이어도 사람마다 이름이 바뀌지 않게, 값과 "몇 번째 같은 값"으로 id를 만든다. 그래야 꺼낼 때 줄이 미끄러지듯 움직인다.
    const seen = new Map();
    return [
      ...state.flatMap((value, i) => {
        const occurrence = seen.get(value) ?? 0;
        seen.set(value, occurrence + 1);
        const id = 'p-' + value + '#' + occurrence;
        return [
          { id, free: true, x: xOf(i), y: .5, z: 0, sx: 1.1, sy: 1, sz: 1.1, color: i === mark.touched ? LAB_COLOR.hot : LAB_COLOR.base },
          { id: id + ':label', free: true, tag: String(value), x: xOf(i), y: .65, z: 0 },
        ];
      }),
      { id: 'front', free: true, tag: '앞', x: xOf(0) - (n ? 1.1 : 0), y: .4, z: 1.2 },
      { id: 'back', free: true, tag: '뒤', x: xOf(Math.max(0, n - 1)) + (n ? 1.1 : 0), y: .4, z: 1.2 },
    ];
  },
};

const hash = {
  id: 'hash',
  tool: 'hash',
  title: '해시 (집합)',
  about: `값으로 서랍 번호를 바로 계산해서 넣고 찾아요. 여기서는 글자 코드를 모두 더해 ${HASH_SLOTS}로 나눈 나머지를 서랍 번호로 써요.`,
  web: '캐시, 세션 저장소, 같은 요청이 두 번 왔는지 확인할 때 이렇게 찾아요. JS의 Map·Set, 파이썬 dict·set이 해시예요.',
  legend: [[LAB_COLOR.shelf, `서랍 (0번~${HASH_SLOTS - 1}번)`], [LAB_COLOR.hot, '방금 계산해서 연 서랍'], [LAB_COLOR.ok, '연 서랍에 든 값'], [LAB_COLOR.base, '다른 서랍에 든 값']],
  legend3d: [['#5fa3a8', `서랍 (0번~${HASH_SLOTS - 1}번)`], ['#ff9a66', '방금 계산해서 연 서랍'], ['#f6f0e4', '서랍에 든 값 (블록 하나 = 값 하나)']],
  reading3d: '낮은 단이 서랍이고, 그 위에 쌓인 블록이 서랍에 든 값이에요. 한 서랍에 블록이 둘 이상이면 충돌이에요. 찾을 때는 주황빛 서랍 하나만 열고, 로봇이 그 서랍 뒤에 서 있어요.',
  reading: '납작한 판이 서랍이고, 그 위에 쌓인 블록이 서랍에 든 값이에요. 한 서랍에 블록이 둘 이상이면 충돌이에요. 찾을 때는 파랗게 빛나는 서랍 하나만 열어요.',
  initial: () => ({ order: ['kim', 'lee', 'park'] }),
  ops: [
    { id: 'add', label: 'add (넣기)', needsValue: true },
    { id: 'has', label: 'in (있나 찾기)', java: 'contains (있나 찾기)', needsValue: true },
    { id: 'remove', label: 'remove (빼기)', needsValue: true },
  ],
  // 서랍마다 들어온 순서대로 쌓인다(같은 서랍에 겹치면 차례로 비교).
  slots(state) {
    const slots = Array.from({ length: HASH_SLOTS }, () => []);
    for (const key of state.order) slots[slotOf(key)].push(key);
    return slots;
  },
  apply(state, op, value) {
    const key = String(value);
    const slot = slotOf(key);
    const drawer = this.slots(state)[slot];
    const at = drawer.indexOf(key);
    const compares = at >= 0 ? at + 1 : drawer.length;
    // list로 같은 일을 하면: 앞에서부터 하나씩 비교한다.
    const listAt = state.order.indexOf(key);
    const listCompares = listAt >= 0 ? listAt + 1 : state.order.length;
    const calc = `${q(key)}의 글자 코드 합 ${codeSum(key)} % ${HASH_SLOTS} = ${slot}번 서랍`;
    const base = { cost: 1 + compares, listCost: Math.max(1, listCompares), slot, py: '', java: '' };
    if (op === 'add') {
      if (at >= 0) return { ...base, state, result: '이미 있음', py: `seen.add(${q(key)})`, java: `set.add(${q(key)});`, note: `${calc}. 이미 들어 있어서 그대로예요. 집합은 같은 값을 두 번 넣지 않아요.` };
      return { ...base, state: { order: [...state.order, key] }, result: null, py: `seen.add(${q(key)})`, java: `set.add(${q(key)});`,
        note: `${calc}. 그 서랍에 넣었어요.` + (drawer.length ? ` 이미 ${drawer.length}개가 있어 겹쳤어요(충돌). 겹친 값끼리는 차례로 비교해요.` : '') };
    }
    if (op === 'has') {
      return { ...base, state, result: at >= 0 ? 'True' : 'False', py: `${q(key)} in seen`, java: `set.contains(${q(key)});`,
        note: `${calc}만 열어 봤어요. ${at >= 0 ? '있어요.' : '없어요.'} 다른 서랍은 열지 않아서, 값이 많아도 걸음이 거의 늘지 않아요.` };
    }
    if (at < 0) return { ...base, state, result: '없음', py: `seen.discard(${q(key)})`, java: `set.remove(${q(key)});`, note: `${calc}에 없어서 그대로예요.` };
    return { ...base, state: { order: state.order.filter(item => item !== key) }, result: null, out: true, py: `seen.discard(${q(key)})`, java: `set.remove(${q(key)});`, note: `${calc}에서 뺐어요.` };
  },
  predict(state, op, value) {
    const key = String(value ?? '');
    if (!key) return null;
    const right = slotOf(key);
    const sum = codeSum(key);
    return {
      q: `${q(key)}의 글자 코드 합은 ${sum}이에요. 몇 번 서랍을 열까요? (${sum} % ${HASH_SLOTS})`,
      options: choices(right, [(right + 1) % HASH_SLOTS, (right + 3) % HASH_SLOTS, sum % 10], slot => slot + '번 서랍'),
    };
  },
  items(state, mark = {}) {
    const slots = this.slots(state);
    const xOf = i => (i - (HASH_SLOTS - 1) / 2) * 1.35;
    return slots.flatMap((drawer, i) => [
      { id: 'drawer-' + i, free: true, x: xOf(i), y: .3, z: 0, sx: 1.2, sy: .3, sz: 1.2, notile: true, color: i === mark.slot ? LAB_COLOR.hot : LAB_COLOR.shelf },
      { id: 'drawer-' + i + ':label', free: true, tag: i + '번', x: xOf(i), y: .3, z: 1.1 },
      ...drawer.flatMap((key, k) => [
        { id: 'key-' + key, free: true, x: xOf(i), y: .9 + k * .9, z: 0, sx: 1, sy: .8, sz: 1, color: i === mark.slot ? LAB_COLOR.ok : LAB_COLOR.base },
        { id: 'key-' + key + ':label', free: true, tag: key, x: xOf(i), y: 1 + k * .9, z: 0 },
      ]),
    ]);
  },
};

// ---------- 힙(최소 힙) ----------
// 나무의 꼭대기는 3D에서 가장 안쪽 원판이다. 어디가 "맨 위"인지 이름표로 알려 준다.
const rootTag = pos => (pos ? [{ id: 'root-tag', free: true, tag: '맨 위', x: pos[0], y: 1.5, z: pos[1] - .9 }] : []);
// 배열로 저장하지만 i번의 자식은 2i+1, 2i+2번인 나무로 본다. 부모는 늘 자식보다 작다.
const heapPos = (i, size) => {
  const depth = Math.floor(Math.log2(i + 1));
  const first = 2 ** depth - 1;
  const width = Math.max(4, 2 ** Math.floor(Math.log2(Math.max(1, size)))) * 1.8;
  return [((i - first + .5) / 2 ** depth - .5) * width, depth * 1.8 - 2.5];
};

function siftUp(heap, at) {
  let i = at;
  let swaps = 0;
  while (i > 0) {
    const parent = (i - 1) >> 1;
    if (heap[parent] <= heap[i]) break;
    [heap[parent], heap[i]] = [heap[i], heap[parent]];
    i = parent;
    swaps += 1;
  }
  return { at: i, swaps };
}

function siftDown(heap, at) {
  let i = at;
  let swaps = 0;
  for (;;) {
    let small = i;
    for (const child of [2 * i + 1, 2 * i + 2]) if (child < heap.length && heap[child] < heap[small]) small = child;
    if (small === i) return { at: i, swaps };
    [heap[small], heap[i]] = [heap[i], heap[small]];
    i = small;
    swaps += 1;
  }
}

// 같은 값이 여럿이어도 노드 이름이 섞이지 않게 값과 "몇 번째 같은 값"으로 id를 만든다.
function occurrenceIds(values, prefix) {
  const seen = new Map();
  return values.map(value => {
    const k = seen.get(value) ?? 0;
    seen.set(value, k + 1);
    return prefix + value + '#' + k;
  });
}

const heap = {
  id: 'heap',
  tool: 'heap',
  title: '힙',
  about: '부모가 늘 자식보다 작은 나무예요(최소 힙). 맨 위에 가장 작은 값이 있어서 "지금 제일 급한 것"을 바로 꺼내요. 넣고 뺄 때는 나무 높이만큼만 자리를 바꿔요.',
  web: '알림·작업 우선순위, 예약 작업(가장 빠른 시각 먼저), 실시간 순위 상위 N개 유지가 이렇게 움직여요.',
  legend: [[LAB_COLOR.base, '값 (원판 하나 = 값 하나)'], [LAB_COLOR.hot, '방금 자리를 잡은 값'], ['#8396aa', '선 = 부모와 자식']],
  reading: '나무를 위에서 내려다본 모습이에요. 가장 안쪽 "맨 위" 표시가 붙은 원판이 꼭대기(가장 작은 값)이고, 앞으로 올수록 아래층이에요. 선을 따라 올라가면 값이 늘 작아져요.',
  // 새 3D 무대에서 읽는 법: 층이 계단이고 맨 위 단이 루트다.
  legend3d: [['#f6f0e4', '값 (블록 하나 = 값 하나)'], ['#ff5a1f', '방금 자리를 잡은 값'], ['#3f5f66', '관 = 부모와 자식']],
  reading3d: '층이 계단처럼 쌓여 있어요. 맨 위 단(0층)에 가장 작은 값이 있고, 한 단 내려갈 때마다 한 층 아래예요. 관을 따라 위로 올라가면 값이 늘 작아져요. 블록 앞면의 숫자가 값, 단 앞면의 [번호]가 배열 칸 번호예요.',
  valueHint: '-999부터 999 사이의 정수를 적어 주세요.',
  initial: () => [2, 5, 3, 8, 9, 7],
  ops: [
    { id: 'push', label: 'push (넣기)', java: 'offer (넣기)', needsValue: true },
    { id: 'pop', label: 'pop (가장 작은 값 꺼내기)', java: 'poll (가장 작은 값 꺼내기)' },
    { id: 'peek', label: 'peek (맨 위 보기)' },
  ],
  // list로 같은 일을 하면: 넣기는 append 1걸음, 가장 작은 값 찾기는 처음부터 끝까지 n걸음.
  apply(state, op, value) {
    const n = state.length;
    if (op === 'push') {
      const next = [...state, value];
      const { at, swaps } = siftUp(next, n);
      return { state: next, result: null, cost: 1 + swaps, listCost: 1, touched: at,
        py: `heapq.heappush(h, ${value})`, java: `pq.offer(${value});`,
        note: `${value}을(를) 맨 끝에 붙이고 부모보다 작은 동안 위로 ${swaps}번 올렸어요. list.append는 1걸음이라 넣기만 보면 list가 빨라요. 대신 꺼낼 때 차이가 나요.` };
    }
    if (!n) return { error: '힙이 비어 있어요. 먼저 push로 넣어 보세요.' };
    if (op === 'peek') {
      return { state, result: state[0], cost: 1, listCost: n, touched: 0, py: 'h[0]', java: 'pq.peek();',
        note: `맨 위가 가장 작은 값 ${state[0]}이에요. list라면 min()으로 ${n}개를 모두 봐야 해요.` };
    }
    const next = state.slice(0, -1);
    let swaps = 0;
    if (next.length) {
      next[0] = state[n - 1];
      swaps = siftDown(next, 0).swaps;
    }
    return { state: next, result: state[0], cost: 1 + swaps, listCost: n, touched: 0, out: true,
      py: 'heapq.heappop(h)', java: 'pq.poll();',
      note: `가장 작은 ${state[0]}이(가) 나왔어요. 맨 끝 값을 위로 올리고 아래로 ${swaps}번 내려 자리를 맞췄어요. list라면 ${n}개를 다 훑어 가장 작은 값을 찾아야 해요.` };
  },
  predict(state, op, value) {
    if (op === 'push') {
      if (!state.length) return null;
      const top = Math.min(state[0], value);
      return { q: `${value}을(를) 넣고 나면 맨 위에는 어떤 값이 있을까요?`, options: choices(top, [state[0] === top ? value : state[0], state[state.length - 1], Math.max(state[0], value)]) };
    }
    if (!state.length) return null;
    const sorted = [...state].sort((a, b) => a - b);
    return { q: (op === 'pop' ? '힙에서 하나 꺼내면' : '맨 위를 보면') + ' 어떤 값이 나올까요?', options: choices(state[0], [state[state.length - 1], sorted[1], state[1]]) };
  },
  items(state, mark = {}) {
    const ids = occurrenceIds(state, 'h-');
    return [
      ...state.slice(1).map((_, k) => {
        const i = k + 1;
        return { id: 'edge-' + ids[i], arrow: true, directed: false, from: heapPos((i - 1) >> 1, state.length), to: heapPos(i, state.length), color: '#8396aa' };
      }),
      ...state.map((value, i) => {
        const [x, z] = heapPos(i, state.length);
        return { id: ids[i], node: true, x, z, val: String(value), color: i === mark.touched ? LAB_COLOR.hot : LAB_COLOR.base };
      }),
      ...rootTag(state.length ? heapPos(0, state.length) : null),
    ];
  },
};

// ---------- 이진 탐색 트리 ----------
// 상태는 넣은 순서(겹치지 않는 값). 넣은 순서가 같으면 나무 모양도 늘 같다.
export function bstTree(order) {
  const nodes = new Map();
  let root = null;
  for (const value of order) {
    const node = { value, left: null, right: null, depth: 0, parent: null };
    if (root === null) root = node;
    else {
      let cur = root;
      for (;;) {
        const side = value < cur.value ? 'left' : 'right';
        if (!cur[side]) { cur[side] = node; node.depth = cur.depth + 1; node.parent = cur.value; break; }
        cur = cur[side];
      }
    }
    nodes.set(value, node);
  }
  return { root, nodes };
}

// 맨 위부터 비교하며 내려간 길(비교한 값들).
function bstPath(order, value) {
  const { root } = bstTree(order);
  const path = [];
  let cur = root;
  while (cur) {
    path.push(cur.value);
    if (cur.value === value) return { path, found: true };
    cur = value < cur.value ? cur.left : cur.right;
  }
  return { path, found: false };
}

const BST_PICKS = [45, 65, 10, 35, 75, 55, 25, 85, 5, 90, 15, 95];

const bst = {
  id: 'bst',
  tool: 'dfs',
  title: '이진 탐색 트리',
  about: '왼쪽에는 작은 값, 오른쪽에는 큰 값을 두는 나무예요. 찾을 때 한 번 비교할 때마다 반쪽을 버려서, 나무가 고르면 비교 횟수가 나무 높이만큼이에요. 작은 값부터 차례로 넣으면 한쪽으로 길게 늘어져 list와 같아져요.',
  web: '데이터베이스 인덱스(B-트리), 정렬된 지도(Java TreeMap), 범위로 찾기(가격 1만~2만원)가 이 생각을 써요. 폴더·메뉴·DOM도 나무 모양이라 DFS로 훑어요.',
  legend: [[LAB_COLOR.base, '값 (원판 하나 = 값 하나)'], [LAB_COLOR.hot, '방금 비교하며 지나간 길'], ['#8396aa', '선 = 부모와 자식']],
  legend3d: [['#f6f0e4', '값 (블록 하나 = 값 하나)'], ['#ff5a1f', '방금 비교하며 지나간 길'], ['#3f5f66', '관 = 부모와 자식']],
  reading3d: '층이 계단처럼 쌓여 있어요. 맨 위 단(0층)에서 시작해 한 단씩 내려가요. 같은 단에서는 왼쪽일수록 작은 값, 오른쪽일수록 큰 값이에요. 주황 블록과 관이 비교하며 지나간 길이에요.',
  reading: '나무를 위에서 내려다본 모습이에요. 가장 안쪽 "맨 위" 표시가 붙은 원판에서 시작해 앞으로 내려와요. 왼쪽에 있을수록 작은 값, 오른쪽에 있을수록 큰 값이에요.',
  valueHint: '-999부터 999 사이의 정수를 적어 주세요.',
  initial: () => [50, 30, 70, 20, 40, 60, 80],
  ops: [
    { id: 'find', label: 'contains (찾기)', needsValue: true },
    { id: 'insert', label: 'insert (넣기)', needsValue: true },
  ],
  suggest(state, count) {
    const used = new Set(state);
    return BST_PICKS.slice(count % BST_PICKS.length).concat(BST_PICKS).find(value => !used.has(value)) ?? 1;
  },
  // list로 같은 일을 하면: 정렬 안 된 list에서 앞에서부터 하나씩 비교.
  apply(state, op, value) {
    const { path, found } = bstPath(state, value);
    const at = state.indexOf(value);
    const listCost = at >= 0 ? at + 1 : Math.max(1, state.length);
    const walk = path.length ? path.join(' → ') : '(빈 나무)';
    if (op === 'find') {
      return { state, result: found ? 'True' : 'False', cost: Math.max(1, path.length), listCost, path,
        py: `contains(root, ${value})`, java: `contains(root, ${value});`,
        note: `${walk} 순서로 ${path.length}번 비교해서 ${found ? '찾았어요' : '없다는 걸 알았어요'}. 정렬 안 된 list였다면 ${listCost}번 비교해요.` };
    }
    if (found) return { state, result: '이미 있음', cost: path.length, listCost, path, py: `root = insert(root, ${value})`, java: `root = insert(root, ${value});`, note: `${walk}에서 이미 있는 값이라 그대로예요.` };
    const next = [...state, value];
    const depth = bstTree(next).nodes.get(value).depth;
    return { state: next, result: null, cost: path.length + 1, listCost: 1, path: [...path, value],
      py: `root = insert(root, ${value})`, java: `root = insert(root, ${value});`,
      note: `${walk} 순서로 내려가 빈 자리에 달았어요. 이제 맨 위에서 ${depth}칸 아래예요.` + (depth >= 4 ? ' 나무가 한쪽으로 길어지고 있어요. 길어질수록 찾기가 list처럼 느려져요.' : '') };
  },
  predict(state, op, value) {
    const { path } = bstPath(state, value);
    if (!path.length) return null;
    const count = path.length;
    return {
      q: op === 'find' ? `${value}을(를) 찾으려면 맨 위부터 몇 번 비교할까요?` : `${value}을(를) 넣을 자리를 찾으려면 맨 위부터 몇 번 비교할까요?`,
      options: choices(count, [count + 1, count > 1 ? count - 1 : undefined, state.length, 1], k => k + '번'),
    };
  },
  items(state, mark = {}) {
    const { nodes } = bstTree(state);
    const ranked = [...state].sort((a, b) => a - b);
    const posOf = value => [(ranked.indexOf(value) - (ranked.length - 1) / 2) * 1.3, nodes.get(value).depth * 1.6 - 2.5];
    const onPath = new Set(mark.path ?? []);
    return [
      ...state.filter(value => nodes.get(value).parent !== null).map(value => ({
        id: 'edge-' + value, arrow: true, directed: false, from: posOf(nodes.get(value).parent), to: posOf(value),
        color: onPath.has(value) && onPath.has(nodes.get(value).parent) ? LAB_COLOR.hot : '#8396aa',
      })),
      ...state.map(value => {
        const [x, z] = posOf(value);
        return { id: 'b-' + value, node: true, x, z, val: String(value), color: onPath.has(value) ? LAB_COLOR.hot : LAB_COLOR.base };
      }),
      ...rootTag(state.length ? posOf(state[0]) : null),
    ];
  },
};

// ---------- 그래프(인접 리스트) ----------
export const GRAPH_NODES = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
export const GRAPH_POS = { A: [-4, -1], B: [-2, -2.4], C: [-2, .6], D: [0, -.9], E: [2, -2.4], F: [2, .8], G: [4.2, -.6] };

export function adjacency(edges) {
  const graph = Object.fromEntries(GRAPH_NODES.map(node => [node, []]));
  for (const [a, b] of edges) { graph[a].push(b); graph[b].push(a); }
  for (const node of GRAPH_NODES) graph[node].sort();
  return graph;
}

function bfsFrom(edges, start) {
  const graph = adjacency(edges);
  const dist = { [start]: 0 };
  const order = [start];
  for (let k = 0; k < order.length; k += 1) {
    for (const next of graph[order[k]]) if (dist[next] === undefined) { dist[next] = dist[order[k]] + 1; order.push(next); }
  }
  return { dist, order };
}

const graph = {
  id: 'graph',
  tool: 'bfs',
  title: '그래프',
  about: '점(노드)과 잇는 선(간선)이에요. 점마다 "나와 이어진 점" 목록(인접 리스트)을 두면 이웃을 바로 꺼내요. 간선을 한 list에 몰아 두면 이웃을 찾을 때마다 간선 전체를 훑어야 해요.',
  web: '친구 추천(친구의 친구), 지하철 경로, 페이지 링크, 패키지 의존 관계, 권한 상속이 그래프예요.',
  legend: [[LAB_COLOR.base, '점 (A~G)'], [LAB_COLOR.ok, '시작한 점'], [LAB_COLOR.hot, '방문했거나 방금 이은 점과 선'], ['#8396aa', '선 = 이어진 길']],
  legend3d: [['#f6f0e4', '점 (A~G)'], ['#ff5a1f', '방문했거나 방금 이은 점과 길'], ['#3f5f66', '관 = 이어진 길']],
  reading3d: '블록이 점, 관이 두 점을 잇는 길이에요. BFS를 하면 블록 숫자가 "B·2"처럼 바뀌는데, 시작한 점에서 2단계 떨어져 있다는 뜻이에요. 끝까지 크림색인 점은 길이 없어 못 간 점이에요.',
  reading: '원판이 점, 곡선이 두 점을 잇는 길이에요. BFS를 하면 이름표가 "B·2"처럼 바뀌는데, 시작한 점에서 2단계 떨어져 있다는 뜻이에요. 끝까지 회색인 점은 길이 없어 못 간 점이에요.',
  valueHint: `${GRAPH_NODES.join('·')} 중 하나를 적어 주세요. 선을 이을 때는 A-G처럼 두 글자를 적어요.`,
  initial: () => ({ edges: [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['E', 'F']] }),
  ops: [
    { id: 'neighbors', label: '이웃 보기', needsValue: true },
    { id: 'bfs', label: 'BFS (가까운 순서로 퍼지기)', needsValue: true },
    { id: 'connect', label: '선 잇기 (예: F-G)', needsValue: true },
  ],
  suggest(state, count, op) {
    if (op === 'connect') {
      const has = new Set(state.edges.map(([a, b]) => a + b));
      for (const [a, b] of [['F', 'G'], ['C', 'F'], ['B', 'E'], ['A', 'G'], ['C', 'E']]) if (!has.has(a + b)) return a + '-' + b;
      return 'A-D';
    }
    return GRAPH_NODES[count % 4];
  },
  parse(raw, op) {
    const text = raw.toUpperCase().replace(/\s/g, '');
    if (op === 'connect') {
      const match = /^([A-G])[-,]?([A-G])$/.exec(text);
      if (!match || match[1] === match[2]) return null;
      return [match[1], match[2]].sort().join('-');
    }
    return GRAPH_NODES.includes(text) ? text : null;
  },
  apply(state, op, value) {
    const edges = state.edges;
    const E = edges.length;
    const graphMap = adjacency(edges);
    if (op === 'connect') {
      const [a, b] = String(value).split('-');
      if (!b) return { error: '선을 이을 두 점을 A-G처럼 적어 주세요.' };
      if (graphMap[a].includes(b)) return { state, result: '이미 있음', cost: 1 + graphMap[a].length, listCost: E, path: [a, b], py: `graph[${q(a)}].append(${q(b)})`, java: `graph.get(${q(a)}).add(${q(b)});`, note: `${a}와 ${b}는 이미 이어져 있어요.` };
      return { state: { edges: [...edges, [a, b]] }, result: null, cost: 2, listCost: 1, path: [a, b],
        py: `graph[${q(a)}].append(${q(b)}); graph[${q(b)}].append(${q(a)})`, java: `graph.get(${q(a)}).add(${q(b)}); graph.get(${q(b)}).add(${q(a)});`,
        note: `${a}–${b} 선을 이었어요. 인접 리스트는 양쪽 목록에 하나씩 적어 2걸음, 간선 list는 끝에 붙여 1걸음이에요. 차이는 찾을 때 나요.` };
    }
    const start = value;
    if (op === 'neighbors') {
      const list = graphMap[start];
      return { state, result: list.join(' ') || '없음', cost: Math.max(1, list.length), listCost: Math.max(1, E), path: [start, ...list],
        py: `graph[${q(start)}]`, java: `graph.get(${q(start)});`,
        note: `${start}의 이웃은 ${list.join(', ') || '없음'}이에요. 인접 리스트는 그 목록만 읽어요. 간선 ${E}개를 한 list에 두었다면 ${E}개를 다 훑어야 해요.` };
    }
    const { dist, order } = bfsFrom(edges, start);
    const far = Math.max(...Object.values(dist));
    const V = order.length;
    const lost = GRAPH_NODES.filter(node => dist[node] === undefined);
    return { state, result: order.join(' '), cost: V + order.reduce((sum, node) => sum + graphMap[node].length, 0), listCost: V * Math.max(1, E) + V, path: order, dist,
      py: `bfs(graph, ${q(start)})`, java: `bfs(graph, ${q(start)});`,
      note: `${start}에서 가까운 순서로 ${order.join(' → ')}를 방문했어요. 가장 먼 곳은 ${far}단계예요.` + (lost.length ? ` ${lost.join(', ')}는 이어지지 않아 못 가요.` : '') + ` 방문한 점마다 이웃 목록만 읽어 걸음이 적어요. 간선 list라면 점마다 간선 ${E}개를 다 훑어요.` };
  },
  predict(state, op, value) {
    if (op === 'connect') return null;
    const graphMap = adjacency(state.edges);
    if (op === 'neighbors') {
      const count = graphMap[value].length;
      return { q: `${value}와(과) 바로 이어진 점은 몇 개일까요?`, options: choices(count, [count + 1, count - 1 < 0 ? undefined : count - 1, state.edges.length], k => k + '개') };
    }
    const { dist } = bfsFrom(state.edges, value);
    const far = Math.max(...Object.values(dist));
    return { q: `${value}에서 BFS로 퍼지면, 가장 먼 점은 몇 단계 떨어져 있을까요?`, options: choices(far, [far + 1, far > 0 ? far - 1 : undefined, far + 2], k => k + '단계') };
  },
  items(state, mark = {}) {
    const onPath = new Set(mark.path ?? []);
    return [
      ...state.edges.map(([a, b]) => ({ id: 'edge-' + a + b, arrow: true, directed: false, from: GRAPH_POS[a], to: GRAPH_POS[b],
        color: onPath.has(a) && onPath.has(b) ? LAB_COLOR.hot : '#8396aa' })),
      ...GRAPH_NODES.map(node => ({ id: 'g-' + node, node: true, x: GRAPH_POS[node][0], z: GRAPH_POS[node][1],
        val: mark.dist && mark.dist[node] !== undefined ? `${node}·${mark.dist[node]}` : node,
        color: onPath.has(node) ? (mark.path[0] === node ? LAB_COLOR.ok : LAB_COLOR.hot) : LAB_COLOR.base })),
    ];
  },
};

export const LABS = [stack, queue, hash, heap, bst, graph];
export const labById = id => LABS.find(lab => lab.id === id) ?? null;
export const labFor = tool => LABS.find(lab => lab.tool === tool) ?? null;

// 넣을 값의 기본값: 숫자 자료구조는 아직 없는 작은 수, 해시는 예시 이름 중 하나.
const NAMES = ['choi', 'jung', 'kang', 'yoon', 'han', 'lim', 'oh', 'seo', 'shin', 'kwon'];
export function suggestValue(lab, state, count, op) {
  if (lab.suggest) return lab.suggest(state, count, op);
  if (lab.id === 'hash') return NAMES[count % NAMES.length];
  const used = new Set(state);
  for (let value = 1 + (count % 9); ; value += 1) if (!used.has(value)) return value;
}

export function parseValue(lab, text, op) {
  const raw = String(text).trim();
  if (!raw) return null;
  if (lab.parse) return lab.parse(raw, op);
  if (lab.id === 'hash') return raw.slice(0, 12);
  const value = Number(raw);
  return Number.isInteger(value) && Math.abs(value) < 1000 ? value : null;
}
