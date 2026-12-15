// 0단계 3D 재생 틀. 사용자의 답을 그대로 프레임 목록으로 바꾼다.
// 프레임 = { items, meta, say }. items 와 meta 는 visualization/scene.js 의 set(items, meta) 모양이고,
// say 는 3D 를 볼 수 없을 때도 읽을 수 있는 한 줄 설명이다.
import { lineWalk } from './grade.js';

const C = { base: '#9aa5ae', done: '#00a862', bad: '#e5484d', pick: '#2f6fed', change: '#f08a24' };
const spread = (count, gap) => index => (index - (count - 1) / 2) * gap;

// 물건 앞을 카드 순서대로 찾아가는 비트 (컵라면처럼 일상 절차).
function walk(problem, order, result) {
  const cards = problem.data.cards;
  const xOf = spread(cards.length, 2.2);
  const station = id => xOf(cards.findIndex(card => card.id === id));
  const build = (done, badId) => cards.flatMap((card, index) => [
    { id: 'c-' + card.id, x: xOf(index), y: .5, color: card.id === badId ? C.bad : done.has(card.id) ? C.done : C.base },
    { id: 't-' + card.id, tag: card.text, x: xOf(index), y: 1.6 },
  ]);
  const frames = [{ items: build(new Set()), meta: {}, say: '비트가 카드를 위에서부터 하나씩 해요.' }];
  const done = new Set();
  for (const [index, id] of order.entries()) {
    const text = cards.find(card => card.id === id).text;
    if (!result.ok && index === result.at) {
      frames.push({ items: build(done, id), meta: { focus: station(id), act: 'err' }, say: `${index + 1}. ${text}: ${result.why}` });
      return frames;
    }
    done.add(id);
    frames.push({ items: build(done), meta: { focus: station(id), act: 'read' }, say: `${index + 1}. ${text}` });
  }
  frames.push({ items: build(done), meta: { act: 'print', celebrate: true }, say: '순서대로 끝까지 했어요!' });
  return frames;
}

// 일직선 칸 위를 걷는 비트 (동작 카드).
function line(problem, order) {
  const { sim } = problem;
  const cells = sim.end - sim.start + 1;
  const xOf = spread(cells, 1.8);
  const cards = order.map(id => problem.data.cards.find(card => card.id === id));
  const { trace, done } = lineWalk(sim, cards);
  const build = (pos, holding, bad) => [
    ...Array.from({ length: cells }, (_, i) => [
      { id: 'cell' + i, x: xOf(i), y: .5, free: true, sy: .22, color: i === sim.hole ? (bad && pos === i ? C.bad : C.pick) : i === pos ? C.done : C.base },
      { id: 'num' + i, tag: i === sim.hole ? i + ' 웅덩이' : String(i), x: xOf(i), y: 1.1, free: true, z: -1.1 },
    ]).flat(),
    ...(holding ? [] : [{ id: 'flag', tag: '깃발', x: xOf(sim.end), y: -1.1 }]),
  ];
  const at = pos => ({ x: xOf(Math.min(pos, sim.end)), z: -.2 });
  const frames = [{ items: build(sim.start, false), meta: { focus: at(sim.start) }, say: `비트는 ${sim.start}번 칸에서 출발해요.` }];
  let holding = false;
  for (const [index, step] of trace.entries()) {
    const text = cards[index].text;
    if (step.fail) {
      frames.push({ items: build(step.pos, holding, true), meta: { focus: at(step.pos), act: 'err' }, say: `${index + 1}. ${text}: ${step.fail}` });
      return frames;
    }
    if (cards[index].grab) holding = true;
    frames.push({ items: build(step.pos, holding), meta: { focus: at(step.pos), act: cards[index].grab ? 'print' : 'read' }, say: `${index + 1}. ${text} → ${step.pos}번 칸` });
  }
  const last = trace.at(-1)?.pos ?? sim.start;
  frames.push(done
    ? { items: build(last, true), meta: { focus: at(last), act: 'print', celebrate: true }, say: '깃발을 들었어요!' }
    : { items: build(last, holding, false), meta: { focus: at(last), act: 'err' }, say: '카드가 끝났는데 아직 깃발을 들지 않았어요.' });
  return frames;
}

