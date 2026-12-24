// "왜 자료구조를 쓸까?": 자료구조마다 어떤 일을 위해 있는지(need), 어떤 규칙으로(rule) 무엇이 쉬워지는지(gain),
// 그 규칙대로 일하는 모습(story)과 핵심 코드(code), 연산마다 드는 비용과 그 까닭(costs), 쓰는 곳(work·signal), 풀어 볼 문제(problems)를 담는다.
// 다른 방법과 빠르기를 견주는 화면이 아니다. 주인공은 늘 그 자료구조다.
//
// story() = { cap: 가로 칸 수, frames: [장면...] }
// 장면 = { at: [지금 도는 코드 줄 이름], say, note: 무대 글자, cells: [{ id, text, pos, row? }], hot: [id], links?: [[자식, 부모]], ... }
import { coreLines } from '../implementation/coreCode.js';

const code = (java, py) => ({ java: coreLines(java), py: coreLines(py) });

// 숫자를 읽는 소리에 맞춘 조사: 1을·2를, 1이·2가, 1과·2와, 1이에요·2예요
const josa = (n, batchim, plain) => n + ('013678'.includes(String(n).at(-1)) ? batchim : plain);

function hashStory() {
  const orders = [15, 30, 10, 30, 35], cap = 7, cells = [];
  const frames = [{ at: [], note: '칸 번호 = 주문 번호 ÷ 7의 나머지', cells: [], hot: [], say: '번호가 붙은 빈칸이 일곱 개 있어요. 주문 번호가 차례로 들어와요.' }];
  for (const v of orders) {
    const slot = v % cap, id = 'o' + v, found = cells.some(cell => cell.id === id);
    frames.push({ at: ['find'], note: `${v} ÷ 7의 나머지 = ${slot}`, cells: [...cells], hot: found ? [id] : [], slot,
      say: `${v}번 주문의 자리는 계산하면 ${slot}번 칸이에요. 그 칸만 열어 봐요. ` + (found ? '이미 들어 있어요!' : '비어 있으니 처음 온 주문이에요.') });
    if (!found) cells.push({ id, text: String(v), pos: slot });
    frames.push({ at: [found ? 'again' : 'add'], note: found ? `${v}번은 이미 처리한 주문` : `${v}번을 ${slot}번 칸에`, cells: [...cells], hot: [id], slot,
      say: found ? `${v}번은 두 번 들어온 주문이에요. 넣을 때와 찾을 때 같은 계산을 하니 바로 알아챘어요.` : `방금 계산한 ${slot}번 칸에 ${v}번을 넣어요. 다음에 또 오면 이 칸만 보면 돼요.` });
  }
  return { cap, frames };
}

function queueStory() {
  const people = [1, 2, 3, 4], all = people.map((n, pos) => ({ id: 'p' + n, text: n + '번', pos }));
  const frames = [{ at: [], note: '들어오는 곳은 맨 뒤, 나가는 곳은 맨 앞', cells: [], hot: [], say: '빈 줄이에요. 손님이 1번부터 차례로 와요.' }];
  all.forEach((cell, i) => frames.push({ at: ['offer'], note: '새 손님은 맨 뒤로', cells: all.slice(0, i + 1), hot: [cell.id], head: 0, tail: i,
    say: i ? `${cell.text} 손님이 맨 뒤에 서요. 중간에 끼어들 수 없어요.` : `${cell.text} 손님이 줄을 서요. 지금은 맨 앞이자 맨 뒤예요.` }));
  all.forEach((cell, i) => frames.push({ at: ['poll'], note: '나가는 건 늘 맨 앞', cells: all.slice(i + 1), hot: all[i + 1] ? [all[i + 1].id] : [], ...(all[i + 1] && { head: i + 1, tail: all.length - 1 }),
    say: `맨 앞의 ${cell.text} 손님이 들어가요. ` + (all[i + 1] ? `이제 ${all[i + 1].text}이 맨 앞이에요.` : '온 순서 1, 2, 3, 4 그대로 모두 들어갔어요.') }));
  return { cap: all.length, frames };
}

