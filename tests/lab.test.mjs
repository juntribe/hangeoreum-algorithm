import assert from 'node:assert/strict';
import test from 'node:test';
import { TOOLS } from '../src/learning/judgments.js';
import { HASH_SLOTS, LABS, codeSum, labFor, parseValue, slotOf, suggestValue } from '../src/learning/lab/labs.js';
import { parseRoute } from '../src/routes.js';

// 실험실마다 처음 상태에서 정해진 연산을 차례로 해 보며 모든 단계를 검사한다.
const SCRIPT = {
  array: [['add', 5], ['add', 6], ['get', 1], ['get', 9], ['remove', 0], ['remove', 4], ['add', 3]],
  'linked-list': [['find', 18], ['find', 77], ['insert', '14-6'], ['insert', '9-20'], ['insert', '14-6'], ['insert', '77-1'], ['remove', 14], ['remove', 20], ['find', 20]],
  'union-find': [['find', 2], ['find', 2], ['same', '2-3'], ['same', '2-5'], ['unite', '6-2'], ['unite', '6-2'], ['unite', '5-1'], ['find', 5]],
  stack: [['push', 5], ['peek'], ['pop'], ['pop'], ['pop'], ['pop']],
  queue: [['append', 7], ['popleft'], ['appendleft', 1], ['pop'], ['popleft'], ['popleft'], ['popleft'], ['popleft']],
  hash: [['add', 'choi'], ['add', 'kim'], ['has', 'lee'], ['has', 'nope'], ['remove', 'park'], ['remove', 'park']],
  heap: [['push', 1], ['push', 6], ['peek'], ['pop'], ['pop'], ['push', 2], ['pop'], ['pop'], ['pop'], ['pop'], ['pop'], ['pop'], ['pop'], ['push', 4]],
  bst: [['find', 60], ['find', 65], ['insert', 65], ['insert', 65], ['find', 65], ['insert', 90], ['insert', 95], ['insert', 99]],
  graph: [['neighbors', 'D'], ['bfs', 'A'], ['bfs', 'G'], ['connect', 'F-G'], ['connect', 'F-G'], ['bfs', 'A'], ['neighbors', 'G']],
};

// 예측의 정답이 실제로 일어난 일과 같은지: 실험실마다 무엇을 묻는지가 다르다.
function expectedAnswer(lab, state, op, value, result) {
  if (lab.id === 'hash') return result.slot + '번 버킷';
  if (lab.id === 'heap' && op === 'push') return String(result.state[0]);
  if (lab.id === 'array' && op !== 'get') return result.cost - 1 + '개';
  if (lab.id === 'linked-list') {
    if (op === 'find') return result.cost + '개';
    const to = op === 'insert' ? result.state.next[result.path[1]] : result.state.next[result.path[0]];
    return to === -1 ? '없음(-1)' : String(result.state.values[to]);
  }
  if (lab.id === 'union-find') return op === 'find' ? result.result + '번' : op === 'same' ? (result.result === 'True' ? '같은 무리예요' : '다른 무리예요') : result.path[0] + '번';
  if (lab.id === 'bst') return (op === 'insert' && result.result !== '이미 있음' ? result.path.length - 1 : result.path.length) + '번';
  if (lab.id === 'graph' && op === 'neighbors') return result.path.length - 1 + '개';
  if (lab.id === 'graph') return Math.max(...Object.values(result.dist)) + '단계';
  return String(result.result);
}

test('실험실마다 아는 도구를 쓰고 id가 겹치지 않는다', () => {
  const tools = new Set(TOOLS.map(item => item.id));
  assert.equal(new Set(LABS.map(lab => lab.id)).size, LABS.length);
  for (const lab of LABS) {
    if (!lab.tool) continue; // 도구 도감에 카드가 없는 자료구조
    assert.ok(tools.has(lab.tool), lab.id);
    assert.equal(labFor(lab.tool), lab);
  }
});

test('연산마다 결과·코드·걸음이 있고, 설명은 list와 견주지 않는다', () => {
  for (const lab of LABS) {
    assert.doesNotMatch(lab.about, /\blist\b/i, lab.id);
    assert.ok(!('listCost' in lab.apply(lab.initial(), ...SCRIPT[lab.id][0])));
    let state = lab.initial();
    for (const [op, value] of SCRIPT[lab.id]) {
      const result = lab.apply(state, op, value);
      if (result.error) {
        assert.ok(['array', 'linked-list', 'stack', 'queue', 'heap'].includes(lab.id), lab.id + ' should not error');
        continue;
      }
      assert.ok(result.note && result.py && result.java, `${lab.id} ${op}`);
      assert.ok(result.cost >= 1, `${lab.id} ${op}`);
      assert.doesNotMatch(result.note, /\blist\b/i, `${lab.id} ${op}`);
      state = result.state;
    }
  }
});

test('비어 있으면 꺼내기는 오류 안내를 준다', () => {
  const stack = LABS.find(lab => lab.id === 'stack');
  const queue = LABS.find(lab => lab.id === 'queue');
  assert.ok(stack.apply([], 'pop').error);
  assert.ok(queue.apply([], 'popleft').error);
});

