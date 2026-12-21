import { test } from 'node:test';
import assert from 'node:assert/strict';
import { insertionExamples } from '../src/learning/implementation/insertionSort.js';
import { mergeSortCases, mergeSortSource, mergeSortStarter, traceMergeSort } from '../src/learning/implementation/mergeSort.js';
import { gradeSubmission } from '../src/runtimes/judge.js';
import { runJava } from '../src/runtimes/java.js';
import { implementationHref, parseRoute } from '../src/routes.js';

const model = `
static void mergeSort(int[] values, int[] ids) {
    int[] buffer = new int[values.length];
    int[] bufferIds = new int[ids.length];
    sort(values, ids, buffer, bufferIds, 0, values.length);
}

static void sort(int[] values, int[] ids, int[] buffer, int[] bufferIds, int lo, int hi) {
    if (hi - lo < 2) return;
    int mid = lo + (hi - lo) / 2;
    sort(values, ids, buffer, bufferIds, lo, mid);
    sort(values, ids, buffer, bufferIds, mid, hi);
    int i = lo;
    int j = mid;
    for (int k = lo; k < hi; k++) {
        int take;
        if (j == hi || (i < mid && values[i] <= values[j])) {
            take = i;
            i++;
        } else {
            take = j;
            j++;
        }
        buffer[k] = values[take];
        bufferIds[k] = ids[take];
    }
    for (int k = lo; k < hi; k++) {
        values[k] = buffer[k];
        ids[k] = bufferIds[k];
    }
}
`;

test('merge traces split an odd range and pick the earlier card on a tie across halves', () => {
  const steps = traceMergeSort(insertionExamples[0].values);
  const root = steps[0];
  assert.deepEqual([root.start, root.middle, root.end], [0, 2, 5]);
  const split = steps.findIndex(step => step.tie);
  assert.equal(steps[split].left[0].value, steps[split].right[0].value);
  assert.equal(steps[split + 1].picked.side, 'left');
  assert.deepEqual(steps.at(-1).output.map(card => card.id), [3, 0, 2, 1, 4]);
});

test('merge counts exclude comparisons while draining a side and count each buffer write once', () => {
  const results = insertionExamples.map(example => traceMergeSort(example.values).at(-1));
  assert.deepEqual(results.map(({ comparisons, bufferWrites }) => [comparisons, bufferWrites]), [[8, 12], [5, 12], [7, 12]]);
  assert.deepEqual(traceMergeSort([])[0].output, []);
  assert.equal(traceMergeSort([7])[0].bufferWrites, 0);
});

test('browser Java grading accepts stable merging and rejects choosing the right card on ties', () => {
  const evaluate = source => gradeSubmission(runJava, mergeSortSource(source), mergeSortCases[0].input, mergeSortCases).results;
  const results = evaluate(model);
  assert.equal(results.every(result => result.ok), true, JSON.stringify(results));
  assert.equal(evaluate(mergeSortStarter)[0].ok, false);
  assert.equal(evaluate(model.replace('values[i] <= values[j]', 'values[i] < values[j]'))[0].ok, false);
  assert.equal(evaluate(model.replace('values[k] = buffer[k];', ''))[1].ok, false);
});

test('merge sort practice and code have direct routes alongside insertion sort', () => {
  assert.deepEqual(parseRoute(implementationHref('merge-sort')), { page: 'learn', sub: 'implementation', id: 'merge-sort' });
  assert.deepEqual(parseRoute(implementationHref('merge-sort', 'java')), { page: 'learn', sub: 'implementation', id: 'merge-sort', view: 'java' });
  assert.deepEqual(parseRoute(implementationHref('insertion-sort', 'java')), { page: 'learn', sub: 'implementation', id: 'insertion-sort', view: 'java' });
});