function heapStory() {
  const tasks = [5, 2, 4, 1, 3], outs = 2, heap = [];
  const cells = () => heap.map((value, pos) => ({ id: 't' + value, text: String(value), pos }));
  const frames = [{ at: [], note: '숫자가 작을수록 급한 작업', cells: [], hot: [], say: '규칙은 하나예요. 위에 있는 작업이 바로 아래 작업보다 늘 급해야 해요.' }];
  const push = (at, note, say, hot) => frames.push({ at: [at], note, cells: cells(), hot: hot.map(value => 't' + value), say });
  const swap = (a, b) => { [heap[a], heap[b]] = [heap[b], heap[a]]; };
  for (const v of tasks) {
    heap.push(v);
    let i = heap.length - 1;
    const parent = () => heap[(i - 1) >> 1];
    push('add', `새 작업 ${v}`, `급한 정도 ${v}인 작업을 맨 아래 빈자리에 넣어요.` + (i === 0 ? ' 첫 작업이라 맨 위예요.' : parent() > v ? ` 그런데 위의 ${parent()}보다 급하네요.` : ` 위의 ${parent()}보다 덜 급하니 그대로 둬요.`), [v]);
    while (i > 0 && parent() > v) {
      const up = parent();
      swap(i, (i - 1) >> 1);
      i = (i - 1) >> 1;
      push('add', '더 급하면 위로', `${josa(v, '과', '와')} ${up}의 자리를 바꿔요.` + (i === 0 ? ` 이제 맨 위가 ${v}, 지금 가장 급한 작업이에요.` : ''), [v]);
    }
  }
  for (let k = 0; k < outs; k += 1) {
    const top = heap[0], last = heap.pop();
    heap[0] = last;
    push('take', '꺼내는 건 늘 맨 위', `가장 급한 ${josa(top, '을', '를')} 맨 위에서 바로 꺼내요. 빈자리는 맨 끝의 ${josa(last, '이', '가')} 채워요.`, [last]);
    let i = 0;
    for (;;) {
      const kids = [2 * i + 1, 2 * i + 2].filter(c => c < heap.length).sort((a, b) => heap[a] - heap[b]);
      if (!kids.length || heap[kids[0]] > heap[i]) break;
      const down = heap[i], up = heap[kids[0]];
      swap(i, kids[0]);
      i = kids[0];
      push('take', '다시 맨 위 = 가장 급한 작업', `아래에서 더 급한 ${josa(up, '과', '와')} ${down}의 자리를 바꿔요. 규칙이 돌아왔고, 맨 위는 다시 가장 급한 작업이에요.`, [up]);
    }
  }
  return { cap: 7, frames };
}

function stackStory() {
  const text = '([()])', open = [];
  const name = { '(': '소괄호', ')': '소괄호', '[': '대괄호', ']': '대괄호' };
  const cells = () => open.map((char, pos) => ({ ...char, pos }));
  const frames = [{ at: [], note: '검사할 글자: ' + text, cells: [], hot: [], say: '연 괄호를 아래에서 위로 쌓아 둬요. 넣는 곳도 빼는 곳도 맨 위 하나뿐이에요.' }];
  [...text].forEach((char, i) => {
    const seen = `${text.slice(0, i)} ▸ ${char}`;
    if ('(['.includes(char)) {
      open.push({ id: 'c' + i, text: char });
      frames.push({ at: ['push'], note: seen, cells: cells(), hot: ['c' + i], say: `여는 ${name[char]}예요. 맨 위에 올려요. 이제 가장 먼저 닫혀야 할 괄호예요.` });
    } else {
      open.pop();
      frames.push({ at: ['pop'], note: seen, cells: cells(), hot: [], say: `닫는 ${name[char]}예요. 맨 위에서 꺼낸 것도 여는 ${name[char]}라 짝이 맞아요.` });
    }
  });
  frames.push({ at: ['end'], note: '모두 짝이 맞아요', cells: [], hot: [], say: '남은 괄호가 없어요. 나중에 연 것부터 닫혔으니 올바른 괄호예요.' });
  return { cap: 3, frames };
}

