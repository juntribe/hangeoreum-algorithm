import assert from 'node:assert/strict';
import test from 'node:test';
import { problems } from '../src/problems.js';
import { JAVA_GUIDE_IDS, javaGuide, javaGuideSource } from '../src/learning/javaGuide.js';
import { problemCases } from '../src/learning/cases.js';
import { normalizeOutput } from '../src/runtimes/judge.js';
import { runJava } from '../src/runtimes/java.js';

test('③ Java 풀이: 모든 단계가 Java 줄에 이어진다', () => {
  for (const id of JAVA_GUIDE_IDS) {
    const problem = problems.find(item => item.id === id);
    assert.ok(problem, id);
    const { code, lines } = javaGuide(id);
    for (const line of Object.keys(lines)) assert.ok(problem.code[line], `${id}: Python ${line}번 줄이 없다`);
    for (const { input } of problemCases(problem)) {
      for (const step of problem.steps(problem.parse(input))) {
        if (step.line === undefined) continue;
        assert.ok(lines[step.line]?.length, `${id}: Python ${step.line}번 줄 "${problem.code[step.line]}"에 이은 Java 줄이 없다`);
      }
    }
    assert.ok(code.every(line => !/^import |public class/.test(line)), id);
  }
});

test('③ Java 풀이: 보여 주는 코드가 채점 입력을 모두 통과한다', () => {
  for (const id of JAVA_GUIDE_IDS) {
    const problem = problems.find(item => item.id === id);
    for (const { input, expected, aligned } of problemCases(problem)) {
      const result = runJava(javaGuideSource(id), input + '\n');
      assert.deepEqual(result.err, null, id);
      assert.equal(normalizeOutput(result.out, aligned), normalizeOutput(expected, aligned), `${id} ${input}`);
    }
  }
});

test('모든 문제에 Java 풀이가 있다', () => {
  assert.deepEqual(problems.filter(problem => !javaGuide(problem.id)).map(problem => problem.id), []);
});

test('③ 단계 설명은 코드 조각이 아니라 문장이고, 마지막 단계는 출력 줄을 가리킨다', () => {
  for (const problem of problems) {
    const steps = problem.steps(problem.parse(problem.ex[0][0]));
    for (const { msg } of steps) assert.ok(msg && !problem.code.some(line => line.includes(msg)), `${problem.id}: ${msg}`);
    assert.ok(problem.code[steps.at(-1).line], problem.id);
  }
});
