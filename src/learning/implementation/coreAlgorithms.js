// 그래프와 설계 기법 단원의 핵심 코드. 가림은 모두 1번이고, 그 예제의 예측 퀴즈를 맞히면 열린다.
import { coreLines } from './coreCode.js';

export const unionFindCore = {
  java: coreLines(`
|static int find(int x) {
climb|    if (parent[x] != x) {
climb|        parent[x] = ⟦1:find(parent[x])⟧;
|    }
root|    return parent[x];
|}
|
|static boolean unite(int a, int b) {
find|    a = find(a);
find|    b = find(b);
find|    if (a == b) return false;
swap|    if (size[a] < size[b]) {
swap|        int bigger = b;
swap|        b = a;
swap|        a = bigger;
|    }
join|    parent[b] = a;
join|    size[a] += size[b];
|    return true;
|}`),
  py: coreLines(`
|def find(x):
climb|    if parent[x] != x:
climb|        parent[x] = ⟦1:find(parent[x])⟧
root|    return parent[x]
|
|def unite(a, b):
find|    a, b = find(a), find(b)
find|    if a == b: return False
swap|    if size[a] < size[b]:
swap|        a, b = b, a
join|    parent[b] = a
join|    size[a] += size[b]
|    return True`),
};

export const bfsCore = {
  java: coreLines(`
|static String bfs(int[][] graph, int start) {
|    int n = graph.length;
|    int[] queue = new int[n];
|    boolean[] seen = new boolean[n];
|    int head = 0;
|    int tail = 0;
start|    queue[tail++] = start;
start|    seen[start] = true;
|    String order = "";
loop|    while (head < tail) {
visit|        int u = ⟦1:queue[head++]⟧;
visit|        order += " " + u;
|        for (int v = 0; v < n; v++) {
push|            if (graph[u][v] == 1
push|                && !seen[v]) {
push|                seen[v] = true;
push|                queue[tail++] = v;
|            }
|        }
|    }
end|    return order.trim();
|}`),
  py: coreLines(`
|from collections import deque
|
|def bfs(graph, start):
start|    queue = deque([start])
start|    seen = {start}
|    order = []
loop|    while queue:
visit|        u = ⟦1:queue.popleft()⟧
visit|        order.append(u)
|        for v in range(len(graph)):
push|            if graph[u][v] and v not in seen:
push|                seen.add(v)
push|                queue.append(v)
end|    return order`),
};

export const dfsCore = {
  java: coreLines(`
|static String visit(int[][] graph, int u,
|                    boolean[] seen) {
enter|    seen[u] = true;
enter|    String order = " " + u;
next|    for (⟦1:int v = 0; v < graph.length; v++⟧) {
next|        if (graph[u][v] == 1 && !seen[v]) {
next|            order += visit(graph, v, seen);
|        }
|    }
end|    return order;
|}`),
  py: coreLines(`
|def visit(graph, u, seen, order):
enter|    seen.add(u)
enter|    order.append(u)
next|    for v in ⟦1:range(len(graph))⟧:
next|        if graph[u][v] and v not in seen:
next|            visit(graph, v, seen, order)
end|    return order`),
};

export const topologicalCore = {
  java: coreLines(`
|static String topologicalOrder(
|        int[][] graph) {
|    int n = graph.length;
|    int[] degree = new int[n];
|    int[] queue = new int[n];
|    int head = 0;
|    int tail = 0;
count|    for (int u = 0; u < n; u++) {
count|        for (int v = 0; v < n; v++) {
count|            degree[v] += graph[u][v];
|        }
|    }
ready|    for (int v = 0; v < n; v++) {
ready|        if (⟦1:degree[v] == 0⟧) queue[tail++] = v;
|    }
|    String order = "";
|    while (head < tail) {
take|        int u = queue[head++];
take|        order += " " + u;
|        for (int v = 0; v < n; v++) {
cut|            if (graph[u][v] == 0) continue;
cut|            degree[v]--;
cut|            if (⟦1:degree[v] == 0⟧)
cut|                queue[tail++] = v;
|        }
|    }
end|    if (head < n) return "CYCLE";
end|    return order.trim();
|}`),
  py: coreLines(`
|from collections import deque
|
|def topological_order(graph):
|    n = len(graph)
|    degree = [0] * n
count|    for row in graph:
count|        for v in range(n):
count|            degree[v] += row[v]
|    queue = deque()
ready|    for v in range(n):
ready|        if ⟦1:degree[v] == 0⟧: queue.append(v)
|    order = []
|    while queue:
take|        u = queue.popleft()
take|        order.append(u)
|        for v in range(n):
cut|            if graph[u][v] == 0: continue
cut|            degree[v] -= 1
cut|            if ⟦1:degree[v] == 0⟧: queue.append(v)
end|    return order if len(order) == n else None`),
};

