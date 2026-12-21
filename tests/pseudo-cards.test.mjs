import assert from 'node:assert/strict';
import test from 'node:test';
import { problems as PROBLEMS } from '../src/problems.js';
import { PSEUDO_EXTRA } from '../src/learning/pseudoExtra.js';
import { cardPuzzle, cardsToText, gradeCards, initialCards, lockedPrefix, modelPseudo, parseModel, solvedAnswer } from '../src/learning/pseudoCards.js';

const ids = new Set(PROBLEMS.map(problem => problem.id));

test('Extra pseudo data only names real problems and valid lines', () => {
  for (const [id, extra] of Object.entries(PSEUDO_EXTRA)) {
    assert.ok(ids.has(id), id + ' is not a problem');
    const problem = PROBLEMS.find(item => item.id === id);
    const n = parseModel(modelPseudo(problem)).length;
    for (const group of extra.swaps || []) for (const index of group) assert.ok(index >= 0 && index < n, id + ' swap line ' + index);
    for (const order of extra.alts || []) assert.deepEqual([...order].sort((a, b) => a - b), [...Array(n).keys()], id + ' alt must use every line once');
  }
});

test('Every problem has a card puzzle with a decoy card', () => {
  for (const problem of PROBLEMS) {
    const puzzle = cardPuzzle(problem);
    assert.ok(puzzle, problem.id + ' needs at least 4 pseudo lines');
    assert.ok(puzzle.decoy?.text && puzzle.decoy.why, problem.id + ' needs a decoy card with a reason');
    assert.ok(!puzzle.model.some(line => line.text === puzzle.decoy.text), problem.id + ' decoy copies a real line');
  }
});

test('The model answer and every alternative order pass', () => {
  for (const problem of PROBLEMS) {
    const puzzle = cardPuzzle(problem);
    assert.equal(gradeCards(puzzle, solvedAnswer(puzzle)).ok, true, problem.id);
    for (const order of puzzle.orders) {
      const answer = { used: order.map(line => ({ id: line.id })), unused: [{ id: 'decoy' }] };
      assert.equal(gradeCards(puzzle, answer).ok, true, problem.id + ' alt order');
    }
    assert.equal(cardsToText(puzzle, solvedAnswer(puzzle).used), puzzle.model.map(line => '    '.repeat(line.depth) + line.text).join('\n'));
  }
});

test('Cards carry no indentation and are never graded on it', () => {
  for (const problem of PROBLEMS) {
    const puzzle = cardPuzzle(problem);
    assert.ok(initialCards(puzzle, problem.id).used.every(card => !('depth' in card)), problem.id);
  }
});

test('The first shuffle is never already solved', () => {
  for (const problem of PROBLEMS) {
    const puzzle = cardPuzzle(problem);
    const start = initialCards(puzzle, problem.id);
    assert.equal(start.used.length, puzzle.model.length + 1);
    assert.equal(gradeCards(puzzle, start).ok, false, problem.id);
  }
});

test('Feedback names the kind of mistake', () => {
  const puzzle = cardPuzzle(PROBLEMS.find(problem => problem.id === 'bubble-sort'));
  const solved = solvedAnswer(puzzle);
  // 가짜 카드를 남겨 두면
  const withDecoy = { used: [...solved.used.slice(0, 2), { id: 'decoy' }, ...solved.used.slice(2)], unused: [] };
  assert.equal(gradeCards(puzzle, withDecoy).kind, 'decoy');
  assert.equal(gradeCards(puzzle, withDecoy).at, 2);
  // 들여쓰기는 채점하지 않는다(예전 저장값의 depth가 틀려도 통과)
  const oldSave = { ...solved, used: solved.used.map(card => ({ ...card, depth: 3 })) };
  assert.equal(gradeCards(puzzle, oldSave).ok, true);
  // 순서를 바꾸면
  const swapped = { ...solved, used: [solved.used[1], solved.used[0], ...solved.used.slice(2)] };
  assert.equal(gradeCards(puzzle, swapped).kind, 'order');
  assert.equal(gradeCards(puzzle, swapped).at, 0);
  // 필요한 줄을 빼면
  const dropped = { used: solved.used.slice(1), unused: [solved.used[0], { id: 'decoy' }] };
  assert.equal(gradeCards(puzzle, dropped).kind, 'missing');
});

test('Swappable lines and block alternatives are accepted', () => {
  const apple = cardPuzzle(PROBLEMS.find(problem => problem.id === 'apple-split'));
  const s = solvedAnswer(apple);
  assert.equal(gradeCards(apple, { ...s, used: [s.used[0], s.used[2], s.used[1], s.used[3]] }).ok, true);
  const bracket = cardPuzzle(PROBLEMS.find(problem => problem.id === 'bracket'));
  const b = solvedAnswer(bracket).used;
  assert.equal(gradeCards(bracket, { used: [b[0], b[1], b[3], b[4], b[5], b[2], b[6]], unused: [{ id: 'decoy' }] }).ok, true);
});

test('Locked prefix keeps only correctly placed leading cards', () => {
  const puzzle = cardPuzzle(PROBLEMS.find(problem => problem.id === 'bubble-sort'));
  const s = solvedAnswer(puzzle);
  const answer = { ...s, used: [s.used[0], s.used[1], s.used[3], s.used[2], s.used[4]] };
  assert.equal(lockedPrefix(puzzle, answer), 2);
});
