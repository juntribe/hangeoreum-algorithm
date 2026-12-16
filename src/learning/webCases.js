// 실무 상황 판단 카드: 웹 개발에서 실제로 만나는 상황을 빠른 판단 연습에 섞는다.
// 판단 모양은 JUDGMENTS와 같고(conditions, naive, cost, tool, reason, alternatives, rejected),
// same은 "코테에서는 이 문제와 같은 모양"으로 이어 줄 문제 id다.
export const WEB_CASES = [
  {
    id: 'web-recent',
    title: '최근 본 상품',
    statement: '쇼핑몰 화면에 최근 본 상품을 10개까지 보여 줘요. 새 상품을 보면 맨 앞에 넣고, 11번째가 되면 가장 오래된 것을 버려요.',
    input: '사용자 한 명당 하루 수백 번 상품을 봐요. 화면에는 10개만 보여요.',
    same: 'ride-queue',
    judgment: {
      conditions: ['새것은 한쪽 끝에 넣고 오래된 것은 반대쪽 끝에서 버린다', '10개만 남긴다'],
      naive: 'list 맨 앞에 끼워 넣고, 11개가 되면 마지막을 지운다.',
      cost: '맨 앞에 끼우면 뒤의 값이 모두 한 칸씩 밀려요. 다만 10개뿐이라 한 번에 10칸이에요.',
      tool: 'queue',
      reason: '양쪽 끝에서 넣고 빼는 덱을 쓰면 넣기와 버리기가 모두 O(1)이에요. 파이썬은 deque(maxlen=10)이 11번째를 알아서 버려요.',
      alternatives: [{ tool: 'implement', why: '10개뿐이라 list 맨 앞에 넣고 잘라도 충분히 빨라요. 개수가 작으면 도구보다 단순함이 나을 때도 있어요.' }],
      rejected: [{ tool: 'stack', why: '스택은 한쪽 끝만 써서, 가장 오래된 것(반대쪽 끝)을 버리기 어려워요.' }],
    },
  },
  {
    id: 'web-duplicate-payment',
    title: '같은 결제 요청 막기',
    statement: '결제 버튼을 두 번 누르거나 네트워크가 다시 보내서 같은 요청 ID가 또 올 수 있어요. 이미 처리한 요청 ID면 막아야 해요.',
    input: '하루 요청이 100만 건쯤 들어오고, 요청 ID는 무작위 문자열이에요.',
    same: 'attendance',
    judgment: {
      conditions: ['"이미 본 적 있나?"를 요청마다 확인한다', '요청 ID는 정렬돼 있지 않고 계속 늘어난다'],
      naive: '처리한 요청 ID를 list에 쌓고, 새 요청마다 list를 처음부터 훑는다.',
      cost: '요청마다 O(N)이라 하루 O(N²), 100만 건이면 약 1조 번이에요.',
      tool: 'hash',
      reason: '처리한 ID를 집합(해시)에 넣으면 "있나?"를 평균 O(1)에 확인해요. 실무에서는 Redis 같은 저장소의 키로 두는 경우가 많아요.',
      rejected: [
        { tool: 'binary-search', why: '이분 탐색은 정렬된 목록이 필요한데, ID가 무작위로 계속 들어와서 매번 정렬을 유지해야 해요.' },
        { tool: 'sort', why: '한 번 정렬로 끝나는 일이 아니라 요청이 올 때마다 확인해야 해요.' },
      ],
    },
  },
  {
    id: 'web-urgent-alert',
    title: '급한 알림부터 보내기',
    statement: '알림이 계속 쌓이고, 발송기는 한 번에 하나씩 보내요. 보낼 때마다 지금 쌓인 것 중 가장 급한 알림을 골라야 해요.',
    input: '알림이 초당 수백 개씩 들어오고, 쌓인 알림은 수만 개까지 될 수 있어요.',
    same: 'er-heap',
    judgment: {
      conditions: ['보낼 때마다 가장 급한 것 하나를 꺼낸다', '꺼내는 사이에도 새 알림이 계속 들어온다'],
      naive: '보낼 때마다 쌓인 알림을 모두 훑어 가장 급한 것을 찾는다.',
      cost: '한 번 고르는 데 O(N), 알림 N개를 다 보내면 O(N²).',
      tool: 'heap',
      reason: '우선순위 큐(힙)에 넣으면 넣기와 가장 급한 것 꺼내기가 모두 O(log N)이에요. 새 알림이 섞여 들어와도 그대로 써요.',
      rejected: [
        { tool: 'sort', why: '새 알림이 계속 들어와서 꺼낼 때마다 다시 정렬해야 해요.' },
        { tool: 'queue', why: '큐는 들어온 순서대로만 꺼내서 급한 정도를 반영하지 못해요.' },
      ],
    },
  },
  {
    id: 'web-install-order',
    title: '패키지 설치 순서',
    statement: '패키지마다 "먼저 설치돼 있어야 하는 패키지"가 있어요. 모든 패키지를 설치할 수 있는 순서를 정하고, 서로 기다리는 고리가 있으면 알려야 해요.',
    input: '패키지 수천 개, 의존 관계 수만 개예요.',
    same: 'build-order',
    judgment: {
      conditions: ['A가 B보다 먼저라는 관계가 여러 개 있다', '관계가 고리를 이루면 순서를 만들 수 없다'],
      naive: '아직 설치 안 한 패키지를 모두 훑어 지금 설치할 수 있는 것을 찾고, 하나 설치할 때마다 다시 훑는다.',
      cost: '한 번 찾는 데 O(N + M), N번 반복해서 O(N · (N + M)).',
      tool: 'topo-sort',
      reason: '패키지마다 남은 선행 개수를 세어 두고, 0이 된 것부터 꺼내 설치하면서 뒤 패키지의 개수를 줄여요. O(N + M)이고, 끝까지 못 꺼낸 패키지가 있으면 고리가 있다는 뜻이에요.',
      alternatives: [{ tool: 'dfs', why: 'DFS로 끝난 순서를 거꾸로 뒤집어도 위상 정렬이 돼요. 고리는 방문 중인 노드를 다시 만나는지로 찾아요.' }],
      rejected: [{ tool: 'sort', why: '이름이나 번호로 정렬해도 "A가 B보다 먼저" 관계는 반영되지 않아요.' }],
    },
  },
  {
    id: 'web-top-posts',
    title: '댓글 많은 글 10개',
    statement: '게시판 첫 화면에 댓글이 가장 많은 글 10개를 보여 줘요. 글 목록에서 한 번 계산해요.',
    input: '글이 100만 개 있고, 보여 줄 것은 10개예요.',
    same: 'running-median',
    judgment: {
      conditions: ['전체 N개 중 가장 큰 K개만 필요하다', 'K(10)가 N(100만)보다 훨씬 작다'],
      naive: '가장 큰 글을 찾아 빼는 일을 10번 반복한다.',
      cost: '한 번에 O(N)씩 10번이라 O(10N). K가 작으면 이것도 충분하지만 K가 커지면 O(N·K)예요.',
      tool: 'heap',
      reason: '크기 K인 최소 힙에 넣으며 K개를 넘으면 가장 작은 것을 빼면 O(N log K)예요. 파이썬은 heapq.nlargest가 이 방식이에요.',
      alternatives: [{ tool: 'sort', why: '한 번만 구하면 전체를 정렬해 앞 10개를 잘라도 O(N log N)으로 충분해요. 실무에서는 DB의 ORDER BY ... LIMIT 10이 이 일을 해요.' }],
      rejected: [{ tool: 'binary-search', why: '찾을 값이 정해진 게 아니라 가장 큰 것들을 골라야 해서 맞지 않아요.' }],
    },
  },
  {
    id: 'web-undo',
    title: '되돌리기 버튼',
    statement: '문서 편집기에서 되돌리기(Ctrl+Z)를 누르면 가장 최근에 한 작업부터 하나씩 취소돼요.',
    input: '한 문서에서 작업이 수천 번 쌓일 수 있어요.',
    same: 'plate-stack',
    judgment: {
      conditions: ['가장 최근 작업부터 거꾸로 꺼낸다'],
      naive: '작업을 list에 쌓고, 되돌릴 때 맨 앞부터 훑어 마지막 작업을 찾는다.',
      cost: '되돌릴 때마다 O(N)씩 훑어요.',
      tool: 'stack',
      reason: '작업을 스택에 push하고 되돌릴 때 pop하면 O(1)이에요. 다시 하기(Ctrl+Y)는 꺼낸 작업을 두 번째 스택에 쌓아요.',
      rejected: [{ tool: 'queue', why: '큐는 먼저 한 작업이 먼저 나와서, 가장 오래된 작업부터 취소돼요.' }],
    },
  },
  {
    id: 'web-route-time',
    title: '가장 빨리 가는 길',
    statement: '지도 앱에서 두 지점 사이 가장 빨리 도착하는 길을 찾아요. 도로마다 걸리는 시간이 달라요.',
    input: '교차로 수만 개, 도로 수십만 개예요. 걸리는 시간은 모두 0 이상이에요.',
    same: 'subway-dijkstra',
    judgment: {
      conditions: ['도로마다 걸리는 시간이 다르다', '시간은 음수가 없다', '가장 적은 시간을 묻는다'],
      naive: '갈 수 있는 모든 길을 끝까지 가 보고 가장 짧은 시간을 고른다.',
      cost: '길의 가짓수가 교차로 수에 따라 지수적으로 늘어나요.',
      tool: 'dijkstra',
      reason: '지금까지 가장 가까운 곳부터 힙으로 꺼내 거리를 확정하면 O((V + E) log V)예요.',
      rejected: [{ tool: 'bfs', why: 'BFS는 지나는 도로 수가 가장 적은 길을 찾아요. 도로마다 시간이 다르면 그게 가장 빠른 길이 아니에요.' }],
    },
  },
  {
    id: 'web-account-merge',
    title: '같은 사람 계정 합치기',
    statement: '"이 두 계정은 같은 사람" 정보가 계속 들어와요. 중간중간 "두 계정이 같은 사람인가?"를 바로 답해야 해요.',
    input: '계정 수백만 개, 합치기와 확인 요청이 섞여서 수백만 건 들어와요.',
    same: 'same-group',
    judgment: {
      conditions: ['합치기와 확인 요청이 섞여서 들어온다', '그룹은 합쳐지기만 하고 나뉘지 않는다'],
      naive: '확인 요청마다 지금까지의 "같은 사람" 관계를 따라가며 찾는다.',
      cost: '확인마다 O(N + M), 요청이 많으면 O(Q · (N + M)).',
      tool: 'union-find',
      reason: '그룹마다 대표를 두고, 합치기는 대표끼리 잇고 확인은 대표가 같은지 보면 거의 O(1)이에요.',
      rejected: [
        { tool: 'dfs', why: '확인할 때마다 관계를 다시 탐색해야 해서 요청이 많으면 느려져요.' },
        { tool: 'hash', why: '사람마다 그룹 이름표를 해시에 두면 확인은 빠르지만, 합칠 때 한쪽 그룹 전원의 이름표를 바꿔야 해요.' },
      ],
    },
  },
];

export const WEB_JUDGMENTS = Object.fromEntries(WEB_CASES.map(item => [item.id, item.judgment]));
export const webCaseById = id => WEB_CASES.find(item => item.id === id) ?? null;
export const isWebCase = problem => Boolean(problem?.web);

// 빠른 판단 연습에 넣을 문제 모양. 실제 문제처럼 title/statement/input을 갖고 web 표시를 단다.
export const WEB_PROBLEMS = WEB_CASES.map(({ id, title, statement, input, same }) => ({ id, title, statement, input, same, web: true, tags: [] }));

// 빠른 판단 연습: 코테 문제 3개마다 실무 상황 카드 1개를 섞는다. 바로 앞 문제는 다시 고르지 않는다.
export const WEB_EVERY = 4;
export function pickDrill(pool, previousId, count, random = Math.random) {
  const source = count % WEB_EVERY === WEB_EVERY - 1 ? WEB_PROBLEMS : pool;
  const candidates = source.filter(problem => problem.id !== previousId);
  return candidates[Math.floor(random() * candidates.length)];
}
