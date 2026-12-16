import assert from 'node:assert/strict';
import test from 'node:test';
import { problems } from '../src/problems.js';
import { STEP0 } from '../src/learning/step0/problems.js';
import { STARTER_TOOLS } from '../src/learning/onboarding.js';
import { nextStep } from '../src/learning/nextStep.js';

const empty = { lastId: null, records: {} };
const all0 = STEP0.map(item => item.id);
const allTools = STARTER_TOOLS.map(item => item.tool);

test('수준을 안 골랐으면 다음 할 일이 없다', () => {
  assert.equal(nextStep({ level: null, step0Solved: [], learned: [], problems, progress: empty }), null);
});

test('처음이에요: 0단계 → 도구 체험 → 문제 순서', () => {
  assert.equal(nextStep({ level: 'beginner', step0Solved: [], learned: [], problems, progress: empty }).stop, 0);
  const tool = nextStep({ level: 'beginner', step0Solved: all0, learned: ['math'], problems, progress: empty });
  assert.equal(tool.stop, 1);
  assert.equal(tool.tryId, STARTER_TOOLS[1].problemId);
  const problem = nextStep({ level: 'beginner', step0Solved: all0, learned: allTools, problems, progress: empty });
  assert.equal(problem.stop, 2);
  assert.equal(problem.problemId, problems[0].id);
});

test('익숙해요: 풀던 문제가 있으면 이어서, 통과했으면 다음 안 푼 문제', () => {
  const working = { lastId: problems[3].id, records: { [problems[3].id]: { status: 'working' } } };
  assert.equal(nextStep({ level: 'familiar', step0Solved: [], learned: [], problems, progress: working }).resume, true);
  const solved = { lastId: problems[0].id, records: { [problems[0].id]: { status: 'solved' } } };
  assert.equal(nextStep({ level: 'familiar', step0Solved: [], learned: [], problems, progress: solved }).problemId, problems[1].id);
});
