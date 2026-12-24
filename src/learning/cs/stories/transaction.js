import { ask, code, items, table } from './story.js';

export const LEVELS = ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'];
const won = value => value.toLocaleString('ko-KR') + '원';
const START = { 1: 1000, 2: 1500 };
const POINT = 'SELECT balance FROM accounts WHERE id = 1;';
const COUNT = 'SELECT COUNT(*) FROM accounts\n  WHERE balance >= 1000;';
const UPDATE = 'UPDATE accounts SET balance = 500\n  WHERE id = 1;';
const INSERT = 'INSERT INTO accounts VALUES (3, 2000);';

const scenarios = {
  dirty: { mode: 'point', steps: [[1, 'BEGIN;'], [2, 'BEGIN;'], [2, UPDATE, { 1: 500 }], [1, POINT, 'read'], [2, 'ROLLBACK;', 'rollback'], [1, 'COMMIT;']] },
  repeat: { mode: 'point', steps: [[1, 'BEGIN;'], [1, POINT, 'read'], [2, 'BEGIN;'], [2, UPDATE, { 1: 500 }], [2, 'COMMIT;', 'commit'], [1, POINT, 'read'], [1, 'COMMIT;']] },
  phantom: { mode: 'count', steps: [[1, 'BEGIN;'], [1, COUNT, 'read'], [2, 'BEGIN;'], [2, INSERT, { 3: 2000 }], [2, 'COMMIT;', 'commit'], [1, COUNT, 'read'], [1, 'COMMIT;']] },
};

// 표준이 격리 수준마다 허용하는 가장 약한 동작을 흉내 낸다. 트랜잭션 1이 읽은 값들과 단계별 상태를 돌려준다.
export function runIsolation(id, level) {
  const { mode, steps } = scenarios[id];
  let committed = { ...START }, pending = {};
  const seen = {}, reads = [];
  const visible = () => {
    if (level === LEVELS[0]) return { ...committed, ...pending };
    if (level === LEVELS[1]) return committed;
    if (level === LEVELS[2]) return { ...committed, ...seen }; // 한 번 읽은 행은 그대로, 새로 생긴 행은 보일 수 있다
    return START;
  };
  const states = steps.map(([tx, sql, effect]) => {
    let read;
    if (effect === 'read') {
      const rows = visible();
      read = mode === 'point' ? rows[1] : Object.values(rows).filter(balance => balance >= 1000).length;
      for (const [key, value] of Object.entries(rows)) if (mode === 'count' || key === '1') seen[key] ??= value;
      reads.push(read);
    } else if (effect === 'commit') { committed = { ...committed, ...pending }; pending = {}; }
    else if (effect === 'rollback') pending = {};
    else if (effect) pending = effect;
    return { tx, sql, effect, read, committed, pending, reads: [...reads] };
  });
  return { mode, states, reads };
}

const show = (mode, value) => mode === 'point' ? won(value) : value + '개';
const isOdd = (id, reads) => id === 'dirty' ? reads[0] === 500 : reads[0] !== reads[1];

