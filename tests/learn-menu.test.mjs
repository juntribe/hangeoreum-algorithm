import assert from 'node:assert/strict';
import test from 'node:test';
import { structureMenu, structurePlace, toolLessons } from '../src/learning/learnMenu.js';
import { CARD_TOOLS } from '../src/learning/onboarding.js';
import { STRUCTURES } from '../src/learning/structures.js';
import { WHY } from '../src/learning/why/why.js';
import { parseRoute } from '../src/routes.js';

const placeOf = hash => structurePlace(parseRoute(hash));

test('자료구조의 세 화면은 어느 주소로 들어와도 같은 자료구조로 묶인다', () => {
  assert.deepEqual(placeOf('#/learn/why'), { id: 'array', step: 'why' });
  assert.deepEqual(placeOf('#/learn/lab'), { id: 'array', step: 'lab' });
  assert.deepEqual(placeOf('#/learn/implementation'), { id: 'array', step: 'course' });
  assert.deepEqual(placeOf('#/learn/implementation/java'), { id: 'array', step: 'course' });
  assert.deepEqual(placeOf('#/learn/implementation/circular-queue/java'), { id: 'queue', step: 'course' });
  assert.deepEqual(placeOf('#/learn/why/prefix-sum'), { id: 'prefix-sum', step: 'why' });
  assert.equal(placeOf('#/learn/implementation/greedy'), null);
  assert.equal(placeOf('#/learn/tools/stack'), null);
});

test('메뉴의 링크는 보던 화면에 머물고, 실제로 그 자료구조를 연다', () => {
  for (const step of ['why', 'lab', 'course']) {
    const menu = structureMenu(step);
    assert.equal(menu.length, WHY.length);
    for (const { id, href } of menu.slice(0, STRUCTURES.length)) assert.deepEqual(placeOf(href), { id, step });
  }
});

test('도구 도감은 배울 화면이 있는 도구만 링크를 보인다', () => {
  for (const { tool } of CARD_TOOLS) assert.equal(toolLessons(tool).length > 0, !['math', 'two-pointer'].includes(tool), tool);
  assert.equal(toolLessons('bfs')[0].href, '#/learn/why/graph');
});
