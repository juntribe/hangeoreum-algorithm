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
  // 모범 답안은 재귀로 깊이를 구하지만 단계 풀이는 스택에 (직원, 깊이)를 담아 따라간다.
  'org-depth': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        int[] head = new int[n], next = new int[n];   // 상사마다 직속 부하를 이어 둔다
        Arrays.fill(head, -1);
        for (int child = 1; child < n; child++) {
            int boss = s.nextInt() - 1;
            next[child] = head[boss];
            head[boss] = child;
        }
        ArrayDeque<int[]> stack = new ArrayDeque<>();
        stack.push(new int[]{0, 0});
        int best = 0;
        while (!stack.isEmpty()) {
            int[] cur = stack.pop();
            int u = cur[0], depth = cur[1];
            best = Math.max(best, depth);
            for (int c = head[u]; c != -1; c = next[c]) {
                stack.push(new int[]{c, depth + 1});
            }
        }
        System.out.println(best);
    }
}
`,
  // 모범 답안은 놓은 퀸을 지우지 않고 덮어쓰지만 단계 풀이는 지우는 단계를 보여 준다.
  queens: `import java.util.*;

public class Main {
    static int count(int row, int[] cols) {
        if (row == cols.length) return 1;
        int total = 0;
        for (int col = 0; col < cols.length; col++) {
            boolean ok = true;
            for (int r = 0; r < row; r++) {
                if (cols[r] == col || Math.abs(cols[r] - col) == row - r) ok = false;
            }
            if (!ok) continue;
            cols[row] = col;
            total += count(row + 1, cols);
            cols[row] = -1;
        }
        return total;
    }

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        int[] cols = new int[n];
        Arrays.fill(cols, -1);
        System.out.println(count(0, cols));
    }
}
`,
  // 모범 답안은 후보마다 모든 단서를 보지만 단계 풀이는 단서마다 후보를 걸러 낸다.
  'course-baseball': `import java.util.*;

