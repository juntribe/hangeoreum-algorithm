// 0단계 3D 재생 틀. 사용자의 답을 그대로 프레임 목록으로 바꾼다.
// 프레임 = { items, meta, say }. items 와 meta 는 visualization/scene.js 의 set(items, meta) 모양이고,
// say 는 3D 를 볼 수 없을 때도 읽을 수 있는 한 줄 설명이다.
import { lineWalk, readNumber } from './grade.js';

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
  const words = problem.data.words ?? {};
  const frames = [{ items: [], meta: {}, say: words.intro ?? '왼쪽 값을 알면 화살표 끝의 값을 계산할 수 있어요.' }];
  let wrong = 0;
  for (const [index, pair] of pairs.entries()) {
    if (!answer[pair.id]) continue;
    const ok = answer[pair.id] === pair.with;
    if (!ok) wrong++;
    shown.push({ pair, ok, index });
    frames.push({ items: build(), meta: { focus: { x: 1, z: zOf(index) + .9 }, act: ok ? 'read' : 'err' }, say: ok ? pair.why : `${pair.text}: ${words.bad ?? '이 값으로는 계산할 수 없어요.'}` });
  }
  frames.push({ items: build(), meta: { act: wrong ? 'err' : 'print', celebrate: !wrong }, say: wrong ? '빨간 화살표를 다시 보세요.' : words.done ?? '모든 값이 필요한 값과 이어졌어요!' });
  return frames;
}

const optionOf = (problem, answer, slot) => problem.data.slots[slot].options.find(item => item.id === answer[slot]);
const ending = (ok, good, bad) => ({ items: null, meta: { act: ok ? 'print' : 'err', celebrate: ok }, say: ok ? good : bad });

// 갈림길: 날마다 내 문장이 고른 일을 하는 곳으로 비트가 간다.
function branch(problem, answer) {
  const actions = problem.data.slots.then.options;
  const xOf = spread(actions.length, 3.4);
  const cond = optionOf(problem, answer, 'cond');
  const build = (dayText, chosen, ok) => [
    ...(dayText ? [{ id: 'day', tag: dayText, big: true, free: true, x: 0, y: 3, z: -1.6 }] : []),
    ...actions.flatMap((action, index) => [
      { id: 'c-' + action.id, x: xOf(index), y: .5, color: action.id === chosen ? (ok ? C.done : C.bad) : C.base },
      { id: 't-' + action.id, tag: action.text, x: xOf(index), y: 1.6 },
    ]),
  ];
  const frames = [{ items: build(null), meta: {}, say: '날마다 비트가 내 문장대로 할 일을 골라요.' }];
  let wrong = 0;
  for (const day of problem.data.cases) {
    const yes = Boolean(cond && day.facts[cond.fact]);
    const chosen = yes ? answer.then : answer.else;
    const ok = chosen === day.want;
    if (!ok) wrong++;
    const text = actions.find(action => action.id === chosen)?.text ?? '?';
    frames.push({
      items: build(day.text, chosen, ok),
      meta: { focus: xOf(actions.findIndex(action => action.id === chosen)), act: ok ? 'read' : 'err' },
      say: `${day.text}: "${cond?.text ?? '?'}"이 ${yes ? '맞아요' : '아니에요'} → ${text}${ok ? '' : ' (이날은 이렇게 하면 안 돼요)'}`,
    });
  }
  const last = frames.at(-1).items;
  return [...frames, { ...ending(!wrong, '어떤 날이든 맞게 행동했어요!', '맞지 않게 행동한 날이 있어요. 빨간 블록을 보세요.'), items: last }];
}

// 계단: 묶음을 고른 횟수만큼 반복하며 한 칸씩 오른다.
function stairs(problem, answer) {
  const total = problem.scene.steps;
  const block = optionOf(problem, answer, 'block');
  const count = optionOf(problem, answer, 'count');
  const after = optionOf(problem, answer, 'after');
  const xOf = index => (index - total / 2) * 1.6;
  const build = (climbed, bad, flag) => [
    ...Array.from({ length: total }, (_, step) => Array.from({ length: step + 1 }, (__, level) => (
      { id: `s${step}-${level}`, x: xOf(step), y: .5 + level * 1.05, color: step === bad ? C.bad : step < climbed ? C.done : C.base }
    ))).flat(),
    { id: 'top', tag: flag ? '깃발을 들었어요' : '꼭대기 깃발', x: xOf(total - 1), y: 4 },
  ];
  const frames = [{ items: build(0), meta: {}, say: `"${block?.text}"를 ${count?.text} 반복해요.` }];
  if (block?.id !== 'pair') {
    frames.push({ items: build(0, 0), meta: { focus: xOf(0), act: 'err' }, say: `1번째 반복: ${block?.why}` });
    return frames;
  }
  for (let round = 1; round <= count.n; round++) {
    if (round > total) {
      frames.push({ items: build(total, total - 1), meta: { focus: xOf(total - 1), act: 'err' }, say: `${round}번째 반복: 더 오를 계단이 없어요. ${count.why ?? ''}` });
      return frames;
    }
    frames.push({ items: build(round), meta: { focus: xOf(round - 1), act: 'read' }, say: `${round}번째 반복: 오른발, 왼발 → ${round}번째 계단` });
  }
  if (count.n < total) {
    frames.push({ items: build(count.n, count.n), meta: { focus: xOf(count.n - 1), act: 'err' }, say: `반복이 끝났는데 아직 계단이 ${total - count.n}칸 남았어요.` });
    return frames;
  }
  const ok = after?.id === 'flag';
  frames.push({ items: build(total, ok ? undefined : total - 1, ok), meta: { focus: xOf(total - 1), act: ok ? 'print' : 'err', celebrate: ok }, say: ok ? '꼭대기에서 깃발을 들었어요!' : `그다음: ${after?.text}. ${after?.why ?? ''}` });
  return frames;
}

