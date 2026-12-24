import assert from 'node:assert/strict';
import test from 'node:test';
import { problems } from '../src/problems.js';
import { checkRules } from '../src/learning/review/rules.js';
import { buildReviewPrompt, mentionsAbsent, parseReview } from '../src/learning/review/prompt.js';
import { DAILY_LIMIT, refundOne, remainingToday, spendOne } from '../src/learning/review/quota.js';
import { REVIEW_PROBLEMS, reviewConfigFor } from '../src/learning/review/reviewProblems.js';
import { BASIC_TOPIC, topicFor } from '../src/learning/review/topics.js';
import { LIMITS, withinLimits } from '../src/learning/review/limits.js';
import { aiReview, basicReview, canReview, isRateLimited, makeVerifier, ruleReview } from '../src/learning/review/review.js';
import { aiConfigured } from '../src/learning/review/aiClient.js';
import { problemCases } from '../src/learning/cases.js';
import { javaSolutions } from '../src/problems.js';
import { runJava } from '../src/runtimes/java.js';
import { gradeSubmission } from '../src/runtimes/judge.js';
import { javaSupported } from '../src/learning/review/prompt.js';

const byId = id => problems.find(p => p.id === id);

test('손으로 다듬은 문제는 모두 실제 문제이고 링크가 있다', () => {
  const ids = Object.keys(REVIEW_PROBLEMS);
  assert.equal(ids.length, 10);
  for (const id of ids) {
    assert.ok(byId(id), id);
    const c = REVIEW_PROBLEMS[id];
    assert.ok(c.good && c.retest && c.retestInput && c.focus && c.focusJava && c.challenge && c.link.href.startsWith('#/learn/'), id);
  }
});

test('기본 안내의 다시 확인할 테스트는 채점에 없는 새 입력이고 입력 형식을 지킨다', () => {
  for (const [id, c] of Object.entries(REVIEW_PROBLEMS)) {
    const problem = byId(id);
    assert.ok(!problemCases(problem).some(t => t.input.trim() === c.retestInput.trim()), id);
    if (problem.parse) assert.equal(typeof problem.parse(c.retestInput), 'object', id);
  }
});

test('Python·Java이면 모든 문제에서 버튼을 보인다', () => {
  assert.equal(canReview(byId('ride-queue'), 'py'), true);
  assert.equal(canReview(byId('ride-queue'), 'java'), true);
  assert.equal(canReview(byId('ride-queue'), 'c'), false);
  for (const p of problems) {
    assert.equal(canReview(p, 'py'), true, p.id);
    assert.equal(canReview(p, 'java'), true, p.id);
  }
  assert.equal(canReview(null, 'py'), false);
});

test('모든 문제의 설정에 잘한 점·관찰 포인트·도전 문장이 있고 링크는 실제 경로다', () => {
  for (const p of problems) {
    const c = reviewConfigFor(p);
    assert.ok(c.good && c.retest && c.focus && c.challenge, p.id);
    assert.equal(typeof c.retestInput, 'string', p.id);
    if (c.link) assert.ok(c.link.href.startsWith('#/learn/') && c.link.label, p.id);
    if (p.complexity?.time) assert.equal(c.targetTime, p.complexity.time, p.id);
  }
});

test('주제는 태그에서 좁은 것부터 고른다', () => {
  const key = id => topicFor(byId(id)).key;
  assert.equal(key('add-two'), 'basic');
  assert.equal(key('subway-dijkstra'), 'dijkstra');
  assert.equal(key('course-free-jump'), 'zero-one-bfs');
  assert.equal(key('bridge-cost'), 'mst');
  assert.equal(key('bubble-sort'), 'sort-impl');
  assert.equal(key('truck-capacity'), 'binary');
  assert.equal(key('anagram'), 'hash');
  assert.equal(key('robot-cmd'), 'simulation');
  assert.equal(key('queens'), 'search');
  assert.equal(key('course-rgb'), 'dp');
  assert.equal(BASIC_TOPIC.key, 'basic');
});

test('손으로 다듬은 문제 설정은 주제 설정보다 앞선다', () => {
  const c = reviewConfigFor(byId('ride-queue'));
  assert.equal(c.good, REVIEW_PROBLEMS['ride-queue'].good);
  assert.equal(c.retestInput, REVIEW_PROBLEMS['ride-queue'].retestInput);
  assert.equal(c.topic, 'queue');
});

