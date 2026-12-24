// 자료구조와 정렬 단원의 핵심 코드. 적는 법은 coreCode.js의 coreLines를 본다.
import { coreLines } from './coreCode.js';

// 가림 1 = 확장할 때 복사하는 개수.
export const dynamicArrayCore = {
  java: coreLines(`
|static void add(int value) {
check|    if (size == data.length) {
grow|        int n = data.length * 2;
grow|        int[] larger = new int[n];
grow|        for (int i = 0; i < ⟦1:size⟧; i++) {
grow|            larger[i] = data[i];
grow|        }
grow|        data = larger;
|    }
put|    data[size] = value;
put|    size++;
|}`),
  py: coreLines(`
|def add(value):
|    global data, size
check|    if size == len(data):
grow|        larger = [None] * (len(data) * 2)
grow|        for i in range(⟦1:size⟧):
grow|            larger[i] = data[i]
grow|        data = larger
put|    data[size] = value
put|    size += 1`),
};

// 실험실의 스택도 이 코드를 연산별로 나눠 쓴다. 가림 1 = 맨 위 값이 있는 칸.
export const stackCore = {
  java: coreLines(`
|static void push(int value) {
room|    if (size == data.length) grow();
put|    data[size] = value;
put|    size++;
|}
|
|static Integer pop() {
empty|    if (size == 0) return null;
look|    int top = ⟦1:data[size - 1]⟧;
take|    size--;
take|    return top;
|}
|
|static Integer peek() {
peek|    if (size == 0) return null;
peek|    return ⟦1:data[size - 1]⟧;
|}`),
  py: coreLines(`
|def push(value):
|    global size
room|    if size == len(data): grow()
put|    data[size] = value
put|    size += 1
|
|def pop():
|    global size
empty|    if size == 0: return None
look|    top = ⟦1:data[size - 1]⟧
take|    size -= 1
take|    return top
|
|def peek():
peek|    if size == 0: return None
peek|    return ⟦1:data[size - 1]⟧`),
};

// 가림 1 = 배열 끝에서 처음으로 돌아가는 계산.
export const circularQueueCore = {
  java: coreLines(`
|static boolean enqueue(int value) {
full|    if (size == data.length) return false;
add|    int slot = ⟦1:(front + size) % data.length⟧;
add|    data[slot] = value;
add|    size++;
add|    return true;
|}
|
|static Integer dequeue() {
empty|    if (size == 0) return null;
take|    int value = data[front];
take|    front = ⟦1:(front + 1) % data.length⟧;
take|    size--;
take|    return value;
|}`),
  py: coreLines(`
|def enqueue(value):
|    global size
full|    if size == len(data): return False
add|    slot = ⟦1:(front + size) % len(data)⟧
add|    data[slot] = value
add|    size += 1
add|    return True
|
|def dequeue():
|    global front, size
empty|    if size == 0: return None
take|    value = data[front]
take|    front = ⟦1:(front + 1) % len(data)⟧
take|    size -= 1
take|    return value`),
};

// 가림 1 = 새 노드가 먼저 이을 곳, 2 = 노드를 건너뛸 때 이을 곳.
export const linkedListCore = {
  java: coreLines(`
insert|static void insertAfter(int anchor,
insert|                        int node) {
link|    next[node] = ⟦1:next[anchor]⟧;
join|    next[anchor] = node;
|}
|
|static Integer removeAfter(int anchor) {
target|    int target = next[anchor];
target|    if (target == -1) return null;
skip|    next[anchor] = ⟦2:next[target]⟧;
skip|    return values[target];
|}`),
  py: coreLines(`
insert|def insert_after(anchor, node):
link|    next[node] = ⟦1:next[anchor]⟧
join|    next[anchor] = node
|
|def remove_after(anchor):
target|    target = next[anchor]
target|    if target == -1: return None
skip|    next[anchor] = ⟦2:next[target]⟧
skip|    return values[target]`),
};

// 가림 1 = 같은 값일 때 어느 쪽을 먼저 가져오는지.
export const mergeSortCore = {
  java: coreLines(`
|static void sort(int[] values, int[] buffer,
|                 int lo, int hi) {
base|    if (hi - lo < 2) return;
split|    int mid = lo + (hi - lo) / 2;
split|    sort(values, buffer, lo, mid);
split|    sort(values, buffer, mid, hi);
|    int i = lo;
|    int j = mid;
|    for (int k = lo; k < hi; k++) {
compare|        if (j == hi || (i < mid
compare|            && values[i] ⟦1:<=⟧ values[j])) {
left|            buffer[k] = values[i++];
|        } else {
right|            buffer[k] = values[j++];
|        }
|    }
copy|    for (int k = lo; k < hi; k++) {
copy|        values[k] = buffer[k];
copy|    }
|}`),
  py: coreLines(`
|def sort(values, buffer, lo, hi):
base|    if hi - lo < 2: return
split|    mid = (lo + hi) // 2
split|    sort(values, buffer, lo, mid)
split|    sort(values, buffer, mid, hi)
|    i, j = lo, mid
|    for k in range(lo, hi):
compare|        if j == hi or (i < mid
compare|                and values[i] ⟦1:<=⟧ values[j]):
left|            buffer[k] = values[i]
left|            i += 1
|        else:
right|            buffer[k] = values[j]
right|            j += 1
copy|    values[lo:hi] = buffer[lo:hi]`),
};

