import { test } from 'node:test';
import assert from 'node:assert/strict';
import { quickSortCases, quickSortExamples, quickSortSource, quickSortStarter, traceQuickSort } from '../src/learning/implementation/quickSort.js';
import { gradeSubmission } from '../src/runtimes/judge.js';
import { runJava } from '../src/runtimes/java.js';

const model = `static int partition(int[] values, int lo, int hi) {
    int pivot = values[hi - 1];
    int boundary = lo;
    for (int i = lo; i < hi - 1; i++) {
        if (values[i] < pivot) {
            swap(values, boundary, i);
            boundary++;
        }
    }
    swap(values, boundary, hi - 1);
    return boundary;
}

static void quickSort(int[] values, int lo, int hi) {
    if (hi - lo < 2) return;
    int p = partition(values, lo, hi);
    quickSort(values, lo, p);
    quickSort(values, p + 1, hi);
}

static void swap(int[] values, int i, int j) {
    int saved = values[i];
    values[i] = values[j];
    values[j] = saved;
}
`;

test('quick sort frames preserve the partition boundary and exclude the fixed pivot from recursive ranges', () => {
  const values = quickSortExamples[2].values;
  const steps = traceQuickSort(values);
  const first = steps[0];
  assert.equal(first.values[first.scan], first.pivot);
  assert.equal(steps[1].boundary, first.boundary);
  const partitions = steps.filter(step => step.kind === 'partitioned');
  const root = partitions[0];
  assert.deepEqual([root.lo, root.boundary, root.hi], [0, 3, values.length]);
  assert.ok(partitions.slice(1).every(step => step.hi <= root.boundary || step.lo > root.boundary));
  for (const step of partitions) {
    assert.equal(step.values[step.boundary], step.pivot);
    assert.ok(step.values.slice(step.lo, step.boundary).every(value => value < step.pivot));
    assert.ok(step.values.slice(step.boundary + 1, step.hi).every(value => value >= step.pivot));
  }
  assert.deepEqual(values, [4, 7, 2, 6, 1, 5, 3, 4]);
  assert.deepEqual(steps.at(-1).values, [1, 2, 3, 4, 4, 5, 6, 7]);
});

test('ordered input takes more comparisons without counting self-swaps', () => {
  const [mixed, ordered] = quickSortExamples;
  assert.equal(traceQuickSort(mixed.values).at(-1).comparisons, 10);
  const worst = traceQuickSort(ordered.values).at(-1);
  assert.equal(worst.comparisons, 21);
  assert.equal(worst.swaps, 0);
  for (const input of [[], [2]]) {
    assert.deepEqual(traceQuickSort(input), [{ kind: 'done', values: input, comparisons: 0, swaps: 0 }]);
  }
});

test('Java grading checks the Lomuto boundary as well as recursive sorting', () => {
  const evaluate = source => gradeSubmission(runJava, quickSortSource(source), quickSortCases[0].input, quickSortCases).results;
  const results = evaluate(model);
  assert.ok(results.every(result => result.ok), JSON.stringify(results));
  assert.equal(evaluate(quickSortStarter)[1].ok, false);
  assert.equal(evaluate(model.replace('values[i] < pivot', 'values[i] <= pivot'))[0].ok, false);
  assert.equal(evaluate(model.replace('quickSort(values, p + 1, hi);', ''))[1].ok, false);
});
