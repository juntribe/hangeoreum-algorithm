import assert from 'node:assert/strict';
import test from 'node:test';
import { problems } from '../src/problems.js';
import { checkRules } from '../src/learning/review/rules.js';
import { buildReviewPrompt, parseReview } from '../src/learning/review/prompt.js';
import { DAILY_LIMIT, remainingToday, spendOne } from '../src/learning/review/quota.js';
import { REVIEW_PROBLEMS } from '../src/learning/review/reviewProblems.js';
import { aiReview, basicReview, canReview, ruleReview } from '../src/learning/review/review.js';
import { aiConfigured } from '../src/learning/review/aiClient.js';
import { problemCases } from '../src/learning/cases.js';

const byId = id => problems.find(p => p.id === id);

test('개선 방향 보기 문제 5개는 모두 실제 문제이고 링크가 있다', () => {
  const ids = Object.keys(REVIEW_PROBLEMS);
  assert.equal(ids.length, 5);
  for (const id of ids) {
    assert.ok(byId(id), id);
    const c = REVIEW_PROBLEMS[id];
    assert.ok(c.good && c.retest && c.retestInput && c.focus && c.link.href.startsWith('#/learn/'), id);
  }
});

test('기본 안내의 다시 확인할 테스트는 채점에 없는 새 입력이고 입력 형식을 지킨다', () => {
  for (const [id, c] of Object.entries(REVIEW_PROBLEMS)) {
    const problem = byId(id);
    assert.ok(!problemCases(problem).some(t => t.input.trim() === c.retestInput.trim()), id);
    if (problem.parse) assert.equal(typeof problem.parse(c.retestInput), 'object', id);
  }
});

test('Python이고 대상 문제일 때만 버튼을 보인다', () => {
  assert.equal(canReview('ride-queue', 'py'), true);
  assert.equal(canReview('ride-queue', 'java'), false);
  assert.equal(canReview('add-two', 'py'), false);
});

test('pop(0)을 찾아 줄 번호와 deque 안내, 큐 실험 링크를 준다', () => {
  const src = 'n, k = map(int, input().split())\nq = list(range(1, n + 1))\nwhile q:\n    x = q.pop(0)\n    print(x)';
  const hit = checkRules(src);
  assert.equal(hit.rule, 'pop-front');
  assert.equal(hit.fix.line, 4);
  assert.match(hit.fix.text, /q\.popleft\(\)/);
  assert.equal(hit.link.href, '#/learn/lab/queue');
});

test('주석이나 문자열 안의 pop(0)은 무시한다', () => {
  assert.equal(checkRules('# q.pop(0)은 느려요\nprint("q.pop(0)")'), null);
});

test('insert(0, x)를 appendleft로 안내한다', () => {
  assert.equal(checkRules('a = []\na.insert(0, 3)').rule, 'insert-front');
});

test('반복 안의 list in 검사를 set으로 안내한다', () => {
  const src = 'n = int(input())\nseen = []\nfor _ in range(n):\n    name = input()\n    if name in seen:\n        print(name)\n    seen.append(name)';
  const hit = checkRules(src);
  assert.equal(hit.rule, 'list-membership');
  assert.equal(hit.fix.line, 5);
  assert.equal(hit.link.href, '#/learn/lab/hash');
});

test('for 문의 in과 set 검사는 걸리지 않는다', () => {
  assert.equal(checkRules('seen = []\nfor x in seen:\n    print(x)'), null);
  assert.equal(checkRules('seen = set()\nfor _ in range(3):\n    if 1 in seen:\n        pass'), null);
  assert.equal(checkRules('names = []\nfor _ in range(3):\n    t = [x for x in names]'), null);
});

test('모범 풀이(deque 사용)에는 규칙이 걸리지 않는다', () => {
  for (const id of ['ride-queue', 'maze-bfs']) {
    const code = byId(id).code.join('\n');
    assert.equal(checkRules(code), null, id);
  }
});

