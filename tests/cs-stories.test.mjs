import { test } from 'node:test';
import assert from 'node:assert/strict';
import { csHref, parseRoute } from '../src/routes.js';
import { simulateEviction } from '../src/learning/cs/lruCache.js';
import { STORIES } from '../src/learning/cs/stories/index.js';
import { TALKS } from '../src/learning/cs/stories/talk.js';
import { canRun, concurrencyExamples, isDeadlocked, isDone, lockRing, nextOp, outcome, questionFor, replay, runStep, startState } from '../src/learning/cs/stories/concurrency.js';
import { burst, mixed, simulateTraffic } from '../src/learning/cs/stories/loadBalancing.js';
import { loginStory } from '../src/learning/cs/stories/loginState.js';
import { orderRows, project } from '../src/learning/cs/stories/normalization.js';
import { LEVELS, runIsolation } from '../src/learning/cs/stories/transaction.js';
import { addressExample, pageExample, simulatePaging } from '../src/learning/cs/stories/virtualMemory.js';

const runs = STORIES.flatMap(story => story.examples.flatMap(example => (example.variants ?? [{}]).map(({ id }) => (
  { name: [story.id, example.id, id].filter(Boolean).join('/'), story, frames: example.build(id) }))));

test('모든 주제에 주소, 면접 질문, 이어지는 화면이 있다', () => {
  const known = new Set(['http', 'http-cache', 'db-index', 'lru-cache', 'cpu-scheduling', 'concurrency', ...STORIES.map(story => story.id)]);
  assert.deepEqual(Object.keys(TALKS).sort(), ['concurrency', ...STORIES.map(story => story.id)].sort());
  for (const story of STORIES) {
    assert.deepEqual(parseRoute(csHref(story.id)), { page: 'learn', sub: 'cs', id: story.id });
    for (const link of story.links) assert.ok(link.href?.startsWith('https://') || known.has(link.cs), link.label);
  }
});

for (const { name, story, frames } of runs) test('단계가 올바르다: ' + name, () => {
  assert.ok(frames.some(frame => frame.question), '예측 퀴즈가 없다');
  assert.ok(frames.at(-1).result && !frames.at(-1).question);
  for (const frame of frames) {
    assert.ok(frame.say && frame.panels.length);
    assert.equal(new Set(frame.panels.map(panel => panel.title)).size, frame.panels.length);
    if (frame.question) assert.ok(frame.question.options.length > 1 && frame.question.options.some(option => option.value === frame.question.answer), frame.question.prompt);
    for (const { from, to } of frame.flow ?? []) assert.ok(frame.lanes[from] && frame.lanes[to]);
    for (const panel of frame.panels) if (panel.kind === 'table') for (const row of panel.rows) assert.equal(row.cells.length, panel.columns.length);
    for (const at of frame.at ?? []) for (const lang of ['java', 'py']) assert.ok(story.core[lang].some(line => line.at === at), at);
  }
});

test('세션은 재시작과 로그아웃에 끊기고, 토큰은 만료 전까지 남는다', () => {
  const reply = (kind, event) => loginStory(kind, event).at(-1).flow.at(-1).text.slice(0, 3);
  assert.deepEqual(['restart', 'logout'].map(event => reply('session', event)), ['401', '401']);
  assert.deepEqual(['restart', 'logout'].map(event => reply('token', event)), ['200', '200']);
});

test('격리 수준마다 허용하는 이상 현상이 SQL 표준과 같다', () => {
  const reads = id => LEVELS.map(level => runIsolation(id, level).reads);
  assert.deepEqual(reads('dirty'), [[500], [1000], [1000], [1000]]);
  assert.deepEqual(reads('repeat'), [[1000, 500], [1000, 500], [1000, 1000], [1000, 1000]]);
  assert.deepEqual(reads('phantom'), [[2, 3], [2, 3], [2, 3], [2, 2]]);
});

