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

const imp = '../src/learning/implementation/';
const S = await import(imp + 'coreStructures.js');
const A = await import(imp + 'coreAlgorithms.js');
const L = await import(imp + 'coreSteps.js');
const { advancedLessons, stackLesson } = await import(imp + 'advancedLessons.js');
const array = await import(imp + 'dynamicArray.js');
const queue = await import(imp + 'circularQueue.js');
const list = await import(imp + 'linkedList.js');
const merge = await import(imp + 'mergeSort.js');
const quick = await import(imp + 'quickSort.js');
const heap = await import(imp + 'heap.js');
const bst = await import(imp + 'bst.js');
const hash = await import(imp + 'hashTable.js');

const java = (...codes) => codes.map(code => fullCode(code.java)).join('\n\n');
const swapHelper = `
static void swap(int[] a, int i, int j) {
    int saved = a[i];
    a[i] = a[j];
    a[j] = saved;
}`;
const findHelper = `
static int find(int[] parent, int x) {
    if (parent[x] != x) parent[x] = find(parent, parent[x]);
    return parent[x];
}`;
const exerciseOf = id => {
  const { exercise } = advancedLessons.find(lesson => lesson.id === id);
  return [exercise.sourceOf, exercise.cases];
};
const [memoSource, memoCases] = exerciseOf('dynamic-programming');
const hashCode = java(S.hashTableCore.has) + java(S.hashTableCore.add, S.hashTableCore.remove).replace(/static int bucketOf[\s\S]*?\n}\n/g, '');

// 화면에 보이는 Java 코드를 그대로 채점기에 넣는다. 화면에 없는 도우미(swap, find 등)만 덧붙인다.
const displayed = {
  '동적 배열': ['static int[] data = new int[2];\nstatic int size = 0;\nstatic int get(int i) { return data[i]; }\n' + java(S.dynamicArrayCore), array.dynamicArraySource, array.dynamicArrayCases],
  '스택': [java(S.stackCore), stackLesson.exercise.sourceOf, stackLesson.exercise.cases],
  '원형 큐': ['static int[] data = new int[4];\nstatic int front = 0;\nstatic int size = 0;\n' + java(S.circularQueueCore), queue.circularQueueSource, queue.circularQueueCases],
  '연결 리스트': [list.linkedListStarter.split('\n').slice(0, 3).join('\n') + '\n' + java(S.linkedListCore), list.linkedListSource, list.linkedListCases],
  '퀵 정렬': [java(S.quickSortCore) + swapHelper, quick.quickSortSource, quick.quickSortCases],
  '힙': [java(S.heapCore.push, S.heapCore.pop) + swapHelper, heap.heapSource, heap.heapCases],
  '이진 탐색 트리': [java(S.bstCore.find, S.bstCore.insert, S.bstCore.remove), bst.bstSource, bst.bstCases],
  '해시 테이블': [hashCode, hash.hashTableSource, hash.hashTableCases],
  '유니온 파인드': [java(A.unionFindCore), ...exerciseOf('union-find')],
  'BFS·DFS': [java(A.bfsCore, A.dfsCore) + '\nstatic String dfs(List<List<Integer>> graph, int start) { return visit(graph, start, new boolean[graph.size()]).trim(); }', ...exerciseOf('graph-traversal')],
  '위상 정렬': [java(A.topologicalCore), ...exerciseOf('topological-sort')],
  '최단 경로': [java(A.shortestPathCore), ...exerciseOf('shortest-path')],
  '최소 신장 트리': [java(A.spanningTreeCore) + findHelper, ...exerciseOf('minimum-spanning-tree')],
  '백트래킹': [java(A.backtrackingCore) + '\nstatic int countQueens(int n) { return search(0, new int[n]); }', ...exerciseOf('backtracking')],
  '동적 계획법': [java(A.dynamicProgrammingCore) + '\nstatic int waysMemo(int n) { return waysTable(n); }', memoSource, memoCases],
};

for (const [name, [source, sourceOf, cases]] of Object.entries(displayed)) {
  test(`${name}: the displayed Java code passes the exercise judge`, () => {
    const { results } = gradeSubmission(runJava, sourceOf(source), cases[0].input, cases);
    assert.ok(results.every(result => result.ok), JSON.stringify(results));
  });
}

