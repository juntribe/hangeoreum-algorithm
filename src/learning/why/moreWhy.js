// '왜 자료구조를 쓸까?'의 동적 배열·연결 리스트·이진 탐색 트리·그래프. 모양은 why.js 맨 위 설명과 같다.
// 다른 자료구조와 견주지 않고, 이 자료구조가 필요한 상황만 말한다.
import { coreLines, fullCode } from '../implementation/coreCode.js';
import { LAB_CORE } from '../lab/labCore.js';

const code = (java, py) => ({ java: coreLines(java), py: coreLines(py) });
// 예측 퀴즈가 없는 화면이라 가림 없이 보여 준다.
const uncovered = lines => lines.map(row => ({ at: row.at, parts: [fullCode([row])] }));

function arrayStory() {
  const comments = ['가', '나', '다', '라', '마'], ask = 3;
  const all = comments.map((text, pos) => ({ id: 'c' + pos, text, pos }));
  let room = 2;
  const frames = [{ at: [], note: '댓글이 몇 개 달릴지 몰라요', cells: [], hot: [], room, say: '처음에는 칸을 두 개만 준비해요. 댓글이 달리는 대로 0번 칸부터 담아요.' }];
  all.forEach((cell, i) => {
    if (i === room) {
      room *= 2;
      frames.push({ at: ['add'], note: `${i}칸이 꽉 차서 ${room}칸으로`, cells: all.slice(0, i), hot: [], room, say: `칸이 꽉 찼어요. 동적 배열이 알아서 ${room}칸짜리로 넓히고 댓글을 같은 순서로 옮겨요.` });
    }
    frames.push({ at: ['add'], note: `${i}번 칸에 담아요`, cells: all.slice(0, i + 1), hot: [cell.id], room, slot: i, say: `댓글 "${cell.text}"를 비어 있는 ${i}번 칸에 담아요. 온 순서가 그대로 번호가 돼요.` });
  });
  frames.push({ at: ['get'], note: `${ask}번 댓글을 보여 줘요`, cells: all, hot: [all[ask].id], room, slot: ask, say: `${ask}번 댓글을 눌렀어요. 앞의 댓글을 세지 않고 ${ask}번 칸을 바로 열어요.` });
  return { cap: room, frames };
}

function listStory() {
  const next = { A: 'B', B: 'C', C: 'D' }, spots = { A: [0, 0], B: [1, 0], C: [2, 0], D: [3, 0], E: [1, 1] };
  const frames = [];
  const show = (at, note, say, hot, names = Object.keys(spots)) => frames.push({ at, note, say, hot, cells: names.map(name => ({ id: name, text: name, pos: spots[name][0], row: spots[name][1] })), links: Object.entries(next).filter(([, to]) => to) });
  show([], '선 = "다음 곡은 저 곡"', '재생 목록이에요. A를 듣고 있고, 선을 따라 B, C, D가 이어져요.', ['A'], ['A', 'B', 'C', 'D']);
  next.E = next.A;
  show(['link'], 'E의 다음 곡은 B', '"다음 곡으로 추가"를 눌러 E를 넣어요. 먼저 E의 다음을 원래 A의 다음이던 B로 이어요.', ['E', 'B']);
  next.A = 'E';
  show(['join'], 'A의 다음 곡은 E', 'A의 다음을 E로 바꿔요. 연결 두 개만 바꿨고 다른 곡은 제자리에 있어요.', ['A', 'E']);
  next.E = next.B;
  delete next.B;
  show(['skip'], 'B를 건너뛰어요', 'B를 목록에서 빼요. E의 다음을 B의 다음이던 C로 바꾸면 끝이에요.', ['E', 'C'], ['A', 'C', 'D', 'E']);
  show(['walk'], 'A → E → C → D', 'A부터 선을 따라가면 A, E, C, D 순서로 재생돼요. 놓인 자리가 아니라 연결이 순서를 정해요.', ['A', 'E', 'C', 'D'], ['A', 'C', 'D', 'E']);
  return { cap: 4, frames };
}

