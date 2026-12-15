// 0단계 문제 채점. 유형마다 함수 하나이고, 모두 같은 모양으로 돌려준다.
//   { ok, wrong: [틀린 항목 id], why: '처음 틀린 곳 설명', at: 처음 틀린 순서(순서 문제만) }

// 일직선 길을 걷는 비트를 흉내 낸다. 카드 하나마다 칸 하나의 기록을 남긴다.
export function lineWalk(sim, cards) {
  let pos = sim.start;
  let holding = false;
  const trace = [];
  for (const card of cards) {
    if (card.grab) {
      if (pos !== sim.end) {
        trace.push({ card: card.id, pos, fail: `${pos}번 칸에는 깃발이 없어요. 깃발은 ${sim.end}번 칸에 있어요.` });
        return { trace, done: false };
      }
      holding = true;
      trace.push({ card: card.id, pos });
      continue;
    }
    const next = pos + card.move;
    if (next === sim.hole) {
      trace.push({ card: card.id, pos: next, fail: `${next}번 칸은 웅덩이예요. 비트가 빠졌어요.` });
      return { trace, done: false };
    }
    if (next > sim.end) {
      trace.push({ card: card.id, pos: next, fail: '깃발을 지나쳐 버렸어요.' });
      return { trace, done: false };
    }
    pos = next;
    trace.push({ card: card.id, pos });
  }
  return { trace, done: holding };
}

function gradeOrder(problem, order) {
  const cards = order.map(id => problem.data.cards.find(card => card.id === id));
  if (problem.sim) {
    const { trace, done } = lineWalk(problem.sim, cards);
    const failed = trace.findIndex(step => step.fail);
    if (failed >= 0) return { ok: false, at: failed, wrong: [order[failed]], why: trace[failed].fail };
    if (!done) return { ok: false, at: order.length - 1, wrong: [], why: '아직 깃발을 들지 않았어요.' };
    return { ok: true, wrong: [] };
  }
  const place = new Map(order.map((id, index) => [id, index]));
  let first = null;
  for (const [before, after, why] of problem.rules) {
    if (place.get(before) < place.get(after)) continue;
    // 나중에 해야 할 카드를 너무 일찍 한 순간이 처음 틀린 곳이다.
    const at = place.get(after);
    if (!first || at < first.at) first = { at, why, wrong: [after] };
  }
  return first ? { ok: false, ...first } : { ok: true, wrong: [] };
}

function gradeClassify(problem, answer) {
  const wrong = problem.data.cards.filter(card => answer[card.id] !== card.bin);
  const unplaced = wrong.find(card => !answer[card.id]);
  if (unplaced) return { ok: false, wrong: wrong.map(card => card.id), why: '아직 상자에 넣지 않은 카드가 있어요.' };
  return { ok: !wrong.length, wrong: wrong.map(card => card.id), why: wrong[0] ? `"${wrong[0].text}" ${wrong[0].why}` : '' };
}

function gradePick(problem, answer) {
  const picked = new Set(answer);
  const wrong = problem.data.items.filter(item => item.pick !== picked.has(item.id));
  return { ok: !wrong.length, wrong: wrong.map(item => item.id), why: wrong[0] ? `"${wrong[0].text}": ${wrong[0].why}` : '' };
}

function gradeMatch(problem, answer) {
  const wrong = problem.data.pairs.filter(pair => answer[pair.id] !== pair.with);
  if (wrong.some(pair => !answer[pair.id])) return { ok: false, wrong: wrong.map(pair => pair.id), why: '아직 짝을 고르지 않은 값이 있어요.' };
  return { ok: !wrong.length, wrong: wrong.map(pair => pair.id), why: wrong[0] ? `${wrong[0].text}: ${wrong[0].why}` : '' };
}

