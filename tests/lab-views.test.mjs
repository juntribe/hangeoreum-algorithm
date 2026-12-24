import assert from 'node:assert/strict';
import test from 'node:test';
import { LABS } from '../src/learning/lab/labs.js';
import { heapView, viewFor } from '../src/learning/lab/labViews.js';

// 3D 무대 설명이 상태와 맞는지: 값마다 블록 하나, 관은 있는 블록끼리, 주황은 방금 다룬 값 하나뿐.
function checkView(view, values, { manyHot = false } = {}) {
  const ids = view.blocks.map(block => block.id);
  assert.equal(new Set(ids).size, ids.length, '블록 id가 겹치지 않는다');
  assert.deepEqual(view.blocks.map(block => block.text).sort(), values.map(String).sort());
  assert.ok(view.platforms.length >= 1 && view.robot && view.bounds);
  for (const pipe of view.pipes) assert.ok(ids.includes(pipe.from) && ids.includes(pipe.to), pipe.id);
  if (!manyHot) assert.ok(view.blocks.filter(block => block.hot).length <= 1, '주황 블록은 많아야 하나');
  for (const block of view.blocks) assert.ok(Number.isFinite(block.x + block.y + block.z) && block.tip, block.id);
  const b = view.bounds;
  for (const block of view.blocks) assert.ok(block.x >= b.minX && block.x <= b.maxX && block.z >= b.minZ && block.z <= b.maxZ, block.id + ' 전체 보기 안');
}

test('힙 무대: 부모는 자식보다 한 단 높고, 관은 부모와 자식을 잇는다', () => {
  const state = [2, 5, 3, 8, 9, 7, 4];
  const view = heapView(state, { touched: 6 });
  checkView(view, state);
  assert.equal(view.pipes.length, state.length - 1);
  for (let i = 1; i < state.length; i += 1) assert.ok(view.blocks[(i - 1) >> 1].y > view.blocks[i].y);
  assert.equal(view.platforms.length, 3);
  assert.ok(view.blocks[6].hot && view.focus);
  assert.deepEqual(view.marks.map(m => m.text), state.map((_, i) => `[${i}]`));
});

test('힙 무대: 같은 값이 여럿이어도, 비어 있어도 그릴 수 있다', () => {
  checkView(heapView([1, 1, 1, 1], {}), [1, 1, 1, 1]);
  const empty = heapView([], {});
  assert.equal(empty.blocks.length, 0);
  assert.equal(empty.focus, null);
  assert.ok(empty.robot && empty.platforms.length === 1);
});

test('힙 실험실 대본을 따라가도 무대가 늘 상태와 맞다', () => {
  const lab = LABS.find(item => item.id === 'heap');
  let state = lab.initial();
  for (const [op, value] of [['push', 1], ['push', 6], ['pop'], ['push', 0], ['pop'], ['pop']]) {
    const result = lab.apply(state, op, value);
    state = result.state;
    checkView(viewFor('heap')(state, { touched: result.touched }), state);
  }
});

// 모든 실험실이 새 무대를 가지고, 대본을 따라가며 상태와 맞는 그림을 낸다.
const SCRIPT = {
  array: [['add', 5], ['add', 6], ['get', 1], ['get', 9], ['remove', 0], ['remove', 4], ['add', 3]],
  'linked-list': [['find', 18], ['find', 77], ['insert', '14-6'], ['insert', '9-20'], ['insert', '14-6'], ['insert', '77-1'], ['remove', 14], ['remove', 20], ['find', 20]],
  'union-find': [['find', 2], ['find', 2], ['same', '2-3'], ['same', '2-5'], ['unite', '6-2'], ['unite', '6-2'], ['unite', '5-1'], ['find', 5]],
  stack: [['push', 5], ['peek'], ['pop'], ['pop'], ['pop']],
  queue: [['append', 7], ['popleft'], ['appendleft', 1], ['pop'], ['popleft'], ['popleft'], ['popleft']],
  hash: [['add', 'choi'], ['add', 'kim'], ['has', 'lee'], ['remove', 'park']],
  bst: [['find', 60], ['insert', 65], ['insert', 90], ['insert', 95], ['insert', 99], ['find', 99]],
  graph: [['neighbors', 'D'], ['bfs', 'A'], ['connect', 'F-G'], ['bfs', 'G']],
};
const valuesOf = (lab, state) => (lab.id === 'hash' ? state.order : lab.id === 'array' ? state.values : lab.id === 'linked-list' ? state.values.filter(value => value !== null) : lab.id === 'union-find' ? state.parent.map((_, x) => x) : lab.id === 'graph' ? ['A', 'B', 'C', 'D', 'E', 'F', 'G'] : state);

