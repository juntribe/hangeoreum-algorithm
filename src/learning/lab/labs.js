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
  initial: () => [4, 9, 2],
  ops: [
    { id: 'append', label: 'append (뒤에 넣기)', needsValue: true },
    { id: 'popleft', label: 'popleft (앞에서 꺼내기)' },
    { id: 'appendleft', label: 'appendleft (앞에 넣기)', needsValue: true },
    { id: 'pop', label: 'pop (뒤에서 꺼내기)' },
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
    return { q: (op === 'popleft' ? 'popleft' : 'pop') + '을 하면 어떤 값이 나올까요?', options: choices(right, [wrong, state[1], state[state.length - 2]]) };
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
  initial: () => ({ order: ['kim', 'lee', 'park'] }),
  ops: [
    { id: 'add', label: 'add (넣기)', needsValue: true },
    { id: 'has', label: 'in (있나 찾기)', needsValue: true },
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

export const LABS = [stack, queue, hash];
export const labById = id => LABS.find(lab => lab.id === id) ?? null;
export const labFor = tool => LABS.find(lab => lab.tool === tool) ?? null;

// 넣을 값의 기본값: 숫자 자료구조는 아직 없는 작은 수, 해시는 예시 이름 중 하나.
const NAMES = ['choi', 'jung', 'kang', 'yoon', 'han', 'lim', 'oh', 'seo', 'shin', 'kwon'];
export function suggestValue(lab, state, count) {
  if (lab.id === 'hash') return NAMES[count % NAMES.length];
  const used = new Set(state);
  for (let value = 1 + (count % 9); ; value += 1) if (!used.has(value)) return value;
}

export function parseValue(lab, text) {
  const raw = String(text).trim();
  if (!raw) return null;
  if (lab.id === 'hash') return raw.slice(0, 12);
  const value = Number(raw);
  return Number.isInteger(value) && Math.abs(value) < 1000 ? value : null;
}