function unionStory() {
  const n = 6, pairs = [[0, 1], [2, 3], [1, 3], [3, 0]];
  const parent = Array.from({ length: n }, (_, i) => i), size = Array(n).fill(1);
  const cells = parent.map(i => ({ id: 'p' + i, text: String(i), pos: i }));
  const links = () => parent.flatMap((to, i) => (to === i ? [] : [['p' + i, 'p' + to]]));
  const find = x => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  const frames = [{ at: [], note: '선 = "내 대표는 저 사람"', cells, hot: [], links: [], say: '여섯 명이 아직 모두 따로예요. 저마다 자기가 대표예요.' }];
  for (const [x, y] of pairs) {
    const before = links().length;
    const far = parent[parent[y]] !== parent[y] || parent[parent[x]] !== parent[x];
    let a = find(x), b = find(y);
    frames.push({ at: ['find'], note: `${x}번의 대표 ${a}번 · ${y}번의 대표 ${b}번`, cells, hot: [...new Set(['p' + a, 'p' + b])], links: links(),
      say: `${x}번과 ${y}번이 친구래요. 선을 따라 대표를 찾으니 ${a === b ? `둘 다 ${a}번` : `${a}번과 ${b}번`}이에요.` + (far && before ? ' 따라간 김에 대표를 바로 가리키게 고쳐요.' : '') });
    if (a === b) {
      frames.push({ at: ['same'], note: '대표가 같으면 같은 그룹', cells, hot: ['p' + a], links: links(), say: `대표가 같으니 이미 같은 그룹이에요. 새로 이을 것도 없어요.` });
      continue;
    }
    if (size[a] < size[b]) [a, b] = [b, a];
    parent[b] = a;
    size[a] += size[b];
    frames.push({ at: ['link'], note: '대표끼리 선 하나', cells, hot: ['p' + a, 'p' + b], links: links(), fresh: 'p' + b, say: `${b}번이 ${a}번을 가리키게 선 하나만 이어요. 두 그룹 사람들이 한꺼번에 같은 그룹이 됐어요.` });
  }
  return { cap: n, frames };
}

function prefixStory() {
  const a = [3, 1, 4, 2, 5, 3], asks = [[1, 4], [0, 2]];
  const days = a.map((value, i) => ({ id: 'd' + i, text: String(value), pos: i + 1, row: 1 }));
  const sums = [{ id: 's0', text: '0', pos: 0 }];
  const frames = [{ at: [], note: '뒤: 하루 매출 · 앞: 첫날부터의 합계', cells: [...days, ...sums], hot: [], say: '앞줄에는 하루 매출이 아니라 "첫날부터 그날까지의 합계"를 담아요.' }];
  a.forEach((value, i) => {
    sums.push({ id: 's' + (i + 1), text: String(Number(sums[i].text) + value), pos: i + 1 });
    frames.push({ at: ['build'], note: `${i + 1}일까지의 합계`, cells: [...days, ...sums], hot: ['d' + i, 's' + (i + 1)], say: `앞 합계 ${sums[i].text}에 그날 매출 ${value}. ${i + 1}일까지의 합계는 ${josa(sums[i + 1].text, '이에요', '예요')}.` });
  });
  for (const [l, r] of asks) {
    const big = sums[r + 1].text, small = sums[l].text;
    frames.push({ at: ['answer'], note: `${l + 1}일~${r + 1}일 합계는?`, cells: [...days, ...sums], hot: ['s' + (r + 1), 's' + l, ...days.slice(l, r + 1).map(day => day.id)],
      say: `${r + 1}일까지의 합계 ${big}에서 ${l ? l + '일까지의 합계' : '시작 값'} ${josa(small, '을', '를')} 빼요. ${big} - ${small} = ${big - small}. 뺄셈 한 번으로 답이 나와요.` });
  }
  return { cap: a.length + 1, frames };
}