// 물 붓기: 멈추는 조건이 될 때까지 한 칸씩 쌓는다.
function fill(problem, answer) {
  const cap = problem.data.capacity;
  const act = optionOf(problem, answer, 'act');
  const stop = optionOf(problem, answer, 'stop');
  const build = (level, bad) => [
    ...Array.from({ length: Math.min(level, cap + 1) }, (_, i) => ({ id: 'w' + i, x: 0, y: .5 + i * 1.05, color: i >= cap || bad ? C.bad : C.pick })),
    { id: 'cap', tag: `← 여기까지 가득 (${cap}칸)`, x: 2.4, y: .5 + (cap - 1) * 1.05, free: true },
  ];
  const frames = [{ items: build(0), meta: { focus: 0 }, say: '컵이 비어 있어요.' }];
  if (act?.id !== 'pour') {
    frames.push({ items: build(0, true), meta: { focus: 0, act: 'err' }, say: act?.why ?? '' });
    return frames;
  }
  for (let level = 1; level <= stop.n; level++) {
    const over = level > cap;
    frames.push({ items: build(level), meta: { focus: 0, act: over ? 'err' : 'read' }, say: over ? `${level}번째 붓기: 물이 넘쳤어요! ${stop.why}` : `${level}번째 붓기 → ${level}칸` });
    if (over) return frames;
  }
  const ok = stop.n === cap;
  frames.push({ items: build(stop.n, !ok), meta: { focus: 0, act: ok ? 'print' : 'err', celebrate: ok }, say: ok ? '가득 차자마자 멈췄어요!' : `여기서 멈췄어요. ${stop.why}` });
  return frames;
}

// 합계 탑: 물건 막대 옆에서 합계 막대가 내가 적은 값만큼 자란다.
function sum(problem, answer) {
  const { rows, start } = problem.data;
  const xOf = spread(rows.length + 1, 2);
  const scale = Math.max(...rows.map(row => row.answer)) / 6;
  const build = (upto, value, bad) => [
    ...rows.slice(0, upto).map((row, index) => ({ id: 'r-' + row.id, bar: true, x: xOf(index), h: row.given / scale, val: row.text.split(' ')[0], color: C.base })),
    { id: 'total', bar: true, x: xOf(rows.length), h: Math.max(.2, Math.min(9, (Number.isFinite(value) ? value : 0) / scale)), val: '합계 ' + (Number.isFinite(value) ? value : '?'), color: bad ? C.bad : C.done },
  ];
  const frames = [{ items: build(0, start), meta: { focus: xOf(rows.length) }, say: `처음 합계는 ${start}원이에요.` }];
  let before = start;
  for (const [index, row] of rows.entries()) {
    const value = readNumber(answer[row.id]);
    const ok = value === row.answer;
    frames.push({ items: build(index + 1, value, !ok), meta: { focus: xOf(index), act: ok ? 'read' : 'err' }, say: ok ? `${before} + ${row.given} = ${value}` : `${row.text}: ${before} + ${row.given} 은 ${Number.isFinite(value) ? value : '빈칸'}이 아니에요.` });
    if (!ok) return frames;
    before = value;
  }
  frames.push({ items: frames.at(-1).items, meta: { act: 'print', celebrate: true }, say: `합계 ${before}원! 처음부터 다시 더하지 않고 앞 합계에 하나씩 더했어요.` });
  return frames;
}

