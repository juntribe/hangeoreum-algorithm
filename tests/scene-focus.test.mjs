import assert from 'node:assert/strict';
import test from 'node:test';
import { colors, problems } from '../src/problems.js';
import { remainingLessons } from '../src/curriculum/index.js';
import { autoFocus, cleanFocus, faceAngle, guideSpot } from '../src/visualization/focus.js';

// 문제 풀이 3D의 초점이 NaN이면 카메라 위치도 NaN이 되어 3D 화면이 통째로 빈다.
// (실제로 있었던 일: x가 없는 화살표(arrow)까지 강조 물체로 세서 그래프·트리 문제 9개가 빈 화면이었다.)
const all = [...new Map([...problems, ...remainingLessons].map(problem => [problem.id, problem])).values()];
const isFocus = focus => focus === null || Number.isFinite(focus) || (Number.isFinite(focus?.x) && Number.isFinite(focus?.z));

function* everyStep() {
  for (const problem of all) {
    for (const [input] of problem.ex) {
      let steps;
      try { steps = problem.steps(problem.parse(input)); } catch { continue; }
      for (const [index, step] of steps.entries()) yield { problem, index, step };
    }
  }
}

test('모든 문제의 모든 단계에서 3D 초점이 유한한 값이거나 없다', () => {
  let count = 0;
  for (const { problem, index, step } of everyStep()) {
    const focus = step.meta ? cleanFocus(step.meta.focus) : autoFocus(step.items, colors).focus;
    assert.ok(isFocus(focus), `${problem.id} ${index}번째 단계 초점이 ${JSON.stringify(focus)}`);
    if (step.meta?.focus != null) assert.notEqual(cleanFocus(step.meta.focus), null, `${problem.id} ${index}번째 단계 meta.focus가 잘못됐다`);
    count++;
  }
  assert.ok(count > 500, '단계를 충분히 검사해야 한다: ' + count);
});

test('강조 물체를 셀 때 자리(x)가 없는 화살표는 빼고, 깊이(z)가 있으면 {x, z}로 돌려준다', () => {
  const items = [
    { id: 'e', arrow: true, from: [0, 0], to: [1, 1], color: '#8396aa' },
    { id: 'a', node: true, x: 2, z: -1, color: colors.a },
    { id: 't', tag: '이름', x: 9, y: 1 },
  ];
  assert.deepEqual(autoFocus(items, colors).focus, { x: 2, z: -1 });
  assert.equal(autoFocus([{ id: 'b', x: 1.5, y: .5, color: colors.swap }], colors).focus, 1.5);
  assert.equal(autoFocus([{ id: 'e', arrow: true, from: [0, 0], to: [1, 1], color: '#8396aa' }], colors).focus, null);
  assert.equal(cleanFocus(NaN), null);
  assert.equal(cleanFocus({ x: NaN, z: 0 }), null);
});

test('문제 풀이 로봇은 초점 물체 위나 그 바로 앞(카메라 쪽)에 서지 않는다', () => {
  let checked = 0;
  for (const { problem, index, step } of everyStep()) {
    const focus = step.meta ? cleanFocus(step.meta.focus) : autoFocus(step.items, colors).focus;
    const spot = guideSpot(focus, step.items || []);
    if (!spot) continue;
    const { look } = spot;
    const where = `${problem.id} ${index}번째 단계`;
    assert.ok(Math.hypot(spot.x - look.x, spot.z - look.z) >= 1.2, `${where}: 로봇이 초점 위에 선다`);
    // 로봇이 초점보다 카메라 쪽(z가 큼)에 서면서 같은 줄(x가 가까움)이면 초점을 가린다.
    assert.ok(!(spot.z > look.z && Math.abs(spot.x - look.x) < 1.2), `${where}: 로봇이 초점 앞을 가린다`);
    checked++;
  }
  assert.ok(checked > 300, '로봇 자리를 충분히 검사해야 한다: ' + checked);
});

test('로봇이 바라보는 방향은 로봇 자리에서 초점까지의 방향이다', () => {
  assert.equal(faceAngle({ x: 0, z: -1.6 }, { x: 0, z: 0 }), 0);
  assert.ok(Math.abs(faceAngle({ x: 5, z: 0 }, { x: 0, z: 0 }) + Math.PI / 2) < 1e-9);
  assert.equal(faceAngle({ x: 1, z: 1 }, { x: 1.1, z: 1 }), null);
});

import { extentOf, faceLabels, measure, robotSpot } from '../src/visualization/focus.js';
import { legendOf } from '../src/visualization/legend.js';

// 문제 화면(session.js)이 장면에 넘기는 meta와 같게 만든다.
const metaFor = step => ({ ...(step.meta || {}), focus: step.meta ? cleanFocus(step.meta.focus) : autoFocus(step.items, colors).focus, aside: true });

