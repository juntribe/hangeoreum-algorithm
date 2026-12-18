import { test } from 'node:test';
import assert from 'node:assert/strict';
import { circularQueueCases, circularQueueSource, circularQueueStarter, circularQueueSteps } from '../src/learning/implementation/circularQueue.js';
import { gradeSubmission } from '../src/runtimes/judge.js';
import { runJava } from '../src/runtimes/java.js';
import { implementationHref, parseRoute } from '../src/routes.js';

const model = `
static int[] data = new int[4];
static int front = 0;
static int size = 0;

static boolean enqueue(int value) {
    if (size == data.length) return false;
    data[(front + size) % data.length] = value;
    size++;
    return true;
}

static Integer dequeue() {
    if (size == 0) return null;
    int value = data[front];
    front = (front + 1) % data.length;
    size--;
    return value;
}
`;

test('both queues keep FIFO order even when the ring wraps across the ends', () => {
  for (const step of circularQueueSteps) {
    const order = Array.from({ length: step.size }, (_, i) => step.ring[(step.front + i) % step.ring.length]);
    assert.deepEqual(order, step.linear.slice(0, step.size));
  }
  const wrap = circularQueueSteps.find(step => step.result?.value === 8 && step.result.kind === 'added');
  assert.equal(wrap.front, 2);
  assert.equal(wrap.changed, 0);
  assert.deepEqual(wrap.ring, [8, null, -3, 5]);
  assert.equal(circularQueueSteps.at(-1).totalMoves, 11);
});

test('a full or empty operation preserves the queue and its counters', () => {
  for (const kind of ['full', 'empty']) {
    const index = circularQueueSteps.findIndex(step => step.result?.kind === kind);
    const previous = circularQueueSteps[index - 1];
    const after = circularQueueSteps[index];
    assert.deepEqual(after.ring, previous.ring);
    assert.equal(after.front, previous.front);
    assert.equal(after.size, previous.size);
    assert.equal(after.totalMoves, previous.totalMoves);
  }
  assert.deepEqual(circularQueueSteps.flatMap(step => step.result?.kind === 'removed' ? [step.result.value] : []), [7, 0, -3, 5, 8, 11]);
});

test('the Java judge checks wraparound, FIFO, and full and empty cases', () => {
  const evaluate = source => gradeSubmission(runJava, circularQueueSource(source), circularQueueCases[0].input, circularQueueCases).results;
  const results = evaluate(model);
  assert.equal(results.every(result => result.ok), true, JSON.stringify(results));
  assert.equal(evaluate(circularQueueStarter).every(result => !result.ok), true);
  assert.equal(evaluate(model.replace('(front + size) % data.length', 'front + size'))[1].ok, false);
});

test('both circular queue views have direct links alongside the existing array exercise', () => {
  assert.deepEqual(parseRoute(implementationHref('circular-queue')), { page: 'learn', sub: 'implementation', id: 'circular-queue' });
  assert.deepEqual(parseRoute(implementationHref('circular-queue', 'java')), { page: 'learn', sub: 'implementation', id: 'circular-queue', view: 'java' });
  assert.deepEqual(parseRoute(implementationHref('java')), { page: 'learn', sub: 'implementation', id: 'java' });
});