// 사물함: 경우마다 내 방법대로 열어 본다.
function search(problem, answer) {
  const { lockers, cases } = problem.data;
  const xOf = spread(lockers, 1.6);
  const how = optionOf(problem, answer, 'how');
  const stop = optionOf(problem, answer, 'stop');
  const none = optionOf(problem, answer, 'none');
  const build = (title, opened, ball, bad) => [
    { id: 'case', tag: title, big: true, free: true, x: 0, y: 3.2, z: -1.6 },
    ...Array.from({ length: lockers }, (_, i) => [
      { id: 'l' + i, x: xOf(i), y: .5, color: i === bad ? C.bad : opened.has(i) ? (i === ball ? C.done : '#5b6b78') : C.base },
      { id: 'n' + i, tag: opened.has(i) && i === ball ? '공!' : String(i + 1), x: xOf(i), y: 1.6 },
    ]).flat(),
  ];
  const frames = [];
  for (const item of cases) {
    const opened = new Set();
    frames.push({ items: build(item.text, opened, item.ball), meta: {}, say: item.text });
    const order = how?.id === 'inorder' ? [...Array(lockers).keys()] : [0];
    let found = false;
    for (const i of order) {
      opened.add(i);
      if (i === item.ball) found = true;
      frames.push({ items: build(item.text, opened, item.ball), meta: { focus: xOf(i), act: 'read' }, say: `${i + 1}번 사물함을 열어요${i === item.ball ? ': 빨간 공이 있어요!' : '.'}` });
      if (found && stop?.id === 'found') break;
      if (found && stop?.id === 'all' && i < lockers - 1) {
        frames.push({ items: build(item.text, opened, item.ball, i + 1), meta: { focus: xOf(i + 1), act: 'err' }, say: stop?.why ?? '' });
        return frames;
      }
    }
    if (item.ball >= 0 && !found) {
      frames.push({ items: build(item.text, opened, item.ball), meta: { act: 'err' }, say: how?.why ?? '' });
      return frames;
    }
    if (item.ball < 0) {
      const ok = none?.id === 'say';
      frames.push({ items: build(item.text, opened, item.ball), meta: { act: ok ? 'print' : 'err' }, say: ok ? '끝까지 없어서 "공이 없어요"라고 말했어요.' : none?.why ?? '' });
      if (!ok) return frames;
    }
  }
  return [...frames, { items: frames.at(-1).items, meta: { act: 'print', celebrate: true }, say: '공이 있을 때도 없을 때도 알맞게 멈췄어요!' }];
}

// 자리 바꾸기: 고른 친구를 다음 자리와 바꾸는 선택 정렬.
function swap(problem, answer) {
  const items = [...problem.data.items];
  const xOf = spread(items.length, 1.6);
  const min = Math.min(...items.map(item => item.value));
  const build = (line, sorted, bad, pickedAt) => line.map((item, index) => ({
    id: item.id, bar: true, x: xOf(index), h: (item.value - min + 12) / 8, val: item.text,
    color: index === bad ? C.bad : index === pickedAt ? C.change : index < sorted ? C.done : C.base,
  }));
  const line = [...items];
  const frames = [{ items: build(line, 0), meta: {}, say: '아직 아무도 자리를 정하지 않았어요.' }];
  for (const [round, id] of answer.entries()) {
    const from = line.findIndex(item => item.id === id);
    const rest = line.slice(round);
    const smallest = rest.reduce((a, b) => (b.value < a.value ? b : a));
    if (smallest.id !== id) {
      frames.push({ items: build(line, round, from), meta: { focus: xOf(from), act: 'err' }, say: `${round + 1}번째: ${line[from].text}보다 작은 ${smallest.text}이(가) 남아 있어요.` });
      return frames;
    }
    [line[round], line[from]] = [line[from], line[round]];
    frames.push({ items: build(line, round + 1), meta: { focus: xOf(round), act: from === round ? 'read' : 'swap' }, say: `${round + 1}번째: 가장 작은 ${line[round].text} → ${round + 1}번 자리${from === round ? ' (이미 그 자리)' : ''}` });
  }
  const ok = answer.length === items.length;
  frames.push({ items: build(line, ok ? items.length : answer.length), meta: { act: ok ? 'print' : 'err', celebrate: ok }, say: ok ? '키 순서로 줄을 섰어요!' : '아직 줄을 다 세우지 않았어요.' });
  return frames;
}

const presets = { walk, line, bins, values, links, branch, stairs, fill, sum, search, swap };

export const SCENE_PRESETS = Object.keys(presets);

export function buildFrames(problem, answer, result) {
  // 빈칸이 남은 문장은 움직일 수 없으니 첫 장면과 안내만 보여 준다.
  if (problem.type === 'rule' && Object.keys(problem.data.slots).some(slot => !answer[slot])) {
    const first = presets[problem.scene.preset](problem, {}, result)[0];
    return [{ ...first, say: '빈칸을 모두 채우면 비트가 그 문장대로 움직여요.' }];
  }
  return presets[problem.scene.preset](problem, answer, result);
}
