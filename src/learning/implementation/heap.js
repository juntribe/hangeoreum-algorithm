import { LABS } from '../lab/labs.js';
import { traceFrames } from '../lab/labTraces.js';
import { withJavaHarness } from './javaExercise.js';

const heapLab = LABS.find(lab => lab.id === 'heap');

export const heapExamples = [
  { id: 'insert', title: '1 넣기', state: heapLab.initial(), op: 'push', value: 1 },
  { id: 'remove', title: '최솟값 꺼내기', state: [2, 5, 3, 8, 9, 7, 10], op: 'pop' },
  { id: 'equal', title: '자식 값이 같을 때 꺼내기', state: [2, 4, 4, 8, 9, 7, 10], op: 'pop' },
];

export function heapLessonSteps({ state, op, value }) {
  const inserting = op === 'push';
  const result = heapLab.apply(state, op, value);
  const trace = traceFrames(heapLab, state, op, value, result);
  let comparisons = 0;
  const steps = trace.map(frame => {
    const before = comparisons;
    // 자식이 둘이면 자식끼리 한 번 비교한 후 더 작은 자식을 현재 값과 비교한다.
    comparisons += frame.comparison?.candidates.length ?? 0;
    return { ...frame, comparisons: before };
  });
  if (inserting) {
    steps.unshift({
      state, slots: [], comparisons: 0,
      say: `${value}을 힙에 넣을 거예요. 먼저 사용 중인 배열 바로 뒤에 붙여요.`,
    });
  }
  steps.push({
    state: result.state, slots: [], comparisons, finished: true,
    say: inserting ? `삽입을 마쳤어요. 맨 위 값은 ${result.state[0]}이에요.` : `최솟값 ${result.result}를 꺼냈어요.`,
  });
  return steps;
}

// 채점을 통과한 뒤에만 보여 준다.
export const heapSolution = `static int offer(int[] heap, int size, int value) {
    int i = size;
    heap[i] = value;
    while (i > 0) {
        int p = (i - 1) / 2;
        if (heap[p] <= heap[i]) break;
        swap(heap, p, i);
        i = p;
    }
    return size + 1;
}

static int removeMin(int[] heap, int size) {
    int minimum = heap[0];
    int remaining = size - 1;
    if (remaining == 0) return minimum;
    heap[0] = heap[remaining];
    int i = 0;
    while (2 * i + 1 < remaining) {
        int left = 2 * i + 1;
        int right = left + 1;
        int child = left;
        if (right < remaining && heap[right] < heap[left]) child = right;
        if (heap[i] <= heap[child]) break;
        swap(heap, i, child);
        i = child;
    }
    return minimum;
}

static void swap(int[] heap, int i, int j) {
    int old = heap[i];
    heap[i] = heap[j];
    heap[j] = old;
}
`;

export const heapStarter = `static int offer(int[] heap, int size, int value) {
    // heap[size]에 새 값을 붙인 뒤 부모와 비교하며 위로 올려 보세요.
    return size + 1;
}

static int removeMin(int[] heap, int size) {
    // heap[0]을 기억한 뒤 마지막 값을 맨 위로 옮겨 보세요.
    // 남은 size - 1개 안에서 자식과 비교하며 아래로 내려 보세요.
    return heap[0];
}
`;

export function heapSource(methods) {
  return withJavaHarness(methods, `    static boolean isMinHeap(int[] heap, int size) {
        for (int i = 1; i < size; i++) {
            if (heap[(i - 1) / 2] > heap[i]) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int operations = sc.nextInt();
        int[] heap = new int[operations];
        int size = 0;
        for (int i = 0; i < operations; i++) {
            int op = sc.nextInt();
            if (op == 1) {
                int nextSize = offer(heap, size, sc.nextInt());
                if (nextSize != size + 1) {
                    System.out.println("삽입 후 크기를 확인하세요.");
                    return;
                }
                size = nextSize;
            } else {
                int removed = removeMin(heap, size);
                size--;
                System.out.println(removed);
            }
            if (!isMinHeap(heap, size)) {
                System.out.println("부모가 자식보다 큰 자리가 있습니다.");
                return;
            }
        }
    }
}
`);
}

export const heapCases = [
  {
    label: '여러 층을 오르내리는 값',
    description: '삽입할 때 부모를 따라 올라가고, 꺼낸 뒤 더 작은 자식 쪽으로 내려가는지 확인합니다.',
    input: '16\n1 2\n1 5\n1 3\n1 8\n1 9\n1 7\n1 10\n1 1\n0\n0\n0\n0\n0\n0\n0\n0',
    expected: '1\n2\n3\n5\n7\n8\n9\n10',
  },
  {
    label: '중복과 음수가 섞인 값',
    description: '두 자식의 값이 같은 경우와 삽입·삭제가 번갈아 들어오는 경우를 확인합니다.',
    input: '12\n1 2\n1 4\n1 4\n1 9\n0\n1 -3\n0\n1 4\n0\n0\n0\n0',
    expected: '2\n-3\n4\n4\n4\n9',
  },
  {
    label: '원소 하나와 왼쪽 자식만 있는 경우',
    description: '힙이 빈 뒤 다시 넣을 수 있는지, 오른쪽 자식이 없는 경우에도 교환하는지 확인합니다.',
    input: '8\n1 -12\n0\n1 1\n1 4\n1 9\n0\n0\n0',
    expected: '-12\n1\n4\n9',
  },
];
