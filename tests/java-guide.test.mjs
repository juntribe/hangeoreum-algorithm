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

test('1~3단계 문제는 모두 Java 풀이가 있고, 아직 없는 문제는 null이다', () => {
  for (const problem of problems.filter(item => /^[123]\./.test(item.stage))) assert.ok(javaGuide(problem.id), problem.id);
  assert.equal(javaGuide('없는 문제'), null);
});
