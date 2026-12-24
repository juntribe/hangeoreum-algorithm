import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { problems } from '../src/problems.js';
import { parseRoute } from '../src/routes.js';
import { fullCode } from '../src/learning/implementation/coreCode.js';
import { COMPLEXITY_WHY } from '../src/learning/complexity/why.js';
import {
  CODE_QUIZ, GROWTH_QUIZ, GROWTH_SIZES, KINDS, LESSON_TABS, LIMIT, LIMIT_QUIZ, LIMIT_SIZES, LIMIT_TABLE, PRACTICE, STEP_SIZES,
  dataFor, growthView, limitView, rowsFor, shortNumber, stepFrames, stepsView, tabHref, verdict,
} from '../src/learning/complexity/complexity.js';

test('단원 주소마다 시간 복잡도 화면이 열린다', () => {
  assert.deepEqual(parseRoute('#/learn/complexity'), { page: 'learn', sub: 'complexity', id: null });
  LESSON_TABS.forEach((tab, i) => assert.deepEqual(parseRoute(tabHref(i)), { page: 'learn', sub: 'complexity', id: tab.id }));
});

test('한 걸음씩 센 횟수가 복잡도의 걸음 수와 같고, 블록도 그만큼 겹치지 않게 놓인다', () => {
  for (const kind of KINDS) for (const n of STEP_SIZES) {
    const frames = stepFrames(kind.id, n), total = frames.length - 1;
    assert.equal(total, kind.steps(n), `${kind.id} ${n}`);
    const work = stepsView(kind.id, n, total).blocks.filter(block => block.id.startsWith('work-'));
    assert.equal(new Set(work.map(block => block.x + ',' + block.z)).size, total);
    assert.ok(frames.slice(1).every(frame => frame.put.row < rowsFor(kind.id, n) && frame.put.col < n));
  }
});

test('이분 탐색은 찾는 값에서 끝나고, 병합 정렬의 마지막 층은 정렬되어 있다', () => {
  for (const n of STEP_SIZES) {
    const [lo, hi] = stepFrames('log', n).at(-1).live;
    assert.equal(hi - lo, 1);
    assert.equal(dataFor('log', n)[lo], 7);
    const top = stepFrames('nlog', n).filter(frame => frame.put?.row === rowsFor('nlog', n) - 1).map(frame => Number(frame.put.text));
    assert.deepEqual(top, [...dataFor('nlog', n)].sort((a, b) => a - b));
  }
});

test('막대는 N을 키우면 자라고, 제한선은 1억 걸음에 맞는다', () => {
  for (let i = 1; i < GROWTH_SIZES.length; i++) {
    const [before, after] = [growthView(GROWTH_SIZES[i - 1]).bars, growthView(GROWTH_SIZES[i]).bars];
    assert.equal(after[0].h, before[0].h);
    assert.ok(after[4].h / before[4].h > 3.9);
  }
  const line = limitView(1e4).blocks[0].y + .1;
  const square = limitView(1e4).bars[4];
  assert.ok(Math.abs(.35 + square.h - line) < 1e-9, 'N = 1만의 O(N²)은 정확히 제한선');
  for (const n of LIMIT_SIZES) limitView(n).bars.forEach((bar, i) => assert.equal(.35 + bar.h > line + 1e-9, KINDS[i].steps(n) > LIMIT));
  assert.equal(verdict(KINDS[4].steps(1e5)), 'over');
  assert.equal(shortNumber(1e10), '100억');
  assert.equal(shortNumber(1e5 * Math.log2(1e5)), '166만');
});

test('3D 무대가 막대를 그린다 (이 단원만 쓰는 도형이라 지워지면 화면이 빈다)', () => {
  const scene = readFileSync(new URL('../src/visualization/labScene.js', import.meta.url), 'utf8');
  assert.match(scene, /syncBars\(v\.bars\)/);
});

test('퀴즈의 답은 보기에 하나씩 있고, 걸음 수와 맞는다', () => {
  for (const item of [...GROWTH_QUIZ, ...CODE_QUIZ, ...LIMIT_QUIZ]) assert.equal(item.options.filter(option => option === item.answer).length, 1, item.q);
  for (const item of LIMIT_QUIZ) assert.equal(item.answer, item.steps <= LIMIT ? '통과' : '시간 초과', item.q);
  for (const n of STEP_SIZES) assert.equal(new Set(KINDS.map(kind => kind.steps(n))).size, KINDS.length);
  for (const row of LIMIT_TABLE) assert.ok(row.steps(row.most) <= LIMIT, row.label);
  for (const { id } of PRACTICE) assert.ok(problems.some(problem => problem.id === id), id);
});

test('핵심 코드는 두 언어가 있고 강조할 줄이 있으며 한 줄이 48자 이하다', () => {
  for (const kind of KINDS) for (const lang of ['java', 'py']) {
    assert.ok(kind.code[lang].some(line => line.at === 'look'), kind.id + lang);
    for (const line of fullCode(kind.code[lang]).split('\n')) assert.ok(line.length <= 48, line);
  }
  for (const item of CODE_QUIZ) assert.ok(item.java && item.py);
});

test("모든 문제에 복잡도와 '왜 이 복잡도인가' 한 줄이 있다", () => {
  const ids = problems.map(problem => problem.id);
  assert.deepEqual(ids.filter(id => !COMPLEXITY_WHY[id]), []);
  assert.deepEqual(Object.keys(COMPLEXITY_WHY).filter(id => !ids.includes(id)), []);
  for (const problem of problems) assert.ok(problem.complexity?.time && problem.complexity?.space, problem.id);
});
