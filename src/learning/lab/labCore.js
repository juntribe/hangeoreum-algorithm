// 실험실 연산마다 보여 주는 핵심 코드(Java·Python). 적는 법은 구현 과정의 coreCode.js coreLines와 같다.
// 줄 이름은 labTraces.js가 단계마다 강조할 줄을 고를 때 쓴다.
// 가림(⟦1:…⟧)은 실행 전에 예측을 묻는 연산에만 두고, 예측을 맞혀 실행하면 열린다.
import { coreLines, functionOf } from '../implementation/coreCode.js';
import { unionFindCore } from '../implementation/coreAlgorithms.js';
import { bstCore, dynamicArrayCore, hashTableCore, heapCore, linkedListCore, stackCore } from '../implementation/coreStructures.js';

const stack = { push: functionOf(stackCore, 0), pop: functionOf(stackCore, 1), peek: functionOf(stackCore, 2) };

// 덱은 원형 배열이다. 앞에서 넣고 빼도 값은 그대로 있고 front만 움직인다.
const queue = {
  append: {
    java: coreLines(`
|static void offerLast(int value) {
room|    if (size == data.length) grow();
put|    int slot = (front + size) % data.length;
put|    data[slot] = value;
put|    size++;
|}`),
    py: coreLines(`
|def append(value):
|    global size
room|    if size == len(data): grow()
put|    slot = (front + size) % len(data)
put|    data[slot] = value
put|    size += 1`),
  },
  appendleft: {
    java: coreLines(`
|static void offerFirst(int value) {
room|    if (size == data.length) grow();
put|    int before = front - 1 + data.length;
put|    front = before % data.length;
put|    data[front] = value;
put|    size++;
|}`),
    py: coreLines(`
|def appendleft(value):
|    global front, size
room|    if size == len(data): grow()
put|    front = (front - 1) % len(data)
put|    data[front] = value
put|    size += 1`),
  },
  popleft: {
    java: coreLines(`
|static Integer pollFirst() {
|    if (size == 0) return null;
look|    int value = ⟦1:data[front]⟧;
take|    front = (front + 1) % data.length;
take|    size--;
take|    return value;
|}`),
    py: coreLines(`
|def popleft():
|    global front, size
|    if size == 0: return None
look|    value = ⟦1:data[front]⟧
take|    front = (front + 1) % len(data)
take|    size -= 1
take|    return value`),
  },
  pop: {
    java: coreLines(`
|static Integer pollLast() {
|    if (size == 0) return null;
look|    int slot = ⟦1:front + size - 1⟧;
look|    int value = data[slot % data.length];
take|    size--;
take|    return value;
|}`),
    py: coreLines(`
|def pop():
|    global size
|    if size == 0: return None
look|    slot = ⟦1:front + size - 1⟧
look|    value = data[slot % len(data)]
take|    size -= 1
take|    return value`),
  },
};

const heap = {
  ...heapCore,
  peek: {
    java: coreLines(`
|static int peek(int[] heap) {
top|    return ⟦1:heap[0]⟧;
|}`),
    py: coreLines(`
|def peek(heap):
top|    return ⟦1:heap[0]⟧`),
  },
};

const graph = {
  neighbors: {
    java: coreLines(`
|static List<String> neighbors(
|        Map<String, List<String>> graph,
|        String u) {
look|    return ⟦1:graph.get(u)⟧;
|}`),
    py: coreLines(`
|def neighbors(graph, u):
look|    return ⟦1:graph[u]⟧`),
  },
  bfs: {
    java: coreLines(`
|static Map<String, Integer> bfs(
|        Map<String, List<String>> graph,
|        String start) {
start|    Map<String, Integer> dist =
start|        new HashMap<>();
start|    dist.put(start, 0);
start|    Queue<String> queue = new ArrayDeque<>();
start|    queue.offer(start);
|    while (!queue.isEmpty()) {
take|        String u = queue.poll();
look|        for (String v : graph.get(u)) {
look|            if (dist.containsKey(v)) continue;
found|            dist.put(v, ⟦1:dist.get(u) + 1⟧);
found|            queue.offer(v);
|        }
|    }
|    return dist;
|}`),
    py: coreLines(`
|from collections import deque
|
|def bfs(graph, start):
start|    dist = {start: 0}
start|    queue = deque([start])
|    while queue:
take|        u = queue.popleft()
look|        for v in graph[u]:
look|            if v in dist: continue
found|            dist[v] = ⟦1:dist[u] + 1⟧
found|            queue.append(v)
|    return dist`),
  },
  connect: {
    java: coreLines(`
|static void connect(
|        Map<String, List<String>> graph,
|        String a, String b) {
check|    if (graph.get(a).contains(b)) return;
link|    graph.get(a).add(b);
link|    graph.get(b).add(a);
|}`),
    py: coreLines(`
|def connect(graph, a, b):
check|    if b in graph[a]: return
link|    graph[a].append(b)
link|    graph[b].append(a)`),
  },
};

