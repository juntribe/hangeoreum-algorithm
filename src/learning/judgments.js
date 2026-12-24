// 풀이 판단 데이터: "어떤 조건 때문에 어떤 도구를 꺼내는가"를 모든 문제가 같은 구조로 읽는다.
// JUDGMENTS에 있는 문제만 근거를 확인한 모범 판단으로 자동 피드백한다.
// 나머지 문제는 기존 풀이 데이터(think.goal, keys, tags, complexity)로 모범 판단을 보여 주기만 한다.

import { WEB_JUDGMENTS } from './webCases.js';

export const TOOLS = [
  { id: 'implement', label: '그대로 구현·시뮬레이션' },
  { id: 'math', label: '수학 공식' },
  { id: 'brute', label: '완전 탐색' },
  { id: 'sort', label: '정렬' },
  { id: 'binary-search', label: '이분 탐색' },
  { id: 'parametric', label: '매개변수 탐색' },
  { id: 'two-pointer', label: '투 포인터' },
  { id: 'sliding-window', label: '슬라이딩 윈도우' },
  { id: 'prefix-sum', label: '누적 합' },
  { id: 'stack', label: '스택' },
  { id: 'queue', label: '큐·덱' },
  { id: 'hash', label: '해시(집합·딕셔너리)' },
  { id: 'heap', label: '우선순위 큐(힙)' },
  { id: 'recursion', label: '재귀·분할 정복' },
  { id: 'backtracking', label: '백트래킹' },
  { id: 'greedy', label: '그리디' },
  { id: 'bfs', label: 'BFS' },
  { id: 'dfs', label: 'DFS' },
  { id: 'dijkstra', label: '다익스트라' },
  { id: 'union-find', label: '유니온 파인드' },
  { id: 'mst', label: '최소 신장 트리' },
  { id: 'topo-sort', label: '위상 정렬' },
  { id: 'dp', label: 'DP' },
];

// 판단 모드에서 정답 도구가 드러나는 제목 대신 보여 줄 제목.
export const BLIND_TITLES = {
  'button-bfs': '숫자 화면 버튼',
  'subway-dijkstra': '지하철 최소 시간',
  'er-heap': '응급실 진료 순서',
  queens: '서로 공격하지 않는 말',
  'course-graph-orders': '두 가지 방문 순서',
};

