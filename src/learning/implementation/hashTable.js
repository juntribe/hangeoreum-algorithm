import { codeSum, HASH_SLOTS, LABS, slotOf } from '../lab/labs.js';
import { withJavaHarness, withOperationCount } from './javaExercise.js';

const hashLab = LABS.find(lab => lab.id === 'hash');
const keys = ['DOG', 'AB', 'CAT', 'AI', 'BEE', 'AP'];

export const hashTableExamples = [
  { id: 'add', title: '같은 버킷에 AW 넣기', op: 'add', key: 'AW', keys },
  { id: 'find', title: '연결된 키 중 AP 찾기', op: 'has', key: 'AP', keys },
  { id: 'empty', title: '빈 버킷에서 AY 찾기', op: 'has', key: 'AY', keys },
  { id: 'remove', title: '가운데 키 AI 삭제하기', op: 'remove', key: 'AI', keys },
];

export function traceHashTable({ keys, op, key }) {
  const state = { order: keys };
  const buckets = hashLab.slots(state);
  const bucket = slotOf(key);
  const chain = buckets[bucket];
  const result = hashLab.apply(state, op, key);
  const frames = [{ kind: 'bucket', buckets, comparisons: 0 }];
  let comparisons = 0;
  let found = false;
  for (const candidate of chain) {
    comparisons += 1;
    found = candidate === key;
    frames.push({ kind: 'compare', buckets, comparisons, candidate, found });
    if (found) break;
  }
  if (op === 'remove' && found) {
    frames.push({
      kind: 'relink', buckets, comparisons,
      from: chain[comparisons - 2] ?? null, to: chain[comparisons] ?? null,
    });
  }
  frames.push({ kind: 'done', buckets: hashLab.slots(result.state), comparisons, found });
  return { frames, bucket, sum: codeSum(key), listComparisons: keys.length ? result.listCost : 0 };
}

// 채점을 통과한 뒤에만 보여 준다.
export const hashTableSolution = `static int bucketOf(String key) {
    int sum = 0;
    for (int i = 0; i < key.length(); i++) sum += key.charAt(i);
    return sum % heads.length;
}

static boolean contains(String key) {
    int node = heads[bucketOf(key)];
    while (node != 0) {
        if (keys[node].equals(key)) return true;
        node = next[node];
    }
    return false;
}

static boolean add(String key) {
    int bucket = bucketOf(key);
    int prev = 0;
    int node = heads[bucket];
    while (node != 0) {
        if (keys[node].equals(key)) return false;
        prev = node;
        node = next[node];
    }
    int entry = makeNode(key);
    if (prev == 0) heads[bucket] = entry;
    else next[prev] = entry;
    return true;
}

static boolean remove(String key) {
    int bucket = bucketOf(key);
    int prev = 0;
    int node = heads[bucket];
    while (node != 0) {
        if (keys[node].equals(key)) {
            if (prev == 0) heads[bucket] = next[node];
            else next[prev] = next[node];
            return true;
        }
        prev = node;
        node = next[node];
    }
    return false;
}
`;

export const hashTableStarter = `static int bucketOf(String key) {
    int sum = 0;
    for (int i = 0; i < key.length(); i++) sum += key.charAt(i);
    return sum % heads.length;
}

static boolean contains(String key) {
    // 버킷의 첫 노드부터 키가 같은지 확인하세요.
    return false;
}

static boolean add(String key) {
    // 중복 키가 없다면 makeNode(key)로 노드를 만들어 버킷 끝에 이어요.
    return false;
}

static boolean remove(String key) {
    // 지울 노드의 앞에서 뒤로 연결을 이어 주세요.
    return false;
}
`;

export function hashTableSource(methods) {
  return withJavaHarness(methods, `    static int[] heads = new int[${HASH_SLOTS}];
    static int[] next;
    static String[] keys;
    static int used = 0;

    static int makeNode(String key) {
        used++;
        keys[used] = key;
        return used;
    }

    static void printBuckets() {
        boolean empty = true;
        for (int i = 0; i < heads.length; i++) {
            if (heads[i] == 0) continue;
            if (!empty) System.out.print(" | ");
            empty = false;
            System.out.print(i + ":");
            for (int node = heads[i]; node != 0; node = next[node]) {
                System.out.print(" " + keys[node]);
            }
        }
        if (empty) System.out.print("비어 있음");
        System.out.println();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int operations = sc.nextInt();
        keys = new String[operations + 1];
        next = new int[operations + 1];
        for (int i = 0; i < operations; i++) {
            int op = sc.nextInt();
            if (op == 3) {
                printBuckets();
                continue;
            }
            String key = sc.next();
            if (op == 1) System.out.println(add(key));
            else if (op == 2) System.out.println(remove(key));
            else System.out.println(contains(key));
        }
    }
}
`);
}

export const hashTableCases = [
  {
    label: '충돌한 키와 중복 삽입',
    description: '같은 버킷에 들어간 다른 키를 구별하고, 같은 키를 두 번 넣지 않는지 확인합니다.',
    input: '1 AB\n1 AI\n1 AP\n1 DOG\n1 AB\n0 AP\n0 AW\n0 AY\n3',
    expected: 'true\ntrue\ntrue\ntrue\nfalse\ntrue\nfalse\nfalse\n1: DOG | 5: AB AI AP',
  },
  {
    label: '가운데·맨 앞·맨 끝 삭제',
    description: '삭제한 노드 뒤의 연결이 보존되는지, 맨 앞 또는 마지막 노드를 지울 때 버킷의 첫 칸도 갱신하는지 확인합니다.',
    input: '1 AB\n1 AI\n1 AP\n1 AW\n2 AI\n3\n2 AB\n3\n2 AW\n3\n2 AP\n3\n2 AI',
    expected: 'true\ntrue\ntrue\ntrue\ntrue\n5: AB AP AW\ntrue\n5: AP AW\ntrue\n5: AP\ntrue\n비어 있음\nfalse',
  },
  {
    label: '빈 집합과 삭제한 키 다시 넣기',
    description: '빈 집합과 다른 버킷을 처리하고, 삭제한 키를 다시 넣으면 그 버킷 끝에 연결하는지 확인합니다.',
    input: '0 A\n2 A\n1 AB\n1 ab\n1 BA\n2 AB\n1 AB\n1 CAT\n1 DOG\n0 A\n0 BA\n3',
    expected: 'false\nfalse\ntrue\ntrue\ntrue\ntrue\ntrue\ntrue\ntrue\nfalse\ntrue\n1: DOG | 5: BA AB | 6: ab CAT',
  },
].map(withOperationCount);
