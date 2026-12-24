import { coreLines } from '../../implementation/coreCode.js';
import { ask } from './story.js';

export const THREADS = ['A', 'B'];
const other = thread => thread === 'A' ? 'B' : 'A';
const won = value => value.toLocaleString('ko-KR') + '원';

const deposit = amount => [
  { do: 'read', at: 'read', label: '잔액 읽기' },
  { do: 'add', at: 'add', amount, label: `읽은 값에 ${amount}원 더하기` },
  { do: 'write', at: 'write', label: '잔액에 쓰기' },
];
const lock = (key, at) => ({ do: 'lock', key, at, label: `잠금 ${key} 잡기` });
const unlock = (key, at) => ({ do: 'unlock', key, at, label: `잠금 ${key} 놓기` });
const move = label => ({ do: 'move', at: 'move', label });
const transfer = (first, second, label) => [lock(first, 'lock1'), lock(second, 'lock2'), move(label), unlock(second, 'unlock2'), unlock(first, 'unlock1')];

const depositCode = {
  java: coreLines(`
|void deposit(int amount) {
read|    int value = balance;
add|    value = value + amount;
write|    balance = value;
|}`),
  py: coreLines(`
|def deposit(amount):
|    global balance
read|    value = balance
add|    value = value + amount
write|    balance = value`),
};
const lockedCode = {
  java: coreLines(`
|void deposit(int amount) {
lock|    lock.lock();
|    try {
read|        int value = balance;
add|        value = value + amount;
write|        balance = value;
|    } finally {
unlock|        lock.unlock();
|    }
|}`),
  py: coreLines(`
|def deposit(amount):
|    global balance
lock|    with lock:
read|        value = balance
add|        value = value + amount
write|        balance = value
unlock|    # with를 벗어나면 잠금을 놓아요`),
};
const nested = (first, second, java, py) => ({
  java: coreLines(`
|void send(Account from, Account to, int n) {
${java}lock1|    synchronized (${first}) {
lock2|        synchronized (${second}) {
move|            from.balance -= n;
move|            to.balance += n;
unlock2|        }
unlock1|    }
|}`),
  py: coreLines(`
|def send(source, target, n):
${py}lock1|    with ${first === 'from' ? 'source' : first}.lock:
lock2|        with ${second === 'to' ? 'target' : second}.lock:
move|            source.balance -= n
move|            target.balance += n
unlock2|        # 안쪽 with를 벗어나면 놓아요
unlock1|    # 바깥 with를 벗어나면 놓아요`),
});

export const concurrencyExamples = [
  {
    id: 'race', label: '락 없이 입금하기', shared: true, expected: 1800,
    situation: '잔액 1,000원인 통장에 스레드 A는 500원, B는 300원을 넣어요. 어느 스레드를 먼저 한 줄 실행할지 직접 골라요.',
    mission: '두 입금이 모두 끝났는데 1,800원이 아닌 순서를 만들어 보세요.',
    programs: { A: deposit(500), B: deposit(300) }, core: depositCode,
  },
  {
    id: 'locked', label: '락을 걸고 입금하기', shared: true, expected: 1800, locks: ['X'],
    situation: '같은 입금이지만, 잔액을 쓰기 전에 잠금 X를 잡아야 해요. 한 번에 한 스레드만 잡을 수 있어요.',
    mission: '어떤 순서로 실행해도 1,800원이 되는지 확인해 보세요.',
    programs: Object.fromEntries([['A', 500], ['B', 300]].map(([thread, amount]) => [thread, [lock('X', 'lock'), ...deposit(amount), unlock('X', 'unlock')]])),
    core: lockedCode,
  },
  {
    id: 'deadlock', label: '서로 반대로 송금하기', locks: ['X', 'Y'],
    situation: '스레드 A는 통장 X에서 Y로, B는 Y에서 X로 돈을 보내요. 두 통장을 모두 잠가야 보낼 수 있어요.',
    mission: '두 스레드가 모두 멈추는 순서를 만들어 보세요.',
    programs: { A: transfer('X', 'Y', 'X에서 Y로 보내기'), B: transfer('Y', 'X', 'Y에서 X로 보내기') },
    core: nested('from', 'to', '', ''),
  },
  {
    id: 'ordered', label: '잠그는 순서를 맞추기', locks: ['X', 'Y'],
    situation: '같은 송금이지만, 누가 어디로 보내든 언제나 X를 먼저 잠그고 Y를 잠가요.',
    mission: '이번에도 둘 다 멈추게 할 수 있는지 시도해 보세요.',
    programs: { A: transfer('X', 'Y', 'X에서 Y로 보내기'), B: transfer('X', 'Y', 'Y에서 X로 보내기') },
    core: nested('first', 'second',
      '|    boolean ordered = from.id < to.id;\n|    Account first = ordered ? from : to;\n|    Account second = ordered ? to : from;\n',
      '|    first, second = sorted(\n|        [source, target], key=lambda a: a.id)\n'),
  },
];

