import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRoute } from '../src/routes.js';

test('빈 주소와 #/는 홈', () => {
  assert.deepEqual(parseRoute(''), { page: 'home' });
  assert.deepEqual(parseRoute('#/'), { page: 'home' });
});

test('옛 문제 링크는 그대로 문제 화면', () => {
  assert.deepEqual(parseRoute('#add-two'), { page: 'problem', id: 'add-two' });
});

test('배우기는 기본이 0단계, 경주는 id를 받는다', () => {
  assert.deepEqual(parseRoute('#/learn'), { page: 'learn', sub: 'step0', id: null });
  assert.deepEqual(parseRoute('#/learn/race/urgent-first'), { page: 'learn', sub: 'race', id: 'urgent-first' });
  assert.deepEqual(parseRoute('#/learn/tools/stack'), { page: 'learn', sub: 'tools', id: 'stack' });
  assert.deepEqual(parseRoute('#/learn/what'), { page: 'learn', sub: 'step0', id: null });
});

test('문제 목록과 연습, 모르는 주소', () => {
  assert.deepEqual(parseRoute('#/problems'), { page: 'problems' });
  assert.deepEqual(parseRoute('#/drill'), { page: 'drill' });
  assert.deepEqual(parseRoute('#/nowhere'), { page: 'home' });
});
