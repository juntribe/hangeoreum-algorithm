import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as wait } from 'node:timers/promises';
import { problems } from '../src/problems.js';
import { indexProblemId } from '../src/learning/cs/dbIndex.js';
import { eventLoopExamples } from '../src/learning/cs/eventLoop.js';
import { cacheExamples, cacheProblemId, evictionQuestions, simulateEviction } from '../src/learning/cs/lruCache.js';
import { csHref, parseRoute } from '../src/routes.js';

const [favorite, loop] = cacheExamples;
const hits = (requests, size, policy) => simulateEviction(requests, size, policy).at(-1).hits;

test('LRU keeps a reused item that FIFO evicts', () => {
  const fifo = simulateEviction(favorite.requests, 3, 'fifo');
  const lru = simulateEviction(favorite.requests, 3, 'lru');
  assert.equal(fifo[4].evicted, 'A');
  assert.equal(lru[4].evicted, 'B');
  assert.deepEqual(lru[4].cache, ['C', 'A', 'D']);
  assert.ok(lru.at(-1).hits > fifo.at(-1).hits);
});

test('Cycling through more items than fit never hits, and one more slot fixes it', () => {
  assert.equal(hits(loop.requests, 3, 'lru'), 0);
  assert.equal(hits(loop.requests, 4, 'lru'), 4);
});

test('Eviction questions are asked only when the LRU cache is full', () => {
  for (const { requests } of cacheExamples) for (const size of [2, 3, 4]) {
    const fifo = simulateEviction(requests, size, 'fifo');
    const lru = simulateEviction(requests, size, 'lru');
    for (const index of evictionQuestions(fifo, lru)) {
      assert.equal(lru[index].before.length, size);
      assert.ok(lru[index].before.includes(lru[index].evicted));
    }
  }
});

for (const example of eventLoopExamples) {
  test('The event loop model matches real JavaScript: ' + example.id, async () => {
    const real = [];
    new Function('console', example.code.join('\n'))({ log: text => real.push(text) });
    await wait(30);
    const steps = example.trace();
    const last = steps.at(-1);
    assert.deepEqual(last.output, real);
    assert.deepEqual([last.stack, last.microtasks, last.tasks], [[], [], []]);
    assert.equal(steps.filter(step => step.question).length, 1);
    steps.forEach((step, i) => {
      assert.ok(example.code[step.line - 1], 'line ' + step.line);
      if (!step.question) return;
      const next = steps.slice(i).find(later => later.output.length > step.output.length);
      assert.equal(step.question.answer, next.output.at(-1));
    });
  });
}

test('New lab topics have routes and their practice problems exist', () => {
  for (const id of ['lru-cache', 'event-loop']) assert.deepEqual(parseRoute(csHref(id)), { page: 'learn', sub: 'cs', id });
  for (const id of [cacheProblemId, indexProblemId]) assert.ok(problems.some(problem => problem.id === id), id);
});
