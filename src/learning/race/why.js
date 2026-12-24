// "왜 자료구조를 쓸까?"의 내용: 상황마다 작은 입력을 list와 자료구조로 한 걸음씩 따라 한 기록(story),
// 두 풀이의 핵심 코드(code), 그래서 언제 꺼내는지(so)를 담는다. 큰 입력의 걸음 수와 시간은 races.js가 맡는다.
//
// story() = { cap, list: [장면...], ds: [장면...] }
// 장면 하나 = 한 걸음 뒤의 모습. 0번 장면은 시작 모습이라, 장면 수 - 1이 곧 걸음 수다(세는 법은 races.js의 run과 같다).
// 장면 = { at: [지금 도는 코드 줄 이름], say, note: 무대 글자, cells: [{ id, text, pos }], hot: [id], links?: [[자식, 부모]] }
import { coreLines } from '../implementation/coreCode.js';

const code = (java, py) => ({ java: coreLines(java), py: coreLines(py) });
// 숫자를 읽는 소리에 맞춘 조사: 1을, 2를
const eul = n => n + ('013678'.includes(String(n).at(-1)) ? '을' : '를');
const row = values => values.map((value, pos) => ({ id: String(value), text: String(value), pos }));

function seenStory() {
  const stored = [10, 4, 15, 12, 30, 27], visitors = [27, 35], slots = 7;
  const bySlot = stored.map(value => ({ id: String(value), text: String(value), pos: value % slots }));
  const list = [{ at: [], say: '여섯 명이 이미 다녀갔어요. 27번과 35번이 차례로 와요.', note: '다녀간 순서대로 적은 명단', cells: row(stored), hot: [] }];
  const ds = [{ at: [], say: '같은 여섯 명을 "번호 ÷ 7의 나머지" 칸에 넣어 뒀어요.', note: '칸 번호 = 번호 ÷ 7의 나머지', cells: bySlot, hot: [] }];
  for (const v of visitors) {
    for (const value of stored) {
      const last = value === stored.at(-1);
      list.push({ at: ['find'], note: v + '번이 있나?', cells: row(stored), hot: [String(value)],
        say: value === v ? `${value}번과 비교: 같아요! 맨 끝에 있어서 여섯 명을 다 봤어요.` : `${value}번과 비교: 달라요.` + (last ? ' 끝까지 봐야 "없다"고 말할 수 있어요.' : ' 다음 사람을 봐요.') });
    }
    const slot = v % slots, hit = stored.includes(v);
    ds.push({ at: ['find'], note: `${v} ÷ 7의 나머지 = ${slot}`, cells: bySlot, hot: hit ? [String(v)] : [], slot,
      say: hit ? `${v}번이 갈 칸은 ${slot}번이에요. 바로 열어 보니 있어요!` : `${v}번이 갈 칸은 ${slot}번인데 비어 있어요. 처음 온 사람이에요.` });
  }
  return { cap: slots, list, ds };
}

function frontStory() {
  const people = [1, 2, 3, 4, 5, 6], out = 3;
  const start = row(people);
  const list = [{ at: [], say: '여섯 명이 줄을 섰어요. 맨 앞 세 명을 차례로 들여보내요.', note: '맨 앞은 늘 [0]번 칸', cells: start, hot: [] }];
  const ds = [{ at: [], say: '같은 줄이에요. 대신 "맨 앞이 어디인지"를 따로 기억해요.', note: '맨 앞 위치만 기억', cells: start, hot: [], head: 0 }];
  let line = start;
  for (let k = 0; k < out; k += 1) {
    const gone = line[0].text;
    line = line.slice(1);
    list.push({ at: ['take'], note: gone + '번이 나가고 빈칸', cells: line, hot: [],
      say: `${gone}번이 나갔어요. [0]번 칸이 비어서 뒷사람이 모두 당겨 서야 해요.` });
    for (let i = 0; i < line.length; i += 1) {
      line = line.map((cell, at) => (at === i ? { ...cell, pos: i } : cell));
      list.push({ at: ['take'], note: `당기는 중 ${i + 1}/${line.length}`, cells: line, hot: [line[i].id], say: `${line[i].text}번이 [${i + 1}]번에서 [${i}]번 칸으로 한 칸 당겨요.` });
    }
    ds.push({ at: ['take'], note: '아무도 안 움직여요', cells: start.slice(k + 1), hot: [start[k + 1].id], head: k + 1,
      say: `${gone}번이 나갔어요. "맨 앞"만 ${start[k + 1].text}번으로 바꾸면 끝이에요.` });
  }
  return { cap: people.length, list, ds };
}

