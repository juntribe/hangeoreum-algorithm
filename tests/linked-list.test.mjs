import { test } from 'node:test';
import assert from 'node:assert/strict';
import { linkedListCases, linkedListSource, linkedListStarter, linkedListSteps } from '../src/learning/implementation/linkedList.js';
import { gradeSubmission } from '../src/runtimes/judge.js';
import { runJava } from '../src/runtimes/java.js';
import { implementationHref, parseRoute } from '../src/routes.js';

const model = `
static int head = 0;
static int[] values = {14, 6, 18, 11, 9, -5};
static int[] next = {2, -1, 4, -1, -1, -1};

static void insertAfter(int anchor, int node) {
    next[node] = next[anchor];
    next[anchor] = node;
}

static Integer removeAfter(int anchor) {
    int target = next[anchor];
    if (target == -1) return null;
    next[anchor] = next[target];
    return values[target];
}
`;

test('insertion links the new node to the existing successor before updating the anchor', () => {
  const detached = linkedListSteps.findIndex(step => step.detached === 1);
  assert.deepEqual(linkedListSteps[detached].order, [0, 2, 4]);
  assert.equal(linkedListSteps[detached].next[1], 2);
  assert.deepEqual(linkedListSteps[detached + 1].order, [0, 1, 2, 4]);
  assert.equal(linkedListSteps[detached + 1].next[0], 1);
  assert.deepEqual(linkedListSteps[detached + 1].shifted, [2, 4]);
});

test('removal bypasses its target and both representations preserve the same sequence', () => {
  const removal = linkedListSteps.findIndex(step => step.question?.answer === 4);
  assert.deepEqual(linkedListSteps[removal].order, [0, 1, 2, 4]);
  assert.deepEqual(linkedListSteps[removal + 1].order, [0, 1, 4]);
  assert.equal(linkedListSteps[removal + 1].next[1], 4);
  assert.ok(linkedListSteps.every(step => step.order.join() === step.array.join()));
  assert.equal(linkedListSteps.at(-1).totalMoves, 3);
});

test('the Java judge checks middle links, tail removal and reuse of detached nodes', () => {
  const evaluate = source => gradeSubmission(runJava, linkedListSource(source), linkedListCases[0].input, linkedListCases).results;
  const results = evaluate(model);
  assert.equal(results.every(result => result.ok), true, JSON.stringify(results));
  assert.equal(evaluate(linkedListStarter).every(result => !result.ok), true);
  assert.equal(evaluate(model.replace('next[node] = next[anchor];\n    next[anchor] = node;', 'next[anchor] = node;\n    next[node] = next[anchor];'))[0].ok, false);
});

test('both linked list views have direct routes', () => {
  assert.deepEqual(parseRoute(implementationHref('linked-list')), { page: 'learn', sub: 'implementation', id: 'linked-list' });
  assert.deepEqual(parseRoute(implementationHref('linked-list', 'java')), { page: 'learn', sub: 'implementation', id: 'linked-list', view: 'java' });
});