export const startState = () => ({
  pc: { A: 0, B: 0 }, value: { A: null, B: null }, waiting: { A: null, B: null }, owner: { X: null, Y: null }, balance: 1000, last: null,
});

export const nextOp = (example, state, thread) => example.programs[thread][state.pc[thread]] ?? null;
const blockedBy = (example, state, thread) => {
  const op = nextOp(example, state, thread);
  return op?.do === 'lock' && state.owner[op.key] === other(thread) ? op.key : null;
};
// 이미 기다리는 스레드는 상대가 잠금을 놓을 때까지 고를 수 없다.
export const canRun = (example, state, thread) => nextOp(example, state, thread) !== null
  && !(state.waiting[thread] && blockedBy(example, state, thread));
export const isDone = (example, state) => THREADS.every(thread => nextOp(example, state, thread) === null);
export const isDeadlocked = (example, state) => THREADS.every(thread => state.waiting[thread] && blockedBy(example, state, thread));

export function runStep(example, state, thread) {
  const op = nextOp(example, state, thread);
  const put = (field, key, value) => ({ ...state[field], [key]: value });
  if (blockedBy(example, state, thread)) return { ...state, waiting: put('waiting', thread, op.key), last: { thread, op, blocked: true } };
  const next = { ...state, pc: put('pc', thread, state.pc[thread] + 1), waiting: put('waiting', thread, null), last: { thread, op, blocked: false } };
  if (op.do === 'read') next.value = put('value', thread, state.balance);
  if (op.do === 'add') next.value = put('value', thread, state.value[thread] + op.amount);
  if (op.do === 'write') next.balance = state.value[thread];
  if (op.do === 'lock') next.owner = put('owner', op.key, thread);
  if (op.do === 'unlock') next.owner = put('owner', op.key, null);
  return next;
}

export const replay = (example, picks) => picks.reduce((state, thread) => runStep(example, state, thread), startState());

const subject = thread => '스레드 ' + thread + '가';

export function describeStep(example, state) {
  if (!state.last) return '아직 아무 줄도 실행하지 않았어요.';
  const { thread, op, blocked } = state.last;
  if (isDeadlocked(example, state)) return '두 스레드가 서로 상대의 잠금을 기다려요. 아무도 놓지 않으니 영원히 멈춰요. 교착 상태예요.';
  if (blocked) return `${subject(thread)} 잠금 ${op.key}를 잡으려 했지만 스레드 ${other(thread)}의 것이라 기다려요.`;
  return {
    read: () => `${subject(thread)} 잔액 ${won(state.balance)}을 읽어 자기 변수에 담았어요.`,
    add: () => `${subject(thread)} 자기 변수에서 계산했어요. ${won(state.value[thread])}이 됐지만 잔액은 아직 그대로예요.`,
    write: () => `${subject(thread)} 잔액에 ${won(state.balance)}을 썼어요.`,
    lock: () => `${subject(thread)} 잠금 ${op.key}를 잡았어요.`,
    move: () => `${subject(thread)} 두 통장을 모두 잠근 채로 안전하게 송금했어요.`,
    unlock: () => `${subject(thread)} 잠금 ${op.key}를 놓았어요.`,
  }[op.do]();
}

