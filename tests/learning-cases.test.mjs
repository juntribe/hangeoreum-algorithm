import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { loadPyodide } from 'pyodide';
import { problems, javaSolutions, pythonSolutions } from '../src/problems.js';
import { courseGroups, courseReferences, originalProblemURL } from '../src/curriculum/inflearn-course.js';
import { extraCases, problemCases } from '../src/learning/cases.js';
import { runJava } from '../src/runtimes/java.js';
import { gradeSubmission, normalizeOutput } from '../src/runtimes/judge.js';

const python = await loadPyodide();
python.runPython(await readFile(new URL('../src/runtimes/harness.py', import.meta.url), 'utf8'));
const runPython = python.globals.get('run');

for (const problem of problems) {
  test(problem.title, () => {
    const extra = extraCases(problem.id);
    assert.ok(extra.length > 0, 'Add a boundary case for this lesson');
    for (const entry of extra) {
      assert.ok(!problem.ex.some(([input]) => input.trim() === entry.input.trim()), 'Boundary input duplicates an example');
    }

    const pythonCode = pythonSolutions[problem.id] ?? problem.code.join('\n') + '\n';
    const javaCode = javaSolutions[problem.id];
    assert.ok(javaCode, 'Missing Java reference solution');
    for (const { input, expected, label, aligned } of problemCases(problem)) {
      const stdin = input + '\n';
      const want = normalizeOutput(expected, aligned);
      const py = JSON.parse(runPython(pythonCode, stdin));
      const java = runJava(javaCode, stdin);
      const steps = problem.steps(problem.parse(input));
      const note = label + ' · ' + JSON.stringify(input);
      assert.deepEqual(py.err, null, 'Python error · ' + note);
      assert.deepEqual(java.err, null, 'Java error · ' + note);
      assert.equal(normalizeOutput(py.out, aligned), want, 'Python output · ' + note);
      assert.equal(normalizeOutput(java.out, aligned), want, 'Java output · ' + note);
      assert.ok(steps.length > 0, 'Missing walkthrough · ' + note);
      assert.equal(normalizeOutput(steps.at(-1).out ?? '', aligned), want, 'Walkthrough output · ' + note);
    }
  });
}

test('The grader includes boundary cases and reuses the selected input replay', () => {
  const problem = problems.find(item => item.id === 'add-two');
  const cases = problemCases(problem);
  let calls = 0;
  const run = (_, input) => {
    calls++;
    return { out: input.trim() === cases[0].input ? cases[0].expected : '7', err: null, snaps: [{}] };
  };
  const result = gradeSubmission(run, '', cases[0].input, cases);
  assert.equal(calls, cases.length);
  assert.equal(result.replay.snaps.length, 1);
  assert.equal(result.results[0].ok, true);
  assert.equal(result.results.at(-1).ok, false);
  assert.equal(result.results.at(-1).input, cases.at(-1).input);
});

test('The pyramid grader checks indentation', () => {
  const problem = problems.find(item => item.id === 'block-pyramid');
  const cases = problemCases(problem).slice(0, 1);
  const out = cases[0].expected.split('\n').map(line => line.trimStart()).join('\n');
  const result = gradeSubmission(() => ({ out, err: null, snaps: [] }), '', cases[0].input, cases);
  assert.equal(result.results[0].ok, false);
});

test('3D choices point to objects already visible before the next algorithm step', () => {
  const targets = new Map([['queens', 'cell-1-2'], ['subway-dijkstra', 'vertex-1'], ['matryoshka', 'm1']]);
  for (const [problemId, correct] of targets) {
    const problem = problems.find(candidate => candidate.id === problemId);
    const steps = problem.steps(problem.parse(problem.ex[0][0]));
    const index = steps.findIndex(step => step.pick?.focusScene);
    assert.ok(index > 0, problemId);
    const pick = steps[index].pick;
    assert.equal(pick.ans, correct, problemId);
    assert.ok(pick.ids.length >= 2, problemId);
    const visible = steps[index - 1].items.map(item => item.id);
    for (const id of [...pick.ids, ...(pick.extra ?? [])]) assert.ok(visible.includes(id), problemId + ': ' + id);
    for (const id of pick.extra ?? []) assert.ok(pick.ids.includes(pick.map(id)), problemId + ': ' + id);
  }
});

test('The public course collection keeps original links and valid in-app practice routes', () => {
  const entries = courseGroups.flatMap(group => group.entries);
  assert.equal(entries.length, 63);
  assert.equal(new Set(problems.map(problem => problem.id)).size, problems.length);
  assert.equal(courseReferences.size, new Set(entries.map(entry => entry.practice)).size);
  assert.equal([...courseReferences.values()].flat().length, entries.length);
  assert.equal(new Set(entries.map(entry => entry.platform + entry.number)).size, entries.length);
  const learningIds = new Set(problems.map(problem => problem.id));
  for (const entry of entries) {
    assert.equal(new URL(originalProblemURL(entry)).pathname.split('/').at(-1), String(entry.number));
    assert.ok(learningIds.has(entry.practice), entry.title);
    assert.ok(courseReferences.get(entry.practice)?.some(source =>
      source.platform === entry.platform && source.number === entry.number), entry.title);
  }
  assert.equal(entries.filter(entry => entry.practice?.startsWith('course-')).length, 36);
});