export const JUDGMENTS = {
  'add-two': {
    prediction: { input: '2 5', answer: '7', wrong: ['25', '10'], why: '2와 5는 정수예요. 두 값을 더하면 7이 나와요.' },
    conditions: ['공백으로 구분된 정수 두 개를 읽어서 합을 한 번 출력한다'],
    naive: '두 값을 정수로 바꾼 뒤 더해서 출력한다.',
    cost: '입력값이 바뀌어도 덧셈은 항상 한 번이다.',
    tool: 'math',
    reason: '문자열 상태로 이어 붙이면 합이 나오지 않아요. 두 값을 정수로 읽고 A + B를 한 번 계산하면 됩니다.',
  },
  'apple-split': {
    prediction: { input: '11 4', answer: '2 3', wrong: ['3 2', '2 0'], why: '바구니 4개에 2개씩 넣으면 8개를 쓰고 3개가 남아요.' },
    conditions: ['모든 바구니에 똑같이 최대한 많이 담고, 한 바구니의 양과 남은 양을 차례대로 출력한다'],
    naive: '바구니마다 하나씩 넣는 일을 더 이상 한 바퀴를 채울 수 없을 때까지 반복한다.',
    cost: '한 바퀴에 사과 K개를 쓰므로 최대 N을 K로 나눈 몫만큼 반복한다.',
    tool: 'math',
    reason: '한 바퀴에 K개를 쓰므로 N // K가 바구니마다 들어가는 개수예요. N % K는 마지막에 남는 사과 수예요.',
  },
  receipt: {
    prediction: { input: '1\npen 700 2', answer: 'pen 1400\nTOTAL 1400', wrong: ['pen 700\nTOTAL 700', 'pen 702\nTOTAL 702'], why: '금액은 가격 700에 수량 2를 곱한 1,400이에요. 물건이 하나라 총액도 같아요.' },
    conditions: ['물건마다 가격과 수량을 곱해 출력하고 마지막 줄에 모든 금액의 합을 출력한다'],
    naive: '물건을 입력 순서대로 읽고 이름과 금액을 출력하면서 총액에 금액을 더한다.',
    cost: '물건 N개를 한 번씩 읽으므로 곱셈과 덧셈을 각각 N번 한다.',
    tool: 'implement',
    reason: '물건을 읽을 때 가격과 수량을 정수로 바꿔 곱하면 돼요. 총액만 누적하면 앞에서 읽은 항목을 다시 확인할 필요가 없어요.',
  },
  'even-odd-light': {
    prediction: { input: '3\n0 5 8', answer: 'GRG', wrong: ['RGR', 'RRG'], why: '0과 8은 짝수라 초록(G), 5는 홀수라 빨강(R)이에요. 입력 순서를 지켜 GRG를 출력해요.' },
    conditions: ['짝수는 G, 홀수는 R로 표시하고 입력 순서대로 이어 붙인다'],
    naive: '수를 하나씩 읽어 2로 나눈 나머지로 홀짝을 판단하고 글자를 붙인다.',
    cost: '정수 N개를 한 번씩 만나므로 홀짝 판단을 N번 한다.',
    tool: 'implement',
    reason: '각 수의 결과는 그 수의 홀짝만 보면 정해져요. 나머지가 0이면 G, 아니면 R을 붙이면 입력 순서도 자연스럽게 지켜져요.',
  },
  'piggy-bank': {
    prediction: { input: '3 10\n4 6 2', answer: '2', wrong: ['3', '-1'], why: '2일째 합계가 목표인 10과 같아져요. ‘이상’은 같을 때도 포함해요.' },
    conditions: ['합계가 목표 이상이 되는 첫날을 구하고 끝까지 못 채우면 -1을 출력한다'],
    naive: '첫날부터 저금한 돈을 합계에 더하고, 목표 이상이 되는 날을 처음 만나면 멈춘다.',
    cost: '빠르면 첫날에 끝나고, 끝까지 가도 N일치 금액을 한 번씩 더한다.',
    tool: 'implement',
    reason: '목표를 넘었는지 날짜마다 확인하려면 그날까지의 합계 하나만 기억하면 돼요. 목표와 같은 날에도 멈춰야 첫날이 보존돼요.',
  },
  'block-pyramid': {
    prediction: { input: '2', answer: ' *\n***', wrong: ['*\n***', ' *\n**'], why: '첫 줄은 공백 하나와 별 하나, 둘째 줄은 공백 없이 별 세 개예요.' },
    conditions: ['i번째 줄에 공백 N - i개를 먼저 넣고 별 2i - 1개를 붙인다'],
    naive: '위에서부터 줄 번호를 세며 각 줄의 공백과 별 개수를 구해 출력한다.',
    cost: 'N줄을 출력하고 줄마다 최대 N에 비례하는 글자가 있어, 출력 글자 수는 O(N²)이다.',
    tool: 'implement',
    reason: '줄 번호만 알면 두 개수를 바로 계산할 수 있어요. 공백 문자열과 별 문자열을 각각 반복해 이어 붙이면 한 줄을 만들 수 있어요.',
  },
  'build-order': {
    conditions: ['A가 B보다 먼저라는 관계가 여러 개 있다', '먼저 할 수 있는 것이 여럿이면 번호가 작은 것부터', '관계가 고리를 이루면 순서를 만들 수 없다'],
    naive: '아직 안 한 작업을 모두 훑어 지금 할 수 있는 것 중 가장 작은 번호를 고르고, 하나 할 때마다 다시 훑는다.',
    cost: '한 번 고르는 데 O(N + M), N번 반복해서 O(N · (N + M)).',
    tool: 'topo-sort',
    reason: '작업마다 남은 선행 개수를 세어 두고, 0이 된 작업을 최소 힙에 넣어 작은 번호부터 꺼낸다. 꺼낼 때마다 뒤 작업의 개수를 줄이면 O((N + M) log N). 끝까지 못 꺼낸 작업이 있으면 고리다.',
    rejected: [
      { tool: 'sort', why: '번호로 정렬해도 "A가 B보다 먼저" 관계는 반영되지 않아요.' },
      { tool: 'bfs', why: '출발점 하나에서 가까운 순서로 퍼지는 탐색이라, 선행 작업을 모두 마쳤는지는 따로 세야 해요. 그렇게 세면 그게 위상 정렬이에요.' },
    ],
  },
  'sum-race': {
    blindStatement: '1부터 N까지의 합을 출력하라.',
    conditions: ['N이 최대 10억이다', '1초에 약 1억 번 연산할 수 있다'],
    naive: 'i를 1부터 N까지 돌며 하나씩 더한다.',
    cost: '덧셈 N번. N이 10억이면 10억 번이라 1초(약 1억 번)를 넘는다.',
    tool: 'math',
    reason: '1과 N, 2와 N-1처럼 앞뒤를 짝지으면 합이 모두 N+1이다. N(N+1)/2로 한 번에 계산한다.',
    rejected: [{ tool: 'prefix-sum', why: '누적 합도 만드는 데 N번 더해야 해서 반복이 줄지 않아요.' }],
  },
  palindrome: {
    conditions: ['앞에서 i번째 글자와 뒤에서 i번째 글자가 같아야 한다'],
    naive: '단어를 뒤집은 새 문자열을 만들어 원래 단어와 비교한다.',
    cost: '글자 수 N만큼 한 번 비교해서 O(N). 이 문제는 단순 풀이도 충분히 빠르다.',
    tool: 'two-pointer',
    reason: '양 끝에서 가운데로 한 칸씩 좁히며 비교하면 다른 글자를 만나는 즉시 멈추고, 새 문자열도 필요 없다.',
    alternatives: [{ tool: 'implement', why: '뒤집어서 비교해도 O(N)이라 타당해요. 반복을 줄일 필요가 없는 경우예요.' }],
    rejected: [{ tool: 'sort', why: '정렬하면 글자 순서가 사라져서 앞뒤를 비교할 수 없어요.' }],
  },
  bracket: {
    conditions: ['가장 최근에 연 괄호부터 닫혀야 한다', '괄호 종류가 두 가지다'],
    naive: '붙어 있는 () 또는 []를 찾아 지우는 일을 더 지울 것이 없을 때까지 반복한다.',
    cost: '한 번 지울 때마다 문자열 전체를 훑고 최대 N/2번 지우니 O(N²).',
    tool: 'stack',
    reason: '닫는 괄호의 짝은 항상 가장 최근에 열린 괄호다. 맨 위만 보는 스택에 여는 괄호를 쌓으면 한 번 훑기(O(N))로 끝난다.',
    rejected: [{ tool: 'implement', why: '여는 괄호와 닫는 괄호의 개수만 세면 ([)]처럼 순서가 틀린 경우를 못 잡아요.' }],
  },
  'warmer-day': {
    blindStatement: 'N일 동안의 기온이 주어진다. 날마다 "더 따뜻한 날(기온이 더 높은 날)이 오려면 며칠을 기다려야 하는지" 구하라. 더 따뜻한 날이 오지 않으면 0이다.',
    conditions: ['날마다 "뒤에서 처음 나오는 더 큰 값"을 찾는다'],
    naive: '날마다 그 뒤의 날을 하나씩 보며 더 따뜻한 날을 찾는다.',
    cost: '하루에 최대 N일을 봐서 O(N²). N이 10만이면 약 100억 번.',
    tool: 'stack',
    reason: '아직 답을 못 찾은 날은 기온이 내려가는 순서로 쌓인다. 새 날이 더 따뜻하면 맨 위부터 답이 정해지고, 각 날은 한 번 들어가고 한 번 나와서 O(N).',
    rejected: [{ tool: 'sort', why: '정렬하면 날짜 순서가 사라져서 "뒤에 오는" 날을 알 수 없어요.' }],
  },
  'ride-queue': {
    conditions: ['줄 맨 앞에서 태운다', '더 탈 사람은 줄 맨 뒤로 다시 선다'],
    naive: '파이썬 리스트에서 pop(0)으로 맨 앞을 빼고 맨 뒤에 붙인다.',
    cost: '리스트 맨 앞을 지우면 나머지를 한 칸씩 당겨서 한 번에 O(N). 탑승이 많으면 O(N × 탑승 수).',
    tool: 'queue',
    reason: '앞에서 꺼내고 뒤에 넣는 일만 하니 양쪽 끝이 O(1)인 큐(deque)가 맞다.',
    rejected: [{ tool: 'stack', why: '스택은 마지막에 넣은 사람이 먼저 나와서 줄 순서가 뒤집혀요.' }],
  },
  'window-peak': {
    conditions: ['날짜 순서가 정해져 있다', '날마다 최근 K일의 최댓값을 묻는다'],
    naive: '날마다 최근 K일을 모두 훑어 최댓값을 찾는다.',
    cost: '하루에 K번씩 보니 O(N · K).',
    tool: 'queue',
    reason: '오늘보다 높지 않은 지난날은 다시 최고가 될 수 없어 버린다. 남은 후보는 뒤에서 넣고 빼고, 기간이 지나면 앞에서 뺀다. 날마다 한 번 들어가고 한 번 나가 O(N).',
    alternatives: [
      { tool: 'heap', why: '(기온, 날짜)를 힙에 넣고 기간이 지난 맨 위를 버려도 정답이에요. O(N log N)이에요.' },
      { tool: 'sliding-window', why: '한 칸씩 밀며 본다는 생각은 맞아요. 다만 최댓값은 합처럼 빼서 고칠 수 없어서 후보를 담을 덱이 함께 필요해요.' },
    ],
    rejected: [
      { tool: 'prefix-sum', why: '합은 빼서 구간 값을 만들 수 있지만 최댓값은 뺄 수 없어요.' },
    ],
  },
  'webtoon-cache': {
    conditions: ['열 때마다 "저장돼 있나?"를 확인한다', '자리가 없으면 연 지 가장 오래된 화를 지운다'],
    naive: '저장된 화마다 마지막으로 연 때를 적어 두고, 열 때마다 저장함을 모두 훑는다.',
    cost: '한 번 열 때 C화를 보니 전체 O(N · C).',
    tool: 'hash',
    reason: '해시로 저장 여부를 평균 O(1)에 확인하고, 연결 리스트로 이어진 순서에서 맨 뒤로 옮기거나 맨 앞을 지운다. 순서를 기억하는 해시(OrderedDict, LinkedHashSet)가 둘을 함께 해 줘서 전체 O(N).',
    alternatives: [{ tool: 'implement', why: 'C가 5 이하라 list에서 찾아 빼고 뒤에 붙여도 충분히 빨라요. C가 커지면 찾고 빼는 데 매번 O(C)가 들어요.' }],
    rejected: [
      { tool: 'queue', why: '큐만 쓰면 들어온 순서대로 지워요. 다시 연 화를 중간에서 꺼내 맨 뒤로 옮길 수 없어요.' },
      { tool: 'stack', why: '스택은 가장 최근 것이 먼저 나와서, 지워야 할 가장 오래된 화를 꺼내기 어려워요.' },
    ],
  },
  attendance: {
    conditions: ['이름마다 "이미 나온 이름인가?"를 확인해야 한다', '두 번째로 나온 순서대로 출력한다'],
    naive: '이름마다 앞에 나온 이름을 처음부터 다시 훑어 같은 이름을 찾는다.',
    cost: 'i번째 이름에서 i번 비교해서 전체 O(N²).',
    tool: 'hash',
    reason: '본 이름을 집합에 넣으면 "있나?"를 평균 O(1)에 확인해서 전체 O(N).',
    alternatives: [{ tool: 'sort', why: '정렬하면 같은 이름이 붙어서 O(N log N)에 찾을 수 있어요. 다만 두 번째로 나온 순서를 지키려면 원래 위치도 함께 기억해야 해요.' }],
    rejected: [{ tool: 'binary-search', why: '이름이 정렬돼 있지 않고 계속 늘어나서 바로 쓸 수 없어요.' }],
  },
  anagram: {
    conditions: ['글자 구성이 같으면 같은 묶음이다', '묶음과 단어는 입력 순서를 지킨다'],
    naive: '단어마다 이미 만든 묶음의 대표 단어와 하나씩 글자 구성을 비교한다.',
    cost: '단어 N개마다 묶음 최대 N개와 비교해서 O(N² · L).',
    tool: 'hash',
    reason: '단어의 글자를 정렬한 문자열을 열쇠로 딕셔너리에 모으면, 단어마다 한 번 찾기로 끝난다(O(N · L log L)).',
    rejected: [{ tool: 'sort', why: '단어 목록 전체를 정렬하면 묶음과 단어의 입력 순서가 깨져요. 정렬은 단어 안의 글자로 열쇠를 만들 때만 써요.' }],
  },
  'report-sort': {
    conditions: ['점수는 높은 순, 같으면 이름 사전 순'],
    naive: '남은 학생 중 가장 앞에 올 학생을 찾아 빼는 일을 N번 반복한다.',
    cost: '한 번 찾는 데 N번 비교, N번 반복해서 O(N²).',
    tool: 'sort',
    reason: '(-점수, 이름)을 정렬 키로 내장 정렬을 쓰면 두 기준을 한 번에 지키며 O(N log N).',
  },
  'locker-search': {
    blindStatement: '사물함 번호 N개가 오름차순으로 주어진다. 번호가 X 이상인 사물함 중 가장 앞에 있는 사물함의 위치를 구하라. 위치는 0부터 센다. X 이상인 사물함이 없으면 N을 출력한다.',
    conditions: ['번호가 오름차순으로 정렬돼 있다', '"X 이상"인 첫 위치를 찾는다'],
    naive: '앞에서부터 하나씩 보며 처음으로 X 이상인 곳을 찾는다.',
    cost: '한 번 찾는 데 O(N). 질문이 Q개라면 O(N × Q).',
    tool: 'binary-search',
    reason: '정렬돼 있으니 가운데 값이 X보다 작으면 왼쪽 절반은 답이 아니다. 후보를 절반씩 줄여 O(log N).',
    alternatives: [{ tool: 'brute', why: '질문이 한 번뿐이라 앞에서부터 찾아도 O(N)으로 충분해요. 질문이 많아지면 이분 탐색이 필요해요.' }],
  },
  'lamp-radius': {
    blindStatement: '길이 L인 길(0부터 L까지)에 가로등 N개가 서 있다. 모든 가로등의 밝기 반경을 같은 정수 r로 정하면, 위치 p의 가로등은 p - r부터 p + r까지 비춘다. 길 전체(0부터 L까지)가 빠짐없이 밝아지는 가장 작은 r을 구하라.',
    conditions: ['반경이 커지면 항상 더 잘 비춘다(r이 되면 r+1도 된다)', '가장 작은 r을 묻는다'],
    naive: 'r을 0부터 1씩 늘리며 길 전체가 밝은지 확인한다.',
    cost: 'r 후보가 최대 L개, 확인마다 O(N)이라 O(N · L). L이 10억이면 불가능.',
    tool: 'parametric',
    reason: '"r이면 되는가?"가 r에 대해 단조라서 r을 이분 탐색한다. O(N) 확인을 log L번만 하면 된다.',
    alternatives: [
      { tool: 'binary-search', why: '맞아요. 답(반경)의 값을 이분 탐색하는 매개변수 탐색이에요.' },
      { tool: 'math', why: '첫 가로등까지 거리, 마지막 가로등부터 끝까지 거리, 이웃 사이 거리의 절반(올림) 중 최댓값으로 바로 계산해도 O(N)이에요.' },
    ],
  },
  'two-boxes': {
    blindStatement: '상자 N개의 무게가 오름차순으로 주어진다. 서로 다른 두 상자의 무게 합이 정확히 W가 되는 쌍을 찾아라. 그런 쌍이 여러 개면 가벼운 상자가 가장 가벼운 쌍을 출력한다.',
    conditions: ['무게가 오름차순으로 정렬돼 있다', '두 상자의 합이 정확히 W'],
    naive: '모든 두 상자 쌍을 이중 반복문으로 확인한다.',
    cost: 'N(N-1)/2쌍이라 O(N²).',
    tool: 'two-pointer',
    reason: '정렬돼 있으니 합이 작으면 왼쪽을, 크면 오른쪽을 움직인다. 움직일 때마다 안 되는 쌍이 한 줄씩 지워져 O(N).',
    alternatives: [
      { tool: 'hash', why: '본 무게를 집합에 넣고 W - 무게가 있는지 확인해도 O(N)이에요. 가장 가벼운 쌍 조건은 따로 챙겨야 해요.' },
      { tool: 'binary-search', why: '상자마다 W - 무게를 이분 탐색하면 O(N log N)으로 충분히 빨라요.' },
    ],
  },
  'visit-window': {
    blindStatement: 'N일 동안의 날짜별 방문자 수가 주어진다. 연속한 K일 동안의 방문자 수 합 중 가장 큰 값을 구하라.',
    conditions: ['길이가 K로 고정된 연속 구간', '모든 구간 중 최댓값'],
    naive: '시작 날마다 K일을 다시 더한다.',
    cost: '구간 (N-K+1)개마다 K번 덧셈이라 O(N · K).',
    tool: 'sliding-window',
    reason: '이웃한 두 구간은 K-1일이 겹친다. 들어온 날만 더하고 빠진 날만 빼면 O(N).',
    alternatives: [
      { tool: 'prefix-sum', why: '누적 합을 만들어 두면 구간마다 뺄셈 한 번이라 역시 O(N)이에요.' },
      { tool: 'two-pointer', why: '창의 양 끝을 함께 미는 투 포인터로 봐도 같아요.' },
    ],
  },
  'shortest-sum': {
    conditions: ['모든 수가 양수다', '합이 S 이상인 가장 짧은 연속 구간'],
    naive: '모든 시작과 끝 쌍을 만들어 구간 합을 구한다.',
    cost: '구간이 O(N²)개, 합을 매번 다시 더하면 O(N³).',
    tool: 'two-pointer',
    reason: '양수라서 구간을 늘리면 합이 커지고 줄이면 작아진다. 오른쪽을 늘리고, 합이 S 이상인 동안 왼쪽을 줄이면 두 포인터가 한 방향으로만 가서 O(N).',
    alternatives: [
      { tool: 'sliding-window', why: '길이가 바뀌는 슬라이딩 윈도우로 불러도 같은 풀이예요.' },
      { tool: 'binary-search', why: '누적 합을 만들고 시작마다 끝을 이분 탐색하면 O(N log N)이에요.' },
    ],
    rejected: [{ tool: 'sort', why: '정렬하면 "연속" 구간이 깨져요.' }],
  },
  'fast-queries': {
    conditions: ['수 목록이 바뀌지 않는다', '같은 목록에 구간 합 질문이 Q개 들어온다'],
    naive: '질문마다 a번째부터 b번째까지 직접 더한다.',
    cost: '질문 하나에 최대 N번, 전체 N × Q번. 둘 다 10만이면 100억 번.',
    tool: 'prefix-sum',
    reason: '목록이 바뀌지 않으니 앞에서부터의 합을 한 번(N번) 만들어 두면 질문마다 뺄셈 한 번으로 끝난다. O(N + Q).',
    rejected: [{ tool: 'sliding-window', why: '질문마다 구간 위치와 길이가 제각각이라 창을 한 방향으로 밀 수 없어요.' }],
  },
  'farm-sum': {
    blindStatement: 'R행 C열 밭의 칸마다 수확량이 적혀 있다. 질문 Q개가 주어진다. 각 질문은 (r1, c1)칸부터 (r2, c2)칸까지 직사각형 구역의 수확량 합을 묻는다. 질문마다 답을 구하라.',
    conditions: ['밭의 값이 바뀌지 않는다', '직사각형 합 질문이 여러 개다'],
    naive: '질문마다 직사각형 안의 칸을 모두 더한다.',
    cost: '질문 하나에 최대 R × C번, 전체 O(R · C · Q).',
    tool: 'prefix-sum',
    reason: '왼쪽 위부터의 합을 한 번(R × C) 만들어 두면 질문마다 덧셈·뺄셈 네 번(O(1))으로 끝난다.',
  },
  hanoi: {
    conditions: ['가장 큰 원판을 옮기려면 그 위의 N-1개가 먼저 비켜야 한다', '이동 순서를 모두 출력한다'],
    naive: '가능한 이동을 아무거나 시도하며 상태를 탐색한다.',
    cost: '상태가 3^N가지라 금방 커지고, 규칙 없이 찾으면 최소 횟수를 보장하기 어렵다.',
    tool: 'recursion',
    reason: 'N개 옮기기 = N-1개 치우기 + 가장 큰 원판 옮기기 + N-1개 다시 얹기. 같은 모양의 작은 문제라 재귀로 2^N - 1번 이동을 바로 만든다.',
    alternatives: [{ tool: 'bfs', why: '상태를 BFS로 탐색해도 N이 작으면 최소 횟수를 구할 수 있어요. 다만 상태 3^N개를 모두 만들어야 해요.' }],
  },
  'mural-tiles': {
    conditions: ['색이 섞이면 똑같은 크기 네 개로 나눈다', '나눈 조각도 같은 규칙을 따른다', 'N은 2를 거듭 곱한 수'],
    naive: '가능한 모든 위치와 크기의 정사각형을 하나씩 검사한다.',
    cost: '위치 N²개마다 크기별로 색을 확인해서 같은 칸을 여러 번 다시 본다.',
    tool: 'recursion',
    reason: '큰 정사각형과 나눈 정사각형이 크기만 다른 같은 문제다. 색이 같으면 멈추고 아니면 네 번 부른다. 단계마다 N²칸을 보고 단계는 log N개라 O(N² log N).',
    alternatives: [
      { tool: 'implement', why: '스택이나 목록에 살펴볼 정사각형을 넣어 두고 반복문으로 처리해도 같은 풀이예요.' },
    ],
    rejected: [
      { tool: 'dfs', why: '같은 색으로 이어진 영역을 세는 문제가 아니에요. 이어져 있어도 정해진 정사각형 경계로 나눠야 해요.' },
      { tool: 'greedy', why: '놓을 수 있는 가장 큰 타일을 아무 데나 놓는 문제가 아니에요. 나누는 위치가 정해져 있어요.' },
    ],
  },
  'all-lights': {
    conditions: ['전등마다 끄기와 켜기 두 가지', '가능한 모양을 모두 출력', 'N은 4 이하'],
    naive: '전등 수만큼 반복문을 겹쳐 쓴다.',
    cost: '모양은 2^N가지라 어떤 방법이든 2^N줄을 출력한다. 반복문을 겹치면 N이 바뀔 때마다 코드를 다시 써야 한다.',
    tool: 'backtracking',
    reason: '왼쪽부터 0을 적고 뒤를 모두 정한 다음, 돌아와 1로 바꾸고 다시 뒤를 정한다. N이 달라져도 같은 코드로 순서대로 모두 나온다.',
    alternatives: [
      { tool: 'brute', why: '0부터 2^N - 1까지의 수를 N자리 이진수로 적어도 같은 순서로 나와요.' },
      { tool: 'recursion', why: '한 자리를 정하고 나머지를 자기 자신에게 맡기는 재귀예요. 자리를 바꿔 다시 가는 것까지 떠올리면 돼요.' },
    ],
    rejected: [
      { tool: 'greedy', why: '가장 좋은 하나를 고르는 문제가 아니라 모든 모양을 빠짐없이 내야 해요.' },
    ],
  },
  outfit: {
    conditions: ['N벌 중 R벌을 고르는 모든 경우를 출력한다', '순서만 다른 조합은 한 번만'],
    naive: '모든 부분집합(2^N)을 만들고 크기가 R인 것만 고른다.',
    cost: '2^N개를 모두 만들어서 출력할 C(N, R)개보다 많이 만든다.',
    tool: 'backtracking',
    reason: '번호가 커지는 방향으로만 하나씩 고르고, R벌이 되면 출력한 뒤 되돌아오면 필요한 조합만 사전 순으로 만든다.',
    alternatives: [
      { tool: 'brute', why: '모든 부분집합 중 크기 R만 골라도 N이 작으면 정답이에요. 사전 순 출력은 챙겨야 해요.' },
      { tool: 'recursion', why: '재귀로 하나씩 고르는 같은 풀이예요. 고른 것을 되돌리는 부분이 백트래킹이에요.' },
    ],
    rejected: [{ tool: 'greedy', why: '모든 경우를 출력해야 해서 하나만 고르는 그리디는 맞지 않아요.' }],
  },
  queens: {
    conditions: ['한 행에는 퀸이 정확히 하나', '열·대각선이 겹치는 순간 그 아래는 볼 필요가 없다'],
    naive: 'N² 칸 중 N칸을 고르는 모든 배치를 만들어 검사한다.',
    cost: 'C(N², N)가지. N이 8이면 약 44억 가지.',
    tool: 'backtracking',
    reason: '한 행에 하나씩 놓다가 충돌하는 순간 되돌아가면 가지치기로 탐색이 크게 준다.',
    alternatives: [{ tool: 'brute', why: '행마다 하나씩 놓는 열 순열(N!)을 모두 검사해도 N이 작으면 통과해요.' }],
    rejected: [{ tool: 'greedy', why: '앞에서 놓은 자리가 뒤에서 막힐 수 있어서 되돌아가지 않으면 배치 수를 셀 수 없어요.' }],
  },
  'coin-change': {
    conditions: ['동전이 500, 100, 50, 10원이다', '큰 동전이 작은 동전의 배수다', '동전 개수를 최소로'],
    naive: '동전마다 쓸 개수를 모두 바꿔 가며 조합을 시도한다.',
    cost: '동전 종류마다 개수 후보가 곱해져서 금액이 커질수록 조합이 크게 늘어난다.',
    tool: 'greedy',
    reason: '큰 동전이 작은 동전의 배수라서 큰 동전을 최대한 쓰는 것이 항상 최적이다. 나눗셈 4번이면 끝.',
    alternatives: [{ tool: 'dp', why: '금액별 최소 개수 DP도 정답이에요. 동전이 배수 관계가 아니면 DP가 필요해요.' }],
  },
  'booth-select': {
    conditions: ['겹치지 않게 고른 개수를 최대로', '모든 부스의 가치가 같다(개수만 센다)'],
    naive: '모든 부분집합을 만들어 겹치지 않는 것 중 가장 큰 것을 고른다.',
    cost: '2^N가지. N이 30만 돼도 약 10억 가지.',
    tool: 'greedy',
    reason: '가장 일찍 끝나는 부스를 고르면 남은 시간이 가장 넓게 남아 손해가 없다. 끝 시각으로 정렬하고 한 번 훑어 O(N log N).',
    alternatives: [
      { tool: 'dp', why: '끝 시각으로 정렬한 뒤 DP로 풀어도 정답이에요. 개수만 셀 때는 그리디가 더 간단해요.' },
      { tool: 'sort', why: '끝 시각 정렬이 핵심 준비예요. 정렬 뒤 "가장 일찍 끝나는 것부터" 고르는 그리디까지 이어져야 해요.' },
    ],
  },
  'fuel-stops': {
    conditions: ['기름통에 제한이 없다', '구간마다 1km에 1L', '앞으로만 간다'],
    naive: '도시마다 얼마나 넣을지 모든 경우를 나눠 본다.',
    cost: '도시마다 넣을 양의 후보가 곱해져서 거리가 길수록 경우가 크게 늘어난다.',
    tool: 'greedy',
    reason: '지나온 도시 중 가장 싼 곳에서 다음 구간 기름까지 넣어 두었다고 보면 손해가 없다. 최솟값 하나만 기억하며 한 번 훑어 O(N).',
    alternatives: [{ tool: 'dp', why: '도시별 최소 비용 DP도 정답이에요. 가장 싼 값만 들고 가면 되니 그리디가 더 간단해요.' }],
    rejected: [{ tool: 'sort', why: '값을 정렬하면 도시 순서가 사라져요. 가장 싼 도시가 뒤에 있으면 그 기름은 앞 구간에 쓸 수 없어요.' }],
  },
  'min-brackets': {
    conditions: ['기호는 +와 -뿐', '괄호를 원하는 곳에 칠 수 있다', '값을 가장 작게'],
    naive: '괄호를 칠 수 있는 모든 방법을 만들어 값을 계산한다.',
    cost: '기호 사이마다 괄호를 열고 닫는 경우가 곱해져서 식이 길면 경우가 크게 늘어난다.',
    tool: 'greedy',
    reason: '처음 - 가 나오면 그 뒤의 수는 괄호로 묶어 모두 빼는 쪽으로 만들 수 있다. 왼쪽부터 한 번 읽으면 O(L).',
    alternatives: [{ tool: 'implement', why: '- 로 나눈 덩어리마다 합을 구해 첫 덩어리에서 나머지를 빼도 같은 풀이예요.' }],
    rejected: [{ tool: 'stack', why: '괄호가 이미 있는 식을 계산하는 문제가 아니라 괄호를 어디에 칠지 고르는 문제예요.' }],
  },
  'clay-merge': {
    conditions: ['두 덩어리를 붙이는 힘 = 두 무게의 합', '붙인 덩어리가 다시 붙는다', '힘의 합을 가장 작게'],
    naive: '매번 어떤 두 덩어리를 붙일지 모든 순서를 시도한다.',
    cost: '단계마다 고르는 쌍이 곱해져서 N이 10이어도 수억 가지가 넘는다.',
    tool: 'greedy',
    reason: '먼저 붙인 무게는 뒤에서 계속 다시 더해지므로 매번 가장 가벼운 두 개를 붙이는 것이 최적이다. 힙으로 꺼내면 O(N log N).',
    alternatives: [{ tool: 'heap', why: '가장 가벼운 두 개를 매번 꺼내는 데 우선순위 큐가 꼭 필요해요. 그리디 규칙과 힙을 함께 떠올리면 돼요.' }],
    rejected: [{ tool: 'sort', why: '처음에 한 번만 정렬하고 앞에서부터 붙이면, 새로 생긴 덩어리가 남은 것보다 가벼울 때 순서가 틀어져요.' }],
  },
  'maze-bfs': {
    conditions: ['한 번 움직이는 비용이 모두 1', '최소 이동 횟수를 묻는다'],
    naive: 'DFS로 가능한 경로를 끝까지 모두 가 보며 가장 짧은 길이를 기록한다.',
    cost: '경로 수가 격자 크기에 대해 지수적으로 늘어난다.',
    tool: 'bfs',
    reason: '비용이 모두 같으면 가까운 칸부터 퍼지는 BFS에서 처음 도착한 순간이 최단이다. 칸마다 한 번 방문해서 O(R · C).',
    alternatives: [{ tool: 'dijkstra', why: '다익스트라도 정답이지만 비용이 모두 1이면 BFS로 충분해요.' }],
    rejected: [{ tool: 'dfs', why: 'DFS는 먼저 찾은 길이 최단이라는 보장이 없어서 모든 경로를 봐야 해요.' }],
  },
  'island-count': {
    conditions: ['상하좌우로 이어진 땅은 한 덩어리', '덩어리의 개수를 센다'],
    naive: '땅 칸 쌍마다 이어져 있는지 따로 탐색한다.',
    cost: '칸 쌍마다 탐색하면 O((R · C)²).',
    tool: 'dfs',
    reason: '아직 방문하지 않은 땅에서 탐색을 시작해 이어진 땅을 모두 표시한다. 탐색을 시작한 횟수가 섬 개수이고, 칸마다 한 번이라 O(R · C).',
    alternatives: [
      { tool: 'bfs', why: 'BFS로 이어진 땅을 표시해도 똑같이 O(R · C)예요.' },
      { tool: 'union-find', why: '이웃한 땅끼리 합치고 대표 수를 세도 정답이에요.' },
    ],
    rejected: [{ tool: 'dijkstra', why: '거리가 아니라 이어져 있는지만 필요해요.' }],
  },
  'button-bfs': {
    conditions: ['버튼 한 번의 비용이 모두 1', '화면 숫자가 0~M으로 유한하다', '최소 누름 횟수를 묻는다'],
    naive: '누르는 순서를 길이 1, 2, 3…마다 모두 만들어 T가 되는지 본다.',
    cost: '길이 k인 순서가 3^k가지라 지수적으로 늘어난다.',
    tool: 'bfs',
    reason: '숫자 하나를 정점, 버튼을 간선으로 보면 비용 1인 그래프의 최단 거리다. 숫자마다 한 번 방문해서 O(M).',
    rejected: [
      { tool: 'greedy', why: 'T에 가까워지는 버튼만 누르면 ×2를 먼저 쓰는 게 나은 경우를 놓쳐요.' },
      { tool: 'dfs', why: 'DFS는 먼저 찾은 순서가 최소라는 보장이 없어요.' },
    ],
  },
  'leaf-count': {
    conditions: ['마디마다 부모 번호가 주어진다', '자식이 없는 마디의 수만 묻는다'],
    naive: '마디마다 부모 목록 전체를 훑어 자기 번호가 있는지 찾는다.',
    cost: '마디 N개마다 목록 N개를 봐서 O(N²).',
    tool: 'implement',
    reason: '부모로 적힌 번호에 한 번씩 표시하면 표시가 없는 마디가 답이다. 목록을 한 번 읽고 표를 한 번 세어 O(N).',
    alternatives: [
      { tool: 'dfs', why: '뿌리에서 내려가며 자식이 없는 마디를 세어도 O(N)이에요. 깊이나 순서가 필요 없어서 표시만으로 충분해요.' },
      { tool: 'hash', why: '부모 번호를 집합에 모은 뒤 N에서 집합 크기를 빼도 같은 답이에요.' },
    ],
    rejected: [
      { tool: 'sort', why: '부모 번호를 정렬하지 않아도 어떤 번호가 나왔는지만 알면 돼요.' },
    ],
  },
  'er-heap': {
    conditions: ['등급이 낮을수록 먼저', '같은 등급이면 먼저 온 환자가 먼저'],
    naive: '매번 남은 환자 전체에서 가장 급한 환자를 찾는다.',
    cost: '한 번 찾는 데 O(N), N번 반복해서 O(N²).',
    tool: 'heap',
    reason: '(등급, 도착 번호)를 최소 힙에 넣으면 가장 급한 환자를 O(log N)에 꺼낸다. 진료 중에 환자가 계속 도착해도 그대로 쓸 수 있다.',
    alternatives: [{ tool: 'sort', why: '이 문제는 환자가 미리 모두 주어져서 (등급, 도착 번호)로 정렬해도 같은 답이에요. 도착과 진료가 섞이면 힙이 필요해요.' }],
    rejected: [{ tool: 'queue', why: '일반 큐는 도착 순서만 지켜서 등급을 반영하지 못해요.' }],
  },
  'running-median': {
    conditions: ['수가 하나 들어올 때마다 바로 답해야 한다', '중앙값은 작은 절반의 가장 큰 값'],
    naive: '수가 들어올 때마다 지금까지의 수를 정렬해 가운데를 본다.',
    cost: '매번 정렬 O(N log N)을 N번 해서 O(N² log N).',
    tool: 'heap',
    reason: '작은 절반은 최대 힙, 큰 절반은 최소 힙에 개수를 맞춰 두면 중앙값은 최대 힙 맨 위다. 한 번에 O(log N).',
    alternatives: [{ tool: 'sort', why: '정렬된 리스트에 끼워 넣으면(insort) 위치는 O(log N)에 찾지만 끼우는 데 O(N)이라 전체 O(N²)이에요. N이 작으면 통과해요.' }],
  },
  'one-transfer': {
    conditions: ['갈아타기는 많아야 한 번', '정류장마다 두 구간의 시간을 안다'],
    naive: '바로 가는 길과 정류장마다 거쳐 가는 길을 모두 계산해 비교한다.',
    cost: '길이 N + 1개뿐이라 O(N)이면 끝난다.',
    tool: 'brute',
    reason: '거쳐 가는 길이 정류장 수만큼만 있으므로 모두 계산해 가장 작은 값을 남기면 된다. 더 짧으면 고쳐 적는 이 비교가 최단 경로 알고리즘의 바탕이다.',
    alternatives: [
      { tool: 'dijkstra', why: '집, 정류장, 학교를 그래프로 보고 풀어도 정답이에요. 갈아타기가 한 번뿐이라 모두 비교하는 편이 훨씬 짧아요.' },
    ],
    rejected: [
      { tool: 'greedy', why: '집에서 가장 가까운 정류장만 고르면 학교까지 오래 걸리는 곳을 고를 수 있어요.' },
      { tool: 'bfs', why: '버스마다 걸리는 시간이 달라서 갈아탄 횟수가 적다고 빠른 길은 아니에요.' },
    ],
  },
  'subway-dijkstra': {
    conditions: ['구간마다 걸리는 시간이 다르다', '시간은 모두 양수다', '한 역에서 한 역까지의 최소 시간'],
    naive: '가능한 경로를 DFS로 모두 가 보며 가장 짧은 시간을 기록한다.',
    cost: '경로 수가 역 수에 대해 지수적으로 늘어난다.',
    tool: 'dijkstra',
    reason: '시간이 양수라서 지금까지 가장 빨리 닿은 역을 우선순위 큐로 꺼내 확정할 수 있다. O((N + M) log N).',
    rejected: [{ tool: 'bfs', why: 'BFS는 구간 수가 적은 길을 먼저 찾지만, 구간마다 시간이 달라서 구간 수가 적다고 빠르지 않아요.' }],
  },
  'find-leader': {
    conditions: ['사람마다 따르는 사람이 한 명', '대장은 자기 자신을 가리킨다', '팀의 대표를 묻는다'],
    naive: '질문마다 모든 사람의 팀을 처음부터 다시 나눈다.',
    cost: '질문 하나에 사람 전체를 봐야 해서 필요 없는 사람까지 계산한다.',
    tool: 'union-find',
    reason: '팀마다 대표 한 명을 두고 가리키는 쪽을 따라가 대표를 찾는다. 유니온 파인드의 find가 바로 이 과정이다. 질문 하나에 많아야 N번 따라간다.',
    alternatives: [
      { tool: 'implement', why: '설명대로 가리키는 사람을 따라가는 반복문 하나면 돼요. 그 반복문이 find예요.' },
    ],
    rejected: [
      { tool: 'sort', why: '번호 순서는 누가 누구를 따르는지와 관계가 없어요.' },
    ],
  },
  'friend-groups': {
    conditions: ['직접 또는 거쳐서 이어지면 같은 그룹', '그룹의 개수를 센다'],
    naive: '사람 쌍마다 이어져 있는지 따로 탐색한다.',
    cost: 'N²쌍마다 탐색 O(N + M).',
    tool: 'union-find',
    reason: '관계마다 두 사람의 그룹을 합치고, 끝나고 서로 다른 대표의 수를 세면 거의 O(N + M).',
    alternatives: [
      { tool: 'dfs', why: '그래프로 만들어 연결 요소를 세도 O(N + M)이에요.' },
      { tool: 'bfs', why: '그래프로 만들어 연결 요소를 세도 O(N + M)이에요.' },
    ],
  },
  'same-group': {
    conditions: ['합치기와 확인 요청이 섞여서 순서대로 들어온다'],
    naive: '확인 요청마다 지금까지 합친 관계로 그래프를 탐색한다.',
    cost: '확인마다 O(N + M), 요청 M개면 O(M · (N + M)).',
    tool: 'union-find',
    reason: '합치기와 대표 찾기가 거의 O(1)이라 요청이 섞여 들어와도 바로 답한다.',
    rejected: [
      { tool: 'dfs', why: '확인할 때마다 그래프를 다시 탐색해야 해서 요청이 많으면 느려져요.' },
      { tool: 'bfs', why: '확인할 때마다 그래프를 다시 탐색해야 해서 요청이 많으면 느려져요.' },
    ],
  },
  'bridge-cost': {
    conditions: ['모든 섬이 이어져야 한다', '다리 비용 합을 최소로'],
    naive: 'M개 다리 중 N-1개를 고르는 모든 조합을 검사한다.',
    cost: 'C(M, N-1)가지라 다리가 늘면 폭발한다.',
    tool: 'mst',
    reason: '싼 다리부터 보며 사이클이 생기지 않으면 놓는다(크루스칼: 정렬 + 유니온 파인드). O(M log M).',
    alternatives: [
      { tool: 'greedy', why: '크루스칼이 바로 그리디예요. 사이클 검사가 함께 필요해요.' },
      { tool: 'union-find', why: '크루스칼에서 사이클을 검사하는 도구예요. 다리를 비용 순으로 정렬하는 것까지 함께 해야 해요.' },
    ],
    rejected: [{ tool: 'dijkstra', why: '한 섬에서의 최단 거리를 구할 뿐, 전체를 잇는 최소 비용과는 달라요.' }],
  },
  stairs: {
    conditions: ['한 번에 1칸 또는 2칸', 'N칸까지의 방법 수는 N-1칸과 N-2칸까지의 방법 수로 정해진다'],
    naive: '1칸·2칸 선택을 재귀로 모두 만들어 센다.',
    cost: '방법 수가 피보나치처럼 늘어나 약 O(1.6^N). 같은 칸 계산이 계속 반복된다.',
    tool: 'dp',
    reason: 'dp[i] = dp[i-1] + dp[i-2]를 작은 칸부터 채우면 칸마다 한 번이라 O(N).',
    alternatives: [{ tool: 'recursion', why: '계산한 값을 기억하는(메모이제이션) 재귀라면 같은 DP예요.' }],
    rejected: [{ tool: 'greedy', why: '방법의 수를 세는 문제라 한 가지 길만 고르는 그리디는 맞지 않아요.' }],
  },
  'grid-paths': {
    conditions: ['오른쪽·아래로만 이동한다', '경로의 수를 센다'],
    naive: 'DFS로 모든 경로를 따라가며 센다.',
    cost: '경로 수가 격자 크기에 대해 지수적으로 늘어난다.',
    tool: 'dp',
    reason: '각 칸의 경로 수 = 위 칸 + 왼쪽 칸. 칸마다 한 번 계산해서 O(R · C).',
    rejected: [{ tool: 'greedy', why: '경로 수를 세는 문제라 한 길만 고르는 그리디는 맞지 않아요.' }],
  },
  'snack-bag': {
    conditions: ['간식마다 넣거나 안 넣거나(최대 한 번)', '무게 한도 W가 작은 정수', '만족도 합을 최대로'],
    naive: '모든 부분집합(2^N) 중 한도 안에서 가장 큰 만족도를 찾는다.',
    cost: 'O(2^N). N이 100이면 불가능.',
    tool: 'dp',
    reason: 'dp[w] = 무게 w 이하로 얻는 최대 만족도. 간식마다 w를 큰 쪽부터 갱신하면 O(N · W).',
    alternatives: [{ tool: 'backtracking', why: 'N이 작으면 넣기/빼기 백트래킹도 정답이지만 N이 커지면 지수 시간이에요.' }],
    rejected: [{ tool: 'greedy', why: '만족도/무게 비율이 큰 것부터 넣으면 쪼갤 수 없어서 한도가 남는 경우 최적이 아니에요.' }],
  },
  'course-kadane': {
    conditions: ['연속 구간', '음수가 섞여 있다', '구간 합의 최댓값'],
    naive: '모든 구간의 합을 구해 비교한다.',
    cost: '구간 O(N²)개, 합을 매번 다시 더하면 O(N³).',
    tool: 'dp',
    reason: '각 칸에서 끝나는 최대 합 = max(이 칸만, 앞 칸에서 끝나는 최대 합 + 이 칸). 한 번 훑어 O(N).',
    alternatives: [
      { tool: 'greedy', why: '"합이 음수가 되면 버리고 새로 시작"으로 보면 그리디로도 설명돼요.' },
      { tool: 'prefix-sum', why: '누적 합에서 지금까지의 최솟값을 빼는 방법도 O(N)이에요.' },
    ],
    rejected: [{ tool: 'two-pointer', why: '음수가 섞여 있어서 구간을 늘리면 합이 커진다는 보장이 없어요.' }],
  },
  'typo-fix': {
    conditions: ['넣기·지우기·바꾸기 세 가지', '최소 횟수를 묻는다', '앞부분끼리의 답으로 더 긴 답을 만들 수 있다'],
    naive: '글자마다 세 가지 방법을 모두 시도하는 재귀를 돌린다.',
    cost: '자리마다 세 갈래로 갈라져 단어가 길수록 3을 거듭 곱한 만큼 늘어난다. 같은 앞부분을 여러 번 다시 계산한다.',
    tool: 'dp',
    reason: 'A 앞 i글자를 B 앞 j글자로 고치는 답을 표에 적으면 칸마다 세 값만 비교하면 된다. 칸이 N · M개라 O(N · M).',
    alternatives: [
      { tool: 'recursion', why: '(i, j)의 답을 저장해 두고 다시 쓰는 재귀도 같은 풀이예요.' },
      { tool: 'bfs', why: '단어를 한 번 고칠 때마다 한 걸음으로 보면 최단 거리로도 풀 수 있지만, 만들 수 있는 단어가 너무 많아져요.' },
    ],
    rejected: [
      { tool: 'two-pointer', why: '다른 글자를 만났을 때 넣을지 지울지 바꿀지 그 자리에서는 정할 수 없어요.' },
      { tool: 'greedy', why: '눈앞의 글자만 맞추면 뒤쪽 글자가 밀려 전체 횟수가 늘 수 있어요.' },
    ],
  },
  'park-day': {
    conditions: ['행사마다 점수가 다르다', '겹치지 않게 골라 점수 합을 최대로'],
    naive: '모든 부분집합을 만들어 겹치지 않는 것 중 점수가 가장 큰 것을 찾는다.',
    cost: 'O(2^N · N).',
    tool: 'dp',
    reason: '끝 시각으로 정렬하고 dp[i] = max(i번째를 빼기, i번째 점수 + i번째 시작 전에 끝나는 마지막 행사까지의 dp). O(N log N).',
    rejected: [{ tool: 'greedy', why: '가장 일찍 끝나는 것부터 고르는 그리디는 개수를 최대로 할 뿐, 점수가 다르면 큰 행사를 놓쳐요.' }],
  },
  'truck-capacity': {
    conditions: ['용량이 크면 필요한 트럭이 줄어든다(단조)', '상자 순서를 지킨 연속 묶음', '가능한 최소 용량'],
    naive: '가장 무거운 상자 무게부터 용량을 1씩 늘리며 T대로 되는지 확인한다.',
    cost: '용량 후보가 무게 합 S까지, 확인마다 O(N)이라 O(N · S).',
    tool: 'parametric',
    reason: '"용량 C로 T대 이하가 되나?"를 앞에서부터 채우는 그리디로 O(N)에 확인하고, C를 이분 탐색해서 O(N log S).',
    alternatives: [{ tool: 'binary-search', why: '맞아요. 답(용량)의 값을 이분 탐색하는 매개변수 탐색이에요.' }],
    rejected: [{ tool: 'sort', why: '상자 순서를 지켜야 해서 정렬하면 안 돼요.' }],
  },
  'course-router': {
    conditions: ['가장 가까운 두 공유기 거리를 최대로', '간격 d가 되면 더 작은 간격도 된다'],
    naive: '공유기 C개를 놓을 집 조합을 모두 검사한다.',
    cost: 'C(N, C)가지라 N이 커지면 폭발한다.',
    tool: 'parametric',
    reason: '집을 정렬하고 "간격 d 이상으로 C개를 놓을 수 있나?"를 앞에서부터 놓는 그리디로 O(N)에 확인한다. d를 이분 탐색해서 O(N log X).',
    alternatives: [{ tool: 'binary-search', why: '맞아요. 답(간격)의 값을 이분 탐색하는 매개변수 탐색이에요.' }],
  },
  'course-membership': {
    conditions: ['같은 목록에 질문이 M개 들어온다', '목록은 바뀌지 않는다'],
    naive: '질문마다 목록을 처음부터 끝까지 찾아본다.',
    cost: '질문마다 O(N)이라 O(N · M).',
    tool: 'binary-search',
    reason: '목록을 한 번 정렬(O(N log N))해 두면 질문마다 이분 탐색 O(log N).',
    alternatives: [{ tool: 'hash', why: '집합에 넣어 두면 질문마다 평균 O(1)이라 더 간단해요.' }],
  },
};