// 가림 1 = 왼쪽 구간으로 옮길 조건.
export const quickSortCore = {
  java: coreLines(`
|static int partition(int[] values,
|                     int lo, int hi) {
|    int pivot = values[hi - 1];
|    int boundary = lo;
|    for (int i = lo; i < hi - 1; i++) {
compare|        if (⟦1:values[i] < pivot⟧) {
move|            swap(values, boundary, i);
move|            boundary++;
|        }
|    }
fix|    swap(values, boundary, hi - 1);
fix|    return boundary;
|}
|
|static void quickSort(int[] values,
|                      int lo, int hi) {
|    if (hi - lo < 2) return;
|    int p = partition(values, lo, hi);
recurse|    quickSort(values, lo, p);
recurse|    quickSort(values, p + 1, hi);
|}`),
  py: coreLines(`
|def partition(values, lo, hi):
|    pivot = values[hi - 1]
|    boundary = lo
|    for i in range(lo, hi - 1):
compare|        if ⟦1:values[i] < pivot⟧:
move|            swap(values, boundary, i)
move|            boundary += 1
fix|    swap(values, boundary, hi - 1)
fix|    return boundary
|
|def quick_sort(values, lo, hi):
|    if hi - lo < 2: return
|    p = partition(values, lo, hi)
recurse|    quick_sort(values, lo, p)
recurse|    quick_sort(values, p + 1, hi)`),
};

// 가림 1 = 넣을 때는 부모의 칸 번호, 꺼낼 때는 더 작은 자식 고르기.
export const heapCore = {
  push: {
    java: coreLines(`
|static int offer(int[] heap, int size,
|                 int value) {
put|    int i = size;
put|    heap[i] = value;
loop|    while (i > 0) {
pick|        int p = ⟦1:(i - 1) / 2⟧;
compare|        if (heap[p] <= heap[i]) break;
swap|        swap(heap, p, i);
swap|        i = p;
|    }
return|    return size + 1;
|}`),
    py: coreLines(`
|def offer(heap, value):
put|    heap.append(value)
put|    i = len(heap) - 1
loop|    while i > 0:
pick|        p = ⟦1:(i - 1) // 2⟧
compare|        if heap[p] <= heap[i]: break
swap|        swap(heap, p, i)
swap|        i = p`),
  },
  pop: {
    java: coreLines(`
|static int removeMin(int[] heap, int size) {
top|    int minimum = heap[0];
last|    int n = size - 1;
last|    heap[0] = heap[n];
last|    int i = 0;
loop|    while (2 * i + 1 < n) {
pick|        int child = 2 * i + 1;
pick|        if (child + 1 < n
pick|          && ⟦1:heap[child + 1] < heap[child]⟧) {
pick|            child++;
pick|        }
compare|        if (heap[i] <= heap[child]) break;
swap|        swap(heap, i, child);
swap|        i = child;
|    }
return|    return minimum;
|}`),
    py: coreLines(`
|def remove_min(heap):
top|    minimum = heap[0]
last|    last = heap.pop()
last|    if not heap: return minimum
last|    heap[0] = last
last|    i, n = 0, len(heap)
loop|    while 2 * i + 1 < n:
pick|        child = 2 * i + 1
pick|        if (child + 1 < n
pick|            and ⟦1:heap[child + 1] < heap[child]⟧):
pick|            child += 1
compare|        if heap[i] <= heap[child]: break
swap|        swap(heap, i, child)
swap|        i = child
return|    return minimum`),
  },
};

