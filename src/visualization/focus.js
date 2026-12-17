// 문제 풀이 3D에서 "지금 볼 곳(초점)"과 로봇이 설 자리를 정한다. three.js 없이 계산만 해서 테스트할 수 있다.

const finite = value => typeof value === 'number' && Number.isFinite(value);

// 초점은 숫자(x) 또는 {x, z}만 쓴다. NaN·빈 값은 null로 바꿔 카메라 계산을 망가뜨리지 않게 한다.
export function cleanFocus(focus) {
  if (finite(focus)) return focus;
  if (focus && typeof focus === 'object' && finite(focus.x) && finite(focus.z ?? 0)) return { x: focus.x, z: focus.z ?? 0 };
  return null;
}

// 단계에 meta.focus가 없을 때: 강조 색 물체들의 가운데. 화살표(arrow)·이름표(tag)는 자리(x)가 없으니 세지 않는다.
export function autoFocus(items = [], colors) {
  const hot = items.filter(item => !item.tag && !item.arrow && item.color && item.color !== colors.base && item.color !== colors.done && finite(item.x));
  if (!hot.length) return { focus: null, hot };
  const x = hot.reduce((sum, item) => sum + item.x, 0) / hot.length;
  const z = hot.reduce((sum, item) => sum + (finite(item.z) ? item.z : 0), 0) / hot.length;
  return { focus: Math.abs(z) > .01 ? { x, z } : x, hot };
}

// 로봇 크기(로봇 장면 배율 기준): 옆으로 반쯤 1.2 안쪽이면 겹치고, 키가 커서 뒤쪽 4.5까지 가린다.
const REACH = 1.2, SHADE = 4.5, CAMERA_SLANT = .22;

function solidsOf(items) {
  return items.filter(item => !item.tag && !item.arrow && finite(item.x)).map(item => ({ x: item.x, z: finite(item.z) ? item.z : 0 }));
}

// 로봇이 p에 서면 가리는 물체 수(초점 물체는 크게 센다)와 부딪히는 물체 수.
function cost(p, solids, target) {
  let hidden = 0, bump = 0;
  for (const s of solids) {
    const d = p.z - s.z;
    if (Math.hypot(s.x - p.x, s.z - p.z) < REACH) bump++;
    else if (d > 0 && d < SHADE && Math.abs(s.x - CAMERA_SLANT * d - p.x) < REACH) hidden += Math.hypot(s.x - target.x, s.z - target.z) < .6 ? 10 : 1;
  }
  if (target.z < p.z && p.z - target.z < SHADE && Math.abs(target.x - CAMERA_SLANT * (p.z - target.z) - p.x) < REACH) hidden += 10;
  return bump * 100 + hidden;
}

// 초점을 가리지 않는 자리: 바로 뒤 → 비스듬히 뒤 → 옆 → 전체 뒤 순서로 보고, 가리는 게 가장 적은 곳.
export function guideSpot(focus, items = []) {
  const clean = cleanFocus(focus);
  if (clean == null) return null;
  const solids = solidsOf(items);
  let target;
  if (typeof clean === 'number') {
    const column = solids.filter(s => Math.abs(s.x - clean) < .3);
    target = { x: clean, z: column.length ? Math.max(...column.map(s => s.z)) : 0 };
  } else target = clean;
  const minZ = Math.min(target.z, ...solids.map(s => s.z));
  const spots = [
    [0, -1.6], [1.5, -1], [-1.5, -1], [1.7, 0], [-1.7, 0], [1.6, -2], [-1.6, -2],
  ].map(([dx, dz]) => ({ x: target.x + dx, z: target.z + dz }));
  spots.push({ x: target.x, z: minZ - 1.6 });
  let best = null, bestCost = Infinity;
  for (const spot of spots) {
    const c = cost(spot, solids, target);
    if (c < bestCost) { best = spot; bestCost = c; }
    if (c === 0) break;
  }
  return { x: best.x, z: best.z, look: target };
}

// 로봇 위치에서 볼 곳을 바라보는 각도(y축 회전). 너무 가까우면 null(카메라 쪽을 보게 둔다).
export function faceAngle(from, to) {
  const dx = to.x - from.x, dz = to.z - from.z;
  return Math.hypot(dx, dz) < .3 ? null : Math.atan2(dx, dz);
}