test('모든 실험실에 무대가 있다', () => {
  for (const lab of LABS) assert.equal(typeof viewFor(lab.id), 'function', lab.id);
});

test('스택·큐·해시·BST·그래프 무대가 대본을 따라가도 상태와 맞다', () => {
  for (const [id, steps] of Object.entries(SCRIPT)) {
    const lab = LABS.find(item => item.id === id);
    const view = viewFor(id);
    let state = lab.initial();
    const check = (st, mark) => {
      const v = view(st, mark);
      const expected = id === 'graph' ? valuesOf(lab, st) : valuesOf(lab, st);
      const shown = id === 'graph' ? { ...v, blocks: v.blocks.map(b => ({ ...b, text: b.text.split('·')[0] })) } : v;
      checkView(shown, expected, { manyHot: ['bst', 'graph', 'linked-list', 'union-find'].includes(id) });
      return v;
    };
    check(state, {});
    for (const [op, value] of steps) {
      const result = lab.apply(state, op, value);
      if (result.error) continue;
      state = result.state;
      check(state, { touched: result.touched, slot: result.slot, path: result.path, dist: result.dist });
    }
  }
});

test('BST 무대: 비교한 길만 주황이고 관도 길을 따라 주황이다', () => {
  const lab = LABS.find(item => item.id === 'bst');
  const result = lab.apply(lab.initial(), 'find', 60);
  const view = viewFor('bst')(lab.initial(), { path: result.path });
  assert.deepEqual(view.blocks.filter(b => b.hot).map(b => b.text).sort(), result.path.map(String).sort());
  assert.equal(view.pipes.filter(p => p.hot).length, result.path.length - 1);
});

test('BST 무대: 로봇은 어느 값도 가리지 않는 오른쪽 끝에 선다', () => {
  const lab = LABS.find(item => item.id === 'bst');
  for (const value of lab.initial()) {
    const view = viewFor('bst')(lab.initial(), { path: lab.apply(lab.initial(), 'find', value).path });
    for (const block of view.blocks) assert.ok(view.robot.x - block.x > 1.75, `${value}: ${block.id}`);
  }
});

test('해시 무대: 버킷 색은 값 블록과 다르고 범례와 같다', () => {
  const lab = LABS.find(item => item.id === 'hash');
  const view = viewFor('hash')(lab.initial(), { slot: 2 });
  const legend = lab.legend3d.map(([color]) => color);
  for (const platform of view.platforms) assert.ok(legend.includes(platform.color), platform.color);
  assert.ok(!view.platforms.some(platform => platform.color === '#f6f0e4'));
});

test('그래프 무대: 사이에 다른 점이 없는 선은 들어 올리지 않는다', () => {
  const lab = LABS.find(item => item.id === 'graph');
  const view = viewFor('graph')({ edges: [...lab.initial().edges, ['A', 'G']] }, {});
  assert.equal(view.pipes.find(pipe => pipe.id === 'pipe-EF').arch, 0);
  assert.ok(view.pipes.find(pipe => pipe.id === 'pipe-AG').arch > 0);
});
