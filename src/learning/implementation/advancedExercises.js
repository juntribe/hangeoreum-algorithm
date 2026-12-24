import { withJavaHarness } from './javaExercise.js';

const check = (label, input, expected, description) => ({ label, input, expected, description });

const exercise = (title, instruction, rules, starter, harness, cases) => ({
  title, instruction, rules, starter, cases,
  sourceOf: methods => withJavaHarness(methods, harness),
});

export const stackExercise = exercise(
  'Java로 스택 구현하기',
  'data와 size를 사용해 push, pop, peek을 완성하세요.',
  [
    '값은 data의 0번 칸부터 쌓고, size는 쌓인 개수예요. 맨 위 값은 마지막으로 쌓은 칸에 있어요.',
    '배열이 꽉 찼을 때 grow()를 부르면 두 배 크기의 배열로 옮겨 줘요. grow는 채점기에 들어 있어요.',
    'pop과 peek은 스택이 비어 있으면 null을 반환해요. peek은 값을 꺼내지 않아요.',
  ],
  `static void push(int value) {
}

static Integer pop() {
    return null;
}

static Integer peek() {
    return null;
}
`,
  `    static int[] data = new int[2];
    static int size = 0;

    static void grow() {
        int[] larger = new int[data.length * 2];
        for (int i = 0; i < size; i++) larger[i] = data[i];
        data = larger;
    }

    static void show(Integer value) {
        if (value == null) System.out.println("EMPTY");
        else System.out.println(value);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int count = sc.nextInt();
        for (int i = 0; i < count; i++) {
            int op = sc.nextInt();
            if (op == 1) push(sc.nextInt());
            else if (op == 2) show(pop());
            else if (op == 3) show(peek());
            else System.out.println(size + " " + data.length);
        }
    }
}
`,
  [
    check('나중에 넣은 값부터 꺼내기', '6\n1 7\n1 -3\n2\n1 0\n2\n2', '-3\n0\n7', '꺼낸 뒤에 새로 넣은 값도 맨 위에서 나와야 합니다.'),
    check('보기만 하고 꺼내지 않기', '6\n1 4\n3\n3\n0\n2\n0', '4\n4\n1 2\n4\n0 2', 'peek 뒤에는 개수가 그대로이고 pop 뒤에는 하나 줄어야 합니다.'),
    check('꽉 찬 배열 늘리기', '9\n1 1\n1 2\n1 3\n1 4\n1 5\n0\n2\n2\n3', '5 8\n5\n4\n3', '배열이 늘어난 뒤에도 먼저 넣은 값이 남아 있어야 합니다.'),
    check('빈 스택', '5\n2\n3\n1 9\n2\n2', 'EMPTY\nEMPTY\n9\nEMPTY', '빈 스택에서 꺼내거나 보면 null을 반환하고, 그 뒤에도 바르게 움직여야 합니다.'),
  ],
);

export const unionFindExercise = exercise(
  'Java로 유니온 파인드 구현하기',
  'find와 unite를 완성해 집합을 합치고 대표를 찾아 주세요.',
  [
    'parent와 size 배열은 채점기가 초기화해요. 대표는 자기 번호를 부모로 가져요.',
    'find는 대표를 반환하고, 돌아오면서 지나온 원소의 부모를 대표로 바꿔요.',
    'unite는 크기가 작은 집합을 큰 집합에 붙여요. 같으면 두 번째 대표를 첫 번째 대표 아래에 붙여요. 이미 같은 집합이면 false를 반환해요.',
  ],
  `static int find(int x) {
    return x;
}

static boolean unite(int a, int b) {
    return false;
}
`,
  `    static int[] parent;
    static int[] size;

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int count = sc.nextInt();
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;
            size[i] = 1;
        }
        for (int i = 0; i < count; i++) {
            int operation = sc.nextInt();
            int a = sc.nextInt();
            if (operation == 2) System.out.println(parent[a]);
            else {
                int b = sc.nextInt();
                if (operation == 0) System.out.println(find(a) == find(b));
                else System.out.println(unite(a, b));
            }
        }
    }
}
`,
  [
    check('합치기와 경로 압축', '6 10\n1 0 1\n1 2 3\n0 1 3\n1 0 2\n2 3\n0 1 3\n2 3\n1 3 2\n1 4 5\n0 4 1',
      'true\ntrue\nfalse\ntrue\n2\ntrue\n0\nfalse\ntrue\nfalse', '3의 부모가 대표 0으로 바로 바뀌는지 확인합니다.'),
    check('집합 크기가 다를 때', '5 6\n1 1 2\n1 1 3\n1 0 2\n2 0\n0 0 3\n0 0 4',
      'true\ntrue\ntrue\n1\ntrue\nfalse', '작은 집합의 대표가 큰 집합의 대표 아래에 붙는지 확인합니다.'),
    check('자기 자신과 합치기', '1 3\n1 0 0\n0 0 0\n2 0', 'false\ntrue\n0', '이미 같은 집합은 변경하지 않습니다.'),
  ],
);

