import { GRAPH_NODES, GRAPH_POS, HASH_SLOTS, adjacency, bstTree, slotOf } from './labs.js';
import { RACE_COLOR, RACE_FRAMES, formatSteps } from '../race/races.js';

// 실험실 3D 장면(visualization/labScene.js)에 넘길 그림 설명을 만든다. three.js 없이 계산만 해서 테스트할 수 있다.
// 모양은 labScene.js 맨 위 주석을 보면 된다. 색은 뜻이 하나뿐이다: 방금 다룬 값만 주황(hot), 나머지는 크림색.

const BW = 1.75; // 블록 한 변 (labScene.js의 BLOCK.w와 같다)
const RISE = 1.15; // 층 하나의 높이
const STEP = 3.3; // 층 하나의 깊이
const BASE = .9; // 맨 아래 단 높이
const EXT = 3.4; // 이름판을 세울 왼쪽 여유
const TIER_COLORS = ['#5fa3a8', '#7db6a6', '#a3c79b', '#cfdba0', '#e3dfa6', '#eadcb4'];

// 같은 값이 여럿이어도 블록 이름이 섞이지 않게 값과 "몇 번째 같은 값"으로 id를 만든다.
function occurrenceIds(values, prefix) {
  const seen = new Map();
  return values.map(value => {
    const k = seen.get(value) ?? 0;
    seen.set(value, k + 1);
    return prefix + value + '#' + k;
  });
}

const depthOf = i => Math.floor(Math.log2(i + 1));

// 층 계단 무대: 0층(맨 위)이 가장 높고 가장 안쪽이다. 층이 내려갈수록 앞으로 한 단씩 낮아진다.
function tierStage(levels, width, names, full = false) {
  const top = d => (levels - 1 - d) * RISE + BASE;
  const zOf = d => d * STEP - (levels - 1) * STEP / 2;
  const front = d => zOf(d) + STEP / 2;
  const back = zOf(0) - STEP / 2 - 1.2;
  const widthOf = d => (full ? width : width * (1 - 1 / 2 ** (d + 1))) + 2.8;
  const lane = full ? 1.4 : 0; // 오른쪽 끝 로봇 자리
  const platforms = [], plates = [];
  for (let d = 0; d < levels; d += 1) {
    const w = widthOf(d) + EXT, depth = front(d) - back;
    platforms.push({ id: 'tier-' + d, x: (lane - EXT) / 2, z: front(d) - depth / 2, w: w + lane, d: depth, h: top(d), color: TIER_COLORS[Math.min(d, TIER_COLORS.length - 1)] });
    plates.push({ id: 'plate-' + d, text: names(d), x: -widthOf(d) / 2 - EXT / 2 - .1, y: top(d) + .5, z: zOf(d) });
  }
  return { top, zOf, front, platforms, plates, width: widthOf(levels - 1) + EXT, back };
}

// 로봇은 주인공 블록 옆, 부모 쪽이 아닌 바깥쪽에 선다(왼쪽 자식이면 왼쪽).
// 블록들을 화면에 담을 때 쓰는 모서리 점(블록 하나당 8개).
const cornersOf = blocks => blocks.flatMap(b => [-1.1, 1.1].flatMap(dx => [0, 1.15].flatMap(dy => [-1.1, 1.1].map(dz => ({ x: b.x + dx, y: b.y + dy, z: b.z + dz })))));
const robotCorners = r => [-1, 1].flatMap(dx => [0, 3.1].map(dy => ({ x: r.x + dx, y: r.y + dy, z: r.z })));
const besideBlock = (b, side) => ({ x: b.x + side * (BW / 2 + .95), y: b.y, z: b.z + .3 });

