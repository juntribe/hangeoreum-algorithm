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
];

export const raceById = id => RACES.find(race => race.id === id) ?? null;
export const racesFor = tool => RACES.filter(race => race.tool === tool);

// N을 10배로 늘리면 list 쪽 걸음은 몇 배가 될까? 예측 문제의 선택지와 정답.
export function growthQuestion(race) {
  const small = race.run(1000).list, big = race.run(10000).list;
  const ratio = big / small;
  const options = [
    { t: '거의 그대로 (1배쯤)', x: 1 },
    { t: '10배쯤', x: 10 },
    { t: '100배쯤', x: 100 },
  ];
  const nearest = options.reduce((best, item) => Math.abs(Math.log(item.x / ratio)) < Math.abs(Math.log(best.x / ratio)) ? item : best);
  return { q: 'N을 1,000에서 10,000으로 10배 늘리면, ' + race.listName + ' 쪽 걸음 수는 몇 배가 될까요?', options: options.map(item => ({ ...item, ok: item === nearest })), ratio };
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

// 두 막대가 같은 속도(1프레임에 같은 걸음 수)로 자란다. 먼저 끝난 쪽은 초록으로 바뀐다.
export function raceFrame(counts, frame) {
  const most = Math.max(counts.list, counts.ds, 1);
  const done = Math.min(1, frame / RACE_FRAMES) * most;
  const bar = (id, x, total) => {
    const now = Math.min(total, done);
    return {
      id, bar: true, x, h: Math.max(.15, BAR_TOP * now / most),
      val: formatSteps(Math.round(now)) + '걸음', color: now >= total ? RACE_COLOR.done : RACE_COLOR[id],
    };
  };
  return { items: [bar('list', -1.6, counts.list), bar('ds', 1.6, counts.ds)], meta: { focus: null, act: frame >= RACE_FRAMES ? 'idle' : 'read' } };
}

// 1초 제한으로 보면 어떨까? 실제로 잰 시간이 있으면 그것으로, 없으면 걸음 수(1초 ≈ 1억 걸음)로 어림한다.
export function verdict(steps, ms = null) {
  const seconds = ms === null ? steps / STEPS_PER_SECOND : ms / 1000;
  const how = ms === null ? '걸음 어림' : '시간 기준';
  if (seconds < .1) return '여유 있게 통과 (' + how + ')';
  if (seconds <= 1) return '아슬아슬 (' + how + ')';
  return '시간 초과 (' + how + ' 약 ' + (seconds < 60 ? seconds.toFixed(seconds < 10 ? 1 : 0) + '초' : Math.round(seconds / 60) + '분') + ')';
}

