import assert from 'node:assert/strict';
import test from 'node:test';
import { LABS } from '../src/learning/lab/labs.js';
import { heapView, viewFor } from '../src/learning/lab/labViews.js';

// 3D 무대 설명이 상태와 맞는지: 값마다 블록 하나, 관은 있는 블록끼리, 주황은 방금 다룬 값 하나뿐.
function checkView(view, values) {
  const ids = view.blocks.map(block => block.id);
  assert.equal(new Set(ids).size, ids.length, '블록 id가 겹치지 않는다');
  assert.deepEqual(view.blocks.map(block => block.text).sort(), values.map(String).sort());
  for (const pipe of view.pipes) assert.ok(ids.includes(pipe.from) && ids.includes(pipe.to), pipe.id);
  assert.ok(view.blocks.filter(block => block.hot).length <= 1, '주황 블록은 많아야 하나');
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