const array = {
  add: dynamicArrayCore,
  get: {
    java: coreLines(`
|static int get(int index) {
get|    return ⟦1:data[index]⟧;
|}`),
    py: coreLines(`
|def get(index):
get|    return ⟦1:data[index]⟧`),
  },
  remove: {
    java: coreLines(`
|static int remove(int index) {
look|    int value = data[index];
shift|    for (int i = index; i < size - 1; i++) {
shift|        data[i] = ⟦1:data[i + 1]⟧;
shift|    }
shrink|    size--;
shrink|    return value;
|}`),
    py: coreLines(`
|def pop(index):
|    global size
look|    value = data[index]
shift|    for i in range(index, size - 1):
shift|        data[i] = ⟦1:data[i + 1]⟧
shrink|    size -= 1
shrink|    return value`),
  },
};

const linkedList = {
  insert: functionOf(linkedListCore, 0),
  remove: functionOf(linkedListCore, 1),
  find: {
    java: coreLines(`
|static int find(int value) {
start|    int node = head;
compare|    while (node != -1
compare|            && values[node] != value) {
next|        node = ⟦1:next[node]⟧;
|    }
return|    return node;
|}`),
    py: coreLines(`
|def find(value):
start|    node = head
compare|    while node != -1 and values[node] != value:
next|        node = ⟦1:next[node]⟧
return|    return node`),
  },
};

const findCore = functionOf(unionFindCore, 0);
const sameCore = {
  java: coreLines(`
|
|static boolean same(int a, int b) {
same|    return find(a) == find(b);
|}`),
  py: coreLines(`
|
|def same(a, b):
same|    return find(a) == find(b)`),
};
const unionFind = {
  find: findCore,
  unite: unionFindCore,
  same: { java: [...findCore.java, ...sameCore.java], py: [...findCore.py, ...sameCore.py] },
};

export const LAB_CORE = {
  array, 'linked-list': linkedList, 'union-find': unionFind, stack, queue, hash: hashTableCore, heap, bst: { find: bstCore.find, insert: bstCore.insert }, graph,
};

// 핵심 코드 아래에 덧붙이는 한 줄: 화면에 없는 도우미와 실전에서 쓰는 도구.
export const LAB_CORE_NOTE = {
  array: 'data는 칸이 정해진 배열이고 size는 담은 개수예요. 실전에서는 Java ArrayList, Python list를 불러 써요.',
  'linked-list': '노드를 번호로 불러요. values에는 값, next에는 다음 노드 번호가 있고 -1은 끝이에요. head는 맨 앞 노드예요.',
  'union-find': 'parent에는 부모 번호가 있고, 자기 자신을 가리키면 대표예요. size는 대표가 거느린 무리의 크기예요.',
  stack: 'grow는 배열을 늘리는 도우미예요. 실전에서는 Java ArrayDeque, Python list를 불러 써요.',
  queue: '구현 과정의 원형 큐와 같은 배열이고, 꽉 차면 늘리는 것만 달라요. 앞에서 넣고 빼도 배열 속 값은 그대로 있고 front만 움직여서 1걸음이에요. 실전에서는 Java ArrayDeque, Python deque를 불러 써요.',
  hash: 'heads에는 버킷마다 첫 노드 번호가, next에는 다음 노드 번호가 있고 0은 끝이에요. 실전에서는 Java HashSet, Python set을 불러 써요.',
  heap: 'swap은 두 칸을 바꾸는 도우미예요. 실전에서는 Java PriorityQueue, Python heapq를 불러 써요.',
  bst: 'node는 노드 번호이고 0은 빈 자리예요. keys, left, right에 값과 자식 번호가 있어요.',
  graph: '',
};