function treeStory() {
  const times = [12, 9, 15, 8, 10, 17], from = 11, spots = new Map(), frames = [];
  const cells = () => [...spots].map(([time, pos]) => ({ id: 'h' + time, text: time + '시', pos }));
  // 맨 위에서 내려가며 들른 시각과 마지막에 닿은 빈 자리
  const descend = goal => {
    const path = [];
    let pos = 0;
    for (;;) {
      const here = [...spots].find(([, spot]) => spot === pos)?.[0];
      if (here === undefined) return { path, pos };
      path.push(here);
      pos = 2 * pos + (goal <= here ? 1 : 2);
    }
  };
  frames.push({ at: [], note: '왼쪽은 이른 시각, 오른쪽은 늦은 시각', cells: [], hot: [], say: '예약 시각이 순서 없이 들어와요. 이른 시각은 왼쪽, 늦은 시각은 오른쪽에 달아요.' });
  for (const time of times) {
    const { path, pos } = descend(time);
    spots.set(time, pos);
    frames.push({ at: ['add'], note: `${time}시 예약`, cells: cells(), hot: ['h' + time], say: path.length ? `${time}시는 ${path.map(here => `${here}시보다 ${time < here ? '이르니 왼쪽' : '늦으니 오른쪽'}`).join(', ')}. 그 아래 빈 자리에 달아요.` : `첫 예약 ${time}시는 맨 위에 둬요.` });
  }
  let best = null;
  for (const here of descend(from).path) {
    if (here >= from) best = here;
    frames.push({ at: ['find'], note: `${from}시 이후 가장 빠른 예약은?`, cells: cells(), hot: ['h' + here],
      say: here >= from ? `${here}시는 ${from}시 이후예요. 일단 답으로 기억하고, 더 빠른 예약이 있는지 왼쪽을 봐요.` : `${here}시는 ${from}시보다 일러요. 왼쪽은 더 이르니 볼 필요 없이 오른쪽으로 가요.` });
  }
  frames.push({ at: ['done'], note: `답은 ${best}시`, cells: cells(), hot: ['h' + best], say: `더 내려갈 곳이 없어요. 기억해 둔 ${best}시가 답이에요. 예약 여섯 개 중 세 개만 보고 찾았어요.` });
  return { cap: 7, frames };
}

const FRIENDS = { 나: ['민', '준'], 민: ['나', '서'], 준: ['나', '서'], 서: ['민', '준', '윤'], 윤: ['서'], 혁: [] };
function graphStory() {
  const spots = { 나: [0, 0], 준: [1, 0], 민: [1, 1], 서: [2, 0], 윤: [3, 0], 혁: [3, 1] };
  const dist = {}, frames = [];
  const links = Object.entries(FRIENDS).flatMap(([a, list]) => list.filter(b => a < b).map(b => [a, b]));
  const show = (at, note, say, hot) => frames.push({ at, note, say, hot, links,
    cells: Object.entries(spots).map(([name, [pos, row]]) => ({ id: name, text: name + (dist[name] === undefined ? '' : '·' + dist[name]), pos, row })) });
  show([], '선 = 서로 친구', '사람은 점, 친구 사이는 선이에요. 사람마다 자기 친구 목록만 적어 두면 돼요.', []);
  dist.나 = 0;
  show(['start'], '나에게서 몇 다리일까?', '나에서 시작해요. 이름 옆의 숫자가 몇 다리 건너 아는지예요.', ['나']);
  const queue = ['나'];
  while (queue.length) {
    const who = queue.shift(), found = FRIENDS[who].filter(name => dist[name] === undefined);
    for (const name of found) { dist[name] = dist[who] + 1; queue.push(name); }
    show(found.length ? ['take', 'look', 'found'] : ['take', 'look'], `${who}의 친구 목록`, found.length ? `${who}의 친구 목록을 읽어요. 처음 만난 ${found.join(', ')}은(는) ${dist[who] + 1}다리예요.` : `${who}의 친구 목록을 읽어요. 모두 이미 만난 사람이에요.`, [who, ...found]);
  }
  show(['end'], '혁은 이어진 길이 없어요', '이어진 사람을 모두 만났어요. 2다리인 서가 "친구의 친구"라 추천하기 좋아요. 혁은 길이 없어 숫자가 없어요.', ['서']);
  return { cap: 4, frames };
}

const bfs = LAB_CORE.graph.bfs;