test('질문에 주제·기준 복잡도·주제별 주의가 들어간다', () => {
  const bubble = buildReviewPrompt({ problem: byId('bubble-sort'), config: reviewConfigFor(byId('bubble-sort')), source: 'x', results: [] });
  assert.match(bubble, /단계·주제: 4\. 정렬·탐색 · 정렬, 버블 정렬, 구현/);
  assert.match(bubble, /기준 시간 복잡도: O\(N²\)/);
  assert.match(bubble, /이 주제에서 지킬 점: .*내장 sort\(\)/);
  const dij = buildReviewPrompt({ problem: byId('subway-dijkstra'), config: reviewConfigFor(byId('subway-dijkstra')), source: 'x', results: [], lang: 'java' });
  assert.match(dij, /BFS나 DFS로 바꾸라는 제안은 답이 틀리므로/);
  assert.match(dij, /살펴볼 점: .*PriorityQueue/);
  const unknown = { ...byId('stairs'), complexity: undefined };
  const stairs = buildReviewPrompt({ problem: unknown, config: reviewConfigFor(unknown), source: 'x', results: [] });
  assert.doesNotMatch(stairs, /기준 시간 복잡도: /);
});

test('기본 안내는 불러올 입력이 없으면 빈 문자열이고 주제 관찰 포인트를 담는다', () => {
  const review = basicReview(byId('queens'), 'off');
  assert.equal(review.retestInput, '');
  assert.match(review.fix.text, /가지치기/);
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

test('무료 한도에 걸린 실패는 횟수를 돌려준다', () => {
  const box = new Map();
  const storage = { getItem: k => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) };
  const day = new Date(2026, 11, 21, 9);
  spendOne(storage, day);
  assert.equal(refundOne(storage, day), DAILY_LIMIT);
  assert.equal(refundOne(storage, day), DAILY_LIMIT, '0 아래로 내려가지 않는다');
  assert.equal(isRateLimited(new Error('[429 ] Resource has been exhausted (e.g. check quota).')), true);
  assert.equal(isRateLimited({ message: 'x', customErrorData: { status: 429 } }), true);
  assert.equal(isRateLimited(new Error('AI_BAD_FORMAT')), false);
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

/* ---- Java ---- */

const javaMain = body => `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n${body}\n    }\n}`;
const passes = (id, source) => gradeSubmission(runJava, source, '', problemCases(byId(id))).results.every(r => r.ok);

const RIDE_LIST = javaMain(`        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), k = sc.nextInt();
        int[] want = new int[n + 1];
        for (int i = 1; i <= n; i++) want[i] = sc.nextInt();
        ArrayList<Integer> q = new ArrayList<>();
        for (int i = 1; i <= n; i++) q.add(i);
        while (!q.isEmpty()) {
            int m = Math.min(k, q.size());
            ArrayList<Integer> ride = new ArrayList<>();
            for (int t = 0; t < m; t++) ride.add(q.remove(0));
            StringBuilder sb = new StringBuilder();
            for (int p : ride) sb.append(p).append(' ');
            System.out.println(sb.toString().trim());
            for (int p : ride) {
                want[p]--;
                if (want[p] > 0) q.add(p);
            }
        }`);

const ATTEND_LIST = javaMain(`        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        List<String> seen = new ArrayList<>();
        ArrayList<String> dup = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            String name = sc.next();
            if (seen.contains(name)) {
                if (dup.indexOf(name) < 0) dup.add(name);
            } else seen.add(name);
        }
        if (dup.isEmpty()) System.out.println("NONE");
        for (String name : dup) System.out.println(name);`);

test('규칙 시험용 Java 풀이도 채점을 통과한다', () => {
  assert.ok(passes('ride-queue', RIDE_LIST));
  assert.ok(passes('attendance', ATTEND_LIST));
});

test('Java: ArrayList.remove(0)을 찾아 ArrayDeque.poll() 안내와 큐 실험 링크를 준다', () => {
  const hit = checkRules(RIDE_LIST, 'java');
  assert.equal(hit.rule, 'java-remove-front');
  assert.equal(hit.fix.line, RIDE_LIST.split('\n').findIndex(l => l.includes('q.remove(0)')) + 1);
  assert.match(hit.fix.text, /q\.poll\(\)/);
  assert.match(hit.code, /ArrayDeque<Integer> q = new ArrayDeque<>\(\)/);
  assert.match(hit.code, /int front = q\.poll\(\)/);
  assert.equal(hit.link.href, '#/learn/lab/queue');
  assert.equal(checkRules(RIDE_LIST, 'py'), null, 'Python 규칙은 Java 코드에 쓰지 않는다');
});

test('Java: get(i)을 같이 쓰면 ArrayDeque에 get이 없다고 알려 준다', () => {
  const src = javaMain('        ArrayList<Integer> q = new ArrayList<>();\n        q.add(1);\n        System.out.println(q.get(0));\n        q.remove(0);');
  assert.match(checkRules(src, 'java').fix.text, /get\(i\)이 없어서/);
});

test('Java: LinkedList.remove(0)과 주석·문자열 안의 remove(0)은 걸리지 않는다', () => {
  assert.equal(checkRules(javaMain('        LinkedList<Integer> q = new LinkedList<>();\n        q.add(1);\n        q.remove(0);'), 'java'), null);
  assert.equal(checkRules(javaMain('        List<Integer> q = new LinkedList<>();\n        q.remove(0);'), 'java'), null);
  assert.equal(checkRules(javaMain('        ArrayList<Integer> q = new ArrayList<>();\n        // q.remove(0)은 느려요\n        /* q.remove(0) */\n        System.out.println("q.remove(0)");'), 'java'), null);
});

test('Java: ArrayList.add(0, x)를 addFirst로 안내한다', () => {
  const hit = checkRules(javaMain('        ArrayList<String> a = new ArrayList<>();\n        a.add(0, "x");'), 'java');
  assert.equal(hit.rule, 'java-add-front');
  assert.match(hit.code, /ArrayDeque<String> a/);
});

test('Java: 반복 안의 list.contains·indexOf를 HashSet·HashMap으로 안내한다', () => {
  const hit = checkRules(ATTEND_LIST, 'java');
  assert.equal(hit.rule, 'java-list-contains');
  assert.equal(hit.fix.line, ATTEND_LIST.split('\n').findIndex(l => l.includes('seen.contains')) + 1);
  assert.match(hit.fix.text, /HashSet<String>/);
  assert.match(hit.fix.text, /LinkedHashSet/);
  assert.equal(hit.link.href, '#/learn/lab/hash');
  const byIndex = checkRules(ATTEND_LIST.replace('seen.contains(name)', 'seen.size() < 0'), 'java');
  assert.equal(byIndex.rule, 'java-list-contains');
  assert.match(byIndex.fix.text, /HashMap<String, Integer>/);
});

test('Java: 중괄호 없는 반복과 while 조건 안의 contains도 반복 안으로 본다', () => {
  const oneLine = javaMain('        ArrayList<Integer> a = new ArrayList<>();\n        for (int i = 0; i < 3; i++)\n            if (!a.contains(i)) a.add(i);');
  assert.equal(checkRules(oneLine, 'java').fix.line, 7);
  const cond = javaMain('        ArrayList<Integer> a = new ArrayList<>();\n        int x = 0;\n        while (a.contains(x)) x++;');
  assert.equal(checkRules(cond, 'java').fix.line, 7);
});

test('Java: 반복 밖의 contains, HashSet.contains, 문자열 contains는 걸리지 않는다', () => {
  assert.equal(checkRules(javaMain('        ArrayList<Integer> a = new ArrayList<>();\n        for (int i = 0; i < 3; i++) {\n            a.add(i);\n        }\n        System.out.println(a.contains(1));'), 'java'), null);
  assert.equal(checkRules(javaMain('        HashSet<Integer> a = new HashSet<>();\n        for (int i = 0; i < 3; i++) if (a.contains(i)) a.add(i);'), 'java'), null);
  assert.equal(checkRules(javaMain('        ArrayList<String> a = new ArrayList<>();\n        String s = "ab";\n        for (int i = 0; i < 3; i++) if (s.contains("a")) a.add(s);'), 'java'), null);
});

test('Java 모범 풀이에는 규칙이 걸리지 않는다(출석부의 순서 리스트만 예외)', () => {
  for (const id of ['ride-queue', 'maze-bfs', 'bracket', 'matryoshka']) assert.equal(checkRules(javaSolutions[id], 'java'), null, id);
  // 출석부 모범 풀이는 Python과 같이 순서를 지키는 dup 리스트를 반복 안에서 확인한다.
  assert.equal(checkRules(javaSolutions.attendance, 'java').rule, 'java-list-contains');
});

test('규칙이 권하는 Java 자료구조로 바꾼 풀이가 사이트 해석기에서 그대로 통과한다', () => {
  const ride = RIDE_LIST.replace('ArrayList<Integer> q = new ArrayList<>();', 'ArrayDeque<Integer> q = new ArrayDeque<>();').replace('q.remove(0)', 'q.poll()');
  assert.ok(passes('ride-queue', ride));
  const attend = ATTEND_LIST.replace('List<String> seen = new ArrayList<>();', 'HashSet<String> seen = new HashSet<>();')
    .replace('ArrayList<String> dup = new ArrayList<>();', 'LinkedHashSet<String> dup = new LinkedHashSet<>();').replace('dup.indexOf(name) < 0', '!dup.contains(name)');
  assert.ok(passes('attendance', attend));
  assert.equal(checkRules(ride, 'java'), null);
  assert.equal(checkRules(attend, 'java'), null);
});

test('Java 질문에는 해석기가 지원하는 문법 조건과 Java 관찰 포인트가 들어간다', () => {
  const prompt = buildReviewPrompt({ problem: byId('attendance'), config: REVIEW_PROBLEMS.attendance, source: ATTEND_LIST, results: [], lang: 'java' });
  assert.match(prompt, /학습자의 Java 코드/);
  assert.match(prompt, /해석기가 지원하는 문법 안에서만/);
  assert.match(prompt, /람다\(->\)와 메서드 참조\(::\)/);
  assert.match(prompt, /ArrayDeque에는 get\(i\)이 없다/);
  assert.match(prompt, /살펴볼 점: .*equals/);
  assert.doesNotMatch(prompt, /deque는 슬라이싱|f-string/);
  const py = buildReviewPrompt({ problem: byId('attendance'), config: REVIEW_PROBLEMS.attendance, source: 'x', results: [] });
  assert.doesNotMatch(py, /해석기|ArrayDeque/);
});

test('해석기가 지원하지 않는 Java 조각은 보여 주지 않는다', () => {
  assert.equal(javaSupported('HashSet<String> seen = new HashSet<>();\nseen.add(x);'), true);
  assert.equal(javaSupported('list.forEach(x -> System.out.println(x));'), false);
  assert.equal(javaSupported('Map<String, Integer> m = Map.of();'), false);
  assert.equal(javaSupported('switch (c) { case 1: break; }'), false);
  assert.equal(javaSupported('System.out.println("a -> b"); // x -> y'), true);
  const answer = code => JSON.stringify({ good: 'g', kind: 'efficiency', fixLine: 1, fixText: 'f', retest: 'r', retestInput: '', code });
  assert.equal(parseReview(answer('names.stream().distinct()'), 'a', [], 'java').code, '');
  assert.equal(parseReview(answer('names.stream().distinct()'), 'a', [], 'py').code, 'names.stream().distinct()');
  assert.equal(parseReview(answer('seen.add(name);'), 'a', [], 'java').code, 'seen.add(name);');
});

test('Java ruleReview·aiReview는 언어를 넘겨 받는다', async () => {
  assert.equal(ruleReview(byId('ride-queue'), RIDE_LIST, 'java').fix.text.includes('poll'), true);
  let asked = '';
  const review = await aiReview({ problem: byId('bracket'), source: javaSolutions.bracket, results: [], lang: 'java' },
    async prompt => { asked = prompt; return '{"good":"g","kind":"none","fixLine":0,"fixText":"f","retest":"r","retestInput":"","code":"s.chars().forEach(c -> {});"}'; });
  assert.match(asked, /학습자의 Java 코드/);
  assert.equal(review.code, '');
});

test('코드에 없는 클래스·이름을 말한 AI 문장은 문제의 도전 문장으로 바꾼다', async () => {
  const src = javaSolutions['ride-queue'];
  assert.equal(mentionsAbsent('클래스 대신 배열 두 개로 손님을 관리해 보세요.', src, 'java'), true);
  assert.equal(mentionsAbsent('직접 만든 Rider 클래스를 없애 보세요.', src, 'java'), true);
  assert.equal(mentionsAbsent('LinkedList 대신 배열로 원형 큐를 만들어 보세요.', src, 'java'), true);
  assert.equal(mentionsAbsent('ArrayDeque 대신 배열 두 개와 앞 번호로 큐를 흉내 내 보세요.', src, 'java'), false);
  assert.equal(mentionsAbsent('ArrayDeque 클래스는 앞에서 꺼내기가 빨라요.', src, 'java'), false);
  assert.equal(mentionsAbsent('손님 번호와 남은 횟수를 함께 담는 객체나 클래스를 사용하는 방법으로 도전해 보세요.', src, 'java'), true);
  assert.equal(mentionsAbsent('번호와 횟수를 int[] 배열로 묶어 큐에 넣어 보세요.', src, 'java'), false);
  assert.equal(mentionsAbsent('번호와 횟수를 튜플로 묶어 deque에 넣어 보세요.', 'from collections import deque', 'py'), false);
  assert.equal(mentionsAbsent('list 대신 deque를 쓰면 빨라요.', 'q = []\nq.pop(0)', 'py'), false);
  for (const config of Object.values(REVIEW_PROBLEMS)) assert.ok(config.challenge, '문제마다 도전 문장이 있어야 한다');
  const review = await aiReview({ problem: byId('ride-queue'), source: src, results: [], lang: 'java' },
    async () => '{"good":"g","kind":"none","fixLine":0,"fixText":"이미 효율적이에요. 클래스 대신 배열 두 개로 풀어 보세요.","retest":"r","retestInput":"","code":""}');
  assert.equal(review.fix.text, REVIEW_PROBLEMS['ride-queue'].challenge);
  assert.equal(review.kind, 'none');
  const kept = await aiReview({ problem: byId('ride-queue'), source: src, results: [], lang: 'java' },
    async () => '{"good":"g","kind":"none","fixLine":0,"fixText":"ArrayDeque 대신 배열과 앞 번호로 풀어 보세요.","retest":"r","retestInput":"","code":""}');
  assert.match(kept.fix.text, /배열과 앞 번호/);
  const output = await aiReview({ problem: byId('ride-queue'), source: src, results: [], lang: 'java' },
    async () => '{"good":"g","kind":"readability","fixLine":20,"fixText":"StringBuilder를 회차마다 새로 만들지 않고 하나만 쓰면 깔끔해요.","retest":"r","retestInput":"","code":"sb.setLength(0);"}');
  assert.equal(output.fix.text, REVIEW_PROBLEMS['ride-queue'].challenge);
  assert.equal(output.code, '');
});

test('none인데 도전이 없는 답과 Java 객체 배열 도전은 주제 도전 문장으로 바꾼다', () => {
  const fallback = '도전으로, 다른 방법으로 풀어 보세요.';
  const answer = text => JSON.stringify({ good: 'g', kind: 'none', fixLine: 0, fixText: text, retest: 'r', retestInput: '', code: '' });
  assert.equal(parseReview(answer('지금 코드의 구조를 그대로 유지해 보세요.'), 'a', [], 'py', fallback).fix.text, fallback);
  assert.equal(parseReview(answer('K가 0일 때도 결과를 잘 내는지 확인해 보세요.'), 'a', [], 'java', fallback).fix.text, fallback);
  assert.match(parseReview(answer('도전으로, 재귀 대신 스택으로 풀어 보세요.'), 'a', [], 'py', fallback).fix.text, /스택/);
  assert.equal(parseReview(answer('도전으로, Scanner 대신 BufferedReader와 StringTokenizer로 입력받아 보세요.'), 'Scanner', [], 'java', fallback).fix.text, fallback);
  assert.equal(mentionsAbsent('객체 배열에 점수와 이름을 함께 담아서 Arrays.sort로 풀어 보세요.', javaSolutions['report-sort'], 'java'), true);
});

test('Java 질문은 Arrays.sort를 1차원 배열에만 권하게 한다', () => {
  const prompt = buildReviewPrompt({ problem: byId('booth-select'), config: reviewConfigFor(byId('booth-select')), source: 'x', results: [], lang: 'java' });
  assert.match(prompt, /Arrays\.sort는 int\[\]·long\[\]·String\[\] 같은 1차원 배열에만/);
  assert.match(prompt, /도전으로 고르지 않는 것: .*시간 복잡도가 나쁜 방법/);
});

/* ---- 입력 제한 밖 경계 지적 막기 ---- */

test('질문에 입력 제한과 보장, 제한 밖 경계를 지적하지 말라는 말이 들어간다', () => {
  const problem = byId('subway-dijkstra');
  const prompt = buildReviewPrompt({ problem, config: reviewConfigFor(problem), source: 'x', results: [], lang: 'java' });
  assert.match(prompt, /입력 제한과 보장\(.*\): 첫 줄에 N M S T\. \(1 ≤ N ≤ 7/);
  assert.match(prompt, /입력 제한 밖에서만 생기는 경계는 어느 종류로도 지적하지 않는다/);
  assert.match(prompt, /robustness를 고르면 retestInput에는 제한을 지키면서 학습자 코드가 실제로 틀리는 바로 그 입력/);
});

// runner.run 대신 같은 모양의 동기 실행기
const javaRun = async ({ source, input, cases }) => gradeSubmission(runJava, source, input + '\n', cases);
const SUBWAY = javaSolutions['subway-dijkstra'];

test('검증기: 모범 풀이와 같은 답이거나 모범 풀이도 오류 나는 입력이면 false, 실제로 틀리면 true', async () => {
  const same = makeVerifier(javaRun, { lang: 'java', source: SUBWAY, reference: SUBWAY });
  assert.equal(await same('7 12 1 7\n1 2 20\n2 3 20\n3 4 20\n4 5 20\n5 6 20\n6 7 20\n1 3 20\n2 4 20\n3 5 20\n4 6 20\n5 7 20\n1 7 20'), false);
  // 정점 번호 100은 N ≤ 7을 어긴 입력이라 모범 풀이도 오류가 난다
  assert.equal(await same('2 1 1 100\n1 100 5'), false);
  const small = SUBWAY.replace('Arrays.fill(dist, 10000)', 'Arrays.fill(dist, 30)').replace('dist[target] == 10000', 'dist[target] == 30');
  const buggy = makeVerifier(javaRun, { lang: 'java', source: small, reference: SUBWAY });
  assert.equal(await buggy('3 2 1 3\n1 2 20\n2 3 20'), true);
  assert.equal(makeVerifier(javaRun, { lang: 'java', source: SUBWAY, reference: undefined }), null);
});

test('robustness 지적은 실제로 틀리는 입력일 때만 남고, 아니면 주제 도전 문장으로 바뀐다', async () => {
  const problem = byId('subway-dijkstra');
  const config = reviewConfigFor(problem);
  const answer = input => async () => JSON.stringify({ good: 'g', kind: 'robustness', fixLine: 1, fixText: '정점 번호가 100 이상이면 틀려요.', retest: 'r', retestInput: input, code: 'c' });
  const verify = makeVerifier(javaRun, { lang: 'java', source: SUBWAY, reference: SUBWAY });
  const off = await aiReview({ problem, source: SUBWAY, results: [], lang: 'java', verify }, answer('2 1 1 100\n1 100 5'));
  assert.equal(off.kind, 'none');
  assert.equal(off.fix.text, config.challenge);
  assert.equal(off.code, '');
  const empty = await aiReview({ problem, source: SUBWAY, results: [], lang: 'java' }, answer(''));
  assert.equal(empty.kind, 'none');
  const real = await aiReview({ problem, source: SUBWAY, results: [], lang: 'java', verify: async () => true }, answer('3 2 1 3\n1 2 20\n2 3 20'));
  assert.equal(real.kind, 'robustness');
  // 확인하지 못한 지적은 보여 주지 않는다
  const broken = await aiReview({ problem, source: SUBWAY, results: [], lang: 'java', verify: async () => { throw new Error('x'); } }, answer('3 2 1 3\n1 2 20\n2 3 20'));
  assert.equal(broken.kind, 'none');
});

test('모든 문제에 입력 제한이 있고, 채점 입력은 모두 제한을 지킨다', () => {
  assert.deepEqual(Object.keys(LIMITS).sort(), problems.map(p => p.id).sort());
  for (const p of problems) for (const c of problemCases(p)) assert.equal(withinLimits(p.id, c.input), true, `${p.id}: ${JSON.stringify(c.input)}`);
  for (const [id, c] of Object.entries(REVIEW_PROBLEMS)) assert.equal(withinLimits(id, c.retestInput), true, id);
  assert.equal(withinLimits('없는-문제', '1'), null);
});

test('범위·개수·줄 나눔·보장을 어긴 입력은 제한 밖이다', () => {
  for (const [id, input] of [
    ['subway-dijkstra', '3 2 1 3\n1 2 40\n2 3 20'], // 비용 20 초과
    ['subway-dijkstra', '2 1 1 100\n1 100 5'],
    ['subway-dijkstra', '3 2 1 3\n1 2 20'], // 간선이 모자람
    ['subway-dijkstra', '3 1 1 3 1 2 20'], // 한 줄에 다 적음
    ['bridge-cost', '10 0'],
    ['power-restore', '11 1\n1 1 1 1 1 1 1 1 1 1 1\n1 10 5'],
    ['locker-search', '3 5\n9 5 1'], // 오름차순이 아님
    ['folder-size', '3\n1 1 1\n2 3\n3 2'], // 트리가 아님
    ['course-party', '3 2 1\n1 2 1\n1 3 1'], // 돌아올 수 없음
    ['course-sudoku-four', '1 1 3 4\n3 4 1 2\n2 1 4 3\n4 3 2 0'], // 해가 없음
    ['fruit-stock', '1\nout apple 1'],
    ['find-leader', '3\n2 1 3\n1\n1'], // 대장이 없이 맴돎
    ['leaf-count', '3\n1 3'], // 부모 번호가 자기 번호보다 작지 않음
    ['mural-tiles', '3\n000\n000\n000'],
    ['add-two', ''],
  ]) assert.equal(withinLimits(id, input), false, `${id}: ${JSON.stringify(input)}`);
});

test('제한 밖 입력에서만 답이 다른 지적은 모범 풀이와 답이 달라도 보여 주지 않는다', async () => {
  const problem = byId('subway-dijkstra');
  // 최단 거리는 최대 6×20=120이라 무한대 200은 제한 안에서 안전하지만, 비용 150짜리 입력에서는 답이 달라진다.
  const source = SUBWAY.replaceAll('10000', '200');
  const verify = makeVerifier(javaRun, { lang: 'java', source, reference: SUBWAY });
  const outside = '3 2 1 3\n1 2 150\n2 3 150';
  assert.equal(await verify(outside), true);
  const reply = (kind, input, fixText = '무한대 200이 작아서 틀려요.') => async () => JSON.stringify({ good: 'g', kind, fixLine: 1, fixText, retest: '큰 비용', retestInput: input, code: '' });
  const ask = (...args) => aiReview({ problem, source, results: [], lang: 'java', verify }, reply(...args));
  assert.equal((await ask('robustness', outside)).kind, 'none');
  // 종류를 readability로 적어도 '틀려요'라고 하면 같은 확인을 거친다
  assert.equal((await ask('readability', '3 2 1 3\n1 2 20\n2 3 20')).kind, 'none');
  // 지적은 멀쩡하고 테스트 입력만 제한 밖이면 입력만 바꾼다
  const swapped = await ask('readability', outside, '하는 일이 드러나게 함수로 나눠요.');
  assert.equal(swapped.kind, 'readability');
  assert.notEqual(swapped.retestInput, outside);
  assert.equal(swapped.retest, reviewConfigFor(problem).retest);
});

test('검증기: 학습자 코드만 시간 초과면 실제로 틀린 것이고, 실행기 고장은 확인 실패다', async () => {
  const verifier = failure => makeVerifier(async ({ source }) => {
    if (source === 'mine') throw failure;
    return { replay: { out: '1', err: null } };
  }, { lang: 'py', source: 'mine', reference: 'ref' });
  assert.equal(await verifier(new DOMException('늦음', 'TimeoutError'))('1'), true);
  await assert.rejects(verifier(new Error('고장'))('1'), /고장/);
});

test('다른 문제를 풀라는 답은 도전 문장으로 바꾼다', () => {
  const text = '{"good":"g","kind":"none","fixLine":0,"fixText":"그대로 유지하고 다른 문제를 풀어 보세요.","retest":"r","retestInput":"","code":""}';
  assert.equal(parseReview(text, 'x', [], 'java', '도전!').fix.text, '도전!');
});