export function isolationStory(id, level) {
  const { mode, states } = runIsolation(id, level);
  const lines = tx => scenarios[id].steps.filter(step => step[0] === tx).map(step => step[1]);
  const frame = (index, say) => {
    const state = states[index];
    const done = tx => states.slice(0, index + 1).filter(item => item.tx === tx).length - 1;
    const { committed, pending, reads } = state ?? { committed: START, pending: {}, reads: [] };
    const keys = [...new Set([...Object.keys(committed), ...Object.keys(pending)])];
    return { say, panels: [
      code('트랜잭션 1 · 읽는 사람', lines(1), state?.tx === 1 ? done(1) : null),
      code('트랜잭션 2 · 고치는 사람', lines(2), state?.tx === 2 ? done(2) : null),
      table('accounts 표', ['id', '확정된 잔액', '아직 확정 안 된 값'], keys.map(key => ({
        cells: [key, committed[key] === undefined ? '없음' : won(committed[key]), pending[key] === undefined ? '' : won(pending[key])],
        state: pending[key] !== undefined ? 'now' : undefined,
      }))),
      items('트랜잭션 1이 읽은 값', reads.map((value, i) => ({ text: `${i + 1}번째 ${show(mode, value)}`, state: i === reads.length - 1 && state?.effect === 'read' ? 'now' : undefined })), '', '아직 안 읽음'),
    ] };
  };
  const target = states.findLastIndex(state => state.effect === 'read');
  const says = { commit: '트랜잭션 2가 COMMIT했어요. 바꾼 내용이 확정돼요.', rollback: '트랜잭션 2가 ROLLBACK했어요. 바꾼 내용이 없던 일이 돼요.' };
  const frames = [frame(-1, `격리 수준: ${level}. 두 사람이 같은 표를 동시에 써요.`)];
  states.forEach((state, i) => {
    const who = state.tx === 1 ? '트랜잭션 1이' : '트랜잭션 2가';
    const plain = state.effect ? `${who} 값을 바꿨지만 아직 확정하지 않았어요.` : `${who} ${state.sql === 'BEGIN;' ? '시작했어요.' : '끝났어요.'}`;
    frames.push(frame(i, state.effect === 'read' ? `${who} 읽은 값: ${show(mode, state.read)}` : says[state.effect] ?? plain));
  });
  const answer = states[target].read;
  const options = mode === 'point' ? [1000, 500] : [2, 3];
  const why = {
    dirty: answer === 500 ? '아직 확정하지 않은 값까지 읽어요. 이것을 더티 리드라고 해요.' : '확정된 값만 읽으니 바꾸는 중인 500원은 보이지 않아요.',
    repeat: answer === 500 ? '읽는 순간 확정된 값을 읽으니 그사이 바뀐 500원이 보여요. 반복 불가능한 읽기라고 해요.' : '한 트랜잭션 안에서는 처음 읽은 행을 끝까지 같은 값으로 봐요.',
    phantom: answer === 3 ? '이미 읽은 행은 지켜 주지만, 새로 끼어든 행은 막지 못했어요. 팬텀 리드라고 해요.' : '트랜잭션이 하나씩 차례로 실행된 것과 같은 결과를 보장해요.',
  }[id];
  frames[target].question = ask('트랜잭션 1이 이제 읽으면 어떤 값이 나올까요?', options.map(value => show(mode, value)), show(mode, answer), why,
    `${level}에서는 ${level === LEVELS[0] ? '확정 안 된 값도 보여요' : level === LEVELS[1] ? '그 순간 확정된 값이 보여요' : level === LEVELS[2] ? '이미 읽은 행은 바뀌지 않아요. 새 행은 어떨까요' : '다른 트랜잭션이 끼어들지 않은 것처럼 보여요'}.`);
  const last = frames.at(-1);
  last.panels = [table('같은 순서를 격리 수준마다 실행하면', ['격리 수준', '트랜잭션 1이 읽은 값', '결과'], LEVELS.map(name => {
    const { reads } = runIsolation(id, name);
    const odd = isOdd(id, reads);
    return { cells: [name, reads.map(value => show(mode, value)).join(' → '), odd ? '이상 현상 생김' : '괜찮음'], state: name === level ? 'now' : odd ? 'bad' : undefined };
  }))];
  last.result = isOdd(id, states.at(-1).reads) ? `${level}에서는 이 문제가 생길 수 있어요. 아래로 갈수록 안전하지만, 그만큼 기다리거나 다시 시도하는 일이 늘어요.`
    : `${level}에서는 이 문제가 생기지 않아요. 표에서 어느 수준부터 막히는지 확인해 보세요.`;
  return frames;
}

