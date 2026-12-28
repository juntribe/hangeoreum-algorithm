import assert from 'node:assert/strict';
import test from 'node:test';
import { problems } from '../src/problems.js';
import { STEP0 } from '../src/learning/step0/problems.js';
import { STARTER_TOOLS } from '../src/learning/onboarding.js';
import { LESSON_TABS } from '../src/learning/complexity/complexity.js';
import { lessonsFor, nextProblem } from '../src/learning/nextUp.js';
import { WHY } from '../src/learning/why/why.js';
import { nextStep } from '../src/learning/nextStep.js';

const empty = { lastId: null, records: {} };
const all0 = STEP0.map(item => item.id);
const allTabs = LESSON_TABS.map(tab => tab.id);
const allTools = STARTER_TOOLS.map(item => item.tool);

test('수준을 안 골랐으면 다음 할 일이 없다', () => {
  assert.equal(nextStep({ level: null, step0Solved: [], complexity: [], learned: [], problems, progress: empty }), null);
});

test('처음이에요: 0단계 → 시간 복잡도 → 도구 체험 → 문제 순서', () => {
  assert.equal(nextStep({ level: 'beginner', step0Solved: [], complexity: [], learned: [], problems, progress: empty }).stop, 0);
  const tool = nextStep({ level: 'beginner', step0Solved: all0, complexity: allTabs, learned: ['math'], problems, progress: empty });
  assert.equal(tool.stop, 2);
  assert.equal(tool.tryId, STARTER_TOOLS[1].problemId);
  const problem = nextStep({ level: 'beginner', step0Solved: all0, complexity: allTabs, learned: allTools, problems, progress: empty });
  assert.equal(problem.stop, 3);
  assert.equal(problem.problemId, problems[0].id);
});

test('익숙해요: 풀던 문제가 있으면 이어서, 통과했으면 다음 안 푼 문제', () => {
  const working = { lastId: problems[3].id, records: { [problems[3].id]: { status: 'working' } } };
  assert.equal(nextStep({ level: 'familiar', step0Solved: [], complexity: [], learned: [], problems, progress: working }).resume, true);
  const solved = { lastId: problems[0].id, records: { [problems[0].id]: { status: 'solved' } } };
  assert.equal(nextStep({ level: 'familiar', step0Solved: [], complexity: [], learned: [], problems, progress: solved }).problemId, problems[1].id);
});

test('처음이에요: 0단계를 마치면 시간 복잡도의 안 마친 탭으로, 이미 도구를 익히기 시작했으면 도구로', () => {
  const at = (complexity, learned = []) => nextStep({ level: 'beginner', step0Solved: all0, complexity, learned, problems, progress: empty });
  assert.equal(at([]).stop, 1);
  assert.equal(at([]).href, '#/learn/complexity/steps');
  assert.equal(at(['steps', 'growth']).href, '#/learn/complexity/code');
  assert.equal(at([], ['math']).stop, 2);
  assert.equal(at(allTabs).stop, 2);
});

test('통과한 뒤 다음 문제: 뒤쪽의 안 푼 문제 먼저, 없으면 건너뛴 앞 문제, 모두 풀면 없음', () => {
  const solved = ids => ({ lastId: null, records: Object.fromEntries(ids.map(id => [id, { status: 'solved' }])) });
  const ids = problems.map(problem => problem.id);
  assert.equal(nextProblem(problems, solved([ids[5], ids[6]]), ids[5]).id, ids[7]);
  assert.equal(nextProblem(problems, solved(ids.slice(2)), ids.at(-1)).id, ids[0]);
  assert.equal(nextProblem(problems, solved(ids), ids[0]), null);
});

test('통과 뒤 배우기 링크는 문제에서 쓴 도구로 이어진다', () => {
  const links = id => lessonsFor(problems.find(problem => problem.id === id)).map(link => link.href);
  assert.equal(links('bracket')[0], '#/learn/why/stack');
  assert.equal(links('subway-dijkstra')[0], '#/learn/implementation/shortest-path');
  for (const problem of problems) {
    for (const href of links(problem.id)) {
      const id = href.match(/^#\/learn\/why\/(.+)$/)?.[1];
      if (id) assert.ok(WHY.some(item => item.id === id), href);
    }
  }
});
