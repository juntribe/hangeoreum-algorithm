import assert from 'node:assert/strict';
import test from 'node:test';
import { problems } from '../src/problems.js';
import { JUDGMENTS, TOOLS } from '../src/learning/judgments.js';
import { STARTER_TOOLS, TOOL_GUIDE, UNLOCK_COUNT, drillLocked, guidedSteps, isUnlocked, learnedCount, reasonExample, toolCheck } from '../src/learning/onboarding.js';

const byId = new Map(problems.map(problem => [problem.id, problem]));

test('Every tool has a plain description and a signal for beginners', () => {
  for (const { id } of TOOLS) {
    assert.ok(TOOL_GUIDE[id]?.plain?.trim(), id + ' needs a plain description');
    assert.ok(TOOL_GUIDE[id]?.signal?.trim(), id + ' needs a signal');
  }
  assert.deepEqual(Object.keys(TOOL_GUIDE).sort(), TOOLS.map(tool => tool.id).sort());
});

test('Starter tools open a verified problem that shows that tool in 3D', () => {
  assert.equal(UNLOCK_COUNT, STARTER_TOOLS.length, 'every starter tool must be learned to unlock');
  assert.equal(new Set(STARTER_TOOLS.map(item => item.tool)).size, STARTER_TOOLS.length);
  for (const item of STARTER_TOOLS) {
    const problem = byId.get(item.problemId);
    assert.ok(problem, item.problemId + ' is not a problem');
    assert.equal(JUDGMENTS[item.problemId]?.tool, item.tool, item.problemId + ' should model ' + item.tool);
    assert.ok(problem.steps(problem.parse(problem.ex[0][0])).length > 1, item.problemId + ' needs guide steps');
    const check = toolCheck(item.tool);
    assert.equal(check.opts.length, 3);
    assert.equal(check.opts.filter(option => option.ok).length, 1);
    assert.equal(new Set(check.opts.map(option => option.t)).size, 3);
  }
});

test('Beginners unlock tool choice only after learning every starter tool; familiar learners start unlocked', () => {
  const tools = STARTER_TOOLS.map(item => item.tool);
  assert.equal(isUnlocked('beginner', tools.slice(0, 3)), false, 'the old 3-tool rule no longer unlocks');
  assert.equal(isUnlocked('beginner', tools.slice(0, UNLOCK_COUNT - 1)), false);
  assert.equal(isUnlocked('beginner', tools), true);
  assert.equal(isUnlocked('beginner', [...tools.slice(0, UNLOCK_COUNT - 1), 'dp', 'heap']), false, 'unknown tools do not count');
  assert.equal(isUnlocked('familiar', []), true);
});

test('Skipping the lock opens everything without touching the learned tools', () => {
  const learned = ['math'];
  assert.equal(isUnlocked('beginner', learned, true), true);
  assert.equal(drillLocked('beginner', learned, true), false);
  assert.equal(drillLocked(null, [], true), false);
  assert.deepEqual(learned, ['math']);
  assert.equal(learnedCount(learned), 1);
  assert.equal(isUnlocked('beginner', learned, false), false, 'turning skip off locks again');
});

test('Quick judgment drill opens right away only for familiar learners', () => {
  const tools = STARTER_TOOLS.map(item => item.tool);
  assert.equal(drillLocked('familiar', []), false);
  assert.equal(drillLocked('beginner', []), true);
  assert.equal(drillLocked('beginner', tools.slice(0, UNLOCK_COUNT - 1)), true);
  assert.equal(drillLocked('beginner', tools.slice(0, UNLOCK_COUNT)), false);
  assert.equal(drillLocked(null, []), true, 'no level chosen yet should stay locked');
  assert.equal(drillLocked(null, tools), false);
});

test('Retrying a tool check moves every option, so the right answer cannot be memorized by position', () => {
  for (const { tool } of STARTER_TOOLS) {
    const first = toolCheck(tool, 0).opts;
    for (const attempt of [1, 2]) {
      const next = toolCheck(tool, attempt).opts;
      assert.deepEqual([...next].map(o => o.t).sort(), [...first].map(o => o.t).sort());
      assert.notEqual(next.findIndex(o => o.ok), first.findIndex(o => o.ok), tool + ' attempt ' + attempt);
    }
  }
});