export function outcome(example, state) {
  if (isDeadlocked(example, state)) return { bad: true, text: '성공이에요. A는 X를 쥔 채 Y를, B는 Y를 쥔 채 X를 기다려요. 잠그는 순서가 서로 달라서 고리가 생겼어요. "잠그는 순서를 맞추기"에서 다시 시도해 보세요.' };
  if (!isDone(example, state)) return null;
  if (!example.shared) return { bad: false, text: example.id === 'ordered' ? '둘 다 X부터 잠그니 먼저 잡은 쪽이 Y까지 잡고 끝나요. 고리가 생길 수 없어요.' : '이번에는 무사히 끝났어요. 되는 날도 있고 멈추는 날도 있어서 찾기 어려운 버그예요. 다른 순서로 다시 해 보세요.' };
  if (state.balance === example.expected) return { bad: false, text: example.locks ? '최종 잔액 1,800원. 읽고, 더하고, 쓰는 동안 아무도 끼어들지 못해서 언제나 맞아요.' : '최종 잔액 1,800원. 이번에는 맞았어요. 두 스레드가 섞이도록 순서를 바꿔 보세요.' };
  return { bad: true, text: `최종 잔액 ${won(state.balance)}. 입금 하나가 사라졌어요. 실행 순서에 따라 결과가 달라지는 것을 경쟁 상태라고 해요.` };
}

// 결과가 갈리는 순간에 한 번씩 묻는다. id가 같은 질문은 한 번 맞히면 다시 나오지 않는다.
export function questionFor(example, state) {
  if (isDeadlocked(example, state)) return null;
  if (example.id === 'race') {
    const untouched = state.balance === 1000 && THREADS.every(thread => state.value[thread] !== null);
    return untouched ? { id: 'lost', ...ask('둘 다 1,000원을 읽었어요. 이대로 끝까지 가면 1,800원이 될까요?', ['된다', '안 된다'], '안 된다',
      '둘 다 1,000원에서 계산하니, 나중에 쓰는 쪽이 먼저 쓴 값을 덮어써요.', '두 스레드의 변수에 든 값을 보세요. 상대가 넣은 돈을 알고 있나요?') } : null;
  }
  const thread = THREADS.find(name => !state.waiting[name] && blockedBy(example, state, name));
  if (!thread) return null;
  const key = blockedBy(example, state, thread);
  return { id: 'wait', ...ask(`스레드 ${thread}의 다음 줄은 잠금 ${key} 잡기예요. 지금 실행하면?`, ['바로 잡는다', '놓을 때까지 기다린다'], '놓을 때까지 기다린다',
    `잠금 ${key}는 스레드 ${other(thread)}가 쥐고 있어요. 잠금은 한 번에 한 스레드만 가져요.`, `잠금 ${key}를 지금 누가 쥐고 있나요?`) };
}

// 교착 상태 3D. 스레드와 잠금을 마름모로 놓으면 서로 기다릴 때 관이 고리로 이어진다.
const SPOT = { A: [-6, 0], X: [0, -4.6], B: [6, 0], Y: [0, 4.6] };
export function lockRing(example, state) {
  const base = .5, stuck = isDeadlocked(example, state);
  const blocks = Object.entries(SPOT).map(([id, [x, z]]) => ({ id, text: id, x, y: base, z, hot: stuck || (id in state.owner ? state.owner[id] !== null : false),
    tip: id in state.owner ? `잠금 ${id}\n${state.owner[id] ? '스레드 ' + state.owner[id] + '가 가짐' : '비어 있음'}` : `스레드 ${id}` }));
  const marks = [
    { id: 'A', text: '스레드 A', x: -6, y: 2.5, z: 0, size: .85 }, { id: 'B', text: '스레드 B', x: 6, y: 2.5, z: 0, size: .85 },
    { id: 'X', text: '잠금 X', x: 0, y: 2.5, z: -4.6, size: .85 }, { id: 'Y', text: '잠금 Y', x: 0, y: 2.5, z: 4.6, size: .85 },
  ];
  const pipes = [];
  const join = (thread, key, waits) => {
    pipes.push({ id: thread + key, from: thread, to: key, low: true, hot: waits });
    const [ax, az] = SPOT[thread], [bx, bz] = SPOT[key];
    marks.push({ id: 'say-' + thread + key, text: waits ? thread + '가 기다림' : thread + '가 가짐', x: (ax + bx) / 2, y: 1.35, z: (az + bz) / 2 + .3, size: .75 });
  };
  for (const [key, thread] of Object.entries(state.owner)) if (thread) join(thread, key, false);
  for (const thread of THREADS) if (state.waiting[thread]) join(thread, state.waiting[thread], true);
  return {
    platforms: [{ id: 'base', x: 0, z: 0, w: 19, d: 15, h: base, color: '#a9c3ec' }], plates: [], marks, blocks, pipes, focus: null, fitBounds: true,
    robot: { x: 7.4, y: base, z: -5 }, bounds: { minX: -9, maxX: 9, minZ: -6.5, maxZ: 6.5, maxY: 3.6 },
  };
}
