import { test } from 'node:test';
import assert from 'node:assert/strict';
import { binarySearchCases, binarySearchSource, binarySearchStarter, boundaries, boundaryExamples, linearComparisons, traceBoundary } from '../src/learning/implementation/binarySearch.js';
import { gradeSubmission } from '../src/runtimes/judge.js';
import { runJava } from '../src/runtimes/java.js';
import { implementationHref, parseRoute } from '../src/routes.js';

const model = `
static int lowerBound(int[] a, int target) {
    int lo = 0;
    int hi = a.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] >= target) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}

static int upperBound(int[] a, int target) {
    int lo = 0;
    int hi = a.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] > target) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}
`;

test('an equal midpoint narrows lower and upper boundaries in opposite directions', () => {
  const { values, target } = boundaryExamples[0];
  const lower = traceBoundary(values, target, 'lower');
  const upper = traceBoundary(values, target, 'upper');
  assert.equal(lower[0].mid, 3);
  assert.equal(lower[0].move, 'hi');
  assert.equal(lower[1].hi, 3);
  assert.equal(upper[0].move, 'lo');
  assert.equal(upper[1].lo, 4);
  assert.equal(lower.at(-1).lo, 1);
  assert.equal(upper.at(-1).lo, 4);
});

test('each comparison keeps the answer within the bounds and halves the unchecked range', () => {
  for (const { values, target } of boundaryExamples) {
    for (const [mode, boundary] of Object.entries(boundaries)) {
      const frames = traceBoundary(values, target, mode);
      const found = values.findIndex(value => boundary.accepts(value, target));
      const expected = found === -1 ? values.length : found;
      assert.equal(frames.at(-1).lo, expected);
      assert.equal(linearComparisons(values, target, mode), found === -1 ? values.length : found + 1);
      for (let i = 0; i < frames.length - 1; i++) {
        const frame = frames[i];
        const next = frames[i + 1];
        assert.ok(frame.lo <= frame.mid && frame.mid < frame.hi && frame.mid < values.length);
        assert.ok(next.lo <= expected && expected <= next.hi);
        assert.ok(next.hi - next.lo <= Math.floor((frame.hi - frame.lo) / 2));
      }
    }
  }
});

test('the Java judge checks equality, gaps, both ends and empty arrays', () => {
  const evaluate = source => gradeSubmission(runJava, binarySearchSource(source), binarySearchCases[0].input, binarySearchCases).results;
  const results = evaluate(model);
  assert.equal(results.every(result => result.ok), true, JSON.stringify(results));
  assert.equal(evaluate(binarySearchStarter).every(result => !result.ok), true);
  assert.equal(evaluate(model.replace('if (a[mid] >= target)', 'if (a[mid] > target)'))[0].ok, false);
});

test('both binary search views are addressable from the implementation course', () => {
  assert.deepEqual(parseRoute(implementationHref('binary-search')), { page: 'learn', sub: 'implementation', id: 'binary-search' });
  assert.deepEqual(parseRoute(implementationHref('binary-search', 'java')), { page: 'learn', sub: 'implementation', id: 'binary-search', view: 'java' });
});