export const WHY = [
  {
    tool: 'hash', name: '해시', layout: 'slots', story: hashStory,
    need: '"이거 이미 있나?"를 바로 알아야 할 때',
    scene: '결제 버튼을 두 번 누르면 같은 주문 번호가 두 번 들어와요. 이미 처리한 번호인지 그 자리에서 알아야 두 번 결제되지 않아요.',
    rule: '값을 계산해서 나온 칸에 넣어요.',
    gain: '찾을 때도 같은 계산을 하면 어느 칸인지 바로 나와요. 아무리 많이 담아도 그 칸만 열어 보면 돼요.',
    note: '다른 값이 같은 칸에 올 수도 있어요. 그때는 그 칸 안에서만 비교해요. 그래서 O(1)은 값이 칸에 고르게 퍼졌을 때의 평균이고, 한 칸에 몰리면 느려져요.',
    code: code(`
|static int again(int[] orders) {
|    Set<Integer> done = new HashSet<>();
|    int again = 0;
|    for (int v : orders) {
find|        if (done.contains(v)) {
again|            again++;
|        } else {
add|            done.add(v);
|        }
|    }
|    return again;
|}`, `
|def again(orders):
|    done = set()
|    count = 0
|    for v in orders:
find|        if v in done:
again|            count += 1
|        else:
add|            done.add(v)
|    return count`),
    costs: [
      { op: '넣기', cost: 'O(1)', why: '칸 번호를 한 번 계산하고 그 칸에 넣어요.' },
      { op: '있는지 찾기', cost: 'O(1)', why: '같은 계산으로 나온 칸 하나만 열어 봐요.' },
      { op: '빼기', cost: 'O(1)', why: '찾은 칸에서 바로 꺼내요.' },
    ],
    work: ['같은 결제 요청 막기', '로그인한 사용자의 세션 찾기', '장바구니에 이미 담았는지 확인'],
    signal: ['"중복", "이미 나온"', '"몇 번 나왔나"', '이름으로 값을 찾기'],
    problems: [
      { id: 'attendance', why: '이미 나온 이름인지 확인해요.' },
      { id: 'webtoon-cache', why: '저장해 둔 화인지 바로 찾아요.' },
    ],
  },
  {
    tool: 'queue', name: '큐', layout: 'row', story: queueStory,
    need: '먼저 온 순서대로 처리해야 할 때',
    scene: '주문이 한꺼번에 몰려도 먼저 들어온 주문부터 처리해야 공평해요. 기다리는 일을 순서대로 담아 둘 줄이 필요해요.',
    rule: '넣을 때는 맨 뒤, 꺼낼 때는 맨 앞이에요.',
    gain: '순서를 따로 적거나 정렬하지 않아도, 꺼내기만 하면 언제나 가장 먼저 온 것이 나와요.',
    code: code(`
|static List<Integer> serve(int[] people) {
|    var line = new ArrayDeque<Integer>();
|    for (int p : people) {
offer|        line.offer(p);
|    }
|    List<Integer> order = new ArrayList<>();
|    while (!line.isEmpty()) {
poll|        order.add(line.poll());
|    }
|    return order;
|}`, `
|from collections import deque
|def serve(people):
|    line = deque()
|    for p in people:
offer|        line.append(p)
|    order = []
|    while line:
poll|        order.append(line.popleft())
|    return order`),
    costs: [
      { op: '맨 뒤에 넣기', cost: 'O(1)', why: '맨 뒤 자리를 기억하고 있어서 바로 넣어요.' },
      { op: '맨 앞 꺼내기', cost: 'O(1)', why: '맨 앞 자리만 다음 사람으로 바꾸면 끝이에요.' },
      { op: '맨 앞 보기', cost: 'O(1)', why: '맨 앞이 어디인지 이미 알고 있어요.' },
    ],
    work: ['주문·메일 발송 대기열', '프린터 인쇄 순서', '들어온 요청을 차례로 처리하는 서버'],
    signal: ['"순서대로 처리"', '"맨 앞을 빼서 맨 뒤로"', '가까운 곳부터 퍼지기(BFS)'],
    problems: [
      { id: 'ride-queue', why: '맨 앞에서 태우고 맨 뒤로 다시 세워요.' },
      { id: 'window-peak', why: '양쪽 끝에서 넣고 빼는 덱으로 넓혀요.' },
    ],
  },
  {
    tool: 'heap', name: '힙', layout: 'heap', story: heapStory,
    need: '늘 가장 급한 것부터 꺼내야 할 때',
    scene: '응급실은 온 순서가 아니라 급한 순서로 진료해요. 새 환자가 계속 들어와도 "지금 가장 급한 사람"을 바로 알아야 해요.',
    rule: '위에 있는 값이 바로 아래 값보다 늘 급해요.',
    gain: '이 규칙만 지키면 맨 위가 언제나 가장 급한 것이에요. 넣고 뺄 때는 위아래로 이어진 길만 고치면 돼요.',
    code: code(`
|static List<Integer> work(int[] tasks) {
|    var heap = new PriorityQueue<Integer>();
|    for (int t : tasks) {
add|        heap.add(t);
|    }
|    List<Integer> order = new ArrayList<>();
|    while (!heap.isEmpty()) {
take|        order.add(heap.poll());
|    }
|    return order;
|}`, `
|import heapq
|def work(tasks):
|    heap = []
|    for t in tasks:
add|        heapq.heappush(heap, t)
|    order = []
|    while heap:
take|        order.append(heapq.heappop(heap))
|    return order`),
    costs: [
      { op: '가장 급한 것 보기', cost: 'O(1)', why: '언제나 맨 위에 있어요.' },
      { op: '넣기', cost: 'O(log N)', why: '맨 아래에서 위로 이어진 길만 올라가요. 한 층마다 자리가 두 배라 10만 개도 17층이에요.' },
      { op: '가장 급한 것 꺼내기', cost: 'O(log N)', why: '맨 위로 올린 값이 아래로 이어진 길 하나만 내려가요.' },
    ],
    work: ['급한 알림부터 보내기', '예약 시각이 가장 빠른 작업 실행', '길 찾기에서 가장 가까운 곳 고르기'],
    signal: ['"가장 작은(큰) 것을 꺼내고 다시 넣기"', '"실시간으로 상위 K개"', '다익스트라 최단 경로'],
    problems: [
      { id: 'er-heap', why: '가장 급한 환자부터 진료해요.' },
      { id: 'running-median', why: '힙 두 개로 가운데 값을 지켜요.' },
    ],
  },
  {
    tool: 'stack', name: '스택', layout: 'tower', story: stackStory,
    need: '가장 최근 것부터 되짚어야 할 때',
    scene: '되돌리기를 누르면 방금 한 일부터 취소돼요. 괄호도 가장 나중에 연 것부터 닫혀야 해요. 마지막에 넣은 것이 먼저 필요해요.',
    rule: '넣는 곳도 꺼내는 곳도 맨 위 하나뿐이에요.',
    gain: '맨 위에는 언제나 가장 최근 것이 있어요. 무엇이 마지막이었는지 따로 기억하지 않아도 돼요.',
    code: code(`
|static boolean matched(String s) {
|    var open = new ArrayDeque<Character>();
|    for (char c : s.toCharArray()) {
|        if (c == '(' || c == '[') {
push|            open.push(c);
|            continue;
|        }
|        char want = c == ')' ? '(' : '[';
pop|        if (open.isEmpty()
pop|                || open.pop() != want) {
|            return false;
|        }
|    }
end|    return open.isEmpty();
|}`, `
|def matched(s):
|    pair = {')': '(', ']': '['}
|    open = []
|    for c in s:
|        if c in '([':
push|            open.append(c)
pop|        elif not open or open.pop() != pair[c]:
|            return False
end|    return not open`),
    costs: [
      { op: '넣기', cost: 'O(1)', why: '맨 위에 올리기만 해요.' },
      { op: '꺼내기', cost: 'O(1)', why: '맨 위에서 하나만 집어요. 아래는 건드리지 않아요.' },
      { op: '맨 위 보기', cost: 'O(1)', why: '가장 최근 것이 늘 맨 위에 있어요.' },
    ],
    work: ['편집기의 되돌리기', '브라우저 뒤로 가기', '함수가 끝나면 부른 곳으로 돌아가기'],
    signal: ['"짝이 맞는지"', '"가장 최근"', '"뒤에서 처음 나오는 더 큰 값"'],
    problems: [
      { id: 'bracket', why: '방금 본 괄호 검사를 직접 풀어요.' },
      { id: 'warmer-day', why: '답을 기다리는 날을 쌓아 둬요.' },
    ],
  },
  {
    tool: 'union-find', name: '유니온 파인드', layout: 'links', story: unionStory,
    need: '"둘이 같은 무리인가?"를 계속 물을 때',
    scene: '친구 소식이 하나씩 들어올 때마다 무리가 합쳐져요. 친구의 친구까지 이어진 두 사람이 같은 무리인지 바로 답해야 해요.',
    rule: '무리마다 대표 한 명을 두고, 선을 따라가면 대표가 나와요.',
    gain: '대표가 같은지만 보면 같은 무리인지 알아요. 합칠 때는 대표끼리 선 하나만 이으면 끝이에요.',
    code: code(`
|static int find(int[] parent, int x) {
find|    while (parent[x] != x) {
find|        parent[x] = parent[parent[x]];
find|        x = parent[x];
|    }
|    return x;
|}
|static int groups(int n, int[][] pairs) {
|    int[] parent = new int[n];
|    int[] size = new int[n];
|    for (int i = 0; i < n; i++) {
|        parent[i] = i;
|        size[i] = 1;
|    }
|    int count = n;
|    for (int[] p : pairs) {
find|        int a = find(parent, p[0]);
find|        int b = find(parent, p[1]);
same|        if (a == b) continue;
|        if (size[a] < size[b]) {
|            int t = a; a = b; b = t;
|        }
link|        parent[b] = a;
|        size[a] += size[b];
|        count--;
|    }
|    return count;
|}`, `
|def find(parent, x):
find|    while parent[x] != x:
find|        parent[x] = parent[parent[x]]
find|        x = parent[x]
|    return x
|def groups(n, pairs):
|    parent = [i for i in range(n)]
|    size = [1] * n
|    count = n
|    for x, y in pairs:
find|        a, b = find(parent, x), find(parent, y)
same|        if a == b:
same|            continue
|        if size[a] < size[b]:
|            a, b = b, a
link|        parent[b] = a
|        size[a] += size[b]
|        count -= 1
|    return count`),
    costs: [
      { op: '대표 찾기', cost: '거의 O(1)', why: '따라간 길을 대표 가까이로 고쳐 두니 선이 아주 짧게 유지돼요.' },
      { op: '합치기', cost: '거의 O(1)', why: '대표 둘을 찾은 뒤 선 하나만 이어요.' },
      { op: '같은 무리인지 묻기', cost: '거의 O(1)', why: '두 사람의 대표를 찾아 같은지만 봐요.' },
    ],
    work: ['같은 사람의 여러 계정 합치기', '서로 연결된 서버 묶음 찾기', '사진에서 이어진 영역 묶기'],
    signal: ['"친구의 친구도 친구"', '"연결된 묶음은 몇 개"', '합치기와 확인이 섞여 들어옴'],
    problems: [
      { id: 'friend-groups', why: '이어진 친구 무리가 몇 개인지 세요.' },
      { id: 'same-group', why: '합치기와 확인이 섞여 들어와요.' },
    ],
  },
  {
    tool: 'prefix-sum', name: '누적 합', layout: 'row', story: prefixStory,
    need: '기간을 바꿔 가며 합계를 계속 물을 때',
    scene: '매출 화면에서 "2일부터 5일까지", "1일부터 3일까지"처럼 기간만 바꿔 합계를 물어요. 어떤 기간이든 바로 답해야 해요.',
    rule: '값 대신 "처음부터 여기까지의 합계"를 담아요.',
    gain: '끝까지의 합계에서 시작 전까지의 합계를 빼면 그 사이의 합이에요. 기간이 길어도 뺄셈 한 번이에요.',
    note: '값 하나가 바뀌면 뒤의 합계를 다시 만들어야 해서, 바뀌지 않는 값에 써요.',
    code: code(`
|static List<Long> sums(int[] a, int[][] asks) {
|    long[] s = new long[a.length + 1];
|    for (int i = 0; i < a.length; i++) {
build|        s[i + 1] = s[i] + a[i];
|    }
|    List<Long> answers = new ArrayList<>();
|    for (int[] q : asks) {
answer|        answers.add(s[q[1] + 1] - s[q[0]]);
|    }
|    return answers;
|}`, `
|def sums(a, asks):
|    s = [0] * (len(a) + 1)
|    for i in range(len(a)):
build|        s[i + 1] = s[i] + a[i]
|    answers = []
|    for l, r in asks:
answer|        answers.append(s[r + 1] - s[l])
|    return answers`),
    costs: [
      { op: '처음 한 번 만들기', cost: 'O(N)', why: '앞에서부터 N개를 한 번씩 더해요.' },
      { op: '구간 합 답하기', cost: 'O(1)', why: '담아 둔 합계 두 개를 빼기만 해요.' },
      { op: '값 하나 바꾸기', cost: 'O(N)', why: '그 뒤의 합계를 모두 다시 만들어야 해요.' },
    ],
    work: ['기간별 매출·방문자 조회', '게임의 구간 점수 합계', '지도에서 구역별 인구 합'],
    signal: ['"l번째부터 r번째까지의 합"', '질문이 Q개 들어옴', '값이 바뀌지 않음'],
    problems: [
      { id: 'fast-queries', why: '구간 합 질문 Q개에 답해요.' },
      { id: 'farm-sum', why: '같은 생각을 가로세로로 넓혀요.' },
    ],
  },
];

export const whyFor = tool => WHY.find(item => item.tool === tool) ?? null;

const stories = new Map();
export function storyOf(tool) {
  if (!stories.has(tool)) stories.set(tool, whyFor(tool).story());
  return stories.get(tool);
}