export const traversalExercise = exercise(
  'Java로 BFS와 DFS 구현하기',
  '시작점에서 방문한 정점 번호를 공백으로 이어 반환해 주세요.',
  [
    'graph.get(u)는 u와 바로 이어진 정점 목록(인접 리스트)이에요. 번호가 작은 이웃부터 들어 있어요.',
    'BFS는 큐에 정점을 넣을 때 방문 표시를 해요. DFS는 한 갈래씩 재귀로 내려가며 진입할 때 기록해요.',
    '시작점에서 갈 수 없는 정점은 결과에 넣지 않아요.',
  ],
  `static String bfs(List<List<Integer>> graph, int start) {
    return "";
}

static String dfs(List<List<Integer>> graph, int start) {
    return "";
}
`,
  `    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int m = sc.nextInt();
        int start = sc.nextInt();
        boolean[][] linked = new boolean[n][n];
        for (int i = 0; i < m; i++) {
            int a = sc.nextInt();
            int b = sc.nextInt();
            linked[a][b] = true;
            linked[b][a] = true;
        }
        List<List<Integer>> graph = new ArrayList<>();
        for (int u = 0; u < n; u++) {
            graph.add(new ArrayList<>());
            for (int v = 0; v < n; v++) if (linked[u][v]) graph.get(u).add(v);
        }
        System.out.println(bfs(graph, start));
        System.out.println(dfs(graph, start));
    }
}
`,
  [
    check('갈래가 있고 사이클도 있는 그래프', '6 6 0\n0 1\n0 2\n1 3\n1 4\n2 5\n4 5', '0 1 2 3 4 5\n0 1 3 4 5 2', '방문 순서가 다르고 이미 방문한 정점은 중복하지 않습니다.'),
    check('시작점과 떨어진 부분', '5 2 3\n0 1\n3 4', '3 4\n3 4', '시작점에서 연결된 두 정점만 방문합니다.'),
    check('간선이 없는 그래프', '1 0 0', '0\n0', '시작점 자체는 방문합니다.'),
  ],
);
// 그래프를 인접 행렬로 받던 때의 풀이와 섞이지 않게 저장하는 이름을 바꾼다.
traversalExercise.draft = 'v2';

export const topologicalExercise = exercise(
  'Java로 위상 정렬 구현하기',
  '방향 그래프의 위상 정렬 순서를 공백으로 이어 반환해 주세요.',
  [
    'graph[u][v]가 1이면 u를 v보다 먼저 처리해야 해요. 각 정점에 들어오는 간선을 세어 진입 차수를 구해요.',
    '진입 차수가 0인 정점을 번호 오름차순으로 큐에 넣어요. 정점 하나를 꺼낼 때 이웃도 번호순으로 확인해 차수가 0이 되면 큐 끝에 넣어요.',
    '큐가 비었는데 처리하지 못한 정점이 있다면 CYCLE을 반환해요.',
  ],
  `static String topologicalOrder(int[][] graph) {
    return "";
}
`,
  `    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int m = sc.nextInt();
        int[][] graph = new int[n][n];
        for (int i = 0; i < m; i++) {
            int a = sc.nextInt();
            int b = sc.nextInt();
            graph[a][b] = 1;
        }
        System.out.println(topologicalOrder(graph));
    }
}
`,
  [
    check('선행 조건이 합쳐지는 그래프', '5 5\n0 2\n1 2\n1 3\n2 4\n3 4', '0 1 2 3 4', '모든 선행 정점이 끝나야 큐에 들어갑니다.'),
    check('시작할 수 있지만 순환이 남음', '3 3\n0 1\n1 2\n2 1', 'CYCLE', '일부 정점을 처리했어도 순환은 보고합니다.'),
    check('초기에 바로 시작할 정점이 여러 개', '4 1\n0 2', '0 1 3 2', '새로 준비된 정점을 기존 대기열 뒤에 붙입니다.'),
  ],
);