// 가림 1 = 왼쪽으로 갈 조건, 삭제에서는 후계자를 찾아가는 길.
export const bstCore = {
  find: {
    java: coreLines(`
|static boolean contains(int node, int key) {
empty|    if (node == 0) return false;
match|    if (key == keys[node]) return true;
compare|    if (⟦1:key < keys[node]⟧) {
left|        return contains(left[node], key);
|    }
right|    return contains(right[node], key);
|}`),
    py: coreLines(`
|def contains(node, key):
empty|    if node == 0: return False
match|    if key == keys[node]: return True
compare|    if ⟦1:key < keys[node]⟧:
left|        return contains(left[node], key)
right|    return contains(right[node], key)`),
  },
  insert: {
    java: coreLines(`
|static int insert(int node, int key) {
empty|    if (node == 0) return makeNode(key);
compare|    if (⟦1:key < keys[node]⟧) {
left|        left[node] =
left|            insert(left[node], key);
compare|    } else if (⟦1:key > keys[node]⟧) {
right|        right[node] =
right|            insert(right[node], key);
|    }
return|    return node;
|}`),
    py: coreLines(`
|def insert(node, key):
empty|    if node == 0: return make_node(key)
compare|    if ⟦1:key < keys[node]⟧:
left|        left[node] = insert(left[node], key)
compare|    elif ⟦1:key > keys[node]⟧:
right|        right[node] = insert(right[node], key)
return|    return node`),
  },
  remove: {
    java: coreLines(`
|static int remove(int node, int key) {
empty|    if (node == 0) return 0;
left|    if (key < keys[node]) {
left|        left[node] =
left|            remove(left[node], key);
right|    } else if (key > keys[node]) {
right|        right[node] =
right|            remove(right[node], key);
|    } else {
match|        if (left[node] == 0)
match|            return right[node];
match|        if (right[node] == 0)
match|            return left[node];
start|        int next = ⟦1:right[node]⟧;
walk|        while (⟦1:left[next] != 0⟧) {
walk|            next = ⟦1:left[next]⟧;
|        }
replace|        keys[node] = keys[next];
replace|        right[node] = remove(right[node],
replace|                             keys[next]);
|    }
return|    return node;
|}`),
    py: coreLines(`
|def remove(node, key):
empty|    if node == 0: return 0
left|    if key < keys[node]:
left|        left[node] = remove(left[node], key)
right|    elif key > keys[node]:
right|        right[node] = remove(right[node], key)
|    else:
match|        if left[node] == 0: return right[node]
match|        if right[node] == 0: return left[node]
start|        next = ⟦1:right[node]⟧
walk|        while ⟦1:left[next] != 0⟧:
walk|            next = ⟦1:left[next]⟧
replace|        keys[node] = keys[next]
replace|        right[node] = remove(right[node],
replace|                             keys[next])
return|    return node`),
  },
};

// 가림 1 = 버킷 번호 계산, 2 = 노드를 지울 때 이을 곳.
const bucketJava = `
|static int bucketOf(String key) {
sum|    int sum = 0;
sum|    for (int i = 0; i < key.length(); i++) {
sum|        sum += key.charAt(i);
sum|    }
bucket|    return ⟦1:sum % heads.length⟧;
|}
|`;
const bucketPy = `
|def bucket_of(key):
sum|    total = sum(ord(c) for c in key)
bucket|    return ⟦1:total % len(heads)⟧
|`;
export const hashTableCore = {
  has: {
    java: coreLines(`${bucketJava}
|static boolean contains(String key) {
bucket|    int node = heads[bucketOf(key)];
|    while (node != 0) {
compare|        if (keys[node].equals(key))
compare|            return true;
next|        node = next[node];
|    }
miss|    return false;
|}`),
    py: coreLines(`${bucketPy}
|def contains(key):
bucket|    node = heads[bucket_of(key)]
|    while node != 0:
compare|        if keys[node] == key: return True
next|        node = next[node]
miss|    return False`),
  },
  add: {
    java: coreLines(`${bucketJava}
|static boolean add(String key) {
bucket|    int bucket = bucketOf(key);
|    int prev = 0;
|    int node = heads[bucket];
|    while (node != 0) {
compare|        if (keys[node].equals(key))
compare|            return false;
next|        prev = node;
next|        node = next[node];
|    }
miss|    int added = makeNode(key);
miss|    if (prev == 0) heads[bucket] = added;
miss|    else next[prev] = added;
miss|    return true;
|}`),
    py: coreLines(`${bucketPy}
|def add(key):
bucket|    bucket = bucket_of(key)
|    prev, node = 0, heads[bucket]
|    while node != 0:
compare|        if keys[node] == key: return False
next|        prev = node
next|        node = next[node]
miss|    added = make_node(key)
miss|    if prev == 0: heads[bucket] = added
miss|    else: next[prev] = added
miss|    return True`),
  },
  remove: {
    java: coreLines(`${bucketJava}
|static boolean remove(String key) {
bucket|    int bucket = bucketOf(key);
|    int prev = 0;
|    int node = heads[bucket];
|    while (node != 0) {
compare|        if (keys[node].equals(key)) {
head|            if (prev == 0)
head|                heads[bucket] = ⟦2:next[node]⟧;
link|            else next[prev] = ⟦2:next[node]⟧;
found|            return true;
|        }
next|        prev = node;
next|        node = next[node];
|    }
miss|    return false;
|}`),
    py: coreLines(`${bucketPy}
|def remove(key):
bucket|    bucket = bucket_of(key)
|    prev, node = 0, heads[bucket]
|    while node != 0:
compare|        if keys[node] == key:
head|            if prev == 0:
head|                heads[bucket] = ⟦2:next[node]⟧
link|            else: next[prev] = ⟦2:next[node]⟧
found|            return True
next|        prev = node
next|        node = next[node]
miss|    return False`),
  },
};
