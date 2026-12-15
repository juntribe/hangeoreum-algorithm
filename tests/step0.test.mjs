import assert from 'node:assert/strict';
import test from 'node:test';
import { CHAPTERS, STEP0 } from '../src/learning/step0/problems.js';
import { STEP0_TYPES, emptyAnswer, grade, sampleAnswer } from '../src/learning/step0/grade.js';
import { SCENE_PRESETS, buildFrames } from '../src/learning/step0/scenes.js';
import { isOpen, nextProblemIndex } from '../src/learning/step0/progress.js';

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
