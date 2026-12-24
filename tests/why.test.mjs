import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { loadPyodide } from 'pyodide';
import { fullCode } from '../src/learning/implementation/coreCode.js';
import { judgmentOf } from '../src/learning/judgments.js';
import { problems } from '../src/problems.js';
import { RACES } from '../src/learning/race/races.js';
import { WHY, beatsOf, laneAt, storyOf } from '../src/learning/race/why.js';
import { whyView } from '../src/learning/race/whyView.js';

const LANES = ['list', 'ds'];

test('경주마다 이야기·코드·결론이 있고, 코드 줄 이름이 이어진다', () => {
  assert.deepEqual(Object.keys(WHY).sort(), RACES.map(race => race.id).sort());
  for (const [id, why] of Object.entries(WHY)) {
    for (const key of ['rule', 'proof', 'work', 'signal', 'enough']) assert.ok(why.so[key]?.trim(), id + ' ' + key);
    for (const lane of LANES) for (const lang of ['java', 'py']) {
      const lines = why.code[lane][lang], names = new Set(lines.map(line => line.at));
      assert.ok(why.names[lang][lane]);
      for (const frame of storyOf(id)[lane]) for (const at of frame.at) assert.ok(names.has(at), `${id} ${lane} ${lang}: ${at}`);
      for (const row of fullCode(lines).split('\n')) assert.ok(row.length <= 48, id + ' 줄이 길어요: ' + row);
    }
  }
});

test('연결한 문제는 정말 그 도구로 푼다', () => {
  for (const race of RACES) {
    assert.ok(WHY[race.id].problems.length >= 2);
    for (const { id } of WHY[race.id].problems) {
      assert.ok(problems.some(problem => problem.id === id), id);
      assert.equal(judgmentOf(id).tool, race.tool, id);
    }
  }
});

test('한 장면이 한 걸음이고, 세는 법이 큰 입력 비교와 같다', () => {
  const steps = Object.fromEntries(Object.keys(WHY).map(id => [id, LANES.map(lane => storyOf(id)[lane].length - 1)]));
  assert.deepEqual(steps, {
    'seen-check': [6 + 6, 2], // 저장된 6명을 두 번 훑기, 확인 2번
    'front-pop': [6 + 5 + 4, 3], // 꺼내기 1 + 남은 사람 당기기
    'urgent-first': [2 * 7, 2], // min 7 + remove 7, 높이 2
    'next-warmer': [RACES.find(race => race.id === 'next-warmer').run(6).list, RACES.find(race => race.id === 'next-warmer').run(6).ds],
    'same-group': [8, 4], // 8명 확인, find 두 번
    'range-sums': [5 + 5 + 6 + 4, 6 + 4], // 구간 길이, 만들기 + 질문 수
  });
});

test('장면이 바뀌어도 값이 겹치거나 사라지지 않는다', () => {
  for (const id of Object.keys(WHY)) {
    const story = storyOf(id);
    for (const lane of LANES) for (const frame of story[lane]) {
      const at = frame.cells.map(cell => cell.pos);
      assert.equal(new Set(at).size, at.length, id + ' ' + lane + ': 같은 칸에 값이 둘');
      assert.ok(at.every(pos => pos >= 0 && pos < story.cap), id);
      assert.ok(frame.hot.every(hot => frame.cells.some(cell => cell.id === hot)), id + ': 없는 값을 강조');
      assert.ok(frame.say.trim() && frame.note.trim());
    }
    for (let beat = 0; beat <= beatsOf(story); beat += 1) {
      const view = whyView(id, beat), ids = new Set(view.blocks.map(block => block.id));
      assert.equal(ids.size, view.blocks.length);
      for (const pipe of view.pipes) assert.ok(ids.has(pipe.from) && ids.has(pipe.to));
      for (const block of view.blocks) assert.ok([block.x, block.y, block.z].every(Number.isFinite));
    }
    assert.ok(laneAt(story.ds, beatsOf(story)).done);
  }
});

test('Python 핵심 코드 두 개가 큰 입력 비교와 같은 답을 낸다', async () => {
  const py = await loadPyodide();
  const n = 57;
  for (const race of RACES) for (const lane of LANES) {
    const tokens = race.input(n).trim().split('\n').slice(1).map(line => '[' + line.split(' ').join(',') + ']');
    const args = { 'same-group': `${n}, [${tokens}]`, 'range-sums': `${tokens[0]}, [${tokens.slice(1)}]` }[race.id] ?? tokens[0];
    const source = fullCode(WHY[race.id].code[lane].py), name = source.match(/def (\w+)\([^)]*\):[^]*$/g)[0].match(/def (\w+)/g).at(-1).slice(4);
    const arg = race.id === 'front-pop' && lane === 'ds' ? `deque(${args})` : args;
    assert.equal(String(py.runPython(`from collections import deque\n${source}\nstr(${name}(${arg}))`)), race.run(n).answer, race.id + ' ' + lane);
  }
});

test('이름이 옛 "list로만 풀면?"으로 남아 있지 않다', () => {
  for (const file of ['LearnPage.jsx', 'BeginnerPath.jsx', 'race/ListRace.jsx']) assert.doesNotMatch(readFileSync(new URL('../src/learning/' + file, import.meta.url), 'utf8'), /list로만 풀면/);
});
