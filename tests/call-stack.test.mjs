import { test } from 'node:test';
import assert from 'node:assert/strict';
import { callStackLessons, callStackExampleFor } from '../src/learning/cs/callStack.js';
import { csHref, parseRoute } from '../src/routes.js';

const examples = callStackLessons.flatMap(lesson => lesson.examples);
const trace = id => examples.find(example => example.id === id).trace();

test('CS 실험과 관련 문제 링크가 알맞은 예제를 연다', () => {
  assert.deepEqual(parseRoute(csHref()), { page: 'learn', sub: 'cs', id: null });
  for (const [problemId, exampleId] of [['folder-size', 'folder-size'], ['course-fibonacci', 'fibonacci']]) {
    assert.equal(callStackExampleFor(problemId).id, exampleId);
    assert.deepEqual(parseRoute(csHref(exampleId)), { page: 'learn', sub: 'cs', id: exampleId });
  }
});

test('반환값이 한 프레임 아래의 대기 중인 호출로 돌아간다', () => {
  const steps = trace('return-address');
  const returning = steps.findIndex(step => step.quiz?.question.includes('반환하면'));
  assert.deepEqual(steps[returning].stack.slice(-2).map(frame => frame.call), ['sum_to(1)', 'sum_to(0)']);
  assert.equal(steps[returning].stack.at(-2).waiting, '1 + □');
  assert.equal(steps[returning + 1].stack.at(-1).call, 'sum_to(1)');
  assert.deepEqual(steps[returning + 1].returned, { call: 'sum_to(0)', value: 0 });
  assert.equal(steps.at(-1).output, 6);
  assert.deepEqual(steps.at(-1).stack, []);
});

test('종료 조건이 빠진 예제는 반환 없이 멈추고 정상 예제는 값을 출력한다', () => {
  const broken = trace('missing-base').at(-1);
  assert.equal(broken.stopped, true);
  assert.equal(broken.output, undefined);
  assert.deepEqual(broken.stack.map(frame => frame.call), ['sum_to(1)', 'sum_to(0)', 'sum_to(-1)', 'sum_to(-2)']);
  assert.equal(trace('base-case').at(-1).output, 1);
});

test('폴더는 하위 폴더 합을 더하고 피보나치는 같은 항을 중복 호출한다', () => {
  const folder = trace('folder-size');
  const sumAtRoot = folder.find(step => step.returned?.call === 'size(2)');
  assert.equal(sumAtRoot.returned.value, 12);
  assert.equal(sumAtRoot.stack.at(-1).locals, 'node = 1, total = 14');
  assert.equal(folder.at(-1).output, 20);

  const fib = trace('fibonacci');
  assert.equal(fib.filter(step => step.line === 2 && step.stack.at(-1).call === 'fib(2)').length, 2);
  assert.equal(fib.at(-1).output, 3);
});