public class Main {
    static boolean fits(String p, String guess, int exact, int misplaced) {
        int same = 0, common = 0;
        for (int i = 0; i < 3; i++) {
            if (p.charAt(i) == guess.charAt(i)) same++;
            if (guess.indexOf(p.charAt(i)) >= 0) common++;
        }
        return same == exact && common == exact + misplaced;
    }

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        ArrayList<String> candidates = new ArrayList<>();
        for (int a = 1; a <= 5; a++) {
            for (int b = 1; b <= 5; b++) {
                for (int c = 1; c <= 5; c++) {
                    if (a != b && a != c && b != c) candidates.add("" + a + b + c);
                }
            }
        }
        int q = s.nextInt();
        for (int i = 0; i < q; i++) {
            String guess = s.next();
            int exact = s.nextInt(), misplaced = s.nextInt();
            ArrayList<String> left = new ArrayList<>();
            for (String p : candidates) {
                if (fits(p, guess, exact, misplaced)) left.add(p);
            }
            candidates = left;
        }
        System.out.println(candidates.size());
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
  // 4. 정렬·탐색
  'bubble-sort': { 1: 'arr[i] = sc', 2: 'for (int i = 0; i < n - 1', 3: 'for (int j', 4: 'if (arr[j] >', 5: ['int tmp', 'arr[j] = arr[j + 1]', 'arr[j + 1] = tmp'], 6: 'println' },
  'insertion-cards': { 2: 'int moves', 4: ['int key', 'int j ='], 7: ['arr[j + 1] = arr[j]', 'j--', 'moves++'], 10: 'arr[j + 1] = key', 11: 'println(sb' },
  'report-sort': { 4: ['name[i] = sc', 'score[i] = sc'], 5: ['for (int i = 1', 'String kn', 'int ks', 'int j =', 'while (', 'name[j + 1] = name[j]', 'score[j + 1] = score[j]', 'j--', 'name[j + 1] = kn', 'score[j + 1] = ks'], 7: 'println' },
  updown: { 1: 'int lo = 1', 4: ['int mid', 'sb.append(mid)'], 7: 'break', 9: 'lo = mid + 1', 11: 'hi = mid - 1', 12: 'println(sb', 13: 'println(count)' },
  'locker-search': { 2: 'int lo = 0', 4: 'int mid', 6: 'lo = mid + 1', 8: 'hi = mid;', 9: 'println' },
  'lamp-radius': { 9: 'int lo = 0', 12: 'if (ok(mid))', 13: 'hi = mid;', 15: 'lo = mid + 1', 16: 'println' },
  'two-boxes': { 2: 'int l = 0', 5: 'int s =', 8: ['found = true', 'break'], 10: 'l++', 12: 'r--', 14: 'println(a[l]', 16: 'println(-1)' },
  'visit-window': { 2: 'window += v[i];', 3: 'int best', 5: 'window += v[i] -', 6: 'best = Math.max', 7: 'println' },
  'shortest-sum': { 4: 'l = 0', 6: 'total += a[r]', 8: 'best = Math.min', 10: ['total -= a[l]', 'l++'], 11: 'println' },
  'rain-sum': { 2: 'new int[n + 1]', 4: 'P[i + 1] =', 7: ['int a =', 'int b ='], 8: 'println' },
  'fast-queries': { 1: 'long[] P', 4: 'P[i + 1] =', 7: 'sb.append' },
  'farm-sum': { 2: 'int[][] P', 5: 'P[i][j] =', 8: 'int r1', 9: 'println' },
  'course-points': { 1: 'a[i] =', 2: 'Arrays.sort', 4: 'println' },
  'course-membership': { 2: 'Arrays.sort', 5: 'int mid', 6: 'println' },
  'course-palindrome': { 9: 'int l = 0', 12: 'println' },
  'course-cave': { 3: 'for (int i = 0; i < n', 10: 'int v = a[i] + b', 12: 'println' },
  'course-router': { 1: 'Arrays.sort', 9: ['if (count >= c)', 'else hi = d'], 11: 'println' },
  // 5. 재귀·완전탐색
  matryoshka: { 2: 'if (d == 0)', 4: 'int total', 5: 'for (int i', 6: 'total += count', 7: 'return total', 8: 'println' },
  hanoi: { 3: 'move(n - 1, start, end, via)', 4: 'println(start', 5: 'move(n - 1, via', 8: 'println((1 << n)', 9: 'move(n, 1, 2, 3)' },
  'folder-size': { 2: ['int[] head = new', 'Arrays.fill'], 8: 'int total', 10: 'total += size', 11: 'return total', 13: 'println' },
  'mural-tiles': { 1: 'wall[i] = s.next', 14: 'if (same(', 15: 'count++', 18: 'int half', 25: 'println' },
  'all-lights': { 5: 'println(sb)', 7: 'lights[i] = 0', 9: 'lights[i] = 1', 12: 'choose(0, new' },
  outfit: { 4: 'println(sb)', 7: 'picked.add(i)', 9: 'picked.remove', 10: 'choose(1)' },
  'lock-code': { 5: 'println(sb)', 10: ['used[x] = true', 'path.add(x)'], 13: ['path.remove', 'used[x] = false'], 14: 'dfs();@2' },
  queens: { 1: ['int[] cols = new', 'Arrays.fill'], 5: 'return 1', 10: 'cols[row] = col;', 12: 'cols[row] = -1', 15: 'println' },
  'coin-change': { 1: 'int count', 2: 'for (int coin', 3: 'count +=', 4: 'n %=', 5: 'println' },
  'booth-select': { 4: ['s[i] = sc', 'e[i] = sc'], 5: ['for (int i = 1', 'int ks', 'int j =', 'while (', 's[j + 1] = s[j]', 'e[j + 1] = e[j]', 'j--', 's[j + 1] = ks', 'e[j + 1] = ke'], 9: 'if (s[i] >= end)', 11: ['count++', 'end = e[i]'], 12: 'println' },
  'biggest-number': { 2: 'for (int i = 1', 3: 'String key', 5: 'while (', 6: ['nums[j + 1] = nums[j]', 'j--'], 8: 'nums[j + 1] = key', 9: 'println' },
  'fuel-stops': { 2: 'price[i] = s', 6: 'cheap = Math.min', 7: 'total +=', 8: 'println' },
  'min-brackets': { 0: 'String expr', 8: 'if (minus)', 9: 'result -= num', 11: 'result += num', 13: "if (ch == '-')", 15: 'println' },
  'clay-merge': { 3: 'pq.add(s', 5: 'while (', 6: ['int a =', 'int b ='], 9: 'pq.add(a + b)', 10: 'println' },
  'course-fibonacci': { 1: ['int[] f', 'f[1] = 1'], 3: 'f[i] =', 4: 'println' },
  'course-cantor': { 3: 'return "-"', 5: 'return side', 7: 'println' },
  'course-password': { 2: 'Arrays.sort', 5: 'if (vowels >= 1', 6: 'println(word)' },
  'course-subset': { 1: 'a[i] = s', 4: 'if (i == a.length)', 6: 'println' },
  'course-treasure': { 1: ['Arrays.sort(a)', 'Arrays.sort(b)'], 5: 'total +=', 6: 'println' },
  'course-baseball': { 0: 'candidates.add(', 8: ['for (String p', 'if (fits(', 'candidates = left'], 9: 'println' },
  'course-lucky': { 1: 'a[x.charAt(i)', 9: 'out += dfs', 12: 'println' },
  'course-library': { 2: 'Arrays.sort', 4: ['total -= 2', 'total += 2', 'println'] },
  'course-chess-paint': { 0: 'int r =', 10: 'best = Math.min', 11: 'println' },
  'course-candy': { 9: 'Math.max(a, b)', 11: 'int best = score(g)', 19: 'println' },
  'course-alphabet-path': { 4: 'int best = count', 12: 'println' },
  'course-sudoku-four': { 0: 'g[i][j] = s', 10: 'g[y][x] = v;', 16: 'println' },
  'course-archery': { 1: 'other[i] = s', 13: 'mine[4] = remain', 17: ['println(-1)', 'System.out.print('] },
  'course-sheep-wolf': { 2: ['edges[i][0] = s', 'edges[i][1] = s'], 8: 'int best = sheep', 15: 'println' },
  'course-vanishing-tiles': { 7: 'int solve(', 22: 'println' },
  // 6. 그래프·트리
  'maze-bfs': { 5: 'dist[0][0] = 0', 8: ['int[] cur', 'int y = cur'], 11: 'if (ny >= 0', 13: ['dist[ny][nx] = dist', 'q.add(new int[]{ny'], 14: 'println' },
  'island-count': { 4: 'boolean[][] seen', 14: 'int p = q.poll', 20: 'println' },
  'fire-maze': { 4: 'int[][] fire', 17: ['fire[y][x] = fire', 'q.add(y*c+x)'], 24: 'int p = q.poll(), y', 33: ['println(dist[p]', 'println("IMPOSSIBLE")'] },
  'button-bfs': { 3: 'dist[start] = 0', 6: 'int u = q.poll', 13: 'println' },
  'leaf-count': { 2: 'boolean[] hasChild', 4: 'hasChild[s.nextInt()]', 8: 'count++', 9: 'println' },
  'er-heap': { 3: 'heap = new', 5: 'heap.add', 8: 'heap.poll()', 9: 'println' },
  'org-depth': { 5: 'stack.push(new int[]{0', 9: 'best = Math.max', 12: 'println' },
  'running-median': { 2: 'lower = new', 12: 'println' },
  'one-transfer': { 3: 'int best', 5: 'int via', 7: 'best = via', 8: 'println' },
  'subway-dijkstra': { 8: 'dist[start] = 0', 11: 'int entry', 16: ['dist[v] = total', 'heap.add(total'], 18: 'println' },
  'delivery-town': { 9: 'dist[start] = 0', 12: 'int entry', 17: ['dist[v] = total', 'heap.add(total'], 19: ['count++', 'println'] },
  'wall-break': { 4: 'q.add(0)', 8: 'int key', 21: ['println(dist', 'println(-1)'] },
  'find-leader': { 1: 'parent[i] = s', 3: 'int x =', 5: 'x = parent[x]', 6: 'println' },
  'friend-groups': { 17: 'int count = n', 20: 'if (join(', 22: 'println' },
  'same-group': { 1: 'init(n);', 20: 'join(a,b);', 22: 'println' },
  'bridge-cost': { 21: 'Arrays.sort', 24: 'if (join(', 25: ['total += e/100', 'chosen++'], 27: 'println' },
  'build-order': { 9: 'ready.add(v)', 13: ['int v = ready.poll', 'order = count'], 18: 'println', 21: 'println' },
  'course-queues': { 6: 'current += a[i];', 8: 'answer = left', 14: ['if (current > target)', 'current -= a[', 'left++', 'current += a[right', 'right++'], 20: 'println' },
  'course-graph-orders': { 10: 'out.append(u)@1', 13: 'dfs(g, new', 23: 'q.add(v)', 24: 'println@2' },
  'course-free-jump': { 3: 'q.add(start)', 9: 'q.addFirst', 10: 'q.addLast', 11: 'println' },
  'course-party': { 11: 'used[u] = true', 17: 'println' },
  // 7. DP
  stairs: { 1: 'int[] dp', 2: 'dp[0] = 1', 4: 'dp[i] = dp[i - 1]', 6: 'dp[i] += dp', 7: 'println' },
  'grid-paths': { 3: 'dp[0][0] = 1', 8: 'dp[i][j] =', 9: 'println' },
  'snack-bag': { 1: 'int[] dp', 5: 'dp[c] =', 6: 'println' },
  'typo-fix': { 7: ['dp[i][0] = i', 'dp[0][j] = j'], 11: 'dp[i][j] = dp', 13: 'dp[i][j] = Math', 14: 'println' },
  'course-rgb': { 1: 'int n =', 4: ['int x =', 'int y =', 'int z =', 'r = x', 'g = y', 'b = z'], 5: 'println' },
  'course-lis': { 2: 'dp[i] = 1', 6: 'dp[i] = Math.max', 7: 'println' },
  'course-lcs': { 2: 'int[][] dp', 6: '= dp[i - 1][j - 1] + 1', 8: 'else dp', 9: 'println' },
  'course-kadane': { 2: 'int n =', 4: ['end = Math', 'best = Math'], 6: 'println' },
  'course-bitonic': { 2: ['up[i] = 1', 'down[i] = 1'], 9: 'down[i] = Math', 10: ['best = Math', 'println'] },
  'course-tile-three': { 2: 'dp[0] = 1', 6: ['dp[w] = 3', 'dp[w] += 2'], 7: 'println' },
  // 8. 실전
  'park-day': { 6: 'Arrays.sort', 11: 'dp[i+1] =', 12: 'println' },
  'truck-capacity': { 2: ['lo = Math.max', 'hi += boxes'], 12: ['if (trucks <= limit)', 'else lo = cap+1'], 16: 'println' },
  'power-restore': { 24: 'Arrays.sort', 27: 'if (join(', 28: ['total += e/100', 'chosen++'], 30: 'println' },
  'course-lotto-rank': { 2: 'same++', 3: 'println' },
  'course-base-primes': { 1: ['digits = (n % k)', 'n /= k'], 5: 'if (prime(value))', 12: 'println' },
  'course-parking': { 2: 'Arrays.fill', 9: 'total[car] += time', 13: ['total[car] += end', 'println'] },
  'course-personality': { 0: 'int[] a', 4: 'if (x != 0)', 9: 'println' },
  'course-gifts': { 5: ['g[a][b]++', 'index[a]++', 'index[b]--'], 9: 'int d =', 13: 'println' },
  'course-card-rounds': { 1: 'deck[i] = s', 16: ['int cost = 0', 'while (cost'], 22: 'println' },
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

// { code: 보여 줄 줄들, lines: { Python 줄 번호: [Java 줄 번호] } }. 모든 문제에 있어야 한다(tests/java-guide.test.mjs).
export function javaGuide(id) {
  if (!LINES[id]) return null;
  const code = body(javaGuideSource(id));
  return { code, lines: Object.fromEntries(Object.entries(LINES[id]).map(([line, specs]) => [line, [specs].flat().map(spec => find(code, spec))])) };
}
