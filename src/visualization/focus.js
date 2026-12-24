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

// 글자 너비 어림값(글자 크기 1 기준): 한글·기호는 1, 영문·숫자는 .56, 빈칸·문장부호는 .3
export function textUnits(text) {
  let sum = 0;
  for (const ch of String(text)) sum += /[\s.,:;'|()[\]!-]/.test(ch) ? .3 : ch.charCodeAt(0) < 0x2000 ? .56 : 1;
  return Math.max(sum, .3);
}

// 정사각형 면(한 변 1)에 글자를 가장 크게 쓰는 줄 나누기. 빈칸에서만 나누고 최대 3줄.
export function wrapFace(text) {
  const words = String(text).trim().split(/\s+/);
  let best = null;
  const tryLines = lines => {
    const size = Math.min(.92 / Math.max(...lines.map(textUnits)), .86 / (lines.length * 1.12), .56);
    if (!best || size > best.size + .001) best = { lines, size };
  };
  const split = (from, lines) => {
    if (from === words.length) { tryLines(lines); return; }
    if (lines.length === 3) return;
    for (let to = from + 1; to <= words.length; to++) split(to, [...lines, words.slice(from, to).join(' ')]);
  };
  split(0, []);
  return best;
}

// 떠 있는 이름표(스프라이트)의 화면 너비 절반. scene.js의 label·sprite 크기와 맞춘다.
export function labelHalf(item) {
  const units = textUnits(item.tag ?? item.val ?? '');
  if (item.big) return (units * .63 + .47) / 2;
  return !item.free && item.y < 0 ? (units * .26 + .27) / 2 : (units * .32 + .35) / 2;
}

// 로봇 크기(로봇 장면 배율 기준): 옆으로 반쯤 1.2 안쪽이면 겹치고, 키가 커서 뒤쪽 4.5까지 가린다.
const REACH = 1.2, SHADE = 4.5, CAMERA_SLANT = .22;

function solidsOf(items) {
  return items.filter(item => !item.tag && !item.arrow && finite(item.x)).map(item => ({ x: item.x, z: finite(item.z) ? item.z : 0 }));
}

// 그래프의 선은 가운데 세 점으로 어림해서, 로봇이 선 위에 서거나 선을 가리는 자리도 피한다.
function edgesOf(items) {
  return items.filter(item => item.arrow && item.from && item.to).flatMap(({ from, to }) =>
    [.3, .5, .7].map(t => ({ x: from[0] + (to[0] - from[0]) * t, z: from[1] + (to[1] - from[1]) * t })));
}

// 로봇이 p에 서면 가리는 물체 수(초점 물체는 크게 센다)와 부딪히는 물체 수.
function cost(p, solids, target, edges = []) {
  let hidden = 0, bump = 0;
  for (const e of edges) {
    const d = p.z - e.z;
    if (Math.hypot(e.x - p.x, d) < REACH) hidden += 3;
    else if (d > 0 && d < SHADE && Math.abs(e.x - CAMERA_SLANT * d - p.x) < REACH) hidden++;
  }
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
  const edges = edgesOf(items);
  // 그래프는 안쪽이 선으로 차 있어서 바깥 오른쪽·왼쪽 자리도 후보에 넣는다.
  if (edges.length) {
    const xs = solids.map(s => s.x);
    spots.push({ x: Math.max(...xs) + 1.8, z: target.z }, { x: Math.min(...xs) - 1.8, z: target.z });
  }
  let best = null, bestCost = Infinity;
  for (const spot of spots) {
    const c = cost(spot, solids, target, edges);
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

// 한 단계의 물체가 차지하는 범위(카메라·섬 크기용). scene.js의 쌓기 규칙(발판 0.16 + 블록 0.9)을 따른다.
export function measure(items = []) {
  const CUBE = .9, TILE = .16, idxOf = item => Math.max(0, Math.round((item.y - .5) / 1.05));
  const ext = { minX: 0, maxX: 0, minZ: 0, maxZ: 0, topY: 2 };
  const colTop = new Map(), key = x => x.toFixed(2);
  const barTop = Math.max(0, ...items.filter(item => item.bar && finite(item.h)).map(item => item.h + TILE));
  for (const item of items) {
    if (!finite(item.x) || item.free || item.node || item.arrow || item.flag || item.doll) continue;
    if (item.bar) colTop.set(key(item.x), Math.max(colTop.get(key(item.x)) || 0, item.h + TILE));
    else if (!item.tag) colTop.set(key(item.x), Math.max(colTop.get(key(item.x)) || TILE, TILE + (idxOf(item) + 1) * CUBE));
  }
  for (const item of items) {
    const z = finite(item.z) ? item.z : 0;
    ext.minZ = Math.min(ext.minZ, z); ext.maxZ = Math.max(ext.maxZ, z);
    if (item.arrow) {
      for (const [x, pz] of [item.from, item.to].filter(Boolean)) if (finite(x) && finite(pz)) { ext.minZ = Math.min(ext.minZ, pz); ext.maxZ = Math.max(ext.maxZ, pz); }
      continue;
    }
    if (!finite(item.x)) continue;
    ext.minX = Math.min(ext.minX, item.x); ext.maxX = Math.max(ext.maxX, item.x);
    let top = 0;
    if (item.doll) top = 1.15 * (item.s || 1) + .6;
    else if (item.flag || item.node) top = 1.4;
    else if (item.tag && item.free) top = (finite(item.y) ? item.y : 0) + .6;
    else if (item.big && barTop) top = barTop + 1.05 + .6;
    else if (item.tag) top = (colTop.get(key(item.x)) ?? Math.max(finite(item.y) ? item.y : 0, TILE + .9)) + (item.big ? 1.05 : .62) + .6;
    else if (item.bar) top = finite(item.h) ? item.h : 1;
    else top = item.free ? item.y + (item.sy || 1) * .88 : TILE + (idxOf(item) + 1) * CUBE;
    ext.topY = Math.max(ext.topY, top);
  }
  return ext;
}

// 카메라가 담아야 할 점들: 물체마다 실제 자리·높이·너비. 상자 하나로 어림하는 것보다 빈 하늘과 빈 잔디가 줄어 글자가 커진다.
export const ROBOT_TOP = 2.3; // 문제 풀이 로봇(배율 .6)의 키
export function silhouette(frames) {
  const points = new Map();
  const add = (x, z, top, half) => {
    for (const px of [x - half, x + half]) {
      const key = px.toFixed(1) + ',' + z.toFixed(1), old = points.get(key);
      if (!old || old.top < top) points.set(key, { x: px, z, top });
    }
  };
  for (const { items = [], meta = {} } of frames) {
    const ext = measure(items);
    for (const item of items) {
      const z = finite(item.z) ? item.z : 0;
      if (item.arrow || !finite(item.x)) continue;
      const alone = measure([item]).topY; // 최솟값 2가 깔려 있다
      if (item.tag) {
        const flag = !item.free && !item.big && item.y < 0;
        add(item.x, flag ? z + 1.4 + (-.8 - item.y) * .9 : z, flag || item.flag ? .8 : item.free ? item.y + .4 : ext.topY, labelHalf(item));
      } else if (item.node) add(item.x, z, .9, item.big ? .85 : .6);
      else if (item.doll) add(item.x, z, 2 * (item.s || 1), .7 * (item.s || 1));
      else if (item.bar) add(item.x, z, item.h + (String(item.val ?? '').length > 4 ? 1 : .3), Math.max(.6, String(item.val ?? '').length > 4 ? labelHalf({ val: item.val, free: true }) : 0));
      else add(item.x, z, item.free ? item.y - .5 + (item.sy || 1) * .88 : alone, .6 * (item.sx || 1));
    }
    const spot = robotSpot(items, meta, ext);
    add(spot.x, spot.z, meta.aside ? ROBOT_TOP : 2.95, meta.aside ? .6 : .8);
  }
  return [...points.values()];
}

// 두 범위를 합친다.
export function union(a, b) {
  if (!a) return { ...b };
  return { minX: Math.min(a.minX, b.minX), maxX: Math.max(a.maxX, b.maxX), minZ: Math.min(a.minZ, b.minZ), maxZ: Math.max(a.maxZ, b.maxZ), topY: Math.max(a.topY, b.topY) };
}

// 섬 크기(물체 범위 기준). 로봇 자리까지 덮도록 robot을 넘기면 함께 넓힌다.
export function islandOf(ext, robot) {
  const w = Math.max(8, 2 * Math.max(Math.abs(ext.minX), Math.abs(ext.maxX)) + 4.5, robot ? 2 * Math.abs(robot.x) + 2.4 : 0);
  const d = Math.max(7.2, 2 * Math.max(Math.abs(ext.minZ), Math.abs(ext.maxZ)) + 4.2, robot ? 2 * Math.abs(robot.z) + 2.4 : 0);
  return { w, d };
}

// 로봇이 설 자리와 바라볼 곳. meta.aside(문제 풀이)면 초점을 가리지 않는 자리, 아니면 예전 규칙(0단계: 로봇이 주인공).
export function robotSpot(items, meta = {}, ext = measure(items)) {
  const focus = cleanFocus(meta.focus);
  const spot = meta.aside ? guideSpot(focus, items) : null;
  if (spot) return spot;
  if (focus && typeof focus === 'object') return { x: focus.x, z: focus.z, look: focus };
  const { w, d } = islandOf(ext);
  // 오른쪽 끝 이름표가 물체보다 넓으면 그 바깥에 서서 글자를 가리지 않는다.
  const labels = meta.aside ? items.filter(item => item.tag && finite(item.x) && !(item.y > 2.6)).map(item => item.x + labelHalf(item) + .75) : [];
  return {
    x: focus != null ? focus : Math.max(Math.min(ext.maxX + 1.65, w / 2 - 1), ...labels),
    z: Math.min(ext.maxZ + (focus != null ? 2.6 : 1.65), d / 2 - .8),
    look: focus,
  };
}

// 문제 전체 단계의 범위(로봇 자리 포함). 카메라 전체 보기와 섬 크기를 이것으로 한 번만 정해 단계마다 흔들리지 않게 한다.
export function extentOf(frames) {
  let ext = null;
  for (const { items = [], meta = {} } of frames) {
    const step = measure(items);
    const spot = robotSpot(items, meta, step);
    ext = union(ext, union(step, { minX: spot.x - .7, maxX: spot.x + .7, minZ: spot.z - .65, maxZ: spot.z + .65, topY: 2.85 }));
  }
  return ext;
}

// 격자 칸(free 블록)과 같은 자리(x, z)에 뜬 이름표(14글자 이하)는 칸 윗면 글자로 옮긴다. 길면 윗면에서 줄을 나눈다.
// 두꺼운 블록은 그 자리에 하나만 있을 때만 옮긴다(쌓인 블록이면 어느 블록의 이름표인지 모른다).
// topText: 칸 id → 글자, onFace: 이름표 대신 윗면으로 간 항목들(이름표로는 그리지 않는다).
export function faceLabels(items = []) {
  const at = item => item.x.toFixed(2) + ',' + (finite(item.z) ? item.z : 0).toFixed(2);
  const flat = new Map(), roof = new Map(), topText = new Map(), onFace = new Set();
  const cells = items.filter(item => item.free && !item.tag && !item.bar && finite(item.x)), count = new Map();
  for (const item of cells) count.set(at(item), (count.get(at(item)) ?? 0) + 1);
  for (const item of cells) if ((item.sy || 1) < .5 || (count.get(at(item)) === 1 && Math.min(item.sx || 1, item.sz || 1) >= .8)) {
    flat.set(at(item), item.id);
    // 두꺼운 블록에서 멀리 떠 있는 이름표는 그 블록이 아니라 자리 전체의 이름이다(예: 'stack').
    if ((item.sy || 1) >= .5) roof.set(item.id, item.y - .5 + (item.sy || 1) * .88 + 1.1); else roof.delete(item.id);
  }
  for (const item of items) {
    if (!item.tag || item.big || !item.free || !finite(item.x) || [...String(item.tag)].length > 14) continue;
    const cell = flat.get(at(item));
    if (cell != null && !topText.has(cell) && !(item.y > roof.get(cell))) { topText.set(cell, String(item.tag)); onFace.add(item); }
  }
  return { topText, onFace };
}
