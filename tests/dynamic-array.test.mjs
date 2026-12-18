import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dynamicArrayCases, dynamicArraySource, dynamicArrayStarter, dynamicArraySteps } from '../src/learning/implementation/dynamicArray.js';
import { runJava } from '../src/runtimes/java.js';
import { gradeSubmission } from '../src/runtimes/judge.js';
import { implementationHref, parseRoute } from '../src/routes.js';

const model = `
static int[] data = new int[2];
static int size = 0;

static void add(int value) {
    if (size == data.length) {
        int[] larger = new int[data.length * 2];
        for (int i = 0; i < size; i++) {
            larger[i] = data[i];
        }
        data = larger;
    }
    data[size] = value;
    size++;
}

static int get(int index) {
    return data[index];
}
`;

test('dynamic array doubles only when full and counts each copied value', () => {
  assert.deepEqual(dynamicArraySteps.map(step => step.capacity), [2, 2, 2, 4, 4, 8, 8, 8, 8, 16]);
  assert.deepEqual(dynamicArraySteps.map(step => step.copied), [0, 0, 0, 2, 0, 4, 0, 0, 0, 8]);
  assert.equal(dynamicArraySteps.at(-1).totalCopies, 14);
  assert.deepEqual(dynamicArraySteps.at(-1).values.slice(0, 3), [7, -2, 0]);
});

test('the normal Java runner accepts a working implementation and rejects the starter', () => {
  const evaluate = source => gradeSubmission(runJava, dynamicArraySource(source), dynamicArrayCases[0].input, dynamicArrayCases).results;
  const results = evaluate(model);
  assert.equal(results.every(result => result.ok), true, JSON.stringify(results));
  assert.equal(evaluate(dynamicArrayStarter).some(result => result.ok), false);
  assert.equal(evaluate(model.replace('larger[i] = data[i];', 'larger[i] = 0;'))[1].ok, false);
  assert.equal(evaluate(model.replace('data.length * 2', 'data.length + 1'))[1].ok, false);
});

test('the simulation and Java exercise share a course with direct URLs', () => {
  assert.deepEqual(parseRoute(implementationHref()), { page: 'learn', sub: 'implementation', id: null });
  assert.deepEqual(parseRoute(implementationHref('java')), { page: 'learn', sub: 'implementation', id: 'java' });
});
