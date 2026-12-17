// "list로만 풀면?" 경주: 같은 일을 list 풀이와 자료구조 풀이로 돌려 걸음 수를 비교한다.
// 걸음 1 = 값 하나를 비교하거나 옮기는 일 1번. 파이썬의 `x in list`, `list.pop(0)`은 코드로는 한 줄이지만
// 안에서는 여러 걸음을 쓰기 때문에, 줄 수를 세지 않고 여기서 같은 동작을 그대로 따라 하며 센다.
// 실제 시간은 경주 화면이 Pyodide로 두 코드를 그대로 실행해서 잰다.

export const RACE_SIZES = [10, 1000, 10000, 100000];

// 같은 입력이 늘 같은 결과를 내도록, 무작위 대신 정해진 규칙으로 입력을 만든다.
const visitorsOf = n => {
  const kinds = Math.max(1, Math.floor(n / 2));
  return Array.from({ length: n }, (_, i) => (i * 7919) % kinds);
};

// 급한 정도: 서로 다르게 흩어진 값.
const tasksOf = n => Array.from({ length: n }, (_, i) => (i * 7919) % (n * 10) + 1);
// 기온: 계속 내려가다 마지막 날만 가장 따뜻하다. 날마다 훑는 풀이가 가장 오래 걸리는 모양.
const tempsOf = n => Array.from({ length: n }, (_, i) => (i === n - 1 ? n + 1 : n - i));
// 같은 그룹 소식: 정해진 규칙으로 흩어진 짝 N개.
const pairsOf = n => Array.from({ length: n }, (_, i) => [i, (i * 7919 + 13) % n]);
// 구간 합: 1~1000 사이 값, 길이가 대략 N/2인 구간 N개.
const valuesOf = n => Array.from({ length: n }, (_, i) => (i * 37) % 1000 + 1);
const rangesOf = n => Array.from({ length: n }, (_, i) => {
  const l = (i * 7919) % n;
  return [l, Math.min(n - 1, l + Math.floor(n / 2))];
});