test('규칙에 걸리면 문제별 잘한 점·다시 확인할 테스트와 함께 돌려준다', () => {
  const review = ruleReview(byId('ride-queue'), 'q = [1]\nwhile q:\n    q.pop(0)');
  assert.equal(review.from, 'rule');
  assert.equal(review.good, REVIEW_PROBLEMS['ride-queue'].good);
  assert.equal(review.retest, REVIEW_PROBLEMS['ride-queue'].retest);
  assert.equal(ruleReview(byId('ride-queue'), 'print(1)'), null);
});

test('AI 질문에는 문제, 줄 번호 붙은 코드, 채점 결과가 들어간다', () => {
  const prompt = buildReviewPrompt({
    problem: byId('bracket'), config: REVIEW_PROBLEMS.bracket, source: 's = input()\nprint("YES")',
    results: [{ label: '예제 1', ok: true, input: '([]())' }],
  });
  assert.match(prompt, /괄호 짝 맞추기/);
  assert.match(prompt, / {2}2\| print\("YES"\)/);
  assert.match(prompt, /예제 1: 통과\n {2}입력: "\(\[\]\(\)\)"/);
  assert.match(prompt, /deque는 슬라이싱/);
  assert.match(prompt, /\+= 같은 복합 대입/);
});

test('AI 답을 고정 형식으로 검사한다', () => {
  const src = 'a\nb\nc';
  const ok = parseReview(JSON.stringify({ good: '좋아요', kind: 'efficiency', fixLine: 2, fixText: '바꿔요', retest: '확인해요', retestInput: '3 1', code: '' }), src);
  assert.deepEqual(ok, { good: '좋아요', kind: 'efficiency', fix: { line: 2, text: '바꿔요' }, retest: '확인해요', retestInput: '3 1', code: '' });
  const passed = [{ input: '2 2\n', ok: true }];
  assert.equal(parseReview('{"good":"g","kind":"x","fixLine":1,"fixText":"f","retest":"r","retestInput":"2  2","code":""}', src, passed).retestInput, '');
  assert.equal(parseReview('{"good":"g","kind":"x","fixLine":1,"fixText":"f","retest":"r","retestInput":"2  2","code":""}', src, passed).kind, null);
  assert.equal(parseReview('```json\n{"good":"g","fixLine":9,"fixText":"f","retest":"r","code":""}\n```', src).fix.line, null);
  assert.equal(parseReview('{"good":"g"}', src), null);
  assert.equal(parseReview('not json', src), null);
});

test('aiReview는 주입한 호출로 답을 받고, 형식이 틀리면 실패한다', async () => {
  const problem = byId('matryoshka');
  const good = await aiReview({ problem, source: 'x\ny', results: [] },
    async () => '{"good":"g","fixLine":1,"fixText":"f","retest":"r","code":"c"}');
  assert.equal(good.from, 'ai');
  assert.equal(good.link.href, REVIEW_PROBLEMS.matryoshka.link.href);
  await assert.rejects(aiReview({ problem, source: 'x', results: [] }, async () => '{}'), /AI_BAD_FORMAT/);
});

test('기본 안내는 이유를 담는다', () => {
  assert.equal(basicReview(byId('attendance'), 'quota').reason, 'quota');
});

test('Firebase 설정이 없으면 AI를 쓰지 않는다', () => {
  assert.equal(aiConfigured(), false);
});

test('하루 횟수 제한은 날짜가 바뀌면 다시 찬다', () => {
  const box = new Map();
  const storage = { getItem: k => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) };
  const day1 = new Date(2026, 11, 18, 9), day2 = new Date(2026, 11, 19, 9);
  assert.equal(remainingToday(storage, day1), DAILY_LIMIT);
  for (let i = 0; i < DAILY_LIMIT; i++) spendOne(storage, day1);
  assert.equal(remainingToday(storage, day1), 0);
  assert.equal(remainingToday(storage, day2), DAILY_LIMIT);
});