test('페이지 교체가 LRU 실험실과 같고, FIFO는 벨레이디의 모순을 보인다', () => {
  const faults = (size, policy) => simulatePaging(pageExample, size, policy).at(-1).faults;
  assert.deepEqual([faults(3, 'fifo'), faults(4, 'fifo'), faults(3, 'lru'), faults(4, 'lru')], [9, 10, 10, 8]);
  for (const policy of ['fifo', 'lru']) for (const size of [3, 4]) {
    const keys = pageExample.map(address => address / 1000);
    assert.deepEqual(simulatePaging(pageExample, size, policy).map(run => run.evicted), simulateEviction(keys, size, policy).map(run => run.evicted));
  }
  for (const run of simulatePaging(addressExample, 3, 'lru')) {
    assert.equal(run.slots[Math.floor(run.physical / 1000)], run.page);
    assert.equal(run.physical % 1000, run.address % 1000);
  }
});

test('나눈 표를 다시 합치면 처음 행이 나온다', () => {
  const [orders, members, lines, products] = [['주문', '회원'], ['회원', '도시'], ['주문', '상품', '수량'], ['상품', '가격']].map(columns => project(orderRows, columns));
  const joined = lines.map(([order, item, count]) => {
    const member = orders.find(row => row[0] === order)[1];
    return { 주문: order, 회원: member, 도시: members.find(row => row[0] === member)[1], 상품: item, 가격: products.find(row => row[0] === item)[1], 수량: count };
  });
  assert.deepEqual(joined, orderRows);
});

test('서버를 늘리거나 덜 바쁜 곳으로 보내면 오래 걸린 요청이 줄고, 상태 확인은 새 요청을 지킨다', () => {
  const longest = options => simulateTraffic(options).at(-1).longest;
  const byServers = [1, 2, 3].map(servers => longest({ requests: burst, servers }));
  assert.ok(byServers[0] > byServers[1] && byServers[1] > byServers[2]);
  assert.ok(longest({ requests: mixed, servers: 2, policy: 'round' }) > longest({ requests: mixed, servers: 2, policy: 'least' }));
  const failed = check => simulateTraffic({ requests: burst, servers: 3, down: { server: 1, at: 1 }, check }).at(-1).failed;
  assert.equal(failed(true), 1);
  assert.ok(failed(false) > 1);
});

// 두 스레드를 고를 수 있는 모든 순서로 끝까지 실행한다.
function endings(example, state = startState()) {
  const open = ['A', 'B'].filter(thread => canRun(example, state, thread));
  if (!open.length) return [state];
  return open.flatMap(thread => endings(example, runStep(example, state, thread)));
}

test('모든 실행 순서를 해 보면 경쟁과 교착은 막지 않은 예제에서만 생긴다', () => {
  const [race, locked, deadlock, ordered] = concurrencyExamples;
  assert.deepEqual([...new Set(endings(race).map(state => state.balance))].sort(), [1300, 1500, 1800]);
  assert.deepEqual([...new Set(endings(locked).map(state => state.balance))], [1800]);
  assert.ok(endings(deadlock).some(state => isDeadlocked(deadlock, state)));
  assert.ok(endings(deadlock).some(state => isDone(deadlock, state)));
  assert.ok(endings(ordered).every(state => isDone(ordered, state)));
  for (const example of concurrencyExamples) for (const state of endings(example)) assert.ok(outcome(example, state));
});

test('교착 상태의 3D 장면은 네 관이 고리를 이루고, 질문은 맞는 순간에 나온다', () => {
  const [race, , deadlock] = concurrencyExamples;
  const stuck = replay(deadlock, ['A', 'B', 'A', 'B']);
  assert.ok(isDeadlocked(deadlock, stuck));
  const ends = lockRing(deadlock, stuck).pipes.flatMap(pipe => [pipe.from, pipe.to]);
  for (const id of ['A', 'B', 'X', 'Y']) assert.equal(ends.filter(end => end === id).length, 2);
  assert.equal(questionFor(deadlock, replay(deadlock, ['A', 'B'])).id, 'wait');
  assert.equal(questionFor(race, replay(race, ['A', 'B'])).id, 'lost');
  assert.equal(questionFor(race, replay(race, ['A', 'A', 'A', 'B'])), null);
  for (const example of concurrencyExamples) for (const thread of ['A', 'B']) {
    example.programs[thread].forEach((_, pc) => {
      const op = nextOp(example, { ...startState(), pc: { A: pc, B: pc } }, thread);
      for (const lang of ['java', 'py']) assert.ok(example.core[lang].some(line => line.at === op.at), example.id + op.at);
    });
  }
});