function heapStory() {
  const tasks = [5, 9, 2, 8, 1, 7, 6], min = Math.min(...tasks), at = tasks.indexOf(min);
  const list = [{ at: [], say: '작업 일곱 개가 온 순서대로 있어요. 가장 급한(작은) 것 하나를 꺼내요.', note: '온 순서대로 쌓인 작업', cells: row(tasks), hot: [] }];
  let best = Infinity;
  for (const value of tasks) {
    best = Math.min(best, value);
    list.push({ at: ['min'], note: '지금까지 가장 작은 값 ' + best, cells: row(tasks), hot: [String(value)], say: `${eul(value)} 확인해요. 하나라도 빼먹으면 가장 급한 걸 놓칠 수 있어요.` });
  }
  for (let i = 0; i <= at; i += 1) {
    const found = i === at;
    list.push({ at: ['remove'], note: `${min}이 어디 있었지?`, cells: row(tasks).filter(cell => !found || cell.pos !== at), hot: found ? [] : [String(tasks[i])],
      say: found ? `[${i}]번에서 ${min}을 찾아 뺐어요. 이제 빈칸을 메워야 해요.` : `빼려면 자리를 또 찾아야 해요. [${i}]번은 ${tasks[i]}, 아니에요.` });
  }
  let line = row(tasks).filter(cell => cell.pos !== at);
  for (let i = at; i < line.length; i += 1) {
    line = line.map((cell, k) => (k === i ? { ...cell, pos: i } : cell));
    list.push({ at: ['remove'], note: '빈칸 메우기', cells: line, hot: [line[i].id], say: `${eul(line[i].text)} 한 칸 당겨요.` + (i === line.length - 1 ? ' 다음 작업을 꺼낼 때 이걸 처음부터 또 해요.' : '') });
  }
  return {
    cap: tasks.length, list,
    ds: [
      { at: [], say: '같은 작업을 힙에 담았어요. 부모가 늘 자식보다 급해서, 맨 위가 가장 급해요.', note: '맨 위 = 가장 급한 작업', cells: row([1, 5, 2, 9, 8, 7, 6]), hot: [] },
      { at: ['take'], say: '맨 위의 1을 바로 꺼내고, 맨 끝의 6을 맨 위로 올려요. 훑을 필요가 없어요.', note: '맨 위만 꺼내기', cells: row([6, 5, 2, 9, 8, 7]), hot: ['6'] },
      { at: ['take'], say: '6을 더 급한 자식 2와 바꿔요. 아래 7보다는 급하니 여기서 끝, 층수만큼만 움직였어요.', note: '다시 맨 위 = 가장 급한 작업', cells: row([2, 5, 6, 9, 8, 7]), hot: ['6'] },
    ],
  };
}