export function transferStory(variant) {
  const wrapped = variant === 'tx';
  const sql = [...(wrapped ? ['BEGIN;'] : []), 'UPDATE accounts SET balance = balance - 300\n  WHERE id = 1;', 'UPDATE accounts SET balance = balance + 300\n  WHERE id = 2;', ...(wrapped ? ['COMMIT;'] : [])];
  const minus = wrapped ? 1 : 0;
  const frame = (say, balances, now, state) => ({ say, panels: [
    code('송금 300원', sql, now, wrapped ? '트랜잭션으로 묶음' : '묶지 않음'),
    table('accounts 표', ['id', '잔액'], [
      ...Object.entries(balances).map(([id, value]) => ({ cells: [id, won(value)], state: id === '1' ? state : undefined })),
      { cells: ['합계', won(balances[1] + balances[2])], state: balances[1] + balances[2] === 2500 ? undefined : 'bad' },
    ]),
  ] });
  const half = { 1: 700, 2: 1500 }, after = wrapped ? START : half;
  const frames = [frame('1번 계좌에서 2번 계좌로 300원을 보내요. 두 계좌의 합계는 언제나 2,500원이어야 해요.', START, null)];
  if (wrapped) frames.push(frame('BEGIN으로 여기부터 한 묶음이라고 알려요.', START, 0));
  frames.push(frame('1번 계좌에서 300원을 뺐어요.', half, minus, 'now'));
  frames.push({ ...frame('바로 이때 서버가 멈췄어요. 2번 계좌에는 아직 더하지 못했어요.', half, null, 'bad'),
    question: ask('서버를 다시 켜면 두 계좌의 합계는?', ['2,500원', '2,200원'], wrapped ? '2,500원' : '2,200원',
      wrapped ? 'COMMIT하지 못한 묶음은 통째로 없던 일이 돼요. 이것이 원자성이에요.' : '첫 UPDATE는 혼자서 이미 확정됐어요. 300원이 사라졌어요.',
      wrapped ? '한 묶음은 모두 되거나 모두 안 되거나 둘 중 하나예요.' : '묶지 않으면 UPDATE 한 줄이 끝날 때마다 확정돼요.') });
  frames.push({ ...frame(wrapped ? 'DB가 기록을 보고 끝나지 않은 묶음을 되돌렸어요.' : '1번에서 뺀 것만 남았어요.', after, null, wrapped ? 'now' : 'bad'),
    result: wrapped ? '모두 되거나, 모두 안 되거나. 송금처럼 반만 되면 안 되는 일은 트랜잭션으로 묶어요.' : '돈이 사라졌어요. "트랜잭션으로 묶기"를 골라 같은 사고를 다시 겪어 보세요.' });
  return frames;
}

const levels = LEVELS.map(level => ({ id: level, label: level }));
const levelExample = (id, label) => ({ id, label, variantLabel: '격리 수준', variants: levels, build: level => isolationStory(id, level) });

export const transaction = {
  id: 'transaction',
  label: '트랜잭션',
  situation: '송금 도중 서버가 멈추거나 두 사람이 같은 계좌를 동시에 쓰면 어떤 일이 생길까요? SQL을 한 줄씩 실행해 봐요.',
  pick: '사고',
  examples: [
    { id: 'transfer', label: '송금 도중 서버가 멈춤', variantLabel: '방법', variants: [{ id: 'none', label: '묶지 않기' }, { id: 'tx', label: '트랜잭션으로 묶기' }], build: transferStory },
    levelExample('dirty', '더티 리드 · 취소될 값을 읽음'),
    levelExample('repeat', '반복 불가능한 읽기 · 값이 바뀜'),
    levelExample('phantom', '팬텀 리드 · 없던 행이 생김'),
  ],
  notes: ['SQL 표준이 허용하는 가장 약한 동작을 보여 주는 모형이에요. 실제 DB는 더 엄격하기도 해요. 예를 들어 PostgreSQL은 더티 리드를 아예 허용하지 않고, REPEATABLE READ에서 팬텀 리드도 막아요.'],
  links: [{ cs: 'concurrency', label: '경쟁 상태와 락 실험하기' }, { cs: 'db-index', label: 'DB 인덱스 실험하기' },
    { href: 'https://www.postgresql.org/docs/current/transaction-iso.html', label: 'PostgreSQL 격리 수준 문서' }],
};
