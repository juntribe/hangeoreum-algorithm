import { RACE_COLOR } from './races.js';
import { WHY, laneAt, storyOf } from './why.js';

// "왜 느릴까?" 3D 무대: 뒤쪽 높은 단은 list, 앞쪽 낮은 단은 자료구조. 두 쪽이 한 박자에 한 걸음씩 움직인다.
// 값은 크림색, 이번 걸음에 만진 값만 주황색이다. 단의 색은 막대 그래프와 같은 뜻(주황 계열 = list, 파랑 = 자료구조)이다.
const GAP = 2.15, FRONT_Z = 2.2, BASE = .6;
export const LANE_COLOR = { list: '#e9c39b', ds: '#a9c3ec', open: RACE_COLOR.ds };
const slab = (id, x, z, w, d, h, color) => ({ id, x, z, w, d, h, color });

export function whyView(raceId, beat) {
  const { layout, plates } = WHY[raceId], story = storyOf(raceId);
  const list = laneAt(story.list, beat), ds = laneAt(story.ds, beat);
  const xOf = pos => (pos - (story.cap - 1) / 2) * GAP;
  const half = story.cap * GAP / 2, left = -half - 3.9, right = half + .7;
  const width = right - left, mid = (left + right) / 2;
  const tiers = layout === 'heap' ? 3 : 1, depth = 2.6;
  const dsBack = FRONT_Z - (tiers - 1) * depth;
  // 힙은 층마다 한 단씩 높아지고, list 단은 늘 그 뒤에서 더 높다.
  const topOf = tier => BASE + (tiers - 1 - tier) * 1.1;
  const zOf = tier => dsBack + tier * depth;
  // 선이 위로 솟는 무대는 단을 더 높여 글자가 선에 가리지 않게 한다.
  const shelf = topOf(0) + (layout === 'links' ? 3.7 : 2.5), listZ = dsBack - 3.4;
  const tierOf = pos => Math.floor(Math.log2(pos + 1));
  const heapX = pos => { const t = tierOf(pos), k = pos - (2 ** t - 1); return ((k + .5) / 2 ** t - .5) * 4 * 2.8; };

  const place = (lane, cell) => (lane === 'list' ? { x: xOf(cell.pos), y: shelf, z: listZ }
    : layout === 'heap' ? { x: heapX(cell.pos), y: topOf(tierOf(cell.pos)), z: zOf(tierOf(cell.pos)) }
      : { x: xOf(cell.pos), y: BASE, z: FRONT_Z });
  const blocks = [['list', list], ['ds', ds]].flatMap(([lane, frame]) => frame.cells.map(cell => ({
    id: lane + '-' + cell.id, text: cell.text, ...place(lane, cell), hot: frame.hot.includes(cell.id),
  })));

  const platforms = [slab('list', mid, listZ - .3, width, 3.6, shelf, LANE_COLOR.list)];
  for (let t = 0; t < tiers; t += 1) platforms.push(slab('ds-' + t, mid, zOf(t), width, t ? depth : depth + .4, topOf(t), LANE_COLOR.ds));

  const listCells = story.list[0].cells.length;
  const wall = listZ + 1.5 + .06; // list 단의 앞면. 자료구조 쪽 글자를 여기에 붙인다.
  const marks = [
    { id: 'note-list', text: list.note, x: mid, y: shelf + 4.5, z: listZ - .3, size: 1 },
    { id: 'note-ds', text: ds.note, x: mid, y: shelf - 1.45, z: wall, size: 1 },
    ...Array.from({ length: listCells }, (_, i) => ({ id: 'at-' + i, text: layout === 'links' ? i + '번' : `[${i}]`, x: xOf(i), y: shelf - .4, z: wall, size: .6 })),
  ];
  const front = FRONT_Z + (tiers > 1 ? depth / 2 : (depth + .4) / 2) + .06;
  if (layout === 'slots') {
    for (let i = 0; i < story.cap; i += 1) {
      const open = ds.slot === i;
      platforms.push(slab('slot-' + i, xOf(i), FRONT_Z, 2, 2, BASE + .1, open ? LANE_COLOR.open : '#7f9fd0'));
      marks.push({ id: 'slot-' + i, text: i + '번', x: xOf(i), y: .3, z: front, size: .55 });
    }
    for (const block of blocks) if (block.id.startsWith('ds-')) block.y += .1;
  }
  if (ds.head !== undefined) marks.push({ id: 'head', text: '맨 앞', x: xOf(ds.head), y: .3, z: front, size: .6 });

  const pipes = (ds.links ?? []).map(([child, parent]) => ({ id: child + '>' + parent, from: 'ds-' + child, to: 'ds-' + parent, arch: 2.1, hot: child === 'p3' }));
  if (layout === 'heap') for (const cell of ds.cells) if (cell.pos) {
    const parent = ds.cells.find(other => other.pos === (cell.pos - 1) >> 1);
    pipes.push({ id: 'edge-' + cell.pos, from: 'ds-' + parent.id, to: 'ds-' + cell.id, foot: true });
  }

  // 로봇은 list 쪽에서 이번에 만지는 값 바로 뒤를 따라다닌다. 얼마나 바쁜지 몸으로 보인다.
  const busy = list.cells.filter(cell => list.hot.includes(cell.id)).at(-1);
  return {
    platforms, marks, blocks, pipes, bars: [], focus: null, fitBounds: true,
    plates: [
      { id: 'list', text: plates[0], x: left + 1.7, y: shelf + .6, z: listZ + .6 },
      { id: 'ds', text: plates[1], x: left + 1.7, y: BASE + .6, z: FRONT_Z + .3 },
    ],
    robot: { x: busy && !list.done ? xOf(busy.pos) : list.done ? right - .9 : xOf(0), y: shelf, z: listZ - 1.45 },
    bounds: { minX: left, maxX: right, minZ: listZ - 2, maxZ: front, maxY: shelf + 5 },
  };
}
