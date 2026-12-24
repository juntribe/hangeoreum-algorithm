import { storyOf, whyFor } from './why.js';

// "왜 자료구조를 쓸까?" 3D 무대. 자료구조의 생김새가 규칙 그대로 보이게 놓는다.
// row: 한 줄(누적 합은 뒤에 원래 값 줄), slots: 번호 붙은 칸(frame.room이 있으면 그만큼만), heap·tree: 층계, tower: 아래에서 위로 쌓기,
// links: 한 줄 위로 넘는 선, graph: 두 줄로 놓인 점과 낮은 선(줄이 다르면 뒤 블록 발치에서 단을 타고 내려와 글자를 가리지 않는다)
const GAP = 2.3, BASE = 1.05, DEPTH = 3;
const FLOOR = '#a9c3ec', BACK = '#cfdba0', SLOT = '#7f9fd0', OPEN = '#2f6fed';
const slab = (id, x, z, w, d, h, color) => ({ id, x, z, w, d, h, color });
const tierOf = pos => Math.floor(Math.log2(pos + 1));

export function whyView(id, step) {
  const { layout } = whyFor(id), { cap, frames } = storyOf(id), frame = frames[step];
  const tree = layout === 'heap' || layout === 'tree', room = frame.room ?? cap;
  const tiers = tree ? 3 : frames.some(item => item.cells.some(cell => cell.row)) ? 2 : 1;
  const topOf = back => BASE + back * 1.15, zOf = back => -back * DEPTH;
  const xOf = pos => (pos - (cap - 1) / 2) * GAP;
  const half = tree ? 6 : layout === 'tower' ? 3.4 : cap * GAP / 2;
  const left = -half - .8, right = half + 2.6, mid = (left + right) / 2, width = right - left;
  const front = DEPTH / 2 + .06;

  const spot = cell => {
    if (layout === 'tower') return { x: 0, y: BASE + cell.pos * 1.2, z: 0 };
    if (tree) {
      const tier = tierOf(cell.pos), k = cell.pos - (2 ** tier - 1), back = tiers - 1 - tier;
      return { x: ((k + .5) / 2 ** tier - .5) * 11, y: topOf(back), z: zOf(back) };
    }
    const back = cell.row ?? 0;
    return { x: xOf(cell.pos), y: topOf(back) + (layout === 'slots' ? .1 : 0), z: zOf(back) };
  };
  const blocks = frame.cells.map(cell => ({ id: cell.id, text: cell.text, ...spot(cell), hot: frame.hot.includes(cell.id) }));

  const platforms = [];
  for (let back = tiers - 1; back >= 0; back -= 1) platforms.push(slab('floor-' + back, mid, zOf(back), width, DEPTH, topOf(back), back && layout === 'row' ? BACK : FLOOR));
  const height = layout === 'tower' ? BASE + cap * 1.2 : topOf(tiers - 1) + (layout === 'links' ? 2.7 : 1.2);
  const marks = [{ id: 'note', text: frame.note, x: mid, y: height + 1.1, z: zOf(tiers - 1), size: 1.05 }];
  if (layout === 'slots') for (let i = 0; i < room; i += 1) {
    platforms.push(slab('slot-' + i, xOf(i), 0, 2.1, 2.1, BASE + .1, frame.slot === i ? OPEN : SLOT));
    marks.push({ id: 'slot-' + i, text: i + '번', x: xOf(i), y: .55, z: front, size: .95 });
  }
  if (frame.head !== undefined) {
    if (frame.head === frame.tail) marks.push({ id: 'both', text: '맨 앞 · 맨 뒤', x: xOf(frame.head), y: .55, z: front, size: .9 });
    else marks.push({ id: 'head', text: '맨 앞', x: xOf(frame.head), y: .55, z: front, size: .8 }, { id: 'tail', text: '맨 뒤', x: xOf(frame.tail), y: .55, z: front, size: .8 });
  }
  if (layout === 'tower' && blocks.length) marks.push({ id: 'top', text: '맨 위 →', x: -2.4, y: blocks.at(-1).y + .6, z: .9, size: .8 });
  if (tree && blocks.length) marks.push({ id: 'top', text: layout === 'heap' ? '가장 급한 것 →' : '맨 위 →', x: -3.6, y: topOf(tiers - 1) + .6, z: zOf(tiers - 1) + .9, size: .8 });

  const rowOf = id => frame.cells.find(cell => cell.id === id)?.row ?? 0;
  const pipes = (frame.links ?? []).map(([child, parent]) => {
    const pipe = { id: child + '>' + parent, from: child, to: parent, hot: child === frame.fresh };
    if (layout !== 'graph') return { ...pipe, arch: 2.1 };
    if (rowOf(child) === rowOf(parent)) return { ...pipe, low: true, arch: 0 };
    const [back, front] = rowOf(child) > rowOf(parent) ? [child, parent] : [parent, child];
    return { ...pipe, from: back, to: front, foot: true };
  });
  if (tree) for (const cell of frame.cells) if (cell.pos) {
    const parent = frame.cells.find(other => other.pos === (cell.pos - 1) >> 1);
    pipes.push({ id: 'edge-' + cell.pos, from: parent.id, to: cell.id, foot: true });
  }

  return {
    platforms, plates: [], marks, blocks, pipes, focus: null, fitBounds: true,
    robot: { x: right - 1.2, y: BASE, z: .2 },
    bounds: { minX: left, maxX: right, minZ: zOf(tiers - 1), maxZ: front + .4, maxY: height + 1.7 },
  };
}