test('문제 전체 단계 범위(카메라·섬)는 유한하고, 모든 단계의 물체와 로봇 자리를 담는다', () => {
  for (const problem of all) {
    let steps;
    try { steps = problem.steps(problem.parse(problem.ex[0][0])); } catch { continue; }
    const frames = steps.map(step => ({ items: step.items || [], meta: metaFor(step) }));
    const ext = extentOf(frames);
    for (const value of Object.values(ext)) assert.ok(Number.isFinite(value), `${problem.id} 범위에 ${value}`);
    for (const [index, { items, meta }] of frames.entries()) {
      const step = measure(items), spot = robotSpot(items, meta, step);
      const where = `${problem.id} ${index}번째 단계`;
      assert.ok(step.minX >= ext.minX && step.maxX <= ext.maxX && step.minZ >= ext.minZ && step.maxZ <= ext.maxZ && step.topY <= ext.topY, `${where}: 물체가 범위를 벗어난다`);
      assert.ok(spot.x >= ext.minX && spot.x <= ext.maxX && spot.z >= ext.minZ && spot.z <= ext.maxZ, `${where}: 로봇이 범위를 벗어난다`);
    }
  }
});

test('범례는 지금 단계에 보이는 색만, 문제의 legend가 공통 뜻을 덮어쓴다', () => {
  const items = [{ id: 'a', x: 0, color: '#2F6FED' }, { id: 'b', x: 1, color: '#9aa5ae' }, { id: 't', tag: '이름', x: 0, color: '#00a862' }];
  assert.deepEqual(legendOf(items), [{ color: '#2f6fed', label: '지금 보는 곳' }]);
  assert.deepEqual(legendOf(items, { '#2f6fed': 'A 블록' }), [{ color: '#2f6fed', label: 'A 블록' }]);
  const bracket = all.find(problem => problem.id === 'bracket');
  const labels = bracket.steps(bracket.parse(bracket.ex[0][0])).flatMap(step => legendOf(step.items, bracket.legend).map(entry => entry.label));
  assert.ok(labels.includes('지금 읽는 글자 · 스택의 ('), '괄호 문제는 파랑의 뜻을 따로 보여 준다');
});

test('격자 칸 위 짧은 이름표는 칸 윗면 숫자로 옮겨 이름표가 겹치지 않는다', () => {
  const items = [
    { id: 'c', free: true, x: 1.35, y: .5, z: -1.35, sy: .24, color: '#e2ecf7' },
    { id: 'c:label', free: true, tag: '물', x: 1.35, y: 1.05, z: -1.35 },
    { id: 'far', free: true, tag: '12345', x: 0, y: 1, z: 0 },
  ];
  const { topText, onFace } = faceLabels(items);
  assert.equal(topText.get('c'), '물');
  assert.deepEqual([...onFace].map(item => item.id), ['c:label']);
  const grid = all.find(problem => problem.id === 'island-count');
  const step = grid.steps(grid.parse(grid.ex[0][0]))[0];
  const tags = step.items.filter(item => item.tag && item.free).length;
  assert.ok(tags > 0 && faceLabels(step.items).onFace.size === tags, '섬 개수 문제의 칸 이름표는 모두 윗면으로 간다');
});

import { silhouette, textUnits, wrapFace } from '../src/visualization/focus.js';

test('카메라가 담을 점들은 유한하고, 모든 물체와 로봇 자리를 덮는다', () => {
  for (const problem of all) {
    let steps;
    try { steps = problem.steps(problem.parse(problem.ex[0][0])); } catch { continue; }
    const frames = steps.map(step => ({ items: step.items || [], meta: metaFor(step) }));
    const points = silhouette(frames);
    assert.ok(points.length > 0, problem.id);
    for (const p of points) assert.ok([p.x, p.z, p.top].every(Number.isFinite), `${problem.id} ${JSON.stringify(p)}`);
    const minX = Math.min(...points.map(p => p.x)), maxX = Math.max(...points.map(p => p.x));
    for (const { items } of frames) for (const item of items) {
      if (!item.arrow && Number.isFinite(item.x)) assert.ok(item.x >= minX && item.x <= maxX, `${problem.id} ${item.id}`);
    }
  }
});

test('긴 칸 글자는 빈칸에서 줄을 나눠 한 줄보다 크게 쓴다', () => {
  assert.deepEqual(wrapFace('3번 (1)').lines, ['3번', '(1)']);
  const card = wrapFace('0개 비용: 1쌍');
  assert.ok(card.lines.length > 1 && card.size > .92 / textUnits('0개 비용: 1쌍'));
});

test('칸 위 긴 이름표도 윗면으로 가고, 블록 하나 위에 멀리 뜬 이름은 그대로 둔다', () => {
  for (const id of ['button-bfs', 'er-heap', 'park-day', 'course-card-rounds']) {
    const problem = all.find(entry => entry.id === id);
    for (const step of problem.steps(problem.parse(problem.ex[0][0]))) {
      const cells = step.items.filter(item => item.free && String(item.id).endsWith(':label')).length;
      assert.equal(faceLabels(step.items).onFace.size, cells, id);
    }
  }
  const items = [{ id: 's', free: true, x: 0, y: .5, z: 0, sx: 1.3, sy: .5, color: '#7fb8ff' }, { id: 'sl', free: true, tag: 'stack', x: 0, y: 1.62, z: 0 }];
  assert.equal(faceLabels(items).onFace.size, 0);
});

test('범례에 적은 색은 그 문제에서 실제로 쓰인다', () => {
  for (const problem of all.filter(entry => entry.legend)) {
    const used = new Set();
    for (const [input] of problem.ex) for (const step of problem.steps(problem.parse(input))) for (const item of step.items || []) if (!item.tag && item.color) used.add(item.color.toLowerCase());
    for (const color of Object.keys(problem.legend)) assert.ok(used.has(color.toLowerCase()), `${problem.id} ${color}`);
  }
});
