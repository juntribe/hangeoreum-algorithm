// 수도코드 카드 정리: 모범 수도코드 줄을 섞어 카드로 주고,
// 순서와 들여쓰기(반복·조건 안팎)를 맞추게 한다.
import { PSEUDO_EXTRA } from './pseudoExtra.js';

export const PSEUDO_CARD_MIN = 4; // 이보다 줄이 적으면 카드 정리를 내지 않는다.
export const MAX_DEPTH = 4;
const INDENT = 4;

// 문제에 쓸 모범 수도코드. 보강 데이터가 있으면 그쪽을 쓴다.
export function modelPseudo(problem) {
  const extra = PSEUDO_EXTRA[problem.id];
  return (extra && extra.pseudo) || (problem.think && problem.think.pseudo) || '';
}

// 모범 수도코드를 줄 목록으로. 빈 줄은 버리고 앞 공백을 깊이로 바꾼다(탭은 4칸).
export function parseModel(text) {
  const lines = String(text || '').replace(/\t/g, ' '.repeat(INDENT)).split('\n').filter(line => line.trim());
  const base = Math.min(...lines.map(line => line.match(/^ */)[0].length), Infinity);
  return lines.map((line, index) => {
    const spaces = line.match(/^ */)[0].length - (Number.isFinite(base) ? base : 0);
    return { id: 'l' + index, text: line.trim(), depth: Math.min(MAX_DEPTH, Math.round(spaces / INDENT)) };
  });
}

// 카드 정리 문제. 카드가 모자라면 null.
export function cardPuzzle(problem) {
  const model = parseModel(modelPseudo(problem));
  if (model.length < PSEUDO_CARD_MIN) return null;
  const extra = PSEUDO_EXTRA[problem.id] || {};
  const decoy = extra.decoy ? { id: 'decoy', text: extra.decoy.text.trim(), why: extra.decoy.why } : null;
  // 바꿔도 되는 줄 묶음: 모범 줄 번호(0부터) 목록들.
  const swaps = (extra.swaps || []).map(group => group.map(index => 'l' + index));
  // 모범 순서 말고도 맞는 순서들(덩어리째 자리를 바꿔도 되는 경우).
  const orders = [model, ...(extra.alts || []).map(order => order.map(index => model[index]))];
  return { model, orders, decoy, swaps, indented: model.some(line => line.depth > 0) };
}

// 같은 문제는 늘 같은 섞음이 나오게 하는 작은 난수.
function seeded(text) {
  let h = 2166136261;
  for (const ch of text) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; };
}

// 처음 배치: 모든 카드(가짜 포함)를 섞고 들여쓰기는 0으로.
export function initialCards(puzzle, seed = 'cards') {
  const all = [...puzzle.model, ...(puzzle.decoy ? [puzzle.decoy] : [])].map(card => card.id);
  const rand = seeded(seed);
  for (let tries = 0; tries < 20; tries++) {
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    // 섞었는데 첫 두 줄이 이미 제자리면 다시 섞는다.
    if (all[0] !== 'l0' || all[1] !== 'l1') break;
  }
  return { used: all.map(id => ({ id, depth: 0 })), unused: [] };
}

function lineText(model, id) {
  const line = model.find(item => item.id === id);
  return line ? line.text : null;
}

function groupOf(puzzle, id) {
  return puzzle.swaps.find(group => group.includes(id)) || null;
}

// 채점. answer = { used:[{id, depth}], unused:[{id}] }.
// 결과 { ok, at, kind, wrong:[id], why }. at은 used에서 처음 틀린 위치.
export function gradeCards(puzzle, answer) {
  let best = null;
  for (const order of puzzle.orders || [puzzle.model]) {
    const result = gradeAgainst(puzzle, order, answer);
    if (result.ok) return result;
    if (!best || result.at > best.at) best = result;
  }
  return best;
}

