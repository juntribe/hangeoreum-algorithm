import { withJavaHarness, withOperationCount } from './javaExercise.js';

export const queueCapacity = 4;

const operations = [
  ['enqueue', 7], ['enqueue', 0], ['enqueue', -3], ['enqueue', 5],
  ['dequeue'], ['dequeue'], ['enqueue', 8], ['enqueue', 11],
  ['enqueue', 90], ['dequeue'], ['dequeue'], ['dequeue'], ['dequeue'],
  ['dequeue'], ['enqueue', -1],
];

export function traceCircularQueue(ops, capacity = queueCapacity) {
  const linear = [];
  const ring = Array(capacity).fill(null);
  let front = 0;
  let size = 0;
  let totalMoves = 0;

  function snapshot(operation = null, result = null, moved = 0, changed = null) {
    return {
      operation, result, moved, changed, totalMoves, front, size,
      nextSlot: (front + size) % capacity,
      linear: Array.from({ length: capacity }, (_, i) => linear[i] ?? null),
      ring: [...ring],
    };
  }

  const steps = [snapshot()];
  for (const operation of ops) {
    const [kind, value] = operation;
    if (kind === 'enqueue') {
      if (size === capacity) {
        steps.push(snapshot(operation, { kind: 'full' }));
        continue;
      }
      const slot = (front + size) % capacity;
      ring[slot] = value;
      linear.push(value);
      size += 1;
      steps.push(snapshot(operation, { kind: 'added', value }, 0, slot));
    } else if (size === 0) {
      steps.push(snapshot(operation, { kind: 'empty' }));
    } else {
      const slot = front;
      const removed = ring[slot];
      ring[slot] = null;
      front = (front + 1) % capacity;
      size -= 1;
      linear.shift();
      totalMoves += size;
      steps.push(snapshot(operation, { kind: 'removed', value: removed }, size, slot));
    }
  }
  return steps;
}

export const circularQueueSteps = traceCircularQueue(operations);

// 채점을 통과한 뒤에만 보여 준다.
export const circularQueueSolution = `static int[] data = new int[4];
static int front = 0;
static int size = 0;

static boolean enqueue(int value) {
    if (size == data.length) return false;
    data[(front + size) % data.length] = value;
    size++;
    return true;
}

static Integer dequeue() {
    if (size == 0) return null;
    int value = data[front];
    front = (front + 1) % data.length;
    size--;
    return value;
}
`;

export const circularQueueStarter = `static int[] data = new int[4];
static int front = 0;
static int size = 0;

static boolean enqueue(int value) {
    // 가득 찼으면 false를 반환해요.
    // 다음 삽입 위치에 값을 넣고, 크기를 늘린 뒤 true를 반환해요.
    return false;
}

static Integer dequeue() {
    // 비어 있으면 null을 반환해요.
    // 맨 앞의 값을 기억하고, front와 size를 갱신해요.
    return null;
}
`;

const harness = `
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int count = scanner.nextInt();
        for (int i = 0; i < count; i++) {
            int op = scanner.nextInt();
            if (op == 1) {
                if (enqueue(scanner.nextInt())) System.out.println("OK");
                else System.out.println("FULL");
            } else if (op == 2) {
                Integer value = dequeue();
                if (value == null) System.out.println("EMPTY");
                else System.out.println(value);
            } else {
                System.out.println(front + " " + size + " " + data.length);
            }
        }
    }
}
`;

export function circularQueueSource(methods) {
  return withJavaHarness(methods, harness);
}

export const circularQueueCases = [
  {
    label: '먼저 들어온 값부터 꺼내기',
    description: '0과 음수도 다른 값처럼 순서대로 꺼내고, 빈 큐에서는 null을 반환하는지 확인합니다.',
    input: '2\n1 0\n1 -3\n2\n2\n2\n3',
    expected: 'EMPTY\nOK\nOK\n0\n-3\nEMPTY\n2 0 4',
  },
  {
    label: '가득 찬 큐와 배열 끝 돌아가기',
    description: '가득 찼을 때 기존 값을 덮지 않는지, 앞 칸을 비우면 배열 처음으로 돌아가 재사용하는지 확인합니다.',
    input: '1 7\n1 8\n1 9\n1 10\n1 99\n2\n1 11\n3\n2\n2\n2\n2\n3',
    expected: 'OK\nOK\nOK\nOK\nFULL\n7\nOK\n1 4 4\n8\n9\n10\n11\n1 0 4',
  },
  {
    label: '비웠다가 여러 번 다시 쓰기',
    description: '삽입과 제거가 번갈아 일어날 때 front가 배열 끝에서 0으로 돌아오는지 확인합니다.',
    input: '1 5\n2\n1 6\n2\n1 7\n2\n1 8\n2\n3\n1 -1\n1 0\n2\n2\n2\n3',
    expected: 'OK\n5\nOK\n6\nOK\n7\nOK\n8\n0 0 4\nOK\nOK\n-1\n0\nEMPTY\n2 0 4',
  },
].map(withOperationCount);