export const MORE_WHY = [
  {
    id: 'array', layout: 'slots', story: arrayStory,
    need: '몇 개일지 모른 채 차례로 담고, 번호로 바로 꺼낼 때',
    scene: '댓글이 몇 개 달릴지 미리 알 수 없어요. 그래도 온 순서대로 계속 담고, 화면에서 고른 번호의 댓글을 바로 보여 줘야 해요.',
    gain: '칸이 나란히 붙어 있어서 번호만 알면 어디든 바로 열어요. 칸이 모자랄 걱정은 동적 배열이 대신해 줘요.',
    code: code(`
|static List<String> read(String[] comments,
|                         int[] asks) {
|    var board = new ArrayList<String>();
|    for (String c : comments) {
add|        board.add(c);
|    }
|    List<String> picked = new ArrayList<>();
|    for (int i : asks) {
get|        picked.add(board.get(i));
|    }
|    return picked;
|}`, `
|def read(comments, asks):
|    board = []
|    for c in comments:
add|        board.append(c)
|    picked = []
|    for i in asks:
get|        picked.append(board[i])
|    return picked`),
    work: ['댓글·검색 결과·상품 목록 보여 주기', '장바구니에 담은 순서 지키기', '스택·큐·힙의 속을 담는 그릇'],
    signal: ['"i번째 값"', 'N개를 입력받아 차례로 처리', '"뒤집기", "자리 바꾸기"'],
    problems: [
      { id: 'reverse-train', why: '번호로 양 끝을 짚어 자리를 바꿔요.' },
      { id: 'seat-rotate', why: '번호를 계산해 새 자리에 옮겨 담아요.' },
    ],
  },
  {
    id: 'linked-list', layout: 'graph', story: listStory,
    need: '지금 자리 바로 뒤에 끼우거나 뺄 때',
    scene: '음악을 듣다가 "다음 곡으로 추가"를 눌러요. 지금 곡 바로 뒤에 새 곡이 끼어들고, 나머지 곡의 순서는 그대로여야 해요.',
    gain: '자리를 알고 있으면 연결 한두 개만 바꿔서 끼우고 빼요. 목록이 아무리 길어도 다른 값은 건드리지 않아요.',
    codeNote: '곡마다 다음 곡을 적어 둔 표(next)로 연결을 나타냈어요.',
    code: code(`
|static List<String> play(
|        Map<String, String> next,
|        String now, String added) {
link|    next.put(added, next.get(now));
join|    next.put(now, added);
skip|    String out = next.get(added);
skip|    next.put(added, next.get(out));
|    List<String> order = new ArrayList<>();
|    String song = now;
|    while (song != null) {
walk|        order.add(song);
walk|        song = next.get(song);
|    }
|    return order;
|}`, `
|def play(next, now, added):
link|    next[added] = next[now]
join|    next[now] = added
skip|    out = next[added]
skip|    next[added] = next[out]
|    order = []
|    song = now
|    while song is not None:
walk|        order.append(song)
walk|        song = next[song]
|    return order`),
    work: ['재생 목록에서 다음 곡으로 추가', '오래 안 쓴 것부터 버리는 LRU 캐시', '해시 테이블의 한 버킷 안에 여러 값 잇기'],
    signal: ['"바로 앞·뒤에 끼워 넣기"', '"빠진 사람의 다음 사람부터"', '지금 위치에서 넣고 빼기가 반복됨'],
    problems: [
      { id: 'circle-out', why: '빠진 사람의 다음 사람부터 이어서 세요.' },
    ],
  },
  {
    id: 'bst', layout: 'tree', story: treeStory,
    need: '계속 넣고 빼면서도 크기 순서로 찾아야 할 때',
    scene: '예약이 수시로 들어오고 취소돼요. 그때마다 "11시 이후 가장 빠른 예약"처럼 순서로 묻는 질문에 바로 답해야 해요.',
    gain: '한 번 비교할 때마다 볼 필요 없는 쪽을 통째로 버려요. 꼭 같은 값이 아니어도 "이것보다 큰 것 중 가장 작은 것"을 찾을 수 있어요.',
    codeNote: 'Java의 TreeSet은 스스로 균형을 맞추는 나무예요. Python에는 기본 도구가 없어서 간단한 나무를 직접 만들었고, 균형은 맞추지 않아요.',
    code: code(`
|static Integer first(int[] times, int from) {
|    var booked = new TreeSet<Integer>();
|    for (int t : times) {
add|        booked.add(t);
|    }
find|    Integer best = booked.ceiling(from);
done|    return best;
|}`, `
|def add(node, t):
add|    if node is None: return [t, None, None]
add|    side = 1 if t < node[0] else 2
add|    node[side] = add(node[side], t)
|    return node
|
|def first(times, start):
|    root = None
|    for t in times:
add|        root = add(root, t)
|    node, best = root, None
|    while node:
find|        if node[0] >= start:
find|            best, node = node[0], node[1]
find|        else:
find|            node = node[2]
done|    return best`),
    work: ['예약 시각·가격처럼 범위로 찾기', '데이터베이스 인덱스(B-트리도 같은 생각)', '순위표에서 바로 위·아래 사람 찾기'],
    signal: ['"X 이상인 것 중 가장 작은 값"', '넣기·빼기와 순서 질문이 섞여 들어옴', '"정렬된 상태를 유지"'],
    problems: [
      { id: 'locker-search', why: '비교 한 번에 반을 버리는 같은 생각을 연습해요.' },
      { id: 'org-depth', why: '나무를 위에서 아래로 따라가요.' },
    ],
  },
  {
    id: 'graph', layout: 'graph', story: graphStory,
    need: '서로 이어진 관계를 따라가야 할 때',
    scene: '"알 수도 있는 사람"을 추천하려면 친구의 친구를 찾아야 해요. 누가 누구와 이어졌는지 따라가며 몇 다리 떨어졌는지 알아야 해요.',
    gain: '지금 사람의 목록만 읽으면 다음에 갈 곳이 나와요. 이어진 길을 따라가다 보면 갈 수 있는 모든 곳을 한 번씩 만나요.',
    code: { java: uncovered(bfs.java).map(row => (row.parts[0] === '    return dist;' ? { ...row, at: 'end' } : row)), py: uncovered(bfs.py).map(row => (row.parts[0] === '    return dist' ? { ...row, at: 'end' } : row)) },
    work: ['친구 추천과 몇 다리 건너 아는지', '지하철·도로 길 찾기', '페이지 링크와 패키지 의존 관계 따라가기'],
    signal: ['"서로 연결된"', '"최소 몇 번 만에 도착"', '격자에서 상하좌우로 이동'],
    problems: [
      { id: 'maze-bfs', why: '이어진 칸을 가까운 곳부터 가 봐요.' },
      { id: 'island-count', why: '이어진 땅을 한 덩어리로 묶어요.' },
    ],
  },
];