const toolNames = new Map(TOOLS.map(tool => [tool.id, tool.label]));
export const toolLabel = id => toolNames.get(id) ?? id;

export function isMasked(problemId, approach, mode) {
  return mode === 'think' && approach === undefined && Boolean(problemId);
}

export function displayTitle(problem, masked) {
  return masked ? BLIND_TITLES[problem.id] ?? problem.title : problem.title;
}

export function displayStatement(problem, masked) {
  return masked ? JUDGMENTS[problem.id]?.blindStatement ?? problem.statement : problem.statement;
}

// 코테 문제의 모범 판단, 없으면 실무 상황 카드의 모범 판단.
export const judgmentOf = id => JUDGMENTS[id] ?? WEB_JUDGMENTS[id];

// 같은 순서(조건 → 단순 풀이 → 반복 비용 → 도구와 근거 → 버린 후보)로 모범 판단을 돌려준다.
export function modelJudgment(problem) {
  const verified = judgmentOf(problem.id);
  if (verified) {
    return {
      verified: true,
      conditions: verified.conditions,
      naive: verified.naive,
      cost: verified.cost,
      tools: [verified.tool],
      reason: verified.reason,
      alternatives: verified.alternatives ?? [],
      rejected: verified.rejected ?? [],
      complexity: problem.complexity?.time,
    };
  }
  return {
    verified: false,
    conditions: problem.think?.goal ? [problem.think.goal] : [],
    naive: '',
    cost: '',
    tools: [],
    toolText: problem.tags.join(', '),
    reason: (problem.think?.keys ?? []).join(' / '),
    alternatives: [],
    rejected: [],
    complexity: problem.complexity?.time,
  };
}

// 고른 도구를 모범 판단과 비교한다. 확인된 문제만 판정한다.
export function judgeTool(problem, toolId) {
  const model = judgmentOf(problem.id);
  if (!model) return { kind: 'unverified' };
  if (!toolId) return { kind: 'none' };
  if (toolId === model.tool) return { kind: 'model' };
  const alternative = model.alternatives?.find(item => item.tool === toolId);
  if (alternative) return { kind: 'alternative', why: alternative.why };
  const rejected = model.rejected?.find(item => item.tool === toolId);
  if (rejected) return { kind: 'rejected', why: rejected.why };
  return { kind: 'other' };
}

export const verdictText = {
  model: '모범 판단과 같은 도구예요.',
  alternative: '모범 판단과 다르지만 타당한 풀이예요.',
  rejected: '이 문제에서는 맞지 않는 도구예요.',
  other: '모범 판단과 다른 도구예요. 내 근거가 위 조건을 설명하는지 비교해 보세요.',
  none: '도구를 고르지 않았어요.',
  unverified: '이 문제는 아직 자동 확인 대상이 아니에요. 아래 모범 판단과 직접 비교해 보세요.',
};

export const verifiedProblemIds = Object.keys(JUDGMENTS);