function warmerStory() {
  const temps = [30, 29, 27, 26, 25, 31], n = temps.length, all = row(temps);
  const list = [{ at: [], say: '엿새 동안의 기온이에요. 날마다 뒤를 훑어 더 따뜻한 날을 찾아요.', note: '날마다 앞으로 훑기', cells: all, hot: [] }];
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      const warm = temps[j] > temps[i];
      list.push({ at: ['compare'], note: `${temps[i]}도보다 따뜻한 날은?`, cells: all, hot: [String(temps[i]), String(temps[j])],
        say: `${temps[i]}도와 ${temps[j]}도 비교: ` + (warm ? `찾았어요! ${j - i}일 뒤예요.` + (i < n - 2 ? ' 다음 날은 처음부터 다시 훑어요.' : '') : '아직 아니에요.') });
      if (warm) break;
    }
  }
  const spot = n; // 새로 온 날이 서는 자리
  const show = (waiting, j) => [...waiting.map((day, pos) => ({ ...all[day], pos })), ...(j < n ? [{ ...all[j], pos: spot }] : [])];
  let waiting = [0];
  const ds = [{ at: [], say: '답을 못 찾은 날은 기다리게 해요. 30도인 첫날이 기다리고, 다음 날이 와요.', note: '왼쪽: 기다리는 날 · 오른쪽: 새로 온 날', cells: show(waiting, 1), hot: [] }];
  for (let j = 1; j < n; j += 1) {
    while (waiting.length) {
      const top = waiting.at(-1);
      if (temps[top] < temps[j]) {
        waiting = waiting.slice(0, -1);
        ds.push({ at: ['compare', 'pop'], note: `${temps[top]}도의 답: ${j - top}일`, cells: show(waiting, waiting.length ? j : n).concat(waiting.length ? [] : [{ ...all[j], pos: 0 }]), hot: [String(temps[j])],
          say: `${temps[j]}도가 더 따뜻해요. 맨 끝의 ${temps[top]}도는 ${j - top}일 만에 답을 얻고 나가요.` + (waiting.length ? '' : ' 모두 끝났어요.') });
      } else {
        waiting = [...waiting, j];
        ds.push({ at: ['compare', 'push'], note: `${temps[j]}도도 기다리기`, cells: show(waiting, j + 1), hot: [String(temps[j])],
          say: `맨 끝의 ${temps[top]}도하고만 비교해요. 더 따뜻하지 않으니 ${temps[j]}도도 뒤에 서서 기다려요.` });
        break;
      }
    }
    if (!waiting.length) waiting = [j];
  }
  return { cap: n + 1, list, ds };
}

function groupStory() {
  const labels = ['A', 'A', 'A', 'B', 'B', 'B', 'C', 'C'], n = labels.length;
  const people = labels.map((text, pos) => ({ id: 'p' + pos, text, pos }));
  const list = [{ at: [], say: '사람마다 그룹 이름표가 있어요. A와 B 그룹을 하나로 합쳐요.', note: 'B를 모두 A로 바꾸기', cells: people, hot: [] }];
  let now = people;
  for (let i = 0; i < n; i += 1) {
    const change = labels[i] === 'B';
    now = now.map(cell => (cell.pos === i && change ? { ...cell, text: 'A' } : cell));
    list.push({ at: ['check'], note: `${i}번 사람 확인`, cells: now, hot: ['p' + i],
      say: change ? `${i}번은 B라서 A로 고쳐 적어요.` : `${i}번은 ${labels[i]}예요. 바꿀 게 없어도 확인은 해야 해요.` });
  }
  const nodes = people.map(cell => ({ ...cell, text: String(cell.pos) }));
  const links = [[1, 0], [2, 0], [4, 3], [5, 3], [7, 6]].map(([a, b]) => ['p' + a, 'p' + b]);
  const ds = [
    { at: [], say: '이름표 대신 대표만 가리켜요. 2번과 5번이 같은 그룹이라는 소식이 왔어요.', note: '선 = 내 대표는 이 사람', cells: nodes, hot: [], links },
    { at: ['find'], say: '2번을 봐요. 2번은 0번을 가리키고 있어요.', note: '2번의 대표는?', cells: nodes, hot: ['p2'], links },
    { at: ['find'], say: '선을 따라가니 0번이 대표예요.', note: '2번의 대표 = 0번', cells: nodes, hot: ['p0'], links },
    { at: ['find'], say: '5번을 봐요. 5번은 3번을 가리키고 있어요.', note: '5번의 대표는?', cells: nodes, hot: ['p5'], links },
    { at: ['link'], say: '대표는 3번이에요. 3번이 0번을 가리키게 선 하나만 이으면 합치기 끝이에요.', note: '대표끼리 선 하나', cells: nodes, hot: ['p0', 'p3'], links: [...links, ['p3', 'p0']] },
  ];
  return { cap: n, list, ds };
}

