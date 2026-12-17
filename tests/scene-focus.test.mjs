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
