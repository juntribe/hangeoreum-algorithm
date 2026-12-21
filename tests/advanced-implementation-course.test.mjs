import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advancedLessons } from '../src/learning/implementation/advancedLessons.js';
import { gradeSubmission } from '../src/runtimes/judge.js';
import { runJava } from '../src/runtimes/java.js';
import { implementationHref, parseRoute } from '../src/routes.js';

const solutions = {
  'union-find': `static int find(int x) {
    if (parent[x] != x) parent[x] = find(parent[x]);
    return parent[x];
}
static boolean unite(int a, int b) {
    a = find(a);
    b = find(b);
    if (a == b) return false;
    if (size[a] < size[b]) {
        int swap = a;
        a = b;
        b = swap;
    }
    parent[b] = a;
    size[a] += size[b];
    return true;
}`,
  'graph-traversal': `static String bfs(int[][] graph, int start) {
    int[] queue = new int[graph.length];
    boolean[] seen = new boolean[graph.length];
    int head = 0;
    int tail = 0;
    queue[tail++] = start;
    seen[start] = true;
    String order = "";
    while (head < tail) {
        int u = queue[head++];
        order += " " + u;
        for (int v = 0; v < graph.length; v++) {
            if (graph[u][v] != 0 && !seen[v]) {
                seen[v] = true;
                queue[tail++] = v;
            }
        }
    }
    return order.trim();
}
static String dfs(int[][] graph, int start) {
    return visit(graph, start, new boolean[graph.length]).trim();
}
static String visit(int[][] graph, int u, boolean[] seen) {
    seen[u] = true;
    String order = " " + u;
    for (int v = 0; v < graph.length; v++) {
        if (graph[u][v] != 0 && !seen[v]) order += visit(graph, v, seen);
    }
    return order;
}`,
  'topological-sort': `static String topologicalOrder(int[][] graph) {
    int n = graph.length;
    int[] degree = new int[n];
    int[] queue = new int[n];
    int head = 0;
    int tail = 0;
    for (int u = 0; u < n; u++) {
        for (int v = 0; v < n; v++) degree[v] += graph[u][v];
    }
    for (int i = 0; i < n; i++) if (degree[i] == 0) queue[tail++] = i;
    String order = "";
    while (head < tail) {
        int u = queue[head++];
        order += " " + u;
        for (int v = 0; v < n; v++) {
            if (graph[u][v] == 1) {
                degree[v]--;
                if (degree[v] == 0) queue[tail++] = v;
            }
        }
    }
    if (head < n) return "CYCLE";
    return order.trim();
}`,
  'shortest-path': `static int[] shortestDistances(int[][] cost, int start) {
    int n = cost.length;
    int[] dist = new int[n];
    boolean[] done = new boolean[n];
    for (int i = 0; i < n; i++) dist[i] = -1;
    dist[start] = 0;
    for (int count = 0; count < n; count++) {
        int chosen = -1;
        for (int i = 0; i < n; i++) {
            if (dist[i] >= 0 && !done[i] && (chosen == -1 || dist[i] < dist[chosen])) chosen = i;
        }
        if (chosen == -1) break;
        done[chosen] = true;
        for (int to = 0; to < n; to++) {
            if (cost[chosen][to] < 0) continue;
            int candidate = dist[chosen] + cost[chosen][to];
            if (dist[to] < 0 || candidate < dist[to]) dist[to] = candidate;
        }
    }
    return dist;
}`,
  'minimum-spanning-tree': `static int minimumCost(int vertices, int[][] edges) {
    int[] parent = new int[vertices];
    for (int i = 0; i < vertices; i++) parent[i] = i;
    int chosen = 0;
    int total = 0;
    for (int i = 0; i < edges.length && chosen < vertices - 1; i++) {
        int a = find(parent, edges[i][0]);
        int b = find(parent, edges[i][1]);
        if (a == b) continue;
        parent[b] = a;
        total += edges[i][2];
        chosen++;
    }
    if (chosen != vertices - 1) return -1;
    return total;
}
static int find(int[] parent, int x) {
    if (parent[x] != x) parent[x] = find(parent, parent[x]);
    return parent[x];
}`,
  backtracking: `static int countQueens(int n) {
    return search(0, new int[n]);
}
static int search(int row, int[] columns) {
    if (row == columns.length) return 1;
    int count = 0;
    for (int col = 0; col < columns.length; col++) {
        boolean safe = true;
        for (int prev = 0; prev < row; prev++) {
            if (columns[prev] == col || Math.abs(columns[prev] - col) == row - prev) {
                safe = false;
                break;
            }
        }
        if (safe) {
            columns[row] = col;
            count += search(row + 1, columns);
        }
    }
    return count;
}`,
  'dynamic-programming': `static int waysMemo(int n) {
    return count(n, new int[n + 1]);
}
static int count(int n, int[] memo) {
    if (n < 2) return 1;
    if (memo[n] == 0) memo[n] = count(n - 1, memo) + count(n - 2, memo);
    return memo[n];
}
static int waysTable(int n) {
    if (n < 2) return 1;
    int[] ways = new int[n + 1];
    ways[0] = 1;
    ways[1] = 1;
    for (int i = 2; i <= n; i++) ways[i] = ways[i - 1] + ways[i - 2];
    return ways[n];
}`,
  greedy: `static int maximumCount(int[][] intervals) {
    int last = -1;
    int count = 0;
    while (true) {
        int best = -1;
        for (int i = 0; i < intervals.length; i++) {
            if (last != -1 && intervals[i][0] < intervals[last][1]) continue;
            if (best == -1 || intervals[i][1] < intervals[best][1]) best = i;
        }
        if (best == -1) break;
        last = best;
        count++;
    }
    return count;
}`,
};

