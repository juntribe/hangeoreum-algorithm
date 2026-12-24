// 실험실 연산마다 보여 주는 핵심 코드(Java·Python). 적는 법은 구현 과정의 coreCode.js coreLines와 같다.
// 줄 이름은 labTraces.js가 단계마다 강조할 줄을 고를 때 쓴다.
// 가림(⟦1:…⟧)은 실행 전에 예측을 묻는 연산에만 두고, 예측을 맞혀 실행하면 열린다.
import { coreLines } from '../implementation/coreCode.js';
import { bstCore, heapCore } from '../implementation/coreStructures.js';

const stack = {
  push: {
    java: coreLines(`
|static void push(int value) {
room|    if (size == data.length) grow();
put|    data[size] = value;
put|    size++;
|}`),
    py: coreLines(`
|def push(value):
|    global size
room|    if size == len(data): grow()
put|    data[size] = value
put|    size += 1`),
  },
  pop: {
    java: coreLines(`
|static Integer pop() {
|    if (size == 0) return null;
look|    int top = ⟦1:data[size - 1]⟧;
take|    size--;
take|    return top;
|}`),
    py: coreLines(`
|def pop():
|    global size
|    if size == 0: return None
look|    top = ⟦1:data[size - 1]⟧
take|    size -= 1
take|    return top`),
  },
  peek: {
    java: coreLines(`
|static Integer peek() {
|    if (size == 0) return null;
look|    return ⟦1:data[size - 1]⟧;
|}`),
    py: coreLines(`
|def peek():
|    if size == 0: return None
look|    return ⟦1:data[size - 1]⟧`),
  },
};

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
look|    int first = ⟦1:data[front]⟧;
take|    front = (front + 1) % data.length;
take|    size--;
take|    return first;
|}`),
    py: coreLines(`
|def popleft():
|    global front, size
|    if size == 0: return None
look|    first = ⟦1:data[front]⟧
take|    front = (front + 1) % len(data)
take|    size -= 1
take|    return first`),
  },
  pop: {
    java: coreLines(`
|static Integer pollLast() {
|    if (size == 0) return null;
look|    int slot = ⟦1:front + size - 1⟧;
look|    int last = data[slot % data.length];
take|    size--;
take|    return last;
|}`),
    py: coreLines(`
|def pop():
|    global size
|    if size == 0: return None
look|    slot = ⟦1:front + size - 1⟧
look|    last = data[slot % len(data)]
take|    size -= 1
take|    return last`),
  },
};

const drawerJava = `
sum|    int sum = 0;
sum|    for (int i = 0; i < key.length(); i++) {
sum|        sum += key.charAt(i);
sum|    }
slot|    int slot = ⟦1:sum % table.size()⟧;
slot|    List<String> drawer = table.get(slot);`;
const drawerPy = `
sum|    total = sum(ord(c) for c in key)
slot|    slot = ⟦1:total % len(table)⟧
slot|    drawer = table[slot]`;
const hash = {
  add: {
    java: coreLines(`
|static boolean add(String key) {${drawerJava}
check|    if (drawer.contains(key)) return false;
change|    drawer.add(key);
change|    return true;
|}`),
    py: coreLines(`
|def add(key):${drawerPy}
check|    if key in drawer: return False
change|    drawer.append(key)
change|    return True`),
  },
  has: {
    java: coreLines(`
|static boolean contains(String key) {${drawerJava}
check|    return drawer.contains(key);
|}`),
    py: coreLines(`
|def contains(key):${drawerPy}
check|    return key in drawer`),
  },
  remove: {
    java: coreLines(`
|static boolean remove(String key) {${drawerJava}
check|    if (!drawer.contains(key)) return false;
change|    drawer.remove(key);
change|    return true;
|}`),
    py: coreLines(`
|def remove(key):${drawerPy}
check|    if key not in drawer: return False
change|    drawer.remove(key)
change|    return True`),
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
|        String v) {
look|    return ⟦1:graph.get(v)⟧;
|}`),
    py: coreLines(`
|def neighbors(graph, v):
look|    return ⟦1:graph[v]⟧`),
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
take|        String v = queue.poll();
look|        for (String w : graph.get(v)) {
look|            if (dist.containsKey(w)) continue;
found|            dist.put(w, ⟦1:dist.get(v) + 1⟧);
found|            queue.offer(w);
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
take|        v = queue.popleft()
look|        for w in graph[v]:
look|            if w in dist: continue
found|            dist[w] = ⟦1:dist[v] + 1⟧
found|            queue.append(w)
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

export const LAB_CORE = { stack, queue, hash, heap, bst: { find: bstCore.find, insert: bstCore.insert }, graph };

// 핵심 코드 아래에 덧붙이는 한 줄: 화면에 없는 도우미와 실전에서 쓰는 도구.
export const LAB_CORE_NOTE = {
  stack: 'grow는 배열을 늘리는 도우미예요. 실전에서는 Java ArrayDeque, Python list를 불러 써요.',
  queue: '앞에서 넣고 빼도 배열 속 값은 그대로 있고 front만 움직여서 1걸음이에요. 실전에서는 Java ArrayDeque, Python deque를 불러 써요.',
  hash: '실전에서는 Java HashSet, Python set을 불러 써요.',
  heap: 'swap은 두 칸을 바꾸는 도우미예요. 실전에서는 Java PriorityQueue, Python heapq를 불러 써요.',
  bst: 'node는 노드 번호이고 0은 빈 자리예요. keys, left, right에 값과 자식 번호가 있어요.',
  graph: '',
};