export function heapView(state, mark = {}) {
  const n = state.length;
  const levels = Math.max(1, n ? depthOf(n - 1) + 1 : 1);
  const width = Math.max(9, 2 ** (levels - 1) * 3);
  const stage = tierStage(levels, width, d => (d === 0 ? '0층 · 맨 위' : levels > 1 && d === levels - 1 ? `${d}층 · 맨 아래` : `${d}층`));
  const ids = occurrenceIds(state, 'h-');
  const posOf = i => {
    const d = depthOf(i), k = i - (2 ** d - 1);
    return { x: (k + .5) * width / 2 ** d - width / 2, y: stage.top(d), z: stage.zOf(d) };
  };
  const childText = i => [2 * i + 1, 2 * i + 2].filter(c => c < n).map(c => `heap[${c}] = ${state[c]}`).join(', ');
  const blocks = state.map((value, i) => {
    const p = posOf(i);
    const parent = i ? `부모 heap[${(i - 1) >> 1}] = ${state[(i - 1) >> 1]}` : '맨 위 (가장 작은 값 자리)';
    const kids = childText(i);
    return { id: ids[i], slot: i, text: String(value), ...p, hot: i === mark.touched, tip: `heap[${i}] = ${value} · ${depthOf(i)}층\n${parent}\n${kids ? '자식 ' + kids : '자식 없음 (잎)'}` };
  });
  const marks = state.map((_, i) => {
    const d = depthOf(i), p = posOf(i), riser = d === levels - 1 ? BASE : RISE;
    return { id: 'idx-' + i, text: `[${i}]`, x: p.x, y: p.y - Math.min(riser / 2, .42), z: stage.front(d) + .012 };
  });
  const pipes = state.slice(1).map((_, k) => ({ id: 'pipe-' + (k + 1), from: ids[(k + 1 - 1) >> 1], to: ids[k + 1], foot: true }));
  const hot = blocks.find(b => b.hot) ?? null;
  const hotAt = hot ? blocks.indexOf(hot) : -1;
  const robot = hot ? besideBlock(hot, hotAt % 2 === 1 ? -1 : 1) : { x: width / 2 + 2.4, y: 0, z: stage.front(levels - 1) + 1.6 };
  return {
    platforms: stage.platforms, plates: stage.plates, marks, blocks, pipes, robot,
    // 따라가기: 지금 값과 견주는 값(부모·자식·손자)까지 한 화면에 담는다.
    focus: hot ? { x: hot.x, y: hot.y, z: hot.z, box: [...cornersOf([hotAt, (hotAt - 1) >> 1, ...[1, 2, 3, 4, 5, 6].map(k => (k < 3 ? 2 : 4) * hotAt + k)].filter(i => i >= 0 && i < n).map(i => blocks[i])), ...robotCorners(robot),
      ...stage.plates.slice(Math.max(0, depthOf(hotAt) - 1), depthOf(hotAt) + 2).map(p => ({ x: p.x - 1.5, y: p.y, z: p.z }))] } : null,
    bounds: { minX: -width / 2 - EXT - 1.6, maxX: width / 2 + 3.4, minZ: stage.back, maxZ: stage.front(levels - 1) + 2, maxY: stage.top(0) + 2 },
  };
}

// ---------- 한 줄·한 판 무대(스택·큐·해시·그래프) ----------
const FLAT = '#cfdba0';
const slab = (id, x, z, w, d, h, color = FLAT) => ({ id, x, z, w, d, h, color });

export function stackView(state, mark = {}) {
  const n = state.length, base = .5, step = 1.2;
  const ids = occurrenceIds(state, 's-');
  const blocks = state.map((value, i) => ({
    id: ids[i], slot: i, text: String(value), x: 0, y: base + i * step, z: 0, hot: i === mark.touched,
    tip: `${i + 1}번째로 쌓은 값 ${value}\n` + (i === n - 1 ? '맨 위: 여기서만 넣고 뺄 수 있어요' : '위에 값이 더 있어서 지금은 못 꺼내요'),
  }));
  const topY = base + Math.max(0, n - 1) * step;
  const marks = n ? [{ id: 'top', text: '맨 위 →', x: -3, y: topY + .6, z: .9, size: .95 }] : [];
  return {
    platforms: [slab('base', 0, 0, 8, 4.5, base)], plates: [], marks, blocks, pipes: [],
    robot: { x: 2.9, y: base, z: .3 },
    focus: null, // 작은 무대는 따라가지 않고 전체를 보여 준다
    bounds: { minX: -4.5, maxX: 4.5, minZ: -2.5, maxZ: 2.5, maxY: Math.max(4, topY + BW + 1) },
  };
}

export function queueView(state, mark = {}) {
  const n = state.length, base = .5, gap = 2.3;
  const xOf = i => (i - (n - 1) / 2) * gap;
  const seen = new Map();
  const ids = state.map(value => { const k = seen.get(value) ?? 0; seen.set(value, k + 1); return 'q-' + value + '#' + k; });
  const blocks = state.map((value, i) => ({
    id: ids[i], slot: i, text: String(value), x: xOf(i), y: base, z: 0, hot: i === mark.touched,
    tip: `줄 ${i + 1}번째 값 ${value}\n` + (n === 1 ? '앞이자 뒤' : i === 0 ? '맨 앞: popleft로 여기서 나가요' : i === n - 1 ? '맨 뒤: append로 여기에 서요' : '줄 가운데'),
  }));
  const halfW = Math.max(3, (n * gap) / 2 + 1.8);
  const marks = n ? [
    { id: 'front', text: n === 1 ? '앞 · 뒤' : '앞', x: xOf(0), y: base + 2, z: 0, size: 1.05 },
    ...(n > 1 ? [{ id: 'back', text: '뒤', x: xOf(n - 1), y: base + 2, z: 0, size: 1.05 }] : []),
  ] : [];
  return {
    platforms: [slab('base', 0, 0, halfW * 2 + 3.2, 4.5, base)], plates: [], marks, blocks, pipes: [],
    robot: { x: halfW + .6, y: base, z: .3 },
    focus: null,
    bounds: { minX: -halfW - 1.6, maxX: halfW + 3.4, minZ: -2.5, maxZ: 2.8, maxY: 5 },
  };
}

