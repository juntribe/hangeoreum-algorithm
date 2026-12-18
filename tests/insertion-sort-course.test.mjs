import { test } from 'node:test';
import assert from 'node:assert/strict';
import { insertionExamples, insertionSortCases, insertionSortSource, insertionSortStarter, traceInsertionSort } from '../src/learning/implementation/insertionSort.js';
import { gradeSubmission } from '../src/runtimes/judge.js';
import { runJava } from '../src/runtimes/java.js';
import { implementationHref, parseRoute } from '../src/routes.js';

const model = `
static void insertionSort(int[] values, int[] ids) {
    for (int i = 1; i < values.length; i++) {
        int value = values[i];
        int id = ids[i];
        int j = i;
        while (j > 0 && values[j - 1] > value) {
            values[j] = values[j - 1];
            ids[j] = ids[j - 1];
            j--;
        }
        values[j] = value;
        ids[j] = id;
    }
}
`;

test('the trace represents one empty slot while holding a card and leaves each inserted prefix sorted', () => {
  const steps = traceInsertionSort(insertionExamples[0].values);
  const comparison = steps.find(step => step.kind === 'compare' && step.left.value === step.held.value);
  assert.equal(comparison.move, false);
  for (const step of steps) {
    if (step.held) {
      assert.equal(step.cards[step.hole], null);
      assert.equal(step.cards.filter(card => card === null).length, 1);
      assert.ok(step.cards.every(card => card?.id !== step.held.id));
    }
    if (step.kind === 'place') {
      const prefix = step.cards.slice(0, step.sorted).map(card => card.value);
      assert.deepEqual(prefix, prefix.toSorted((a, b) => a - b));
    }
  }
  assert.deepEqual(steps.at(-1).cards.filter(card => card.value === 4).map(card => card.id), [0, 2]);
});

test('the displayed counters count value comparisons and shifts separately', () => {
  const results = insertionExamples.map(example => traceInsertionSort(example.values).at(-1));
  assert.deepEqual(results.map(({ comparisons, shifts }) => [comparisons, shifts]), [[7, 4], [4, 0], [10, 9]]);
  assert.equal(traceInsertionSort([9, 7, 5, 3, 1]).at(-1).shifts, 10);
  assert.equal(traceInsertionSort([]).at(-1).comparisons, 0);
});

test('the Java judge catches an unstable sort and IDs left behind during shifts', () => {
  const evaluate = source => gradeSubmission(runJava, insertionSortSource(source), insertionSortCases[0].input, insertionSortCases).results;
  const results = evaluate(model);
  assert.equal(results.every(result => result.ok), true, JSON.stringify(results));
  assert.equal(evaluate(insertionSortStarter)[0].ok, false);
  assert.equal(evaluate(model.replace('values[j - 1] > value', 'values[j - 1] >= value'))[0].ok, false);
  assert.equal(evaluate(model.replace('ids[j] = ids[j - 1];', ''))[0].ok, false);
});

test('insertion sort comparison and Java exercise have direct routes', () => {
  assert.deepEqual(parseRoute(implementationHref('insertion-sort')), { page: 'learn', sub: 'implementation', id: 'insertion-sort' });
  assert.deepEqual(parseRoute(implementationHref('insertion-sort', 'java')), { page: 'learn', sub: 'implementation', id: 'insertion-sort', view: 'java' });
});