export const shortestPathExercise = exercise(
  'Java로 다익스트라 최단 경로 구현하기',
  '시작점부터 각 정점까지의 최단 거리를 배열로 반환해 주세요.',
  [
    'cost[u][v]는 방향 간선의 비용이에요. -1은 간선이 없다는 뜻이고, 0도 이동 비용이 될 수 있어요.',
    '아직 확정하지 않은 도달 가능한 정점 가운데 현재 거리가 가장 작은 정점을 확정해요.',
    '확정한 정점을 거치면 더 짧아지는 이웃의 거리를 갱신해요. 끝까지 도달할 수 없는 정점의 거리는 -1이에요.',
  ],
  `static int[] shortestDistances(int[][] cost, int start) {
    return new int[cost.length];
}
`,
  `    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int m = sc.nextInt();
        int start = sc.nextInt();
        int[][] cost = new int[n][n];
        for (int u = 0; u < n; u++) {
            for (int v = 0; v < n; v++) cost[u][v] = -1;
        }
        for (int i = 0; i < m; i++) {
            int from = sc.nextInt();
            int to = sc.nextInt();
            cost[from][to] = sc.nextInt();
        }
        int[] dist = shortestDistances(cost, start);
        for (int i = 0; i < dist.length; i++) {
            if (i > 0) System.out.print(" ");
            System.out.print(dist[i]);
        }
        System.out.println();
    }
}
`,
  [
    check('우회 경로와 도달 불가 정점', '6 6 0\n0 1 7\n0 2 2\n2 1 2\n1 3 3\n2 3 9\n3 4 1', '0 4 2 7 8 -1', '더 짧은 우회 경로로 기존 거리를 갱신합니다.'),
    check('비용이 0인 방향 간선', '4 3 1\n1 2 0\n2 0 4\n0 1 1', '4 0 0 -1', '비용 0과 간선 없음 -1을 구별합니다.'),
    check('출발점만 있는 경우', '1 0 0', '0', '출발점까지의 거리는 0입니다.'),
  ],
);

export const spanningTreeExercise = exercise(
  'Java로 크루스칼 최소 신장 트리 구현하기',
  '정점 전체를 연결하는 간선의 최소 비용 합을 반환해 주세요.',
  [
    'edges의 각 행은 양 끝 정점 a, b와 비용 순서예요. 간선은 비용 오름차순으로 주어져요.',
    '양 끝의 대표가 다를 때만 간선을 골라 두 집합을 합쳐요. find는 시작 코드에서 제공해요.',
    '정점이 N개면 간선 N−1개가 필요해요. 끝까지 그만큼 고르지 못하면 -1을 반환해요.',
  ],
  `static int minimumCost(int vertices, int[][] edges) {
    return -1;
}

static int find(int[] parent, int x) {
    if (parent[x] != x) parent[x] = find(parent, parent[x]);
    return parent[x];
}
`,
  `    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int m = sc.nextInt();
        int[][] edges = new int[m][3];
        for (int i = 0; i < m; i++) {
            edges[i][0] = sc.nextInt();
            edges[i][1] = sc.nextInt();
            edges[i][2] = sc.nextInt();
        }
        System.out.println(minimumCost(n, edges));
    }
}
`,
  [
    check('비용이 낮아도 사이클이면 건너뜀', '4 5\n0 1 1\n1 2 2\n0 2 3\n2 3 4\n1 3 6', '7', '사이클 간선은 비용에 더하지 않습니다.'),
    check('끊어진 그래프', '4 2\n0 1 1\n2 3 2', '-1', '모든 정점을 연결할 수 없는 경우를 확인합니다.'),
    check('음수 비용과 같은 비용', '4 5\n0 1 -2\n0 2 -2\n1 2 0\n2 3 1\n0 3 2', '-3', '간선의 부호와 관계없이 다른 집합을 연결하는지 확인합니다.'),
    check('정점 하나', '1 0', '0', '간선을 고를 필요가 없습니다.'),
  ],
);