test('병합 정렬: the displayed Java code orders the values', () => {
  const source = 'static void mergeSort(int[] values, int[] ids) { sort(values, new int[values.length], 0, values.length); }\n' + java(S.mergeSortCore);
  const { results } = gradeSubmission(runJava, merge.mergeSortSource(source), merge.mergeSortCases[0].input, merge.mergeSortCases);
  const values = text => text.replace(/:\d+/g, '').trim();
  for (const [i, result] of results.entries()) assert.equal(values(result.out), values(merge.mergeSortCases[i].expected));
});

test('그리디: the displayed selection loop is correct once the intervals are sorted by end', () => {
  // 사이트의 Java 실행기는 람다를 지원하지 않아 정렬 두 줄만 빼고, 정렬된 입력으로 확인한다.
  const source = java(A.greedyCore).replace(/ {4}Arrays\.sort[\s\S]*?\)\);\n/, '');
  assert.doesNotMatch(source, /->/);
  const [sourceOf] = exerciseOf('greedy');
  const cases = [{ label: '정렬된 입력', input: '4\n1 2\n2 3\n3 4\n0 5', expected: '3' }, { label: '없음', input: '0', expected: '0' }];
  const { results } = gradeSubmission(runJava, sourceOf(source), cases[0].input, cases);
  assert.ok(results.every(result => result.ok), JSON.stringify(results));
});

const { heapCore, bstCore, hashTableCore, ...flat } = S;
const everyCore = [...Object.values(flat), ...Object.values(A), ...[heapCore, bstCore, hashTableCore].flatMap(group => Object.values(group))];

test('every core covers something in both languages and hides it until opened', () => {
  for (const code of everyCore) {
    for (const lang of ['java', 'py']) {
      assert.match(shown(code[lang], []), /▢▢▢/);
      assert.equal(shown(code[lang], [1, 2]), fullCode(code[lang]));
      assert.doesNotMatch(fullCode(code[lang]), /[⟦⟧▢]/);
    }
  }
});

test('every highlighted name exists in the code shown for that step', () => {
  const check = (code, { now, before = [] }, label) => {
    for (const lang of ['java', 'py']) {
      for (const at of [...now, ...before]) assert.ok(at && code[lang].some(line => line.at === at) || (lang === 'py' && at === 'return'), `${label} ${lang} ${at}`);
    }
  };
  for (const step of array.dynamicArraySteps) for (const waiting of [true, false]) check(S.dynamicArrayCore, L.dynamicArrayLines(step, waiting), 'array');
  for (const step of queue.circularQueueSteps) check(S.circularQueueCore, L.circularQueueLines(step), 'queue');
  for (const step of list.linkedListSteps) check(S.linkedListCore, step, 'list');
  for (const values of [[4, 7, 4, 2, 9], [1]]) for (const step of merge.traceMergeSort(values)) check(S.mergeSortCore, L.mergeSortLines(step), 'merge');
  quick.traceQuickSort([1, 5, 3, 6, 2, 7, 4]).forEach((step, i, all) => check(S.quickSortCore, L.quickSortLines(step, all[i - 1]), 'quick'));
  for (const example of heap.heapExamples) {
    const steps = heap.heapLessonSteps(example);
    for (const step of steps) check(heapCore[example.op], L.heapLines(step, false), 'heap');
    assert.ok(steps.slice(1).every(step => L.heapLines(step, false).now.length), example.id);
  }
  for (const example of bst.bstExamples) for (const step of bst.traceBst(example)) for (const waiting of [true, false]) check(bstCore[example.op], L.bstLines(step, example.op, waiting), 'bst');
  for (const example of hash.hashTableExamples) for (const step of hash.traceHashTable(example).frames) check(hashTableCore[example.op], L.hashTableLines(step, example.op), 'hash');
  for (const { id, demos } of [stackLesson, ...advancedLessons]) for (const demo of demos) for (const step of demo.steps) check(demo.code, step, id);
});

test('an unanswered quiz does not highlight the branch that gives its answer away', () => {
  const [find] = bst.traceBst(bst.bstExamples[0]);
  assert.deepEqual(L.bstLines(find, 'find', true).now, ['compare']);
  assert.deepEqual(L.bstLines(find, 'find', false).now, ['compare', 'right']);
  const parent = heap.heapLessonSteps(heap.heapExamples[0]).find(step => step.comparison);
  assert.deepEqual(L.heapLines(parent, true).now, ['pick']);
});