function gradeAgainst(puzzle, model, answer) {
  const { decoy } = puzzle;
  const used = answer.used;
  const decoyAt = decoy ? used.findIndex(card => card.id === decoy.id) : -1;
  const missing = answer.unused.filter(card => card.id !== (decoy && decoy.id));
  const real = used.filter(card => !decoy || card.id !== decoy.id);
  // 순서 확인: 같은 위치의 모범 줄과 같거나, 바꿔도 되는 묶음 안에서 자리만 바뀐 것.
  for (let i = 0; i < real.length; i++) {
    const card = real[i], want = model[i];
    if (!want) break;
    if (card.id === want.id) continue;
    const group = groupOf(puzzle, want.id);
    if (group && group.includes(card.id)) continue;
    if (lineText(model, card.id) === want.text) continue; // 글이 똑같은 줄은 서로 바꿔도 된다.
    const at = used.indexOf(card);
    if (decoyAt >= 0 && decoyAt < at) return decoyResult(decoyAt);
    if (missing.length && model.findIndex(line => line.id === missing[0].id) <= i)
      return { ok: false, at, kind: 'missing', wrong: [missing[0].id], why: '빼 둔 카드 중에 꼭 필요한 줄이 있어요. 이 자리 앞에 들어가야 해요.' };
    return { ok: false, at, kind: 'order', wrong: [card.id], why: orderWhy(model, card, want) };
  }
  if (decoyAt >= 0) return decoyResult(decoyAt);
  if (missing.length) return { ok: false, at: real.length, kind: 'missing', wrong: [missing[0].id], why: '빼 둔 카드 중에 꼭 필요한 줄이 있어요. 다시 넣어 주세요.' };
  // 들여쓰기 확인.
  for (let i = 0; i < real.length; i++) {
    const card = real[i];
    const want = model[i];
    if (card.depth === want.depth) continue;
    const at = used.indexOf(card);
    const why = card.depth < want.depth
      ? '이 줄은 바로 위 반복이나 조건 안에서 해야 하는 일이에요. ▶로 한 칸 더 들여 넣어 보세요.'
      : '이 줄은 그 반복이나 조건이 끝난 뒤에 하는 일이에요. ◀로 바깥으로 빼 보세요.';
    return { ok: false, at, kind: 'indent', wrong: [card.id], why };
  }
  return { ok: true, at: -1, kind: null, wrong: [], why: '' };

  function decoyResult(at) {
    return { ok: false, at, kind: 'decoy', wrong: [decoy.id], why: (decoy.why || '이 카드는 이 풀이에 필요 없는 줄이에요.') + ' 🗑로 빼 주세요.' };
  }
}

function orderWhy(model, card, want) {
  const have = model.findIndex(line => line.id === card.id);
  const need = model.findIndex(line => line.id === want.id);
  return have > need
    ? '이 줄은 아직 할 때가 아니에요. 이 줄에 필요한 일이 먼저 끝나야 해요.'
    : '이 줄은 더 앞에서 해야 해요. 이 줄이 있어야 다음 줄들을 할 수 있어요.';
}

// 두 번 이상 틀리면 맞게 놓인 앞부분을 고정한다. 고정할 카드 수를 돌려준다.
export function lockedPrefix(puzzle, answer) {
  const result = gradeCards(puzzle, answer);
  if (result.ok) return answer.used.length;
  let n = 0;
  for (let i = 0; i < result.at; i++) {
    const card = answer.used[i];
    const want = puzzle.model.find(line => line.id === card.id);
    if (!want || want.depth !== card.depth) break;
    n = i + 1;
  }
  return n;
}

// 정리된 카드를 글로. 가짜 카드는 빼고 들여쓰기를 살린다.
export function cardsToText(puzzle, used) {
  const text = id => puzzle.model.find(line => line.id === id)?.text;
  return used.filter(card => text(card.id)).map(card => ' '.repeat(INDENT * card.depth) + text(card.id)).join('\n');
}

// 모범 답(테스트용).
export function solvedAnswer(puzzle) {
  return { used: puzzle.model.map(line => ({ id: line.id, depth: line.depth })), unused: puzzle.decoy ? [{ id: puzzle.decoy.id, depth: 0 }] : [] };
}