test('Guided steps give 3 to 4 distinct choices with the model answer exactly once', () => {
  assert.equal(guidedSteps(byId.get('handshake')), null);
  for (const id of Object.keys(JUDGMENTS)) {
    const problem = byId.get(id);
    const steps = guidedSteps(problem);
    const warmup = problem.stage.startsWith('1.');
    const fields = ['conditions', 'naive', 'cost', 'tool'];
    if (warmup) fields.unshift('prediction');
    assert.deepEqual(steps.map(step => step.field), fields);
    assert.deepEqual(guidedSteps(problem, { withTool: false }).map(step => step.field), fields.slice(0, -1));
    for (const step of steps) {
      assert.ok(step.opts.length >= 3 && step.opts.length <= 4, id + ' ' + step.field + ' has ' + step.opts.length + ' choices');
      assert.equal(new Set(step.opts.map(option => option.t)).size, step.opts.length, id + ' ' + step.field + ' repeats a choice');
      assert.ok(step.hint.trim());
      for (const option of step.opts.filter(option => !option.ok)) assert.ok(option.why?.trim(), id + ' ' + step.field + ' wrong choice needs why');
    }
    const [conditions, naive, cost, tool] = warmup ? steps.slice(1) : steps;
    assert.equal(conditions.opts.filter(option => option.ok).map(option => option.t)[0], JUDGMENTS[id].conditions[0]);
    assert.equal(naive.opts.filter(option => option.ok).length, 1);
    assert.equal(cost.opts.filter(option => option.ok).length, 1);
    assert.ok(tool.opts.some(option => option.ok && option.tool === JUDGMENTS[id].tool), id + ' tool step misses the model tool');
    for (const option of tool.opts) assert.ok(option.plain, id + ' tool choice needs a plain description');
    assert.ok(reasonExample(problem).trim());
  }
});

test('워밍업 문제마다 실제 실행 결과와 일치하는 출력 예측이 있다', () => {
  for (const problem of problems.filter(item => item.stage.startsWith('1.'))) {
    const prediction = guidedSteps(problem, { withTool: false })?.[0];
    assert.equal(prediction?.field, 'prediction', problem.id);
    const parsed = problem.parse(prediction.input);
    assert.equal(typeof parsed, 'object', problem.id);
    const expected = problem.steps(parsed).at(-1).out.trimEnd();
    assert.deepEqual(prediction.opts.filter(option => option.ok).map(option => option.t), [expected], problem.id);
  }
});

test('Tool names get the particle that matches their last syllable', async () => {
  const { withJosa } = await import('../src/learning/onboarding.js');
  assert.equal(withJosa('스택', '을', '를'), '스택을');
  assert.equal(withJosa('해시(집합·딕셔너리)', '을', '를'), '해시(집합·딕셔너리)를');
  assert.equal(withJosa('투 포인터', '은', '는'), '투 포인터는');
});

test('Every tool card links to web practice, everyday code and verified practice problems', async () => {
  const { CARD_TOOLS, MORE_TOOLS, TOOL_WEB, practiceFor } = await import('../src/learning/onboarding.js');
  assert.equal(new Set(CARD_TOOLS.map(item => item.tool)).size, CARD_TOOLS.length, 'no tool appears twice');
  for (const item of CARD_TOOLS) {
    assert.ok(TOOL_WEB[item.tool]?.web?.trim(), item.tool + ' needs a web example');
    assert.ok(TOOL_WEB[item.tool]?.everyday?.trim(), item.tool + ' needs an everyday example');
    for (const id of practiceFor(item)) {
      assert.ok(byId.has(id), id + ' is not a problem');
      assert.equal(JUDGMENTS[id].tool, item.tool);
      assert.notEqual(id, item.problemId);
    }
  }
  for (const item of MORE_TOOLS) {
    const problem = byId.get(item.problemId);
    assert.ok(problem, item.problemId + ' is not a problem');
    assert.equal(JUDGMENTS[item.problemId]?.tool, item.tool, item.problemId + ' should model ' + item.tool);
    assert.ok(problem.steps(problem.parse(problem.ex[0][0])).length > 1, item.problemId + ' needs guide steps');
    const check = toolCheck(item.tool);
    assert.equal(check.opts.filter(option => option.ok).length, 1);
    assert.equal(new Set(check.opts.map(option => option.t)).size, 3);
  }
});

test('Extra data-structure cards do not change the beginner lock', async () => {
  const { MORE_TOOLS } = await import('../src/learning/onboarding.js');
  const extra = MORE_TOOLS.map(item => item.tool);
  const starter = STARTER_TOOLS.map(item => item.tool);
  assert.equal(isUnlocked('beginner', extra), false);
  assert.equal(learnedCount([...starter.slice(0, UNLOCK_COUNT - 1), ...extra]), UNLOCK_COUNT - 1);
  assert.equal(isUnlocked('beginner', starter), true);
});
