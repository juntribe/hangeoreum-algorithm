import { bstTree } from '../lab/labs.js';
import { withJavaHarness } from './javaExercise.js';

const balanced = [50, 30, 70, 20, 40, 60, 80];

export const bstExamples = [
  { id: 'find-balanced', title: '고른 트리에서 80 찾기', op: 'find', keys: balanced, key: 80 },
  { id: 'find-skewed', title: '한쪽으로 긴 트리에서 80 찾기', op: 'find', keys: [20, 30, 40, 50, 60, 70, 80], key: 80 },
  { id: 'insert', title: '65 삽입하기', op: 'insert', keys: balanced, key: 65 },
  { id: 'remove', title: '자식이 둘인 50 삭제하기', op: 'remove', keys: [...balanced, 65], key: 50, choices: [40, 60, 70] },
];

export function bstNodes(root) {
  const nodes = [];
  function visit(node, parent, depth) {
    if (!node) return;
    visit(node.left, node.value, depth + 1);
    nodes.push({ node, parent, depth });
    visit(node.right, node.value, depth + 1);
  }
  visit(root, null, 0);
  return nodes;
}

function replaceNode(node, key, replacement) {
  const { value, left, right } = node;
  if (key === value) return replacement;
  if (key < value) return { value, left: replaceNode(left, key, replacement), right };
  return { value, left, right: replaceNode(right, key, replacement) };
}

export function traceBst({ op, keys, key }) {
  const { root } = bstTree(keys);
  const steps = [];
  const path = [];
  let node = root;
  while (node) {
    path.push(node.value);
    const direction = key === node.value ? 'match' : key < node.value ? 'left' : 'right';
    steps.push({ kind: 'compare', root, path: [...path], active: node.value, direction });
    if (direction === 'match') break;
    node = node[direction];
  }

  let nextRoot = root;
  let replacement = null;
  if (op === 'insert' && !node) nextRoot = bstTree([...keys, key]).root;
  if (op === 'remove' && node) {
    replacement = node.left ?? node.right;
    if (node.left && node.right) {
      steps.push({ kind: 'choose-successor', root, path: [...path], active: node.value });
      const successorPath = [];
      let successor = node.right;
      while (successor) {
        successorPath.push(successor.value);
        steps.push({
          kind: 'successor', root, path: [...path], successorPath: [...successorPath],
          active: successor.value, left: successor.left?.value, right: successor.right?.value,
        });
        if (!successor.left) break;
        successor = successor.left;
      }
      replacement = {
        value: successor.value, left: node.left,
        right: replaceNode(node.right, successor.value, successor.right),
      };
    }
    nextRoot = replaceNode(root, key, replacement);
  }

  const found = node !== null;
  const active = op === 'remove' ? replacement?.value : op === 'insert' || found ? key : undefined;
  steps.push({ kind: 'done', root: nextRoot, path, found, active });
  return steps;
}

// 채점을 통과한 뒤에만 보여 준다.
export const bstSolution = `static boolean contains(int node, int key) {
    if (node == 0) return false;
    if (key == keys[node]) return true;
    if (key < keys[node]) return contains(left[node], key);
    return contains(right[node], key);
}

static int insert(int node, int key) {
    if (node == 0) return makeNode(key);
    if (key < keys[node]) left[node] = insert(left[node], key);
    else if (key > keys[node]) right[node] = insert(right[node], key);
    return node;
}

static int remove(int node, int key) {
    if (node == 0) return 0;
    if (key < keys[node]) {
        left[node] = remove(left[node], key);
    } else if (key > keys[node]) {
        right[node] = remove(right[node], key);
    } else {
        if (left[node] == 0) return right[node];
        if (right[node] == 0) return left[node];
        int successor = right[node];
        while (left[successor] != 0) successor = left[successor];
        keys[node] = keys[successor];
        right[node] = remove(right[node], keys[successor]);
    }
    return node;
}
`;

export const bstStarter = `static boolean contains(int node, int key) {
    // node가 0이면 빈 자리예요. 현재 키와 비교해 내려갈 쪽을 고르세요.
    return false;
}

static int insert(int node, int key) {
    // 빈 자리에 makeNode(key)로 새 노드를 만들 수 있어요.
    // 재귀로 받은 번호를 자식 칸에 저장하고 이 서브트리의 루트 번호를 반환하세요.
    return node;
}

static int remove(int node, int key) {
    // 지울 키를 찾고 자식 수에 따라 이어 줄 노드를 고르세요.
    // 자식이 둘이면 오른쪽 서브트리의 최솟값을 사용하세요.
    return node;
}
`;

export function bstSource(methods) {
  return withJavaHarness(methods, `    static int[] keys;
    static int[] left;
    static int[] right;
    static int used = 0;

    static int makeNode(int key) {
        used++;
        keys[used] = key;
        return used;
    }

    static void printOrder(int node, boolean inOrder) {
        if (node == 0) return;
        if (!inOrder) System.out.print(" " + keys[node]);
        printOrder(left[node], inOrder);
        if (inOrder) System.out.print(" " + keys[node]);
        printOrder(right[node], inOrder);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int operations = sc.nextInt();
        keys = new int[operations + 1];
        left = new int[operations + 1];
        right = new int[operations + 1];
        int root = 0;
        for (int i = 0; i < operations; i++) {
            int op = sc.nextInt();
            int key = sc.nextInt();
            if (op == 0) {
                System.out.println(contains(root, key));
            } else if (op == 1) {
                root = insert(root, key);
            } else if (op == 2) {
                root = remove(root, key);
            } else {
                System.out.print("전위");
                printOrder(root, false);
                System.out.print(" | 중위");
                printOrder(root, true);
                System.out.println();
            }
        }
    }
}
`);
}

export const bstCases = [
  {
    label: '찾기와 중복 삽입',
    description: '없는 값과 있는 값을 구분하고, 중복 키는 연결을 유지하는지 확인합니다.',
    input: '10\n0 0\n1 40\n1 10\n1 60\n1 40\n1 0\n1 35\n0 35\n0 11\n3 0',
    expected: 'false\ntrue\nfalse\n전위 40 10 0 35 60 | 중위 0 10 35 40 60',
  },
  {
    label: '자식이 없거나 하나인 노드 삭제',
    description: '잎은 빈 자리로 바꾸고, 자식이 하나인 노드 자리에는 그 자식을 연결합니다.',
    input: '13\n1 10\n1 5\n1 15\n1 13\n2 5\n2 15\n2 99\n0 15\n3 0\n2 10\n3 0\n2 13\n3 0',
    expected: 'false\n전위 10 13 | 중위 10 13\n전위 13 | 중위 13\n전위 | 중위',
  },
  {
    label: '자식이 둘인 루트 삭제',
    description: '오른쪽에서 가장 작은 값으로 루트를 바꾸고, 그 값의 오른쪽 자식까지 이어 주는지 확인합니다.',
    input: '12\n1 50\n1 30\n1 70\n1 20\n1 40\n1 60\n1 80\n1 65\n2 50\n0 50\n0 65\n3 0',
    expected: 'false\ntrue\n전위 60 30 20 40 70 65 80 | 중위 20 30 40 60 65 70 80',
  },
];
