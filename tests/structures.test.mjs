import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fullCode } from '../src/learning/implementation/coreCode.js';
import { hashTableCore, stackCore } from '../src/learning/implementation/coreStructures.js';
import { advancedLessons, stackLesson } from '../src/learning/implementation/advancedLessons.js';
import { LAB_CORE } from '../src/learning/lab/labCore.js';
import { LABS, labById } from '../src/learning/lab/labs.js';
import { traceFrames } from '../src/learning/lab/labTraces.js';
import { STRUCTURES, structureOf, structureOfCourse } from '../src/learning/structures.js';
import { WHY } from '../src/learning/why/why.js';

const order = STRUCTURES.map(item => item.id);
const inOrder = ids => ids.every((id, i) => i === 0 || order.indexOf(ids[i - 1]) < order.indexOf(id));

test('세 화면이 같은 이름·순서·규칙·비용을 쓴다', () => {
  assert.equal(new Set(order).size, order.length);
  const why = WHY.filter(item => item.kind !== 'technique');
  assert.ok(inOrder(why.map(item => item.id)) && inOrder(LABS.map(lab => lab.id)));
  for (const item of why) for (const key of ['name', 'rule', 'costs', 'note']) assert.equal(item[key], structureOf(item.id)[key], item.id);
  for (const lab of LABS) assert.deepEqual([lab.title, lab.rule], [structureOf(lab.id).name, structureOf(lab.id).rule]);
  for (const { rule, costs } of STRUCTURES) assert.ok(rule && costs.length >= 3 && costs.every(row => row.op && row.why && /O\(.+\)$/.test(row.cost)));
});

test('자료구조마다 구현 과정 단원이 있고, 과정의 차례도 같다', () => {
  const page = readFileSync(new URL('../src/learning/implementation/ImplementationCourse.jsx', import.meta.url), 'utf8');
  const list = page.slice(page.indexOf('const lessons = ['));
  const advanced = new Set([stackLesson, ...advancedLessons].map(lesson => lesson.id));
  let last = -1;
  for (const { id, course } of STRUCTURES) {
    assert.equal(structureOfCourse(course).id, id);
    if (course && advanced.has(course) && course !== 'stack') continue; // 고급 단원은 목록 맨 뒤에 이어 붙는다
    const at = list.indexOf(course === 'stack' ? 'stackLesson,' : course ? `id: '${course}'` : 'id: null');
    assert.ok(at > last, id);
    last = at;
  }
});

test('실험실의 스택·해시 코드는 구현 과정의 코드 그대로다', () => {
  for (const lang of ['java', 'py']) {
    assert.equal(['push', 'pop', 'peek'].map(op => fullCode(LAB_CORE.stack[op][lang])).join('\n\n'), fullCode(stackCore[lang]));
    for (const op of ['has', 'add', 'remove']) assert.equal(LAB_CORE.hash[op], hashTableCore[op]);
  }
});

test('해시 실험실은 같은 버킷에 든 키와 하나씩 비교한다', () => {
  const hash = labById('hash'), state = { order: ['AB', 'AI', 'AP'] };
  const steps = (op, key) => traceFrames(hash, state, op, key, hash.apply(state, op, key)).map(step => step.lines);
  assert.deepEqual(steps('has', 'AP'), [['sum'], ['bucket'], ['compare', 'next'], ['compare', 'next'], ['compare']]);
  assert.deepEqual(steps('remove', 'AB'), [['sum'], ['bucket'], ['compare'], ['head', 'found']]);
  assert.deepEqual(steps('remove', 'AI').at(-1), ['link', 'found']);
  assert.deepEqual(steps('add', 'AW').at(-1), ['miss']);
});
