import assert from 'node:assert/strict';
import test from 'node:test';
import { problems } from '../src/problems.js';
import { JUDGMENTS, TOOLS, judgeTool, modelJudgment } from '../src/learning/judgments.js';
import { guidedSteps } from '../src/learning/onboarding.js';
import { WEB_CASES, WEB_JUDGMENTS, WEB_PROBLEMS, pickDrill } from '../src/learning/webCases.js';

const byId = new Map(problems.map(problem => [problem.id, problem]));
const tools = new Set(TOOLS.map(tool => tool.id));

test('Every web case has a verified judgment and points at a coding problem of the same shape', () => {
  assert.equal(WEB_CASES.length, 8);
  for (const item of WEB_CASES) {
    assert.ok(!byId.has(item.id) && !JUDGMENTS[item.id], item.id + ' must not clash with a problem id');
    const model = item.judgment;
    assert.ok(tools.has(model.tool), item.id + ' tool');
    for (const other of [...(model.alternatives ?? []), ...(model.rejected ?? [])]) assert.ok(tools.has(other.tool) && other.why.trim());
    assert.ok(byId.has(item.same), item.id + ' same problem ' + item.same);
    if (JUDGMENTS[item.same]) assert.equal(JUDGMENTS[item.same].tool, model.tool, item.id + ' should share the tool of ' + item.same);
  }
});

test('Web cases are judged and guided like verified problems, with choices from other web cases', () => {
  const webTexts = new Set(WEB_CASES.flatMap(item => ['conditions', 'naive', 'cost'].map(field => [item.judgment[field]].flat()[0])));
  for (const problem of WEB_PROBLEMS) {
    const model = WEB_JUDGMENTS[problem.id];
    assert.equal(modelJudgment(problem).verified, true);
    assert.equal(judgeTool(problem, model.tool).kind, 'model');
    const steps = guidedSteps(problem);
    assert.deepEqual(steps.map(step => step.field), ['conditions', 'naive', 'cost', 'tool']);
    for (const step of steps) {
      assert.equal(step.opts.filter(option => option.ok && (step.field !== 'tool' || option.tool === model.tool)).length, 1, problem.id + ' ' + step.field);
      if (step.field !== 'tool') for (const option of step.opts) assert.ok(webTexts.has(option.t), problem.id + ' choice should come from a web case');
    }
  }
});

test('The drill mixes one web case into every four questions', () => {
  const pool = problems.filter(problem => JUDGMENTS[problem.id]);
  const picks = Array.from({ length: 8 }, (_, count) => pickDrill(pool, null, count, () => 0));
  assert.deepEqual(picks.map(problem => Boolean(problem.web)), [false, false, false, true, false, false, false, true]);
  const next = pickDrill(pool, WEB_PROBLEMS[0].id, 3, () => 0);
  assert.notEqual(next.id, WEB_PROBLEMS[0].id, 'never repeats the previous card');
});
