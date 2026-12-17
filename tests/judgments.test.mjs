import assert from 'node:assert/strict';
import test from 'node:test';
import { problems } from '../src/problems.js';
import { BLIND_TITLES, JUDGMENTS, TOOLS, displayStatement, displayTitle, judgeTool, modelJudgment } from '../src/learning/judgments.js';

const toolIds = new Set(TOOLS.map(tool => tool.id));
const byId = new Map(problems.map(problem => [problem.id, problem]));
const leakWords = ['투 포인터', '두 손가락', '이분 탐색', '스택', '누적 합', '슬라이딩', '창을', 'BFS', 'DFS', '다익스트라', '힙', '백트래킹', '그리디', '유니온', '크루스칼', 'DP', '동적 계획'];

test('Verified judgments point at real problems and known tools', () => {
  for (const [id, judgment] of Object.entries(JUDGMENTS)) {
    assert.ok(byId.has(id), id + ' is not a problem');
    assert.ok(toolIds.has(judgment.tool), id + ' uses unknown tool ' + judgment.tool);
    for (const field of ['naive', 'cost', 'reason']) assert.ok(judgment[field]?.trim(), id + ' needs ' + field);
    assert.ok(judgment.conditions.length > 0, id + ' needs conditions');
    const alternatives = (judgment.alternatives ?? []).map(item => item.tool);
    const rejected = (judgment.rejected ?? []).map(item => item.tool);
    for (const tool of [...alternatives, ...rejected]) assert.ok(toolIds.has(tool), id + ' uses unknown tool ' + tool);
    assert.ok(!alternatives.includes(judgment.tool) && !rejected.includes(judgment.tool), id + ' lists its model tool as another candidate');
    assert.ok(!alternatives.some(tool => rejected.includes(tool)), id + ' both accepts and rejects a tool');
  }
});

test('Judgment mode hides the tool from titles and verified statements', () => {
  for (const id of Object.keys(BLIND_TITLES)) assert.ok(byId.has(id), id + ' is not a problem');
  for (const problem of problems) {
    const title = displayTitle(problem, true);
    for (const word of leakWords) assert.ok(!title.includes(word), problem.id + ' title shows ' + word);
  }
  for (const id of Object.keys(JUDGMENTS)) {
    const statement = displayStatement(byId.get(id), true);
    for (const word of leakWords) assert.ok(!statement.includes(word), id + ' statement shows ' + word);
  }
});

test('Tool choices are judged against the model, alternatives and rejected candidates', () => {
  const fast = byId.get('fast-queries');
  assert.equal(judgeTool(fast, 'prefix-sum').kind, 'model');
  assert.equal(judgeTool(fast, 'sliding-window').kind, 'rejected');
  assert.equal(judgeTool(fast, 'dp').kind, 'other');
  assert.equal(judgeTool(fast, '').kind, 'none');
  assert.equal(judgeTool(byId.get('two-boxes'), 'hash').kind, 'alternative');
  assert.equal(judgeTool(byId.get('handshake'), 'math').kind, 'unverified');
});

test('Every problem has a model judgment to show', () => {
  for (const problem of problems) {
    const model = modelJudgment(problem);
    assert.ok(model.conditions.length > 0 || model.reason, problem.id + ' has nothing to show');
    if (!model.verified) assert.equal(model.tools.length, 0);
  }
});
