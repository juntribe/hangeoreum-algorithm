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
function tierStage(levels, width, names) {
  const top = d => (levels - 1 - d) * RISE + BASE;
  const zOf = d => d * STEP - (levels - 1) * STEP / 2;
  const front = d => zOf(d) + STEP / 2;
  const back = zOf(0) - STEP / 2 - 1.2;
  const widthOf = d => width * (1 - 1 / 2 ** (d + 1)) + 2.8;
  const platforms = [], plates = [];
  for (let d = 0; d < levels; d += 1) {
    const w = widthOf(d) + EXT, depth = front(d) - back;
    platforms.push({ id: 'tier-' + d, x: -EXT / 2, z: front(d) - depth / 2, w, d: depth, h: top(d), color: TIER_COLORS[Math.min(d, TIER_COLORS.length - 1)] });
    plates.push({ id: 'plate-' + d, text: names(d), x: -widthOf(d) / 2 - EXT / 2 - .1, y: top(d) + .5, z: zOf(d) });
  }
  return { top, zOf, front, platforms, plates, width: widthOf(levels - 1) + EXT, back };
}

// 로봇은 주인공 블록 옆, 부모 쪽이 아닌 바깥쪽에 선다(왼쪽 자식이면 왼쪽).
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
    return { id: ids[i], text: String(value), ...p, hot: i === mark.touched, tip: `heap[${i}] = ${value} · ${depthOf(i)}층\n${parent}\n${kids ? '자식 ' + kids : '자식 없음 (잎)'}` };
  });
  const marks = state.map((_, i) => {
    const d = depthOf(i), p = posOf(i), riser = d === levels - 1 ? BASE : RISE;
    return { id: 'idx-' + i, text: `[${i}]`, x: p.x, y: p.y - Math.min(riser / 2, .42), z: stage.front(d) + .012 };
  });
  const pipes = state.slice(1).map((_, k) => ({ id: 'pipe-' + (k + 1), from: ids[(k + 1 - 1) >> 1], to: ids[k + 1] }));
  const hot = blocks.find(b => b.hot) ?? null;
  const hotAt = hot ? blocks.indexOf(hot) : -1;
  const robot = hot ? besideBlock(hot, hotAt % 2 === 1 ? -1 : 1) : { x: width / 2 + 2.4, y: 0, z: stage.front(levels - 1) + 1.6 };
  return {
    platforms: stage.platforms, plates: stage.plates, marks, blocks, pipes, robot,
    focus: hot ? { x: hot.x, y: hot.y, z: hot.z } : null,
    bounds: { minX: -width / 2 - EXT - 1.6, maxX: width / 2 + 3.4, minZ: stage.back, maxZ: stage.front(levels - 1) + 2, maxY: stage.top(0) + 2 },
  };
}

export const LAB_VIEWS = { heap: heapView };
export const viewFor = labId => LAB_VIEWS[labId] ?? null;