export const backtrackingExercise = exercise(
  'Java로 N-퀸 백트래킹 구현하기',
  '크기 N인 보드에서 퀸 N개를 서로 공격하지 않게 놓는 경우의 수를 반환해 주세요. 채점 입력은 1부터 5까지예요.',
  [
    'columns[row]에는 그 행에 놓은 퀸의 열 번호를 저장해요. 각 행에 하나만 놓아요.',
    '이전 행의 퀸과 열이 같거나, 열 차이의 절댓값이 행 차이와 같으면 그 후보를 건너뛰어요.',
    '행 N까지 도달하면 하나의 배치예요. 호출에서 돌아와 현재 행의 다른 후보를 확인하면 돼요.',
  ],
  `static int countQueens(int n) {
    return search(0, new int[n]);
}

static int search(int row, int[] columns) {
    return 0;
}
`,
  `    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int count = sc.nextInt();
        for (int i = 0; i < count; i++) System.out.println(countQueens(sc.nextInt()));
    }
}
`,
  [
    check('기저 사례와 해가 없는 크기', '3\n1\n2\n3', '1\n0\n0', '막힌 갈래는 0을 돌려주고 끝까지 놓았을 때만 1을 셉니다.'),
    check('해가 여럿인 경우', '1\n4', '2', '첫 해에서 끝내지 않고 모든 후보를 확인합니다.'),
    check('대각선과 되돌리기', '1\n5', '10', '이전 행의 대각선을 검사하고 갈래가 끝나면 되돌아가야 합니다.'),
  ],
);

export const dynamicProgrammingExercise = exercise(
  'Java로 계단 경우의 수 구현하기',
  '메모이제이션과 표 채우기로 같은 경우의 수를 계산해 주세요.',
  [
    '한 번에 1계단 또는 2계단을 올라요. 0계단과 1계단에 도달하는 방법은 각각 한 가지예요.',
    'waysMemo는 하위 문제의 값을 배열에 저장해 다시 사용해요. waysTable은 2계단부터 값을 순서대로 채워요.',
    '채점 입력은 0부터 40까지예요. 두 함수 모두 같은 정수를 반환해야 해요.',
  ],
  `static int waysMemo(int n) {
    return 0;
}

static int waysTable(int n) {
    return 0;
}
`,
  `    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int count = sc.nextInt();
        for (int i = 0; i < count; i++) {
            int n = sc.nextInt();
            System.out.println(waysMemo(n) + " " + waysTable(n));
        }
    }
}
`,
  [
    check('기저값과 처음 계산하는 칸', '3\n0\n1\n2', '1 1\n1 1\n2 2', '0계단을 한 가지로 취급해야 합니다.'),
    check('작은 값을 반복 사용', '2\n5\n10', '8 8\n89 89', '마지막 1칸과 2칸으로 나눈 경우를 더합니다.'),
    check('중복 재귀를 피하는 큰 입력', '1\n40', '165580141 165580141', '재귀 구현은 이미 계산한 값을 저장해야 합니다.'),
  ],
);

export const greedyExercise = exercise(
  'Java로 서로 겹치지 않는 일정 고르기',
  '한 장소에서 열 수 있는 일정의 최대 개수를 반환해 주세요.',
  [
    '각 행의 시작과 종료 시각이 주어져요. 시작은 종료보다 작고, 입력은 정렬되어 있지 않아요.',
    '앞 일정의 종료 시각과 다음 시작 시각이 같으면 함께 골라도 돼요.',
    '현재 넣을 수 있는 일정 중 종료 시각이 가장 빠른 일정을 골라요. 선택할 때마다 마지막 종료 시각을 바꿔요.',
  ],
  `static int maximumCount(int[][] intervals) {
    return 0;
}
`,
  `    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[][] intervals = new int[n][2];
        for (int i = 0; i < n; i++) {
            intervals[i][0] = sc.nextInt();
            intervals[i][1] = sc.nextInt();
        }
        System.out.println(maximumCount(intervals));
    }
}
`,
  [
    check('일찍 시작하는 일정이 뒤를 가림', '4\n3 4\n0 5\n2 3\n1 2', '3', '시작 시각이 빠른 일정부터 고르면 최대 개수를 놓칩니다.'),
    check('경계 시각이 맞닿고 시작이 음수', '5\n0 2\n-4 -2\n-2 0\n-3 1\n2 3', '4', '종료와 시작이 같으면 이어서 고를 수 있습니다.'),
    check('아무 일정도 없음', '0', '0', '선택할 후보가 없어도 정상적으로 끝납니다.'),
  ],
);