// 서랍은 값 블록(크림색)과 헷갈리지 않게 청록색, 연 서랍은 진한 살구색. labs.js의 legend3d도 같은 색을 쓴다.
export const DRAWER = { base: '#5fa3a8', open: '#ff9a66' };
export function hashView(state, mark = {}) {
  const gap = 2.5, w = 2.2, base = .75, step = 1.2;
  const xOf = i => (i - (HASH_SLOTS - 1) / 2) * gap;
  const drawers = Array.from({ length: HASH_SLOTS }, () => []);
  for (const key of state.order) drawers[slotOf(key)].push(key);
  const platforms = drawers.map((_, i) => slab('drawer-' + i, xOf(i), 0, w, w, base, i === mark.slot ? DRAWER.open : DRAWER.base));
  // 서랍 번호는 서랍 앞면을 거의 채우는 크기로 붙여 멀리서도 읽히게 한다.
  const marks = drawers.map((_, i) => ({ id: 'slot-' + i, text: i + '번', x: xOf(i), y: .55, z: w / 2 + .3, size: 1.1 }));
  const blocks = drawers.flatMap((drawer, i) => drawer.map((key, k) => ({
    id: 'key-' + key, slot: i, text: key, x: xOf(i), y: base + k * step, z: 0, hot: false,
    tip: `"${key}" → ${i}번 서랍\n서랍 안 ${k + 1}번째` + (drawer.length > 1 ? ' (같은 서랍에 ' + drawer.length + '개: 충돌)' : ''),
  })));
  const slot = mark.slot;
  const tall = Math.max(1, ...drawers.map(d => d.length));
  return {
    platforms, plates: [], marks, blocks, pipes: [],
    // 로봇은 서랍 뒤 두 서랍 사이에 서서, 서랍을 가리지도 블록 뒤에 숨지도 않는다.
    robot: { x: slot != null ? xOf(slot) + (slot > (HASH_SLOTS - 1) / 2 ? -gap / 2 : gap / 2) : xOf(HASH_SLOTS - 1) - gap / 2, y: 0, z: -2.2 },
    focus: null,
    bounds: { minX: xOf(0) - 1.6, maxX: xOf(HASH_SLOTS - 1) + 1.6, minZ: -3.6, maxZ: 2.4, maxY: base + tall * step + 1.4 },
  };
}

export function bstView(state, mark = {}) {
  const { nodes } = bstTree(state);
  const ranked = [...state].sort((a, b) => a - b);
  const levels = Math.max(1, ...state.map(v => nodes.get(v).depth + 1));
  const gap = 2.2, width = Math.max(9, state.length * gap);
  const stage = tierStage(levels, width, d => (d === 0 ? '0층 · 맨 위' : d === levels - 1 && levels > 1 ? `${d}층 · 맨 아래` : `${d}층`), true);
  const onPath = new Set(mark.path ?? []);
  const posOf = value => { const d = nodes.get(value).depth; return { x: (ranked.indexOf(value) - (ranked.length - 1) / 2) * gap, y: stage.top(d), z: stage.zOf(d) }; };
  const blocks = state.map(value => {
    const node = nodes.get(value), p = posOf(value);
    return { id: 'b-' + value, slot: state.indexOf(value), text: String(value), ...p, hot: onPath.has(value),
      tip: `값 ${value} · ${node.depth}층\n` + (node.parent === null ? '맨 위(루트)' : `부모 ${node.parent}`) + `\n왼쪽 ${node.left?.value ?? '없음'} · 오른쪽 ${node.right?.value ?? '없음'}` };
  });
  const pipes = state.filter(v => nodes.get(v).parent !== null).map(v => ({ id: 'pipe-' + v, from: 'b-' + nodes.get(v).parent, to: 'b-' + v, foot: true, hot: onPath.has(v) && onPath.has(nodes.get(v).parent) }));
  const last = mark.path?.length ? blocks.find(b => b.id === 'b-' + mark.path[mark.path.length - 1]) : null;
  // 블록 사이가 좁아서 옆에 서면 부모나 이웃 값을 가린다. 지금 층의 오른쪽 끝(값이 없는 자리)에 선다.
  const lastDepth = last ? nodes.get(mark.path[mark.path.length - 1]).depth : levels - 1;
  const robot = { x: ((ranked.length - 1) / 2) * gap + BW / 2 + 1.7, y: stage.top(lastDepth), z: stage.zOf(lastDepth) };
  // 작은 나무는 늘 전체를, 큰 나무는 지나온 길과 다음에 갈 자식까지 담는다.
  const near = new Set(mark.path ?? []);
  if (last) for (const side of ['left', 'right']) { const child = nodes.get(mark.path[mark.path.length - 1])[side]; if (child) near.add(child.value); }
  return {
    platforms: stage.platforms, plates: stage.plates, marks: [], blocks, pipes, robot,
    focus: last && state.length > 9 ? { x: last.x, y: last.y, z: last.z, box: [...cornersOf(blocks.filter(b => near.has(Number(b.text)))), ...robotCorners(robot)] } : null,
    bounds: { minX: -width / 2 - EXT - 1.6, maxX: width / 2 + 3.4, minZ: stage.back, maxZ: stage.front(levels - 1) + 2, maxY: stage.top(0) + 2 },
  };
}