// 문장 빈칸: 정답 조합(accept) 중 가장 가까운 것과 비교해서 처음 다른 칸을 알려 준다.
function gradeRule(problem, answer) {
  const { slots } = problem.data;
  const ids = Object.keys(slots);
  if (ids.some(id => !answer[id])) return { ok: false, wrong: ids.filter(id => !answer[id]), why: '빈칸을 모두 채워 주세요.' };
  const closest = problem.accept
    .map(combo => ids.filter(id => combo[id] !== answer[id]))
    .sort((a, b) => a.length - b.length)[0];
  if (!closest.length) return { ok: true, wrong: [] };
  // 고른 말 자체가 틀렸으면 그 이유를, 아니면 문장대로 했을 때 틀리는 경우를 알려 준다.
  const own = closest.map(id => slots[id].options.find(item => item.id === answer[id])).find(option => option.why);
  if (own) return { ok: false, wrong: closest, why: own.why };
  const day = problem.data.cases?.find(item => item.facts && item.want !== (item.facts[slots.cond.options.find(o => o.id === answer.cond)?.fact] ? answer.then : answer.else));
  if (day) {
    const text = id => slots.then.options.find(option => option.id === id)?.text;
    const did = day.facts[slots.cond.options.find(o => o.id === answer.cond).fact] ? answer.then : answer.else;
    return { ok: false, wrong: closest, why: `${day.text}에는 "${text(day.want)}"를 해야 하는데, 이 문장대로 하면 "${text(did)}"를 해요.` };
  }
  return { ok: false, wrong: closest, why: `"${slots[closest[0]].label}" 칸을 다시 생각해 보세요.` };
}

export const readNumber = text => Number(String(text ?? '').replace(/[,\s원]/g, '') || NaN);

// 표 채우기: 줄마다 바로 앞 합계에 이번 값을 더한 값을 적는다.
function gradeTable(problem, answer) {
  const { rows, start } = problem.data;
  const wrong = rows.filter(row => readNumber(answer[row.id]) !== row.answer);
  if (!wrong.length) return { ok: true, wrong: [] };
  const index = rows.indexOf(wrong[0]);
  const before = index ? rows[index - 1].answer : start;
  if (!String(answer[wrong[0].id] ?? '').trim()) return { ok: false, wrong: wrong.map(row => row.id), why: '빈 칸이 있어요. 모든 줄을 채워 주세요.' };
  return { ok: false, wrong: wrong.map(row => row.id), why: `${wrong[0].text} 줄: 바로 앞 합계 ${before}원에 ${wrong[0].given}원을 더해 보세요.` };
}

// 하나씩 고르기: 매번 남은 것 중 가장 작은 것을 골라야 한다.
function gradePicks(problem, answer) {
  const sorted = [...problem.data.items].sort((a, b) => a.value - b.value);
  const at = sorted.findIndex((item, index) => answer[index] !== item.id);
  if (at < 0) return { ok: true, wrong: [] };
  if (at >= answer.length) return { ok: false, at, wrong: [], why: '아직 줄을 다 세우지 않았어요.' };
  const picked = problem.data.items.find(item => item.id === answer[at]);
  return { ok: false, at, wrong: [picked.id], why: `${picked.text}보다 작은 친구가 아직 남아 있어요.` };
}

const graders = { order: gradeOrder, classify: gradeClassify, pick: gradePick, match: gradeMatch, rule: gradeRule, table: gradeTable, picks: gradePicks };

export const STEP0_TYPES = Object.keys(graders);

export function grade(problem, answer) {
  return graders[problem.type](problem, answer);
}

// 처음 화면에 보여 줄 빈 답. 순서 문제는 카드가 적힌 순서 그대로 시작한다.
export function emptyAnswer(problem) {
  if (problem.type === 'order') return problem.data.cards.map(card => card.id);
  if (problem.type === 'pick' || problem.type === 'picks') return [];
  return {};
}

// 정답 하나 (테스트와 '정답 보기'에 쓴다). 순서 문제는 규칙을 지키는 순서를 찾는다.
export function sampleAnswer(problem) {
  if (problem.type === 'classify') return Object.fromEntries(problem.data.cards.map(card => [card.id, card.bin]));
  if (problem.type === 'pick') return problem.data.items.filter(item => item.pick).map(item => item.id);
  if (problem.type === 'match') return Object.fromEntries(problem.data.pairs.map(pair => [pair.id, pair.with]));
  if (problem.type === 'rule') return { ...problem.accept[0] };
  if (problem.type === 'table') return Object.fromEntries(problem.data.rows.map(row => [row.id, String(row.answer)]));
  if (problem.type === 'picks') return [...problem.data.items].sort((a, b) => a.value - b.value).map(item => item.id);
  const ids = problem.data.cards.map(card => card.id);
  for (const order of permutations(ids)) if (gradeOrder(problem, order).ok) return order;
  return null;
}

function* permutations(items) {
  if (items.length <= 1) { yield items; return; }
  for (let i = 0; i < items.length; i++) {
    const rest = [...items.slice(0, i), ...items.slice(i + 1)];
    for (const tail of permutations(rest)) yield [items[i], ...tail];
  }
}