test('예측 문제는 정답이 정확히 하나이고, 정답이 실제 결과와 같다', () => {
  for (const lab of LABS) {
    let state = lab.initial();
    for (const [op, value] of SCRIPT[lab.id]) {
      const question = lab.predict(state, op, value);
      const result = lab.apply(state, op, value);
      if (question) {
        const right = question.options.filter(option => option.ok);
        assert.equal(right.length, 1, `${lab.id} ${op}`);
        assert.ok(question.options.length >= 2, `${lab.id} ${op}`);
        assert.equal(new Set(question.options.map(option => option.t)).size, question.options.length);
        assert.equal(right[0].t, expectedAnswer(lab, state, op, value, result), `${lab.id} ${op} ${value}`);
      }
      if (!result.error) state = result.state;
    }
  }
});

test('큐는 줄이 길어도 양쪽 끝에서 1걸음이다', () => {
  const queue = LABS.find(lab => lab.id === 'queue');
  for (const state of [[1], [1, 2, 3], [5, 5, 5, 5, 5]]) for (const op of ['append', 'appendleft', 'pop', 'popleft']) assert.equal(queue.apply(state, op, 9).cost, 1);
});

test('해시 버킷 번호는 글자 코드 합을 버킷 수로 나눈 나머지', () => {
  assert.equal(codeSum('ab'), 97 + 98);
  assert.equal(slotOf('ab'), (97 + 98) % HASH_SLOTS);
  const hash = LABS.find(lab => lab.id === 'hash');
  const added = hash.apply(hash.initial(), 'add', 'kim');
  assert.equal(added.result, '이미 있음');
});

test('3D 항목 id는 겹치지 않는다(같은 값이 여럿이어도)', () => {
  for (const lab of LABS.filter(item => item.items)) {
    let state = lab.initial();
    const extra = SCRIPT[lab.id].concat([['add', 'jung'], ['append', 4], ['push', 4], ['push', 4], ['append', 4]]);
    for (const [op, value] of extra) {
      if (!lab.ops.some(item => item.id === op)) continue;
      const result = lab.apply(state, op, value);
      if (!result.error) state = result.state;
    }
    const ids = lab.items(state).map(item => item.id);
    assert.equal(new Set(ids).size, ids.length, lab.id);
  }
});

test('힙: 꺼낼 때마다 가장 작은 값이 나와 결국 정렬된다', () => {
  const heap = LABS.find(lab => lab.id === 'heap');
  let state = [];
  const input = [9, 4, 7, 1, 8, 2, 2, 6, 3, 5];
  for (const value of input) state = heap.apply(state, 'push', value).state;
  const out = [];
  while (state.length) {
    const step = heap.apply(state, 'pop');
    assert.ok(step.cost <= 1 + Math.ceil(Math.log2(state.length + 1)), 'pop은 나무 높이만큼만 자리를 바꾼다');
    out.push(step.result);
    state = step.state;
  }
  assert.deepEqual(out, [...input].sort((a, b) => a - b));
});

test('BST: 작은 값부터 넣으면 한쪽으로 길어져 비교 횟수가 늘어난다', () => {
  const bst = LABS.find(lab => lab.id === 'bst');
  let state = [];
  for (const value of [1, 2, 3, 4, 5, 6, 7]) state = bst.apply(state, 'insert', value).state;
  assert.equal(bst.apply(state, 'find', 7).cost, 7);
  assert.equal(bst.apply(bst.initial(), 'find', 80).cost, 3);
});

test('그래프: BFS 거리와 선 입력', () => {
  const graph = LABS.find(lab => lab.id === 'graph');
  const result = graph.apply(graph.initial(), 'bfs', 'A');
  assert.deepEqual(result.dist, { A: 0, B: 1, C: 1, D: 2, E: 3, F: 4 });
  assert.equal(result.result, 'A B C D E F');
  assert.equal(graph.parse('f g', 'connect'), 'F-G');
  assert.equal(graph.parse('g-f', 'connect'), 'F-G');
  assert.equal(graph.parse('A-A', 'connect'), null);
  assert.equal(graph.parse('z', 'bfs'), null);
});

test('기본 값과 값 읽기', () => {
  const stack = LABS.find(lab => lab.id === 'stack');
  const hash = LABS.find(lab => lab.id === 'hash');
  assert.ok(!stack.initial().includes(suggestValue(stack, stack.initial(), 0)));
  assert.equal(typeof suggestValue(hash, hash.initial(), 0), 'string');
  assert.equal(parseValue(stack, ' 12 '), 12);
  assert.equal(parseValue(stack, 'abc'), null);
  assert.equal(parseValue(stack, ''), null);
  assert.equal(parseValue(hash, 'kim'), 'kim');
  for (const lab of LABS) {
    for (const op of lab.ops.filter(item => item.needsValue)) {
      const suggested = suggestValue(lab, lab.initial(), 1, op.id);
      assert.notEqual(parseValue(lab, String(suggested), op.id), null, `${lab.id} ${op.id} 기본 값은 읽을 수 있어야 해요`);
    }
  }
});

test('실험실 주소', () => {
  assert.deepEqual(parseRoute('#/learn/lab'), { page: 'learn', sub: 'lab', id: null });
  assert.deepEqual(parseRoute('#/learn/lab/hash'), { page: 'learn', sub: 'lab', id: 'hash' });
});

test('실험실마다 3D 읽는 법(색 범례·이름표 설명)이 있다', () => {
  for (const lab of LABS) {
    assert.ok(Array.isArray(lab.legend) && lab.legend.length >= 2, lab.id);
    for (const [color, text] of lab.legend) assert.ok(/^#[0-9a-f]{6}$/i.test(color) && text, lab.id);
    assert.ok(lab.reading && lab.reading.length > 20, lab.id);
  }
});