function rangeStory() {
  const a = [3, 1, 4, 2, 5, 3], asks = [[0, 4], [1, 5], [0, 5], [1, 4]];
  const cells = a.map((value, pos) => ({ id: 'a' + pos, text: String(value), pos }));
  const list = [{ at: [], say: '하루 매출 여섯 개가 있고, 기간 합계를 네 번 물어요.', note: '물을 때마다 다시 더하기', cells, hot: [] }];
  const name = (l, r) => `${l + 1}일~${r + 1}일 합계는?`;
  asks.forEach(([l, r], k) => {
    let sum = 0;
    for (let i = l; i <= r; i += 1) {
      sum += a[i];
      list.push({ at: ['add'], note: name(l, r), cells, hot: ['a' + i],
        say: `${eul(a[i])} 더해서 ${sum}.` + (i === r ? ` ${k + 1}번째 답이에요.` + (k < asks.length - 1 ? ' 다음 질문은 처음부터 다시 더해요.' : '') : '') });
    }
  });
  const prefix = [{ id: 's0', text: '0', pos: 0 }];
  const ds = [{ at: [], say: '질문을 받기 전에, 첫날부터의 합계를 한 번만 적어 둬요.', note: '첫날부터의 합계 만들기', cells: [...prefix], hot: [] }];
  a.forEach((value, i) => {
    prefix.push({ id: 's' + (i + 1), text: String(Number(prefix[i].text) + value), pos: i + 1 });
    ds.push({ at: ['build'], note: '첫날부터의 합계 만들기', cells: [...prefix], hot: ['s' + (i + 1)], say: `${prefix[i].text} + ${value} = ${prefix[i + 1].text}. ${i + 1}일까지의 합계예요.` });
  });
  for (const [l, r] of asks) {
    ds.push({ at: ['answer'], note: name(l, r), cells: [...prefix], hot: ['s' + (r + 1), 's' + l], say: `${prefix[r + 1].text} - ${prefix[l].text} = ${prefix[r + 1].text - prefix[l].text}. 기간이 길어도 뺄셈 한 번이에요.` });
  }
  return { cap: a.length + 1, list, ds };
}