export const RACES = [
  {
    id: 'seen-check',
    tool: 'hash',
    title: '이미 본 적 있나?',
    situation: '방문 기록 N개가 차례로 들어와요. 이미 온 적 있는 방문자는 몇 번 나왔을까요?',
    web: '웹에서는 같은 결제 요청이 두 번 왔는지, 이미 읽은 알림인지 확인할 때 이 모양이에요.',
    listName: 'list에서 찾기',
    dsName: 'set에서 찾기',
    listWhy: '`x in seen`은 한 줄이지만, list는 앞에서부터 하나씩 비교해요. 이미 본 사람이 많을수록 한 번 찾는 데 걸음이 늘어요.',
    dsWhy: 'set은 값으로 자리(이름표)를 바로 계산해서, 몇 명을 저장했든 평균 1걸음에 찾아요.',
    listCode: `n = int(input())
visitors = list(map(int, input().split()))
seen = []
again = 0
for v in visitors:
    if v in seen:        # 앞에서부터 하나씩 비교
        again += 1
    else:
        seen.append(v)
print(again)`,
    dsCode: `n = int(input())
visitors = list(map(int, input().split()))
seen = set()
again = 0
for v in visitors:
    if v in seen:        # 이름표로 바로 확인
        again += 1
    else:
        seen.add(v)
print(again)`,
    input(n) {
      return n + '\n' + visitorsOf(n).join(' ') + '\n';
    },
    // list: 찾으면 그 위치+1번, 못 찾으면 저장된 개수만큼 비교한다. set: 확인 1걸음.
    run(n) {
      const where = new Map();
      let list = 0, again = 0;
      for (const v of visitorsOf(n)) {
        if (where.has(v)) { list += where.get(v) + 1; again += 1; }
        else { list += where.size; where.set(v, where.size); }
      }
      return { list, ds: n, answer: String(again) };
    },
  },
  {
    id: 'front-pop',
    tool: 'queue',
    title: '줄 맨 앞에서 꺼내기',
    situation: 'N명이 줄을 서 있고, 맨 앞 사람부터 한 명씩 입장해요. 입장한 사람의 번호를 모두 더하면?',
    web: '웹에서는 작업 큐, 메시지 큐에서 먼저 온 일부터 꺼내 처리할 때 이 모양이에요. JS 배열 shift()도 대개 같은 문제를 겪어요.',
    listName: 'list.pop(0)',
    dsName: 'deque.popleft()',
    listWhy: 'list는 값이 빈틈없이 붙어 있어서, 맨 앞을 빼면 뒤에 남은 사람이 모두 한 칸씩 당겨 서요. 줄이 길수록 한 번 꺼내는 데 걸음이 늘어요.',
    dsWhy: 'deque는 양쪽 끝을 따로 기억해서, 맨 앞을 빼도 아무도 움직이지 않아요. 꺼낼 때마다 1걸음이에요.',
    timeNote: '파이썬은 한 칸씩 당기는 일을 한 덩어리로 아주 빨리 해서, 실제 시간은 걸음 어림보다 훨씬 짧아요. 그래도 N이 2배가 되면 시간이 약 4배로 늘어나는 건 같아서, 코테 입력이 수십만~백만이면 결국 시간 초과가 나요.',
    listCode: `n = int(input())
line = list(map(int, input().split()))
total = 0
while line:
    p = line.pop(0)      # 뒤에 남은 사람이 모두 한 칸씩 당겨 섬
    total += p
print(total)`,
    dsCode: `from collections import deque
n = int(input())
line = deque(map(int, input().split()))
total = 0
while line:
    p = line.popleft()   # 아무도 움직이지 않음
    total += p
print(total)`,
    input(n) {
      return n + '\n' + Array.from({ length: n }, (_, i) => i + 1).join(' ') + '\n';
    },
    // list: 꺼내기 1걸음 + 남은 사람 수만큼 당기기. deque: 꺼내기 1걸음.
    run(n) {
      let list = 0;
      for (let left = n; left > 0; left -= 1) list += 1 + (left - 1);
      return { list, ds: n, answer: String(n * (n + 1) / 2) };
    },
  },
  {
    id: 'urgent-first',
    tool: 'heap',
    ask: 'ds',
    title: '가장 급한 것 꺼내기',
    situation: '작업 N개의 급한 정도(작을수록 급함)가 있어요. 가장 급한 작업부터 하나씩 처리하면서, 처리 순서 × 급한 정도를 모두 더하면?',
    web: '웹에서는 작업 스케줄러가 다음에 실행할 작업을 고르거나, 급한 알림부터 보낼 때 이 모양이에요.',
    listName: 'min() + remove()',
    dsName: 'heapq.heappop()',
    listWhy: '매번 min()으로 남은 작업을 모두 훑고, remove()로 그 자리를 찾아 뒤를 당겨요. 한 번 꺼낼 때마다 남은 개수만큼 두 번 걸어요.',
    dsWhy: '힙은 가장 급한 것을 늘 맨 위에 두고, 꺼낸 뒤에는 트리 높이(log₂ N)만큼만 자리를 고쳐요. 10만 개여도 한 번에 17걸음쯤이에요.',
    stepNote: '힙 쪽 걸음은 "꺼낼 때마다 트리 높이만큼"으로 센 어림이에요.',
    listCode: `n = int(input())
tasks = list(map(int, input().split()))
total = 0
for order in range(1, n + 1):
    m = min(tasks)       # 남은 작업을 모두 훑기
    tasks.remove(m)      # 찾아서 빼고 뒤를 당기기
    total += order * m
print(total)`,
    dsCode: `import heapq
n = int(input())
tasks = list(map(int, input().split()))
heapq.heapify(tasks)     # 한 번 힙으로 정리
total = 0
for order in range(1, n + 1):
    m = heapq.heappop(tasks)   # 맨 위를 꺼내고 높이만큼 고치기
    total += order * m
print(total)`,
    input(n) {
      return n + '\n' + tasksOf(n).join(' ') + '\n';
    },
    // list: 남은 L개를 min()으로 L번, remove()가 찾고 당기며 L번. 힙: 정리 N번 + 꺼낼 때마다 높이만큼.
    run(n) {
      let list = 0, ds = n;
      for (let left = n; left > 0; left -= 1) { list += 2 * left; ds += Math.max(1, Math.floor(Math.log2(left))); }
      const sorted = tasksOf(n).sort((a, b) => a - b);
      const answer = sorted.reduce((sum, value, index) => sum + BigInt(index + 1) * BigInt(value), 0n);
      return { list, ds, answer: String(answer) };
    },
  },
  {
    id: 'next-warmer',
    tool: 'stack',
    title: '다음에 더 따뜻한 날',
    situation: 'N일의 기온이 있어요. 날마다 "며칠 뒤에 처음으로 더 따뜻해지나?"를 구해 모두 더하면? (더 따뜻한 날이 없으면 0)',
    web: '웹에서는 주가·지표 차트에서 "다음 고점까지 며칠" 같은 표시나, 되돌리기(undo)처럼 가장 최근 것부터 처리할 때 이 모양이에요.',
    listName: '날마다 앞으로 훑기',
    dsName: '스택에 기다리게 하기',
    listWhy: '날마다 그다음 날부터 하나씩 비교해요. 기온이 계속 내려가다 마지막에 오르면, 거의 모든 날이 끝까지 훑어요.',
    dsWhy: '아직 답을 못 찾은 날을 스택에 쌓아 두고, 더 따뜻한 날이 오면 맨 위부터 꺼내 답을 정해요. 날마다 한 번 넣고 한 번 빼서 2N걸음 정도예요.',
    listCode: `n = int(input())
t = list(map(int, input().split()))
total = 0
for i in range(n):
    for j in range(i + 1, n):     # 다음 날부터 하나씩 비교
        if t[j] > t[i]:
            total += j - i
            break
print(total)`,
    dsCode: `n = int(input())
t = list(map(int, input().split()))
total = 0
waiting = []                      # 답을 기다리는 날의 번호
for j in range(n):
    while waiting and t[waiting[-1]] < t[j]:
        i = waiting.pop()         # 맨 위 날의 답이 정해짐
        total += j - i
    waiting.append(j)
print(total)`,
    input(n) {
      return n + '\n' + tempsOf(n).join(' ') + '\n';
    },
    // 비교(t[j] > t[i], t[top] < t[j]) 1번 = 1걸음.
    run(n) {
      const t = tempsOf(n);
      // 날마다 훑는 풀이는 이 입력에서 i번째 날이 끝까지(n-1-i번) 비교하고, 마지막 날에서 답을 찾는다.
      // 그대로 따라 하면 N=10만에서 수십억 번이라, 같은 값을 식으로 구한다(테스트가 작은 N에서 직접 센 값과 맞춰 본다).
      const list = n * (n - 1) / 2;
      let ds = 0, total = 0;
      const waiting = [];
      for (let j = 0; j < n; j += 1) {
        while (waiting.length) {
          ds += 1;
          if (t[waiting[waiting.length - 1]] < t[j]) total += j - waiting.pop(); else break;
        }
        waiting.push(j);
      }
      return { list, ds, answer: String(total) };
    },
  },
  {
    id: 'same-group',
    tool: 'union-find',
    title: '같은 그룹 합치기',
    situation: 'N명이 처음엔 모두 따로예요. "a와 b는 같은 그룹" 소식이 N개 들어오면, 마지막에 그룹은 몇 개일까요?',
    web: '웹에서는 같은 사람의 계정 합치기, 친구 무리 묶기, 서로 연결된 서버 묶음 찾기가 이 모양이에요.',
    listName: '이름표 list 고쳐 쓰기',
    dsName: '유니온 파인드',
    listWhy: '사람마다 그룹 이름표를 list에 적어 두면, 두 그룹을 합칠 때 N명의 이름표를 모두 확인해 바꿔야 해요.',
    dsWhy: '그룹마다 대표 한 명만 가리키게 하고, 합칠 때는 대표끼리만 이어요. 대표를 찾으며 지나간 사람은 대표를 바로 가리키게 고쳐서 점점 더 빨라져요.',
    listCode: `n = int(input())
group = list(range(n))            # 사람마다 그룹 이름표
for _ in range(n):
    a, b = map(int, input().split())
    ga, gb = group[a], group[b]
    if ga != gb:
        for i in range(n):        # 모든 사람의 이름표 확인
            if group[i] == gb:
                group[i] = ga
print(len(set(group)))`,
    dsCode: `n = int(input())
parent = list(range(n))
size = [1] * n
def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]   # 지나가며 대표에 가깝게
        x = parent[x]
    return x
groups = n
for _ in range(n):
    a, b = map(int, input().split())
    ra, rb = find(a), find(b)
    if ra != rb:
        if size[ra] < size[rb]:
            ra, rb = rb, ra
        parent[rb] = ra            # 대표끼리만 잇기
        size[ra] += size[rb]
        groups -= 1
print(groups)`,
    input(n) {
      return n + '\n' + pairsOf(n).map(([a, b]) => a + ' ' + b).join('\n') + '\n';
    },
    // list: 합칠 때마다 N명 확인. 유니온 파인드: find 1번 + 거슬러 올라간 칸 수.
    run(n) {
      // 이름표 풀이는 두 그룹이 실제로 합쳐질 때마다 N명을 확인한다. 합쳐지는 때는 유니온 파인드에서
      // 대표가 다를 때와 같으므로, 이름표를 직접 고쳐 쓰지 않고 N × (합쳐진 횟수)로 센다.
      const parent = Array.from({ length: n }, (_, i) => i), size = Array(n).fill(1);
      let list = 0, ds = 0, groups = n;
      const find = x => {
        ds += 1;
        while (parent[x] !== x) { ds += 1; parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
      };
      for (const [a, b] of pairsOf(n)) {
        let ra = find(a), rb = find(b);
        if (ra !== rb) {
          if (size[ra] < size[rb]) [ra, rb] = [rb, ra];
          parent[rb] = ra; size[ra] += size[rb]; groups -= 1; list += n;
        }
      }
      return { list: Math.max(list, 1), ds, answer: String(groups) };
    },
  },
  {
    id: 'range-sums',
    tool: 'prefix-sum',
    ask: 'ds',
    title: '구간 합 질문 N개',
    situation: '숫자 N개가 있고, "l번째부터 r번째까지의 합은?" 질문이 N개 들어와요. 모든 답을 더하면?',
    web: '웹에서는 대시보드의 기간별 합계(이번 달 매출, 지난 7일 방문자)를 여러 번 물을 때 이 모양이에요.',
    listName: '질문마다 다시 더하기',
    dsName: '누적 합',
    listWhy: 'sum(a[l:r+1])은 한 줄이지만 구간의 숫자를 하나씩 더해요. 구간이 길고 질문이 많으면 같은 덧셈을 수없이 반복해요.',
    dsWhy: '앞에서부터의 합을 한 번(N걸음) 만들어 두면, 질문마다 뺄셈 한 번으로 답해요.',
    listCode: `n = int(input())
a = list(map(int, input().split()))
total = 0
for _ in range(n):
    l, r = map(int, input().split())
    total += sum(a[l:r + 1])      # 구간을 하나씩 더하기
print(total)`,
    dsCode: `n = int(input())
a = list(map(int, input().split()))
prefix = [0] * (n + 1)
for i in range(n):                # 한 번만 미리 더해 두기
    prefix[i + 1] = prefix[i] + a[i]
total = 0
for _ in range(n):
    l, r = map(int, input().split())
    total += prefix[r + 1] - prefix[l]   # 뺄셈 한 번
print(total)`,
    input(n) {
      return n + '\n' + valuesOf(n).join(' ') + '\n' + rangesOf(n).map(([l, r]) => l + ' ' + r).join('\n') + '\n';
    },
    // list: 구간 길이만큼 더하기. 누적 합: 만들기 N걸음 + 질문마다 1걸음.
    run(n) {
      const a = valuesOf(n);
      const prefix = [0];
      for (const value of a) prefix.push(prefix[prefix.length - 1] + value);
      let list = 0, total = 0;
      for (const [l, r] of rangesOf(n)) { list += r - l + 1; total += prefix[r + 1] - prefix[l]; }
      return { list, ds: 2 * n, answer: String(total) };
    },
  },
];

// run(n)은 화면이 그릴 때마다 부르므로 결과를 기억해 둔다.
for (const race of RACES) {
  const compute = race.run, memo = new Map();
  race.run = n => {
    if (!memo.has(n)) memo.set(n, compute(n));
    return memo.get(n);
  };
}

export const raceById = id => RACES.find(race => race.id === id) ?? null;
export const racesFor = tool => RACES.filter(race => race.tool === tool);

// N을 10배로 늘리면 list 쪽 걸음은 몇 배가 될까? 예측 문제의 선택지와 정답.
// race.ask가 'ds'면 자료구조 쪽을 묻는다. 같은 답(100배)만 반복되지 않게 섞는다.
export function growthQuestion(race) {
  const side = race.ask === 'ds' ? 'ds' : 'list';
  const ratio = race.run(10000)[side] / race.run(1000)[side];
  const options = [
    { t: '거의 그대로 (1배쯤)', x: 1 },
    { t: '10배쯤', x: 10 },
    { t: '100배쯤', x: 100 },
  ];
  const nearest = options.reduce((best, item) => Math.abs(Math.log(item.x / ratio)) < Math.abs(Math.log(best.x / ratio)) ? item : best);
  const why = side === 'list'
    ? 'N이 10배가 되면 찾거나 옮길 대상도 10배, 그 일을 하는 횟수도 10배라서 곱하면 약 100배가 돼요.'
    : race.dsName + ' 쪽은 한 번에 드는 걸음이 거의 그대로라서, 일이 10배면 걸음도 10배쯤이에요. list 쪽은 그사이 약 100배가 돼요.';
  return {
    q: 'N을 1,000에서 10,000으로 10배 늘리면, ' + (side === 'list' ? race.listName : race.dsName) + ' 쪽 걸음 수는 몇 배가 될까요?',
    options: options.map(item => ({ ...item, ok: item === nearest })), ratio, why,
  };
}

// 실제로 재지 않고 걸음 수 비율로 시간을 어림한다. 이전 N의 실제 시간을 기준으로 삼는다.
export function estimateMs(measuredMs, measuredSteps, steps) {
  if (!measuredSteps) return null;
  return measuredMs * (steps / measuredSteps);
}

export const formatSteps = value => value.toLocaleString('ko-KR');

export function formatMs(ms) {
  if (ms == null) return '-';
  if (ms < 1) return '1ms 미만';
  if (ms < 1000) return Math.round(ms).toLocaleString('ko-KR') + 'ms';
  if (ms < 60000) return (ms / 1000).toFixed(1) + '초';
  return Math.round(ms / 60000).toLocaleString('ko-KR') + '분';
}

// 코테에서 1초에 할 수 있는 걸음을 대략 1억 번으로 본다.
const STEPS_PER_SECOND = 1e8;
export const RACE_FRAMES = 24;
export const RACE_COLOR = { list: '#f08a24', ds: '#2f6fed', done: '#00a862' };
const BAR_TOP = 7;

// 두 막대가 같은 속도(1프레임에 같은 걸음 수)로 자란다. 다 자란 쪽은 제 색을 그대로 두고 이름표에 "끝"을 붙인다.
// (끝난 막대를 초록으로 바꾸면 둘 다 끝났을 때 어느 쪽이 list인지 색으로 알 수 없어서다.)
// 막대 앞에는 풀이 이름표를 세워 카메라가 돌아가도 어느 쪽인지 바로 읽히게 한다.
export function raceFrame(counts, frame, names = { list: 'list', ds: '자료구조' }) {
  const most = Math.max(counts.list, counts.ds, 1);
  const done = Math.min(1, frame / RACE_FRAMES) * most;
  const bar = (id, x, total) => {
    const now = Math.min(total, done);
    const finished = now >= total;
    return [
      { id, bar: true, x, h: Math.max(.15, BAR_TOP * now / most), done: finished,
        val: (finished ? '끝 · ' : '') + formatSteps(Math.round(now)) + '걸음', color: RACE_COLOR[id] },
      { id: id + ':name', free: true, tag: names[id], x, y: .35, z: 1.3 },
    ];
  };
  return { items: [...bar('list', -1.6, counts.list), ...bar('ds', 1.6, counts.ds)], meta: { focus: null, act: frame >= RACE_FRAMES ? 'idle' : 'read', plain: true } };
}

// 1초 제한으로 보면 어떨까? 실제로 잰 시간이 있으면 그것으로, 없으면 걸음 수(1초 ≈ 1억 걸음)로 어림한다.
export function verdict(steps, ms = null) {
  const seconds = ms === null ? steps / STEPS_PER_SECOND : ms / 1000;
  const how = ms === null ? '걸음 어림' : '시간 기준';
  if (seconds < .1) return '여유 있게 통과 (' + how + ')';
  if (seconds <= 1) return '아슬아슬 (' + how + ')';
  return '시간 초과 (' + how + ' 약 ' + (seconds < 60 ? seconds.toFixed(seconds < 10 ? 1 : 0) + '초' : Math.round(seconds / 60) + '분') + ')';
}