for (const { id, demos, exercise } of advancedLessons) {
  test(`${id}: each demo has complete rows, a reachable quiz and valid route`, () => {
    assert.deepEqual(parseRoute(implementationHref(id, 'java')), { page: 'learn', sub: 'implementation', id, view: 'java' });
    for (const demo of demos) {
      assert.ok(demo.steps.length > 1);
      for (const step of demo.steps) {
        assert.ok(step.rows.every(row => row.length === demo.columns.length));
        if (step.quiz) assert.ok(step.quiz.choices.includes(step.quiz.answer));
      }
      assert.equal(demo.steps.at(-1).quiz, undefined);
    }
    assert.ok(demos.some(demo => demo.steps.some(step => step.quiz)));
  });

  test(`${id}: real Java grading accepts the complete solution and rejects the starter`, () => {
    const evaluate = methods => gradeSubmission(runJava, exercise.sourceOf(methods), exercise.cases[0].input, exercise.cases).results;
    const results = evaluate(solutions[id]);
    assert.ok(results.every(result => result.ok), JSON.stringify(results));
    assert.ok(evaluate(exercise.starter).some(result => !result.ok));
  });
}

test('graph traces show the same states and termination decisions as the Java examples', () => {
  const byId = Object.fromEntries(advancedLessons.map(lesson => [lesson.id, lesson.demos]));
  const final = (id, example = 0) => byId[id][example].steps.at(-1);
  assert.match(final('graph-traversal').status, /0 → 1 → 2 → 3 → 4 → 5/);
  assert.match(final('graph-traversal', 1).status, /0 → 1 → 3 → 4 → 5 → 2/);
  assert.match(final('topological-sort', 1).message, /순환/);
  assert.deepEqual(final('shortest-path').rows.map(row => row[2]), [0, 4, 2, 7, 8, '∞']);
  assert.match(final('minimum-spanning-tree').status, /비용 합 7/);
  assert.deepEqual(final('union-find').rows.filter(([node, parent]) => node === parent), [[0, 0, 6]]);
  assert.equal(final('dynamic-programming').rows.at(-1)[1], 8);
  assert.match(final('greedy').status, /B → C → D/);
});
