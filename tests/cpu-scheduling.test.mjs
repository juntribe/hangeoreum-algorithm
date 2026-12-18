import { test } from 'node:test';
import assert from 'node:assert/strict';
import { schedulingExamples, schedulingProblemId, schedulingQuestion, simulateScheduling } from '../src/learning/cs/cpuScheduling.js';
import { csHref, parseRoute } from '../src/routes.js';
import { problems } from '../src/problems.js';

const [shortJobs, idle] = schedulingExamples;

test('FCFS runs started jobs to completion in arrival order', () => {
  const result = simulateScheduling(shortJobs.jobs);
  assert.deepEqual(result.intervals, ['A', 'A', 'A', 'A', 'A', 'A', 'B', 'B', 'C']);
  assert.deepEqual(result.processes.map(({ firstStart, finish }) => [firstStart, finish]), [[0, 6], [6, 8], [8, 9]]);
  assert.deepEqual(result.frames[2].ready, [{ id: 'B', remaining: 2 }, { id: 'C', remaining: 1 }]);
});

test('round robin admits new arrivals before putting an unfinished job at the back', () => {
  const result = simulateScheduling(shortJobs.jobs, 2);
  assert.deepEqual(result.intervals, ['A', 'A', 'B', 'B', 'C', 'A', 'A', 'A', 'A']);
  assert.deepEqual(result.frames[2].ready.map(job => job.id), ['B', 'C', 'A']);
  assert.deepEqual(result.processes.map(({ firstStart, finish }) => [firstStart, finish]), [[0, 9], [2, 4], [4, 5]]);
  assert.deepEqual(schedulingQuestion(result), { time: 2, options: ['A', 'B', 'C'], answer: 'B' });
});

test('CPU stays idle before arrival and each quantum preserves the total work', () => {
  for (const quantum of [1, 2, 3, 4, Infinity]) {
    const { intervals, processes, frames } = simulateScheduling(idle.jobs, quantum);
    assert.equal(intervals[0], null);
    assert.equal(intervals.length, 8);
    assert.equal(frames.length, intervals.length + 1);
    assert.equal(frames.at(-1).running, null);
    assert.deepEqual(frames.at(-1).ready, []);
    for (const job of processes) {
      assert.equal(intervals.filter(id => id === job.id).length, job.duration);
      assert.ok(job.firstStart >= job.arrival);
    }
  }
});

test('the scheduling lesson and the related problem have valid routes', () => {
  assert.deepEqual(parseRoute(csHref('cpu-scheduling')), { page: 'learn', sub: 'cs', id: 'cpu-scheduling' });
  assert.ok(problems.some(problem => problem.id === schedulingProblemId));
});
