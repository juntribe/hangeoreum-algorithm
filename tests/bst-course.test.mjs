import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bstCases, bstExamples, bstNodes, bstSolution as model, bstSource, bstStarter, traceBst } from '../src/learning/implementation/bst.js';
import { gradeSubmission } from '../src/runtimes/judge.js';
import { runJava } from '../src/runtimes/java.js';

const orderedKeys = root => bstNodes(root).map(({ node }) => node.value);

test('the same keys form search paths of length three and seven depending on insertion order', () => {
  const [balanced, skewed] = bstExamples;
  const balancedEnd = traceBst(balanced).at(-1);
  const skewedEnd = traceBst(skewed).at(-1);
  assert.deepEqual(orderedKeys(balancedEnd.root), orderedKeys(skewedEnd.root));
  assert.deepEqual(balancedEnd.path, [50, 70, 80]);
  assert.deepEqual(skewedEnd.path, [20, 30, 40, 50, 60, 70, 80]);
  assert.equal(traceBst({ ...balanced, key: 90 }).at(-1).found, false);
});

test('insertion connects the last empty link and ignores duplicates', () => {
  const example = bstExamples[2];
  const steps = traceBst(example);
  assert.equal(steps.at(-2).active, 60);
  assert.equal(steps.at(-2).direction, 'right');
  assert.equal(steps.at(-2).root.right.left.right, null);
  assert.equal(steps.at(-1).root.right.left.right.value, 65);
  const duplicate = traceBst({ ...example, key: 60 }).at(-1);
  assert.equal(duplicate.found, true);
  assert.deepEqual(orderedKeys(duplicate.root), [20, 30, 40, 50, 60, 70, 80]);
});

test('two-child deletion promotes the right minimum without losing its right child or altering earlier frames', () => {
  const example = bstExamples[3];
  const steps = traceBst(example);
  const lastSuccessor = steps.at(-2);
  assert.deepEqual(lastSuccessor.successorPath, [70, 60]);
  assert.equal(lastSuccessor.right, 65);
  const end = steps.at(-1).root;
  assert.equal(end.value, 60);
  assert.equal(end.right.left.value, 65);
  assert.deepEqual(orderedKeys(end), [20, 30, 40, 60, 65, 70, 80]);
  assert.equal(steps[0].root.right.left.value, 60);

  assert.equal(traceBst({ ...example, keys: [50], key: 50 }).at(-1).root, null);
  assert.equal(traceBst({ ...example, keys: [50, 30], key: 50 }).at(-1).root.value, 30);
});

test('Java grading checks child links, zero as a key, and the successor subtree', () => {
  const evaluate = source => gradeSubmission(runJava, bstSource(source), bstCases[0].input, bstCases).results;
  const results = evaluate(model);
  assert.ok(results.every(result => result.ok), JSON.stringify(results));
  assert.ok(evaluate(bstStarter).every(result => !result.ok));
  assert.equal(evaluate(model.replace('right[node] = insert(right[node], key);', 'insert(right[node], key);'))[0].ok, false);
  assert.equal(evaluate(model.replace('if (left[node] == 0) return right[node];', 'if (left[node] == 0) return 0;'))[2].ok, false);
});
