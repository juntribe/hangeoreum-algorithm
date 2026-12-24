// ③ 풀이 보기에서 보여 주는 Java 풀이와, 단계마다 강조할 줄.
// 풀이 단계(step.line)는 Python 풀이(problem.code)의 줄 번호를 가리킨다. 여기서는 그 번호를 Java 줄에 잇는다.
//   { Python 줄 번호: 'Java 줄에 들어 있는 글자' } — 여러 줄이면 배열로 적고, 같은 글자가 여러 줄에 있으면 '글자@2'처럼 몇 번째인지 적는다.
// 코드는 모범 답안(javaSolutions)을 그대로 쓴다. 모범 답안과 푸는 방법이 다른 문제만 아래 CODE에 따로 둔다.
import { javaSolutions } from '../problems.js';

const CODE = {
  // 모범 답안은 ArrayList를 쓰지만 단계 풀이는 원형 연결 리스트를 따라간다. 노드는 번호, 연결은 next 배열로 나타낸다.
  'circle-out': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int k = sc.nextInt();
        int[] next = new int[n + 1];   // next[v] = v번 다음 사람
        int head = 1;
        int tail = head;
        for (int v = 2; v <= n; v++) {
            next[tail] = v;
            tail = v;
        }
        next[tail] = head;   // 마지막 노드를 처음과 이어 원을 만든다

        int prev = tail, cur = head;
        ArrayList<Integer> order = new ArrayList<>();
        while (order.size() < n) {
            for (int i = 0; i < k - 1; i++) {
                prev = cur;
                cur = next[cur];
            }
            order.add(cur);
            next[prev] = next[cur];   // cur를 건너뛰도록 다시 잇기
            cur = next[cur];
        }
        StringBuilder sb = new StringBuilder();
        for (int x : order) sb.append(x).append(' ');
        System.out.println(sb.toString().trim());
    }
}
`,
};

const LINES = {
  // 1. 워밍업
  'add-two': { 0: ['int a =', 'int b ='], 1: 'println(a + b)' },
  'apple-split': { 0: ['int n =', 'int k ='], 1: 'int each =', 2: 'int left =', 3: 'println' },
  receipt: { 1: 'int total = 0', 3: ['String name', 'int price', 'int qty'], 6: 'println(name', 7: 'println("TOTAL' },
  'even-odd-light': { 2: 'StringBuilder lights', 4: 'if (x % 2 == 0)', 5: "append('G')", 7: "append('R')", 8: 'println' },
  'piggy-bank': { 3: 'int answer = -1', 5: 'total += coins[day]', 7: 'answer = day + 1', 8: 'break;', 9: 'println' },
  'block-pyramid': { 0: 'int n =', 1: 'for (int i = 1', 2: ["append(' ')", "append('*')", 'println'] },
  // 2. 기초 도구
  handshake: { 1: 'int count = 0', 2: 'for (int i = 0', 4: 'count++', 5: 'println' },
  'sum-race': { 0: 'long n =', 1: 'println' },
  'pass-check': { 3: 'double limit', 7: 'equals("N"))', 9: 'equals("NlogN")', 11: 'equals("N^2")', 13: 'else ops =', 14: 'println' },
  tallest: { 3: ['int best =', 'int bestI ='], 5: 'if (h[i] > best)', 7: ['best = h[i];', 'bestI = i;'], 8: 'println' },
  'reverse-train': { 2: 'int left = 0', 4: ['int tmp', 'cars[left] = cars[right]', 'cars[right] = tmp'], 5: ['left++', 'right--'], 7: 'println' },
  'seat-rotate': { 2: 'int[][] b =', 5: 'b[c][n - 1 - r] =', 7: 'println' },
  palindrome: { 1: 'boolean ok = true', 3: 'if (s.charAt(i) !=', 4: 'ok = false', 6: 'println' },
  caesar: { 2: 'StringBuilder result', 4: 'result.append', 5: 'println' },
  compress: { 2: 'int count = 1', 3: 'for (int i = 1', 5: 'count++', 7: 'append(s.charAt(i - 1))', 8: 'count = 1;@2', 9: 'append(s.charAt(s.length() - 1))', 10: 'println' },
  'robot-cmd': { 2: 'int r = 1', 7: 'if (nr >= 1', 8: ['r = nr;', 'c = nc;'], 9: 'println' },
  snail: { 4: 'int r = 0', 6: 'board[r][c] = num', 9: 'd = (d + 1) % 4', 13: 'println' },
  'block-drop': { 1: 'g[i] = sc.next()', 3: 'int empty =', 7: "g[empty][col] = '#'", 8: 'empty--', 10: 'println' },
  // 3. 자료구조
  'plate-stack': { 1: 'stack = new', 2: 'for (int t', 5: 'stack.push', 7: 'println(stack.pop())', 9: 'println("EMPTY")' },
  bracket: { 1: 'stack = new', 5: 'stack.push', 7: 'ok = false;@1', 10: 'char top =', 11: "if ((ch == ')'", 12: 'ok = false;@2', 15: 'ok = false;@3', 16: 'println' },
  'warmer-day': { 3: 'stack = new', 5: 'while (', 7: 'ans[j] = i - j', 8: 'stack.push(i)', 9: 'println' },
  'ride-queue': { 4: ['q = new', 'q.add(i)'], 5: 'while (', 7: 'for (int t = 0; t < m; t++)@1', 8: 'ride[t] = q.poll()', 9: 'println', 13: 'q.add(p)' },
  'circle-out': { 6: ['int head', 'int tail'], 9: ['next[tail] = v', 'tail = v;'], 11: 'next[tail] = head', 13: 'int prev', 17: ['prev = cur', 'cur = next[cur];@1'], 18: 'order.add(cur)', 19: 'next[prev] =', 20: 'cur = next[cur];@2', 21: 'println' },
  'sushi-rail': { 2: 'rail.addLast(x)', 3: 'if (x == t)', 4: 'if (idx <= n - idx)', 5: 'rail.addLast(rail.pollFirst())', 6: 'println("L "', 8: 'rail.addFirst(rail.pollLast())', 9: 'println("R "', 10: 'println(sb' },
  'window-peak': { 3: 'dq = new', 7: 'while (', 8: 'dq.addLast(i)', 10: 'dq.pollFirst()', 12: 'sb.append(temp', 13: 'println' },
  attendance: { 2: 'dup = new', 4: 'String name = sc', 6: '!dup.contains(name)', 7: 'dup.add(name)', 9: 'seen.add(name)', 12: 'println(name)', 14: 'println("NONE")' },
  'fruit-stock': { 1: 'stock = new', 6: 'getOrDefault', 8: 'stock.get(fruit) - cnt', 9: 'for (String fruit', 10: 'println' },
  'webtoon-cache': { 3: 'saved = new', 7: ['saved.remove(x)', 'saved.add(x)'], 9: 'downloads++', 11: 'saved.remove(oldest)', 12: 'saved.add(x)', 14: 'println(sb)' },
  anagram: { 1: 'groups = new', 4: ['char[] cs', 'Arrays.sort', 'String key'], 6: 'groups.put', 7: 'groups.get(key).add(w)', 9: 'println' },
};

// 화면에는 풀이만 남긴다: import와 class·main 껍데기를 벗기고, 도우미 메서드가 있으면 main은 남긴다.
function body(source) {
  const lines = source.trimEnd().split('\n').filter(line => !line.startsWith('import '));
  const from = lines.findIndex(line => line.startsWith('public class Main'));
  let inner = lines.slice(from + 1, -1);
  while (inner[0]?.trim() === '') inner = inner.slice(1);
  const onlyMain = /^ {4}public static void main/.test(inner[0]) && inner.at(-1) === '    }' && !inner.slice(1, -1).some(line => /^ {0,4}\S/.test(line));
  const cut = onlyMain ? 8 : 4;
  return (onlyMain ? inner.slice(1, -1) : inner).map(line => line.slice(Math.min(cut, line.search(/\S|$/))));
}

function find(code, spec) {
  const [, text, nth] = /^(.*?)(?:@(\d+))?$/.exec(spec);
  const at = code.flatMap((line, i) => (line.includes(text) ? [i] : []));
  if (nth ? at.length < nth : at.length !== 1) throw new Error(`Java 줄을 하나로 정할 수 없어요: ${spec} (${at.length}줄)`);
  return at[(nth ?? 1) - 1];
}

export const javaGuideSource = id => CODE[id] ?? javaSolutions[id];
export const JAVA_GUIDE_IDS = Object.keys(LINES);

// { code: 보여 줄 줄들, lines: { Python 줄 번호: [Java 줄 번호] } }. 아직 이어 두지 않은 문제는 null.
export function javaGuide(id) {
  if (!LINES[id]) return null;
  const code = body(javaGuideSource(id));
  return { code, lines: Object.fromEntries(Object.entries(LINES[id]).map(([line, specs]) => [line, [specs].flat().map(spec => find(code, spec))])) };
}
