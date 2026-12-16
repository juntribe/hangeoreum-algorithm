import assert from 'node:assert/strict';
import test from 'node:test';
import { CHAPTERS, STEP0 } from '../src/learning/step0/problems.js';
import { STEP0_TYPES, emptyAnswer, grade, sampleAnswer } from '../src/learning/step0/grade.js';
import { SCENE_PRESETS, buildFrames } from '../src/learning/step0/scenes.js';
import { isOpen, nextProblemIndex } from '../src/learning/step0/progress.js';
import { STARTER_TOOLS } from '../src/learning/onboarding.js';

const byId = new Map(STEP0.map(problem => [problem.id, problem]));

test('Every step-0 problem has the common fields', () => {
  assert.equal(byId.size, STEP0.length, 'ids must be unique');
  for (const problem of STEP0) {
    for (const key of ['title', 'story', 'learned']) assert.ok(problem[key]?.trim(), problem.id + ' needs ' + key);
    assert.ok(STEP0_TYPES.includes(problem.type), problem.id + ' has an unknown type');
    assert.ok(SCENE_PRESETS.includes(problem.scene?.preset), problem.id + ' has an unknown 3D preset');
    assert.ok(CHAPTERS.some(chapter => chapter.id === problem.chapter), problem.id + ' has an unknown chapter');
    assert.ok(problem.hints?.length > 0, problem.id + ' needs at least one hint');
  }
});

test('Every step-0 problem has an answer that passes and starts unsolved', () => {
  for (const problem of STEP0) {
    const answer = sampleAnswer(problem);
    assert.ok(answer, problem.id + ' has no passing answer');
    assert.equal(grade(problem, answer).ok, true, problem.id);
    const start = grade(problem, emptyAnswer(problem));
    assert.equal(start.ok, false, problem.id + ' must not start solved');
    assert.ok(start.why, problem.id + ' needs a reason for the starting answer');
  }
});

test('Order rules accept every order that keeps the rules', () => {
  const noodle = byId.get('cup-noodle');
  assert.equal(grade(noodle, ['open', 'soup', 'water', 'wait', 'eat']).ok, true);
  assert.equal(grade(noodle, ['open', 'water', 'soup', 'wait', 'eat']).ok, true);
  const early = grade(noodle, ['water', 'open', 'soup', 'wait', 'eat']);
  assert.equal(early.ok, false);
  assert.equal(early.at, 0, 'pouring water before opening fails at the first card');
  assert.deepEqual(early.wrong, ['water']);
});

test('The line walk falls into the hole or misses the flag', () => {
  const walk = byId.get('bit-to-flag');
  assert.match(grade(walk, ['jump', 'step1', 'step2', 'flag']).why, /웅덩이/);
  assert.match(grade(walk, ['step1', 'step2', 'jump', 'flag']).why, /웅덩이/);
  assert.equal(grade(walk, ['step1', 'jump', 'step2', 'flag']).ok, true);
  assert.equal(grade(walk, ['step2', 'jump', 'step1', 'flag']).ok, true);
  assert.equal(grade(walk, ['step1', 'jump', 'flag', 'step2']).ok, false);
});

test('3D frames follow the answer and stop at a mistake', () => {
  for (const problem of STEP0) {
    const answer = sampleAnswer(problem);
    const frames = buildFrames(problem, answer, grade(problem, answer));
    assert.ok(frames.length > 1, problem.id);
    assert.equal(frames.at(-1).meta.celebrate, true, problem.id + ' celebrates a right answer');
    for (const frame of frames) {
      assert.ok(frame.say?.trim(), problem.id + ' frames need a sentence');
      assert.equal(new Set(frame.items.map(item => item.id)).size, frame.items.length, problem.id + ' item ids must be unique');
    }
  }
  const noodle = byId.get('cup-noodle');
  const wrong = ['water', 'open', 'soup', 'wait', 'eat'];
  const frames = buildFrames(noodle, wrong, grade(noodle, wrong));
  assert.equal(frames.length, 2, 'the robot stops at the first wrong card');
  assert.equal(frames.at(-1).meta.act, 'err');
});

test('Solving a problem opens the next one', () => {
  assert.equal(isOpen(0, [], 'beginner'), true);
  assert.equal(isOpen(1, [], 'beginner'), false);
  assert.equal(isOpen(1, [STEP0[0].id], 'beginner'), true);
  assert.equal(isOpen(3, [], 'familiar'), true);
  assert.equal(nextProblemIndex([STEP0[0].id], 'beginner'), 1);
  assert.equal(nextProblemIndex(STEP0.map(problem => problem.id), 'beginner'), STEP0.length - 1);
});

test('Rule answers use real options and bridges open starter tools', () => {
  for (const problem of STEP0) {
    if (problem.bridge) assert.ok(STARTER_TOOLS.some(item => item.problemId === problem.bridge.problemId), problem.id + ' bridges to a starter tool');
    if (problem.type !== 'rule') continue;
    assert.ok(problem.accept.length > 0, problem.id);
    for (const combo of problem.accept) {
      for (const [slot, option] of Object.entries(combo)) assert.ok(problem.data.slots[slot].options.some(item => item.id === option), `${problem.id} ${slot}=${option}`);
    }
    // 정답이 아닌 선택지마다 3D 재생이 끝까지 돌아가고 틀린 곳에서 멈춘다.
    for (const [slot, { options }] of Object.entries(problem.data.slots)) {
      for (const option of options) {
        const answer = { ...problem.accept[0], [slot]: option.id };
        const result = grade(problem, answer);
        const frames = buildFrames(problem, answer, result);
        assert.equal(frames.at(-1).meta.act === 'err', !result.ok, `${problem.id} ${slot}=${option.id} ends ${result.ok ? 'happy' : 'in error'}`);
      }
    }
  }
});

test('Both ways of writing the umbrella rule pass', () => {
  const umbrella = byId.get('umbrella');
  assert.equal(grade(umbrella, { cond: 'sunny', then: 'go', else: 'umb' }).ok, true);
  assert.equal(grade(umbrella, { cond: 'rain', then: 'go', else: 'umb' }).ok, false);
});

test('The running total accepts commas and explains the next addition', () => {
  const cart = byId.get('cart-total');
  assert.equal(grade(cart, { milk: '1,200', bread: '2000원', apple: '4500', gum: '5000' }).ok, true);
  const result = grade(cart, { milk: '1200', bread: '800', apple: '4500', gum: '5000' });
  assert.equal(result.ok, false);
  assert.match(result.why, /1200원에 800원/);
});

test('Selection picks must take the smallest one left', () => {
  const line = byId.get('line-up');
  const result = grade(line, ['b']);
  assert.equal(result.ok, false);
  assert.match(result.why, /작은 친구/);
  const frames = buildFrames(line, ['d', 'e'], grade(line, ['d', 'e']));
  assert.equal(frames.at(-1).meta.act, 'err');
});
