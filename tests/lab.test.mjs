import assert from 'node:assert/strict';
import test from 'node:test';
import { TOOLS } from '../src/learning/judgments.js';
import { HASH_SLOTS, LABS, codeSum, labFor, parseValue, slotOf, suggestValue } from '../src/learning/lab/labs.js';
import { parseRoute } from '../src/routes.js';

// 실험실마다 처음 상태에서 정해진 연산을 차례로 해 보며 모든 단계를 검사한다.
const SCRIPT = {
  stack: [['push', 5], ['peek'], ['pop'], ['pop'], ['pop'], ['pop']],
  queue: [['append', 7], ['popleft'], ['appendleft', 1], ['pop'], ['popleft'], ['popleft'], ['popleft'], ['popleft']],
  hash: [['add', 'choi'], ['add', 'kim'], ['has', 'lee'], ['has', 'nope'], ['remove', 'park'], ['remove', 'park']],
};

test('실험실마다 아는 도구를 쓰고 id가 겹치지 않는다', () => {
  const tools = new Set(TOOLS.map(item => item.id));
  assert.equal(new Set(LABS.map(lab => lab.id)).size, LABS.length);
  for (const lab of LABS) {
    assert.ok(tools.has(lab.tool), lab.id);
    assert.equal(labFor(lab.tool), lab);
  }
});

test('연산마다 결과·코드가 있고 list 걸음은 자료구조 걸음보다 적지 않다', () => {
  for (const lab of LABS) {
    let state = lab.initial();
    for (const [op, value] of SCRIPT[lab.id]) {
      const result = lab.apply(state, op, value);
      if (result.error) {
        assert.ok(lab.id !== 'hash', 'hash never errors');
        continue;
      }
      assert.ok(result.note && result.py && result.java, `${lab.id} ${op}`);
      assert.ok(result.cost >= 1 && result.listCost >= 1, `${lab.id} ${op}`);
      if (lab.id !== 'hash') assert.ok(result.listCost >= result.cost, `${lab.id} ${op}`);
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
        const expected = lab.id === 'hash' ? result.slot + '번 서랍' : String(result.result);
        assert.equal(right[0].t, expected, `${lab.id} ${op}`);
      }
      if (!result.error) state = result.state;
    }
  }
});

test('큐 앞에서 빼기는 list로 n걸음, 앞에 넣기는 n+1걸음', () => {
  const queue = LABS.find(lab => lab.id === 'queue');
  for (const state of [[1], [1, 2, 3], [5, 5, 5, 5, 5]]) {
    assert.equal(queue.apply(state, 'popleft').listCost, state.length);
    assert.equal(queue.apply(state, 'appendleft', 9).listCost, state.length + 1);
    assert.equal(queue.apply(state, 'popleft').cost, 1);
  }
});

test('해시 서랍 번호는 글자 코드 합을 서랍 수로 나눈 나머지', () => {
  assert.equal(codeSum('ab'), 97 + 98);
  assert.equal(slotOf('ab'), (97 + 98) % HASH_SLOTS);
  const hash = LABS.find(lab => lab.id === 'hash');
  const added = hash.apply(hash.initial(), 'add', 'kim');
  assert.equal(added.result, '이미 있음');
  assert.equal(hash.apply(hash.initial(), 'has', 'park').listCost, 3);
});

test('3D 항목 id는 겹치지 않는다(같은 값이 여럿이어도)', () => {
  for (const lab of LABS) {
    let state = lab.initial();
    const extra = lab.id === 'hash' ? [['add', 'choi'], ['add', 'jung']] : [['append', 4], ['push', 4], ['append', 4]];
    for (const [op, value] of extra) {
      const result = lab.apply(state, op, value);
      if (!result.error && lab.ops.some(item => item.id === op)) state = result.state;
    }
    const ids = lab.items(state).map(item => item.id);
    assert.equal(new Set(ids).size, ids.length, lab.id);
  }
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
});

test('실험실 주소', () => {
  assert.deepEqual(parseRoute('#/learn/lab'), { page: 'learn', sub: 'lab', id: null });
  assert.deepEqual(parseRoute('#/learn/lab/hash'), { page: 'learn', sub: 'lab', id: 'hash' });
});
