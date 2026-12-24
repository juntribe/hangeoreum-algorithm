import { test } from 'node:test';
import assert from 'node:assert/strict';
import { heapCases, heapExamples, heapLessonSteps, heapSolution as model, heapSource, heapStarter } from '../src/learning/implementation/heap.js';
import { gradeSubmission } from '../src/runtimes/judge.js';
import { runJava } from '../src/runtimes/java.js';

test('heap insertion traces the array index and its parent over two levels without mutating the example', () => {
  const [example] = heapExamples;
  const steps = heapLessonSteps(example);
  const compared = steps.filter(step => step.comparison).map(step => [
    step.comparison.current, step.comparison.chosen, step.comparisons,
  ]);
  assert.deepEqual(compared, [[6, 2, 0], [2, 0, 1]]);
  assert.deepEqual(steps.at(-1).state, [1, 5, 2, 8, 9, 7, 3]);
  assert.equal(steps.at(-1).comparisons, 2);
  assert.deepEqual(example.state, [2, 5, 3, 8, 9, 7]);
});

test('heap removal chooses the smaller child, counts a lone child once and breaks ties to the left', () => {
  const removal = heapLessonSteps(heapExamples[1]);
  const choices = removal.filter(step => step.comparison).map(step => step.comparison);
  assert.deepEqual(choices, [
    { current: 0, candidates: [1, 2], chosen: 2 },
    { current: 2, candidates: [5], chosen: 5 },
  ]);
  assert.deepEqual(removal.at(-1).state, [3, 5, 7, 8, 9, 10]);
  assert.equal(removal.at(-1).comparisons, 3);
  const tie = heapLessonSteps(heapExamples[2]).find(step => step.comparison);
  assert.equal(tie.state[1], tie.state[2]);
  assert.equal(tie.comparison.chosen, 1);
});

test('Java grading accepts interleaved operations and catches picking the wrong child or corrupting the heap mid-stream', () => {
  const evaluate = source => gradeSubmission(runJava, heapSource(source), heapCases[0].input, heapCases).results;
  const results = evaluate(model);
  assert.ok(results.every(result => result.ok), JSON.stringify(results));
  assert.ok(evaluate(heapStarter).every(result => !result.ok));
  assert.equal(evaluate(model.replace('heap[right] < heap[left]', 'heap[right] > heap[left]'))[0].ok, false);
  assert.equal(evaluate(model.replace('swap(heap, p, i);', ''))[1].ok, false);
  assert.equal(evaluate(model.replace('2 * i + 1 < remaining', '2 * i + 2 < remaining'))[2].ok, false);
});