export const WHY = {
  'seen-check': {
    question: '이미 온 방문자인지 10만 번 확인하면?',
    plates: ['list', '해시'], layout: 'slots', story: seenStory,
    names: { java: { list: 'list.contains(v)', ds: 'set.contains(v)' }, py: { list: 'v in list', ds: 'v in set' } },
    code: {
      list: code(`
|static int again(int[] visitors) {
|    List<Integer> seen = new ArrayList<>();
|    int again = 0;
|    for (int v : visitors) {
find|        if (seen.contains(v)) {
|            again++;
|        } else {
|            seen.add(v);
|        }
|    }
|    return again;
|}`, `
|def again(visitors):
|    seen = []
|    count = 0
|    for v in visitors:
find|        if v in seen:
|            count += 1
|        else:
|            seen.append(v)
|    return count`),
      ds: code(`
|static int again(int[] visitors) {
|    Set<Integer> seen = new HashSet<>();
|    int again = 0;
|    for (int v : visitors) {
find|        if (seen.contains(v)) {
|            again++;
|        } else {
|            seen.add(v);
|        }
|    }
|    return again;
|}`, `
|def again(visitors):
|    seen = set()
|    count = 0
|    for v in visitors:
find|        if v in seen:
|            count += 1
|        else:
|            seen.add(v)
|    return count`),
    },
    so: {
      rule: '"이미 있나?"를 여러 번 물으면 해시(set, map)를 써요.',
      proof: '코드는 거의 똑같은데 담는 그릇만 바꿨어요. list는 저장한 사람이 늘수록 한 번 찾기가 길어지고, 해시는 몇 명이든 평균 1걸음이에요.',
      work: '결제 버튼을 두 번 눌렀을 때 같은 주문 번호를 막는 일, 로그인한 사용자의 세션을 찾는 일이 이 모양이에요.',
      signal: '문제에 "중복", "이미 나온", "몇 번 나왔나"가 있고 N이 10만쯤이면 먼저 떠올려요.',
      enough: '값이 수십 개뿐이거나, 찾지 않고 처음부터 끝까지 한 번만 돌 거라면 list가 더 간단해요.',
    },
    problems: [
      { id: 'attendance', why: '이미 나온 이름인지 매번 확인해요.' },
      { id: 'webtoon-cache', why: '열 때마다 저장돼 있는지 확인해요.' },
    ],
  },
  'front-pop': {
    question: '대기열 맨 앞을 10만 번 빼면?',
    plates: ['list', '덱'], layout: 'row', story: frontStory,
    names: { java: { list: 'list.remove(0)', ds: 'deque.poll()' }, py: { list: 'list.pop(0)', ds: 'deque.popleft()' } },
    code: {
      list: code(`
|static long enter(List<Integer> line) {
|    long total = 0;
|    while (!line.isEmpty()) {
take|        int p = line.remove(0);
|        total += p;
|    }
|    return total;
|}`, `
|def enter(line):
|    total = 0
|    while line:
take|        p = line.pop(0)
|        total += p
|    return total`),
      ds: code(`
|static long enter(ArrayDeque<Integer> line) {
|    long total = 0;
|    while (!line.isEmpty()) {
take|        int p = line.poll();
|        total += p;
|    }
|    return total;
|}`, `
|def enter(line):  # line은 deque
|    total = 0
|    while line:
take|        p = line.popleft()
|        total += p
|    return total`),
    },
    so: {
      rule: '먼저 온 것부터 꺼내면 큐(덱)를 써요.',
      proof: 'list에서 느린 건 꺼내기가 아니라 "뒷사람 모두 당기기"예요. 덱은 맨 앞 위치만 바꿔서, 줄이 아무리 길어도 1걸음이에요.',
      work: '메일 발송 대기열, 주문 처리 대기열처럼 들어온 순서대로 일을 꺼내는 서버가 이 모양이에요.',
      signal: '"순서대로 처리", "맨 앞을 빼서 맨 뒤로", "가까운 곳부터(BFS)"가 보이면 떠올려요.',
      enough: '맨 뒤에서만 넣고 빼면 list도 당길 사람이 없어서 빨라요. 앞에서 뺄 때만 문제예요.',
    },
    problems: [
      { id: 'ride-queue', why: '맨 앞에서 태우고 맨 뒤로 다시 세워요.' },
      { id: 'window-peak', why: '양쪽 끝에서 빼는 덱이 필요해요.' },
    ],
  },
  'urgent-first': {
    question: '가장 급한 작업을 10만 번 고르면?',
    plates: ['list', '힙'], layout: 'heap', story: heapStory,
    names: { java: { list: 'min() + remove()', ds: 'PriorityQueue.poll()' }, py: { list: 'min() + remove()', ds: 'heapq.heappop()' } },
    code: {
      list: code(`
|static long work(List<Integer> tasks) {
|    long total = 0;
|    int n = tasks.size();
|    for (int k = 1; k <= n; k++) {
min|        int m = Collections.min(tasks);
remove|        tasks.remove(Integer.valueOf(m));
|        total += (long) k * m;
|    }
|    return total;
|}`, `
|def work(tasks):
|    total = 0
|    for k in range(1, len(tasks) + 1):
min|        m = min(tasks)
remove|        tasks.remove(m)
|        total += k * m
|    return total`),
      ds: code(`
|static long work(List<Integer> tasks) {
|    PriorityQueue<Integer> heap =
|        new PriorityQueue<>(tasks);
|    long total = 0;
|    int n = tasks.size();
|    for (int k = 1; k <= n; k++) {
take|        int m = heap.poll();
|        total += (long) k * m;
|    }
|    return total;
|}`, `
|import heapq
|def work(tasks):
|    heap = tasks[:]
|    heapq.heapify(heap)
|    total = 0
|    for k in range(1, len(tasks) + 1):
take|        m = heapq.heappop(heap)
|        total += k * m
|    return total`),
    },
    so: {
      rule: '넣고 빼면서 "가장 급한 것"을 계속 꺼내면 힙을 써요.',
      proof: 'list는 가장 작은 값을 알려고 매번 전부 훑어요. 힙은 맨 위에 늘 답이 있고, 꺼낸 뒤에도 층수만큼만 고쳐요. 10만 개여도 17층이에요.',
      work: '급한 알림부터 보내기, 예약 시각이 가장 빠른 작업부터 실행하기가 이 모양이에요.',
      signal: '"가장 작은(큰) 것을 꺼내고 다시 넣기를 반복", "실시간으로 상위 K개"가 보이면 떠올려요.',
      enough: '중간에 새로 들어오는 값이 없다면 한 번 정렬해서 차례로 보는 것도 충분히 빨라요.',
    },
    problems: [
      { id: 'er-heap', why: '가장 급한 환자부터 진료해요.' },
      { id: 'running-median', why: '수가 들어올 때마다 가운데 값을 바로 답해요.' },
    ],
  },
  'next-warmer': {
    question: '10만 일의 "다음 따뜻한 날"을 찾으면?',
    plates: ['list', '스택'], layout: 'row', story: warmerStory,
    names: { java: { list: '날마다 앞으로 훑기', ds: '스택에 기다리게 하기' }, py: { list: '날마다 앞으로 훑기', ds: '스택에 기다리게 하기' } },
    code: {
      list: code(`
|static long waitDays(int[] t) {
|    long total = 0;
|    for (int i = 0; i < t.length; i++) {
|        for (int j = i + 1; j < t.length; j++) {
compare|            if (t[j] > t[i]) {
|                total += j - i;
|                break;
|            }
|        }
|    }
|    return total;
|}`, `
|def wait_days(t):
|    total = 0
|    for i in range(len(t)):
|        for j in range(i + 1, len(t)):
compare|            if t[j] > t[i]:
|                total += j - i
|                break
|    return total`),
      ds: code(`
|static long waitDays(int[] t) {
|    long total = 0;
|    var wait = new ArrayDeque<Integer>();
|    for (int j = 0; j < t.length; j++) {
compare|        while (!wait.isEmpty()
compare|                && t[wait.peek()] < t[j]) {
pop|            total += j - wait.pop();
|        }
push|        wait.push(j);
|    }
|    return total;
|}`, `
|def wait_days(t):
|    total = 0
|    wait = []
|    for j in range(len(t)):
compare|        while wait and t[wait[-1]] < t[j]:
pop|            total += j - wait.pop()
push|        wait.append(j)
|    return total`),
    },
    so: {
      rule: '"가장 최근 것부터" 짝을 맞추거나 답을 정하면 스택을 써요.',
      proof: 'list 풀이는 앞날이 이미 본 구간을 다음 날이 또 봐요. 스택은 답을 못 찾은 날만 남겨서, 한 날을 한 번 넣고 한 번만 빼요.',
      work: '편집기의 되돌리기, 브라우저 뒤로 가기, 괄호와 HTML 태그의 짝 검사가 이 모양이에요.',
      signal: '"뒤에서 처음 나오는 더 큰 값", "짝이 맞는지", "가장 최근"이 보이면 떠올려요.',
      enough: '바로 다음 날하고만 비교하면 되는 문제라면 반복문 한 번으로 충분해요.',
    },
    problems: [
      { id: 'warmer-day', why: '지금 본 상황 그대로예요.' },
      { id: 'bracket', why: '가장 최근에 연 괄호부터 닫아요.' },
    ],
  },
  'same-group': {
    question: '10만 명의 그룹을 10만 번 합치면?',
    plates: ['list', '대표'], layout: 'links', story: groupStory,
    names: { java: { list: '이름표 고쳐 쓰기', ds: '유니온 파인드' }, py: { list: '이름표 고쳐 쓰기', ds: '유니온 파인드' } },
    code: {
      list: code(`
|static int groups(int n, int[][] pairs) {
|    int[] group = new int[n];
|    for (int i = 0; i < n; i++) group[i] = i;
|    int count = n;
|    for (int[] p : pairs) {
|        int a = group[p[0]], b = group[p[1]];
|        if (a == b) continue;
|        for (int i = 0; i < n; i++) {
check|            if (group[i] == b) group[i] = a;
|        }
|        count--;
|    }
|    return count;
|}`, `
|def groups(n, pairs):
|    group = list(range(n))
|    count = n
|    for x, y in pairs:
|        a, b = group[x], group[y]
|        if a == b:
|            continue
|        for i in range(n):
check|            if group[i] == b:
check|                group[i] = a
|        count -= 1
|    return count`),
      ds: code(`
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
|        if (a == b) continue;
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
|    parent = list(range(n))
|    size = [1] * n
|    count = n
|    for x, y in pairs:
find|        a, b = find(parent, x), find(parent, y)
|        if a == b:
|            continue
|        if size[a] < size[b]:
|            a, b = b, a
link|        parent[b] = a
|        size[a] += size[b]
|        count -= 1
|    return count`),
    },
    so: {
      rule: '"둘이 같은 무리인가?"를 합치면서 물으면 유니온 파인드를 써요.',
      proof: 'list는 두 명을 이을 때도 전체 인원의 이름표를 확인해요. 유니온 파인드는 두 대표만 찾아 선 하나를 이어서, 인원이 늘어도 몇 걸음이면 돼요.',
      work: '같은 사람이 만든 여러 계정 합치기, 서로 연결된 서버 묶음 찾기가 이 모양이에요.',
      signal: '"친구의 친구도 친구", "연결된 묶음은 몇 개", "같은 그룹인지 확인"이 보이면 떠올려요.',
      enough: '연결이 더 늘지 않고 묶음을 한 번만 세면 되면 BFS나 DFS 한 번으로도 충분해요.',
    },
    problems: [
      { id: 'friend-groups', why: '이어진 친구 무리가 몇 개인지 세요.' },
      { id: 'same-group', why: '합치기와 확인이 섞여 들어와요.' },
    ],
  },
  'range-sums': {
    question: '기간별 합계를 10만 번 물으면?',
    plates: ['list', '누적 합'], layout: 'row', story: rangeStory,
    names: { java: { list: '물을 때마다 다시 더하기', ds: '누적 합' }, py: { list: '물을 때마다 다시 더하기', ds: '누적 합' } },
    code: {
      list: code(`
|static long sums(int[] a, int[][] ranges) {
|    long total = 0;
|    for (int[] q : ranges) {
|        for (int i = q[0]; i <= q[1]; i++) {
add|            total += a[i];
|        }
|    }
|    return total;
|}`, `
|def sums(a, ranges):
|    total = 0
|    for l, r in ranges:
|        for i in range(l, r + 1):
add|            total += a[i]
|    return total`),
      ds: code(`
|static long sums(int[] a, int[][] ranges) {
|    long[] s = new long[a.length + 1];
|    for (int i = 0; i < a.length; i++) {
build|        s[i + 1] = s[i] + a[i];
|    }
|    long total = 0;
|    for (int[] q : ranges) {
answer|        total += s[q[1] + 1] - s[q[0]];
|    }
|    return total;
|}`, `
|def sums(a, ranges):
|    s = [0] * (len(a) + 1)
|    for i in range(len(a)):
build|        s[i + 1] = s[i] + a[i]
|    total = 0
|    for l, r in ranges:
answer|        total += s[r + 1] - s[l]
|    return total`),
    },
    so: {
      rule: '바뀌지 않는 값의 구간 합을 여러 번 물으면 누적 합을 써요.',
      proof: '여기서는 그릇도 배열 그대로예요. 달라진 건 "미리 계산해 둔 값을 담았다"는 점이에요. 무엇을 담아 두느냐도 자료구조를 고르는 일이에요.',
      work: '대시보드에서 이번 달 매출, 지난 7일 방문자를 기간만 바꿔 계속 조회하는 일이 이 모양이에요.',
      signal: '"l번째부터 r번째까지의 합"을 묻는 질문이 Q개 들어오면 떠올려요.',
      enough: '질문이 한두 번이면 그냥 더하면 돼요. 값이 중간에 자주 바뀌면 누적 합을 매번 다시 만들어야 해서 맞지 않아요.',
    },
    problems: [
      { id: 'fast-queries', why: '구간 합 질문 Q개에 답해요.' },
      { id: 'farm-sum', why: '같은 생각을 가로세로로 넓혀요.' },
    ],
  },
};

// 둘은 한 박자에 한 걸음씩 똑같이 움직인다. 먼저 끝난 쪽은 마지막 장면에서 기다린다.
const stories = new Map();
export function storyOf(raceId) {
  if (!stories.has(raceId)) stories.set(raceId, WHY[raceId].story());
  return stories.get(raceId);
}
export const beatsOf = story => Math.max(story.list.length, story.ds.length) - 1;
export function laneAt(frames, beat) {
  const steps = Math.min(beat, frames.length - 1);
  return { ...frames[steps], steps, total: frames.length - 1, done: beat >= frames.length - 1 };
}