// 카드를 고른 상자에 하나씩 담는다 (값 분류).
function bins(problem, answer) {
  const { bins: boxes, cards } = problem.data;
  const xOf = spread(boxes.length, 4.4);
  const placed = [];
  const build = () => [
    ...boxes.map((box, index) => ({ id: 'bin-' + box.id, tag: box.text.split(' (')[0], big: true, free: true, x: xOf(index), y: 2.6, z: -1.4 })),
    ...placed.flatMap(({ card, bin, row, ok }) => [
      { id: 'c-' + card.id, x: xOf(boxes.findIndex(box => box.id === bin)), y: .5, z: row * 1.7, color: ok ? C.done : C.bad },
      { id: 't-' + card.id, tag: card.text, free: true, x: xOf(boxes.findIndex(box => box.id === bin)), y: 1.35, z: row * 1.7 },
    ]),
  ];
  const frames = [{ items: build(), meta: {}, say: '비트가 카드를 하나씩 고른 상자에 담아요.' }];
  const rows = new Map();
  let wrong = 0;
  for (const card of cards) {
    const bin = answer[card.id];
    if (!bin) continue;
    const row = rows.get(bin) ?? 0;
    rows.set(bin, row + 1);
    const ok = bin === card.bin;
    if (!ok) wrong++;
    placed.push({ card, bin, row, ok });
    const x = xOf(boxes.findIndex(box => box.id === bin));
    frames.push({ items: build(), meta: { focus: { x, z: row * 1.7 + 1.2 }, act: ok ? 'read' : 'err' }, say: ok ? `${card.text} → 맞아요.` : `${card.text} → ${card.why}` });
  }
  frames.push({ items: build(), meta: { act: wrong ? 'err' : 'print', celebrate: !wrong }, say: wrong ? `${wrong}개를 다른 상자에 넣었어요. 빨간 블록을 다시 보세요.` : '모두 맞는 상자에 들어갔어요!' });
  return frames;
}

// 시간이 흐르며 값이 바뀌는 모습 (상수와 변수). 내가 고른 값은 파란 블록이다.
function values(problem, answer) {
  const { items } = problem.data;
  const picked = new Set(answer);
  const xOf = spread(items.length, 3.4);
  const labels = problem.scene.frames;
  const build = (time, final) => items.flatMap((item, index) => {
    const changed = time > 0 && item.values[time] !== item.values[time - 1];
    const wrong = final && item.pick !== picked.has(item.id);
    return [
      { id: 'c-' + item.id, x: xOf(index), y: .5, color: wrong ? C.bad : changed ? C.change : picked.has(item.id) ? C.pick : C.base },
      { id: 'n-' + item.id, tag: item.text, free: true, x: xOf(index), y: 2.3, z: -.2 },
      { id: 'v-' + item.id, tag: item.values[time], free: true, x: xOf(index), y: 1.45, z: .3 },
    ];
  });
  const frames = labels.map((label, time) => ({
    items: build(time, false),
    meta: { act: time ? 'read' : 'idle' },
    say: time ? `${label}: 주황 블록이 방금 바뀐 값이에요.` : `${label}: 파란 블록이 내가 고른 "바뀌는 값"이에요.`,
  }));
  const last = labels.length - 1;
  const wrong = items.filter(item => item.pick !== picked.has(item.id));
  frames.push({ items: build(last, true), meta: { act: wrong.length ? 'err' : 'print', celebrate: !wrong.length }, say: wrong.length ? `빨간 블록을 다시 보세요. ${wrong[0].text}: ${wrong[0].why}` : '고른 값만 바뀌었어요. 모두 맞아요!' });
  return frames;
}

// 값과 그 값이 달려 있는 값을 화살표로 잇는다 (의존성).
function links(problem, answer) {
  const { pairs, options } = problem.data;
  const zOf = spread(pairs.length, 1.9);
  const shown = [];
  const build = () => shown.flatMap(({ pair, ok, index }) => {
    const option = options.find(item => item.id === answer[pair.id]);
    const z = zOf(index);
    return [
      { id: 'o-' + pair.id, tag: option.text, free: true, x: -3.6, y: .7, z },
      { id: 'a-' + pair.id, arrow: true, from: [-1, z], to: [2.6, z], color: ok ? C.done : C.bad },
      { id: 'c-' + pair.id, x: 3.4, y: .5, z, color: ok ? C.done : C.bad },
      { id: 'r-' + pair.id, tag: pair.text, free: true, x: 3.4, y: 1.4, z },
    ];
  });
  const frames = [{ items: [], meta: {}, say: '왼쪽 값을 알면 화살표 끝의 값을 계산할 수 있어요.' }];
  let wrong = 0;
  for (const [index, pair] of pairs.entries()) {
    if (!answer[pair.id]) continue;
    const ok = answer[pair.id] === pair.with;
    if (!ok) wrong++;
    shown.push({ pair, ok, index });
    frames.push({ items: build(), meta: { focus: { x: 1, z: zOf(index) + .9 }, act: ok ? 'read' : 'err' }, say: ok ? pair.why : `${pair.text}: 이 값으로는 계산할 수 없어요.` });
  }
  frames.push({ items: build(), meta: { act: wrong ? 'err' : 'print', celebrate: !wrong }, say: wrong ? '빨간 화살표를 다시 보세요.' : '모든 값이 필요한 값과 이어졌어요!' });
  return frames;
}

const presets = { walk, line, bins, values, links };

export const SCENE_PRESETS = Object.keys(presets);

export function buildFrames(problem, answer, result) {
  return presets[problem.scene.preset](problem, answer, result);
}