export const shortestPathCore = {
  java: coreLines(`
|static int[] shortestDistances(int[][] cost,
|                               int start) {
|    int n = cost.length;
|    int[] dist = new int[n];
|    boolean[] done = new boolean[n];
init|    for (int i = 0; i < n; i++) dist[i] = -1;
init|    dist[start] = 0;
|    while (true) {
choose|        int u = -1;
choose|        for (int i = 0; i < n; i++) {
choose|            if (done[i] || dist[i] < 0)
choose|                continue;
choose|            if (u == -1 || ⟦1:dist[i] < dist[u]⟧)
choose|                u = i;
choose|        }
stop|        if (u == -1) return dist;
settle|        done[u] = true;
relax|        for (int v = 0; v < n; v++) {
relax|            if (cost[u][v] < 0) continue;
relax|            int d = dist[u] + cost[u][v];
relax|            if (dist[v] < 0 || d < dist[v]) {
relax|                dist[v] = d;
|            }
|        }
|    }
|}`),
  py: coreLines(`
|def shortest_distances(cost, start):
|    n = len(cost)
|    done = [False] * n
init|    dist = [-1] * n
init|    dist[start] = 0
|    while True:
choose|        u = -1
choose|        for i in range(n):
choose|            if done[i] or dist[i] < 0:
choose|                continue
choose|            if u == -1 or ⟦1:dist[i] < dist[u]⟧:
choose|                u = i
stop|        if u == -1: return dist
settle|        done[u] = True
relax|        for v in range(n):
relax|            if cost[u][v] < 0: continue
relax|            d = dist[u] + cost[u][v]
relax|            if dist[v] < 0 or d < dist[v]:
relax|                dist[v] = d`),
};

export const spanningTreeCore = {
  java: coreLines(`
|static int minimumCost(int n, int[][] edges) {
|    int[] parent = new int[n];
|    for (int i = 0; i < n; i++) parent[i] = i;
|    int chosen = 0;
|    int total = 0;
order|    for (int[] edge : edges) {
check|        int a = find(parent, edge[0]);
check|        int b = find(parent, edge[1]);
check|        if (a == b) ⟦1:continue;⟧
pick|        parent[b] = a;
pick|        total += edge[2];
pick|        chosen++;
|    }
end|    if (chosen < n - 1) return -1;
end|    return total;
|}`),
  py: coreLines(`
|def minimum_cost(n, edges):
|    parent = list(range(n))
|    chosen = total = 0
order|    for x, y, cost in edges:
check|        a = find(parent, x)
check|        b = find(parent, y)
check|        if a == b: ⟦1:continue⟧
pick|        parent[b] = a
pick|        total += cost
pick|        chosen += 1
end|    return total if chosen == n - 1 else -1`),
};

export const backtrackingCore = {
  java: coreLines(`
|static int search(int row, int[] columns) {
found|    if (row == columns.length) return 1;
|    int count = 0;
|    int n = columns.length;
next|    for (int col = 0; col < n; col++) {
check|        if (!safe(columns, row, col))
check|            continue;
place|        columns[row] = col;
place|        count += ⟦1:search(row + 1, columns)⟧;
|    }
back|    return count;
|}
|
|static boolean safe(int[] columns,
|                    int row, int col) {
|    for (int prev = 0; prev < row; prev++) {
|        int gap = columns[prev] - col;
|        if (gap < 0) gap = -gap;
check|        if (gap == 0 || gap == row - prev) {
check|            return false;
|        }
|    }
|    return true;
|}`),
  py: coreLines(`
|def search(row, columns):
found|    if row == len(columns): return 1
|    count = 0
next|    for col in range(len(columns)):
check|        if not safe(columns, row, col):
check|            continue
place|        columns[row] = col
place|        count += ⟦1:search(row + 1, columns)⟧
back|    return count
|
|def safe(columns, row, col):
|    for prev in range(row):
|        gap = abs(columns[prev] - col)
check|        if gap == 0 or gap == row - prev:
check|            return False
|    return True`),
};

export const dynamicProgrammingCore = {
  java: coreLines(`
|static int waysTable(int n) {
|    if (n < 2) return 1;
|    int[] ways = new int[n + 1];
base|    ways[0] = 1;
base|    ways[1] = 1;
|    for (int i = 2; i <= n; i++) {
fill|        ways[i] = ⟦1:ways[i - 1] + ways[i - 2]⟧;
|    }
end|    return ways[n];
|}`),
  py: coreLines(`
|def ways_table(n):
|    if n < 2: return 1
|    ways = [0] * (n + 1)
base|    ways[0] = ways[1] = 1
|    for i in range(2, n + 1):
fill|        ways[i] = ⟦1:ways[i - 1] + ways[i - 2]⟧
end|    return ways[n]`),
};

export const greedyCore = {
  java: coreLines(`
|static int maximumCount(int[][] intervals) {
order|    Arrays.sort(intervals,
order|        (a, b) -> Integer.compare(
order|            ⟦1:a[1], b[1]⟧));
|    int lastEnd = Integer.MIN_VALUE;
|    int count = 0;
|    for (int[] it : intervals) {
check|        if (it[0] >= lastEnd) {
take|            lastEnd = it[1];
take|            count++;
|        }
|    }
end|    return count;
|}`),
  py: coreLines(`
|def maximum_count(intervals):
order|    intervals.sort(key=lambda it: ⟦1:it[1]⟧)
|    last_end = float('-inf')
|    count = 0
|    for start, end in intervals:
check|        if start >= last_end:
take|            last_end = end
take|            count += 1
end|    return count`),
};
