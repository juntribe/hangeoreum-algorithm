import { test } from 'node:test';
import assert from 'node:assert/strict';
import { binarySearchCore, fullCode, insertionCore, visibleParts } from '../src/learning/implementation/coreCode.js';
import { binarySearchCases, binarySearchSource } from '../src/learning/implementation/binarySearch.js';
import { insertionSortCases, insertionSortSource, traceInsertionSort } from '../src/learning/implementation/insertionSort.js';
import { gradeSubmission } from '../src/runtimes/judge.js';
import { runJava } from '../src/runtimes/java.js';

const shown = (lines, open) => lines.map(line => visibleParts(line, open).map(part => part.text).join('')).join('\n');

test('the displayed Java binary search passes the exercise judge', () => {
  const source = fullCode(binarySearchCore.lower.java) + '\n' + fullCode(binarySearchCore.upper.java);
  const { results } = gradeSubmission(runJava, binarySearchSource(source), binarySearchCases[0].input, binarySearchCases);
  assert.equal(results.every(result => result.ok), true, JSON.stringify(results));
});

test('the displayed Java insertion sort orders the values', () => {
  const source = `static void insertionSort(int[] values, int[] ids) {\n${fullCode(insertionCore.java)}\n}`;
  const { results } = gradeSubmission(runJava, insertionSortSource(source), insertionSortCases[0].input, insertionSortCases);
  const values = text => text.trim().split('\n').map(row => row.split(' ').map(card => card.split(':')[0]).join(' '));
  for (const [i, result] of results.entries()) assert.deepEqual(values(result.out), values(insertionSortCases[i].expected));
});

test('quiz answers stay covered until their gap is opened', () => {
  for (const lang of ['java', 'py']) {
    const closed = shown(insertionCore[lang], []);
    assert.doesNotMatch(closed, /values\[hole - 1\] > held/);
    assert.match(closed, /(&&|and) ▢▢▢[):]/);
    assert.match(shown(insertionCore[lang], [1]), /values\[hole - 1\] ▢▢▢ held/);
    assert.equal(shown(insertionCore[lang], [1, 2]), fullCode(insertionCore[lang]));
    for (const mode of ['lower', 'upper']) {
      assert.doesNotMatch(shown(binarySearchCore[mode][lang], []), /hi = mid|lo = mid \+ 1/);
      assert.equal(shown(binarySearchCore[mode][lang], [1]), fullCode(binarySearchCore[mode][lang]));
    }
  }
});

test('every step has a line to highlight in both languages', () => {
  const kinds = new Set(traceInsertionSort([4, 7, 4, 2]).map(step => (step.kind === 'start' ? 'outer' : step.kind)));
  for (const lang of ['java', 'py']) {
    for (const kind of kinds) assert.ok(insertionCore[lang].some(line => line.at === kind), `${lang} ${kind}`);
    for (const at of ['mid', 'compare', 'hi', 'lo', 'return']) {
      assert.ok(binarySearchCore.lower[lang].some(line => line.at === at), `${lang} ${at}`);
    }
  }
});
