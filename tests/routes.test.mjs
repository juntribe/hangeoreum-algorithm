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

test('배우기는 기본이 0단계, "왜 자료구조를 쓸까"는 도구를 받는다', () => {
  assert.deepEqual(parseRoute('#/learn'), { page: 'learn', sub: 'step0', id: null });
  assert.deepEqual(parseRoute('#/learn/why/heap'), { page: 'learn', sub: 'why', id: 'heap' });
  assert.deepEqual(parseRoute('#/learn/race/urgent-first'), { page: 'learn', sub: 'why', id: null }, '옛 경주 주소도 열린다');
  assert.deepEqual(parseRoute('#/learn/tools/stack'), { page: 'learn', sub: 'tools', id: 'stack' });
  assert.deepEqual(parseRoute('#/learn/what'), { page: 'learn', sub: 'step0', id: null });
});

test('문제 목록과 연습, 모르는 주소', () => {
  assert.deepEqual(parseRoute('#/problems'), { page: 'problems' });
  assert.deepEqual(parseRoute('#/drill'), { page: 'drill' });
  assert.deepEqual(parseRoute('#/nowhere'), { page: 'home' });
});
