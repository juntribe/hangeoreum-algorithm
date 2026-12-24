import { withJavaHarness, withOperationCount } from './javaExercise.js';

const head = 0;
export const nodeValues = [14, 6, 18, 11, 9, -5];
const initialLinks = [2, -1, 4, -1, -1, -1];

export function traceLinkedList() {
  const next = [...initialLinks];
  const array = [0, 2, 4];
  const steps = [];
  let totalMoves = 0;

  function record(message, details = {}) {
    const order = [];
    for (let node = head; node !== -1; node = next[node]) order.push(node);
    steps.push({ order, next: [...next], array: [...array], totalMoves, message, ...details });
  }

  function insert(anchor, node) {
    const successor = next[anchor];
    record(`새 노드 ${node}의 삽입 위치는 노드 ${anchor} 바로 뒤예요.`, {
      now: ['insert'],
      question: successor === -1 ? undefined : {
        prompt: `새 노드 ${node}의 next를 먼저 어디에 연결할까요?`,
        options: [-1, anchor, successor],
        answer: successor,
        explanation: `원래 뒤에 있던 노드 ${successor}를 먼저 이어 두면 뒤쪽 목록을 잃지 않아요.`,
      },
    });

    next[node] = successor;
    record(`새 노드 ${node}의 next는 이제 ${successor}입니다. 이제 앞 노드의 연결을 바꿀 차례예요.`, {
      now: ['link'],
      detached: node,
      updated: node,
    });

    next[anchor] = node;
    const index = array.indexOf(anchor) + 1;
    const shifted = array.slice(index);
    const moves = shifted.length;
    array.splice(index, 0, node);
    totalMoves += moves;
    record(`노드 ${anchor}의 next를 ${node}로 바꿨어요. 배열에서는 뒤의 값 ${moves}개를 옮겼어요.`, { now: ['join'], updated: anchor, shifted });
  }

  function removeAfter(anchor) {
    const removed = next[anchor];
    const successor = next[removed];
    record(`삭제할 대상은 노드 ${anchor} 바로 뒤의 노드 ${removed}입니다.`, {
      now: ['target'],
      question: successor === -1 ? undefined : {
        prompt: `노드 ${removed}를 건너뛰려면 노드 ${anchor}의 next에 무엇을 넣을까요?`,
        options: [successor, -1, removed],
        answer: successor,
        explanation: `노드 ${anchor}의 next에 노드 ${removed}의 다음인 ${successor}를 넣어요.`,
      },
    });

    next[anchor] = successor;
    const index = array.indexOf(removed);
    const shifted = array.slice(index + 1);
    const moves = shifted.length;
    array.splice(index, 1);
    totalMoves += moves;
    record(`노드 ${anchor}의 next를 ${successor}로 바꿨어요. 배열에서는 뒤의 값 ${moves}개를 옮겼어요.`, { now: ['skip'], updated: anchor, shifted });
  }

  record('두 표현은 같은 순서로 값 14, 18, 9를 저장하고 있어요.', { now: [] });
  insert(0, 1);
  removeAfter(1);
  insert(4, 3);
  removeAfter(4);
  return steps;
}

export const linkedListSteps = traceLinkedList();

// 채점을 통과한 뒤에만 보여 준다.
export const linkedListSolution = `static int head = 0;
static int[] values = {14, 6, 18, 11, 9, -5};
static int[] next = {2, -1, 4, -1, -1, -1};

static void insertAfter(int anchor, int node) {
    next[node] = next[anchor];
    next[anchor] = node;
}

static Integer removeAfter(int anchor) {
    int target = next[anchor];
    if (target == -1) return null;
    next[anchor] = next[target];
    return values[target];
}
`;

export const linkedListStarter = `static int head = 0;
static int[] values = {14, 6, 18, 11, 9, -5};
static int[] next = {2, -1, 4, -1, -1, -1};

static void insertAfter(int anchor, int node) {
    // 새 노드의 다음 위치부터 정하고, 앞 노드의 연결을 바꿔요.
}

static Integer removeAfter(int anchor) {
    // 뺄 노드가 없으면 null을 반환해요.
    // 앞 노드가 삭제한 노드를 건너뛰도록 연결해요.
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
                insertAfter(scanner.nextInt(), scanner.nextInt());
            } else if (op == 2) {
                Integer value = removeAfter(scanner.nextInt());
                if (value == null) System.out.println("EMPTY");
                else System.out.println(value);
            } else {
                int node = head;
                int visited = 0;
                String row = "";
                while (node != -1 && visited < next.length) {
                    row += node + " ";
                    node = next[node];
                    visited++;
                }
                if (node != -1) row += "CYCLE";
                System.out.println(row.trim());
            }
        }
    }
}
`;

export function linkedListSource(methods) {
  return withJavaHarness(methods, harness);
}

export const linkedListCases = [
  {
    label: '중간에 삽입하고 뒤쪽 연결 유지',
    description: '새 노드가 들어간 뒤에도 원래 뒤에 있던 노드를 모두 순서대로 따라갈 수 있어야 합니다.',
    input: '3\n1 0 1\n3\n2 1\n3',
    expected: '0 2 4\n0 1 2 4\n18\n0 1 4',
  },
  {
    label: '맨 뒤에 넣고 빼기',
    description: '맨 뒤 노드 뒤에 값이 없을 때 null을 반환하고, 새 노드를 연결한 뒤에는 그 값이 나와야 합니다.',
    input: '2 4\n1 4 5\n3\n2 4\n3\n2 4',
    expected: 'EMPTY\n0 2 4 5\n-5\n0 2 4\nEMPTY',
  },
  {
    label: '뺀 노드를 다른 자리에 다시 연결',
    description: '이전에 연결돼 있던 노드를 다시 넣을 때도 새 위치에서 다음 노드를 가리켜야 합니다.',
    input: '2 0\n1 4 2\n3\n1 0 3\n2 4\n3',
    expected: '18\n0 4 2\n18\n0 3 4',
  },
].map(withOperationCount);
