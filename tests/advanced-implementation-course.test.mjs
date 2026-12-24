import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advancedLessons, stackLesson } from '../src/learning/implementation/advancedLessons.js';
import { advancedSolutions as solutions } from '../src/learning/implementation/advancedSolutions.js';
import { gradeSubmission } from '../src/runtimes/judge.js';
import { runJava } from '../src/runtimes/java.js';
import { implementationHref, parseRoute } from '../src/routes.js';

for (const { id, demos, exercise } of [stackLesson, ...advancedLessons]) {
  test(`${id}: each demo has complete rows, a reachable quiz and valid route`, () => {
    assert.deepEqual(parseRoute(implementationHref(id, 'java')), { page: 'learn', sub: 'implementation', id, view: 'java' });
    for (const demo of demos) {
      assert.ok(demo.steps.length > 1);
      for (const step of demo.steps) {
        assert.ok(step.rows.every(row => row.length === demo.columns.length));
        if (step.quiz) assert.ok(step.quiz.choices.includes(step.quiz.answer));
      }
      assert.equal(demo.steps.at(-1).quiz, undefined);
    }
    assert.ok(demos.some(demo => demo.steps.some(step => step.quiz)));
  });

  test(`${id}: real Java grading accepts the complete solution and rejects the starter`, () => {
    const evaluate = methods => gradeSubmission(runJava, exercise.sourceOf(methods), exercise.cases[0].input, exercise.cases).results;
    const results = evaluate(solutions[id]);
    assert.ok(results.every(result => result.ok), JSON.stringify(results));
    assert.ok(evaluate(exercise.starter).some(result => !result.ok));
  });
}

test('graph traces show the same states and termination decisions as the Java examples', () => {
  const byId = Object.fromEntries(advancedLessons.map(lesson => [lesson.id, lesson.demos]));
  const final = (id, example = 0) => byId[id][example].steps.at(-1);
  assert.match(final('graph-traversal').status, /0 → 1 → 2 → 3 → 4 → 5/);
  assert.match(final('graph-traversal', 1).status, /0 → 1 → 3 → 4 → 5 → 2/);
  assert.match(final('topological-sort', 1).message, /순환/);
  assert.deepEqual(final('shortest-path').rows.map(row => row[2]), [0, 4, 2, 7, 8, '∞']);
  assert.match(final('minimum-spanning-tree').status, /비용 합 7/);
  assert.deepEqual(final('union-find').rows.filter(([node, parent]) => node === parent), [[0, 0, 6]]);
  assert.equal(final('dynamic-programming').rows.at(-1)[1], 8);
  assert.match(final('greedy').status, /B → C → D/);
});