const GSX = 1.75, GSZ = 1.85;
export function graphView(state, mark = {}) {
  const base = .5, onPath = new Set(mark.path ?? []);
  const at = node => ({ x: GRAPH_POS[node][0] * GSX, z: GRAPH_POS[node][1] * GSZ });
  const adj = adjacency(state.edges);
  const blocks = GRAPH_NODES.map(node => ({
    id: 'g-' + node, slot: GRAPH_NODES.indexOf(node), text: mark.dist && mark.dist[node] !== undefined ? `${node}·${mark.dist[node]}` : node, ...at(node), y: base, hot: onPath.has(node),
    tip: `점 ${node}\n이웃 ${adj[node].join(', ') || '없음'}` + (mark.dist && mark.dist[node] !== undefined ? `\n시작점에서 ${mark.dist[node]}단계` : ''),
  }));
  const pipes = state.edges.map(([a, b]) => {
    const A = at(a), B = at(b), dist = Math.hypot(A.x - B.x, A.z - B.z);
    // 사이에 다른 점이 끼어 있을 때만 들어 올려 넘긴다. 아니면 바닥으로 곧게 이어 글자를 가리지 않는다.
    const blocked = GRAPH_NODES.some(node => {
      if (node === a || node === b) return false;
      const P = at(node), t = Math.max(0, Math.min(1, ((P.x - A.x) * (B.x - A.x) + (P.z - A.z) * (B.z - A.z)) / dist ** 2));
      return Math.hypot(P.x - A.x - (B.x - A.x) * t, P.z - A.z - (B.z - A.z) * t) < 1.4;
    });
    return { id: 'pipe-' + a + b, from: 'g-' + a, to: 'g-' + b, hot: onPath.has(a) && onPath.has(b), low: true, arch: blocked ? Math.max(0, dist - 3.4) * .5 : 0 };
  });
  const xs = blocks.map(b => b.x), zs = blocks.map(b => b.z);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minZ = Math.min(...zs), maxZ = Math.max(...zs);
 
  return {
    platforms: [slab('base', (minX + maxX) / 2, (minZ + maxZ) / 2, maxX - minX + 5, maxZ - minZ + 5, base)], plates: [], marks: [], blocks, pipes,
    robot: { x: maxX + 2, y: base, z: minZ + .4 },
    focus: null,
    bounds: { minX: minX - 3, maxX: maxX + 5.6, minZ: minZ - 3, maxZ: maxZ + 3, maxY: 4 },
  };
}

// 경주: 두 풀이의 걸음 수가 같은 빠르기로 자라는 막대. 다 자라면 이름표에 "끝"이 붙는다.
export function raceView(counts, frame, names) {
  const most = Math.max(counts.list, counts.ds, 1), done = Math.min(1, frame / RACE_FRAMES) * most;
  const bar = (id, x, total) => {
    const now = Math.min(total, done);
    return { id, x, z: 0, w: 2.4, d: 2.4, h: Math.max(.15, 7 * now / most), color: RACE_COLOR[id],
      text: (now >= total ? '끝 · ' : '') + formatSteps(Math.round(now)) + '걸음', name: names[id] };
  };
  return {
    platforms: [slab('base', 1, 0, 13, 5.5, .35, '#dbe8dd')], plates: [], marks: [], blocks: [], pipes: [],
    bars: [bar('list', -2.6, counts.list), bar('ds', 2.6, counts.ds)],
    robot: { x: 6.2, y: .35, z: .6 }, focus: null,
    bounds: { minX: -5.5, maxX: 8.6, minZ: -3, maxZ: 3.6, maxY: 9 },
  };
}

export const LAB_VIEWS = { stack: stackView, queue: queueView, hash: hashView, heap: heapView, bst: bstView, graph: graphView };
export const viewFor = labId => LAB_VIEWS[labId] ?? null;
