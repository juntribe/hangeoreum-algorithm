import assert from 'node:assert/strict';
import test from 'node:test';
import { LABS } from '../src/learning/lab/labs.js';
import { ARRAY_TITLE, arrayCells, traceFrames, traceMeta } from '../src/learning/lab/labTraces.js';
import { viewFor } from '../src/learning/lab/labViews.js';

const SCRIPT = {
  array: [['add', 5], ['add', 6], ['get', 1], ['get', 9], ['remove', 0], ['remove', 4], ['add', 3]],
  'linked-list': [['find', 18], ['find', 77], ['insert', '14-6'], ['insert', '9-20'], ['insert', '14-6'], ['insert', '77-1'], ['remove', 14], ['remove', 20], ['find', 20]],
  'union-find': [['find', 2], ['find', 2], ['same', '2-3'], ['same', '2-5'], ['unite', '6-2'], ['unite', '6-2'], ['unite', '5-1'], ['find', 5]],
  stack: [['push', 5], ['peek'], ['pop'], ['pop'], ['pop']],
  queue: [['append', 7], ['popleft'], ['appendleft', 1], ['pop'], ['popleft']],
  hash: [['add', 'choi'], ['add', 'kim'], ['has', 'lee'], ['has', 'kim'], ['remove', 'park'], ['remove', 'park']],
  heap: [['push', 1], ['push', 6], ['push', 0], ['peek'], ['pop'], ['pop'], ['push', 2], ['pop'], ['pop'], ['pop'], ['pop'], ['pop'], ['pop'], ['pop'], ['pop']],
  bst: [['find', 60], ['find', 65], ['insert', 65], ['insert', 65], ['find', 65], ['insert', 90], ['insert', 95], ['insert', 99]],
  graph: [['neighbors', 'D'], ['bfs', 'A'], ['bfs', 'G'], ['connect', 'F-G'], ['connect', 'F-G'], ['bfs', 'A']],
};

test('연산을 단계로 쪼개도 마지막 단계는 실제 결과 상태와 같고, 코드 줄·표·칸 번호가 맞는다', () => {
  for (const lab of LABS) {
    const view = viewFor(lab.id);
    let state = lab.initial();
    for (const [op, value] of SCRIPT[lab.id]) {
      const result = lab.apply(state, op, value);
      if (result.error) continue;
      const frames = traceFrames(lab, state, op, value, result);
      const meta = traceMeta(lab.id, op);
      const where = `${lab.id} ${op} ${value ?? ''}`;
      assert.ok(frames.length >= 1 && meta.code.java.length && meta.code.py.length && meta.cols.length, where);
      assert.deepEqual(frames[frames.length - 1].state, result.state, where + ' 마지막 단계 = 결과 상태');
      for (const f of frames) {
        assert.ok(f.say, where);
        // 단계마다 두 언어 모두 강조할 줄이 있어야 한다.
        for (const lang of ['java', 'py']) assert.ok(f.lines.length && f.lines.every(at => meta.code[lang].some(line => line.at === at)), `${where} ${lang} 코드 줄 ${f.lines}`);
        assert.equal(f.row.length, meta.cols.length + 1, where + ' 표 칸 수');
        assert.ok(f.slots.every(Number.isInteger), where);
        assert.ok(view(f.state, f.mark).blocks.every(b => b.slot != null), where + ' 3D 블록 칸 번호');
        const cells = arrayCells(lab.id, f.state, f.mark);
        for (const slot of f.slots) assert.ok(cells.some(cell => cell.slots.includes(slot)), `${where} 칸 ${slot}`);
      }
      state = result.state;
    }
  }
});

test('힙 push는 시안과 같은 단계로 풀린다 (5를 넣는 예)', () => {
  const lab = LABS.find(item => item.id === 'heap');
  const state = [8, 12, 10, 20, 15, 14, 18, 30, 25, 22, 17, 16];
  const frames = traceFrames(lab, state, 'push', 5, lab.apply(state, 'push', 5));
  assert.equal(frames.length, 8); // 넣기 + (비교·바꾸기) × 3 + 마지막 비교 + 끝
  assert.equal(frames[0].state[12], 5);
  assert.equal(frames[frames.length - 1].state[0], 5);
});

test('배열로 보기는 실험실마다 제목과 칸이 있다', () => {
  for (const lab of LABS) {
    assert.ok(ARRAY_TITLE[lab.id]);
    assert.ok(arrayCells(lab.id, lab.initial(), {}).length > 0, lab.id);
  }
});
