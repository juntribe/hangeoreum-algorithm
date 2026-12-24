import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { loadPyodide } from 'pyodide';
import { fullCode } from '../src/learning/implementation/coreCode.js';
import { judgmentOf } from '../src/learning/judgments.js';
import { problems } from '../src/problems.js';
import { WHY, storyOf } from '../src/learning/why/why.js';
import { whyView } from '../src/learning/why/whyView.js';

const prose = item => [item.need, item.scene, item.rule, item.gain, item.note ?? '', ...item.work, ...item.signal, ...item.costs.flatMap(row => Object.values(row)),
  ...item.problems.map(problem => problem.why), ...storyOf(item.id).frames.flatMap(frame => [frame.say, frame.note])];

test('자료구조마다 할 일·규칙·비용·쓰는 곳이 있고, 코드 줄 이름이 이어진다', () => {
  for (const item of WHY) {
    for (const key of ['need', 'scene', 'rule', 'gain']) assert.ok(item[key].trim(), item.id + ' ' + key);
    assert.ok(item.work.length && item.signal.length);
    for (const row of item.costs) assert.match(row.cost, /O\((1|log N|N|이웃 수|V \+ E)\)$/);
    for (const lang of ['java', 'py']) {
      const lines = item.code[lang], names = new Set(lines.map(line => line.at));
      for (const frame of storyOf(item.id).frames) for (const at of frame.at) assert.ok(names.has(at), `${item.id} ${lang}: ${at}`);
      for (const row of fullCode(lines).split('\n')) assert.ok(row.length <= 48, item.id + ' 줄이 길어요: ' + row);
    }
  }
});

test('설명은 그 자료구조 이야기만 한다: list와 견주지 않는다', () => {
  for (const item of WHY) for (const text of prose(item)) assert.doesNotMatch(text.replace(/(연결|인접) 리스트/g, ''), /list|리스트|걸음/i, item.id);
});

test('연결한 문제는 정말 그 도구로 푼다', () => {
  for (const item of WHY) for (const { id } of item.problems) {
    assert.ok(problems.some(problem => problem.id === id), id);
    if (item.tool) assert.equal(judgmentOf(id).tool, item.tool, id);
  }
});

test('장면마다 값이 겹치지 않고, 3D 무대에 그대로 놓인다', () => {
  for (const { id } of WHY) {
    const { cap, frames } = storyOf(id);
    frames.forEach((frame, step) => {
      const at = frame.cells.map(cell => (cell.row ?? 0) + ':' + cell.pos);
      assert.equal(new Set(at).size, at.length, id + ': 같은 자리에 값이 둘');
      assert.ok(frame.cells.every(cell => cell.pos >= 0 && cell.pos < (frame.room ?? cap)), id);
      assert.ok(frame.hot.every(hot => frame.cells.some(cell => cell.id === hot)), `${id} ${step}: 없는 값을 강조`);
      assert.ok(frame.say.trim() && frame.note.trim());
      const view = whyView(id, step), ids = new Set(view.blocks.map(block => block.id));
      assert.equal(ids.size, view.blocks.length);
      for (const pipe of view.pipes) assert.ok(ids.has(pipe.from) && ids.has(pipe.to));
      for (const block of view.blocks) assert.ok([block.x, block.y, block.z].every(Number.isFinite));
    });
  }
});

test('힙 이야기: 넣거나 꺼내기가 끝나면 부모가 늘 더 급하다', () => {
  const { frames } = storyOf('heap');
  const values = frame => frame.cells.map(cell => Number(cell.text));
  assert.deepEqual(values(frames.at(-1)).sort(), [3, 4, 5], '가장 급한 1과 2가 나갔다');
  for (const frame of [frames.at(-1), frames.filter(item => item.at[0] === 'add').at(-1)]) {
    const heap = values(frame);
    for (let i = 1; i < heap.length; i += 1) assert.ok(heap[(i - 1) >> 1] < heap[i]);
  }
});

test('Python 핵심 코드가 이야기와 같은 답을 낸다', async () => {
  const py = await loadPyodide();
  const calls = {
    array: ["read(['가', '나', '다', '라', '마'], [3])", "['라']"],
    'linked-list': ["play({'A': 'B', 'B': 'C', 'C': 'D', 'D': None}, 'A', 'E')", "['A', 'E', 'C', 'D']"],
    bst: ['[first([12, 9, 15, 8, 10, 17], t) for t in (11, 17, 18)]', '[12, 17, None]'],
    graph: ["bfs({'나': ['민', '준'], '민': ['나', '서'], '준': ['나', '서'], '서': ['민', '준', '윤'], '윤': ['서'], '혁': []}, '나')", "{'나': 0, '민': 1, '준': 1, '서': 2, '윤': 3}"],
    hash: ['again([15, 30, 10, 30, 35])', '1'],
    queue: ['serve([1, 2, 3, 4])', '[1, 2, 3, 4]'],
    heap: ['work([5, 2, 4, 1, 3])', '[1, 2, 3, 4, 5]'],
    stack: ["[matched(s) for s in ('([()])', '([)]', '((', ')')]", '[True, False, False, False]'],
    'union-find': ['groups(6, [(0, 1), (2, 3), (1, 3), (3, 0)])', '3'],
    'prefix-sum': ['sums([3, 1, 4, 2, 5, 3], [(1, 4), (0, 2)])', '[12, 8]'],
  };
  for (const item of WHY) {
    const [call, answer] = calls[item.id];
    assert.equal(py.runPython(fullCode(item.code.py) + `\nstr(${call})`), answer, item.id);
  }
});

test('화면 코드에 list 비교가 남아 있지 않다', () => {
  assert.doesNotMatch(readFileSync(new URL('../src/learning/why/WhyPage.jsx', import.meta.url), 'utf8'), /list(로|는|가|와)|10만|경주/);
});

test('연결 리스트·그래프 이야기의 끝이 핵심 코드의 답과 같다', () => {
  assert.deepEqual(storyOf('linked-list').frames.at(-1).links, [['A', 'E'], ['C', 'D'], ['E', 'C']]);
  assert.deepEqual(storyOf('graph').frames.at(-1).cells.map(cell => cell.text).sort(), ['나·0', '민·1', '서·2', '윤·3', '준·1', '혁']);
  assert.match(storyOf('bst').frames.at(-1).say, /12시가 답/);
});
