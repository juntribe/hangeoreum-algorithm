import { ask, items, table } from './story.js';

// requests: [{ at: 도착 시각, work: 걸리는 시간 }], servers: 서버 수.
// policy: 'round' 차례대로, 'least' 맡은 일이 가장 적은 곳. down: 이 시각부터 멈춘 서버. check: 상태를 확인해 멈춘 서버를 뺀다.
export function simulateTraffic({ requests, servers, policy = 'round', down = null, check = false }) {
  const queues = Array.from({ length: servers }, () => []);
  let turn = 0, done = 0, failed = 0, longest = 0;
  const steps = [];
  for (let time = 0; time === 0 || done + failed < requests.length; time += 1) {
    const isDown = index => down !== null && down.server === index && time >= down.at;
    // 지난 1초 동안 서버마다 맨 앞의 일을 처리한다.
    if (time > 0) queues.forEach((queue, index) => {
      if (isDown(index) || !queue.length) return;
      queue[0].left -= 1;
      if (queue[0].left === 0) { longest = Math.max(longest, time - queue[0].at); queue.shift(); done += 1; }
    });
    queues.forEach((queue, index) => { if (isDown(index)) failed += queue.splice(0).length; });
    const placed = [];
    requests.forEach((request, id) => {
      if (request.at !== time) return;
      const open = queues.map((_, index) => index).filter(index => !(check && isDown(index)));
      let target;
      if (policy === 'least') target = open.reduce((best, index) => queues[index].length < queues[best].length ? index : best);
      else { while (!open.includes(turn % servers)) turn += 1; target = turn % servers; turn += 1; }
      placed.push({ id: id + 1, target, lost: isDown(target) });
      if (isDown(target)) failed += 1;
      else queues[target].push({ id: id + 1, at: time, work: request.work, left: request.work });
    });
    steps.push({ time, placed, done, failed, longest, queues: queues.map(queue => queue.map(item => ({ ...item }))), down: queues.map((_, index) => isDown(index)) });
  }
  return steps;
}

const letter = index => 'ABC'[index];

function frames(options, { question, start, result }) {
  const steps = simulateTraffic(options);
  const panels = step => [
    ...Array.from({ length: options.servers }, (_, index) => {
      const queue = step?.queues[index] ?? [], down = step?.down[index];
      return items(`서버 ${letter(index)}`, queue.map(item => ({
        text: `${item.id}번 · ${item.left}초 남음`, state: step.placed.some(placed => placed.id === item.id) ? 'now' : undefined,
      })), down ? '멈춤' : `맡은 일 ${queue.length}개`, down ? '응답 없음' : '쉬는 중');
    }),
    table('지금까지', ['끝난 요청', '실패', '가장 오래 걸린 요청'], [{ cells: [`${step?.done ?? 0} / ${options.requests.length}`, step?.failed ?? 0, `${step?.longest ?? 0}초`], state: step?.failed ? 'bad' : undefined }]),
  ];
  const list = [{ say: start, panels: panels(null) }, ...steps.map(step => {
    const parts = [`${step.time}초.`];
    if (step.placed.length) parts.push(step.placed.map(({ id, target, lost }) => `${id}번은 서버 ${letter(target)}${lost ? '(멈춤, 실패)' : ''}`).join(', ') + '에 보냈어요.');
    else parts.push('새 요청이 없어요. 남은 일을 처리해요.');
    if (options.down?.at === step.time) parts.unshift(`서버 ${letter(options.down.server)}가 멈췄어요.`);
    return { say: parts.join(' '), panels: panels(step) };
  })];
  const last = steps.at(-1);
  if (question) list[question.at].question = question.make(steps);
  list.at(-1).result = result(last);
  return list;
}

export const burst = Array.from({ length: 12 }, (_, i) => ({ at: Math.floor(i / 3), work: 1 }));
export const mixed = Array.from({ length: 8 }, (_, i) => ({ at: i, work: i % 2 ? 1 : 4 }));
const steady = Array.from({ length: 9 }, (_, i) => ({ at: Math.floor(i / 3), work: 1 }));

function scaleStory(count) {
  const servers = Number(count);
  return frames({ requests: burst, servers }, {
    start: `1초에 3개씩, 4초 동안 요청이 몰려와요. 서버 한 대는 1초에 1개를 처리해요. 지금 서버는 ${servers}대예요.`,
    question: { at: 1, make: () => ask('요청이 계속 이렇게 오면 대기 줄은 어떻게 될까요?', ['계속 길어진다', '더 길어지지 않는다'], servers < 3 ? '계속 길어진다' : '더 길어지지 않는다',
      servers < 3 ? `1초에 3개가 오는데 ${servers}개만 처리해요. 남는 만큼 줄이 길어져요.` : '1초에 3개가 오고 3개를 처리해요. 들어오는 만큼 빠져나가요.', '1초에 들어오는 수와 처리하는 수를 비교해 보세요.') },
    result: last => `모두 끝나는 데 ${last.time}초, 가장 오래 걸린 요청은 ${last.longest}초예요. ${servers < 3 ? '서버를 늘려 다시 실행해 보세요.' : '비슷한 서버를 여러 대로 늘리는 것을 스케일 아웃이라고 해요.'}`,
  });
}

function policyStory(policy) {
  return frames({ requests: mixed, servers: 2, policy }, {
    start: '4초짜리 무거운 요청과 1초짜리 가벼운 요청이 번갈아 와요. 로드 밸런서가 서버 두 대에 나눠 줘요.',
    question: { at: 2, make: steps => {
      const target = steps[2].placed[0].target;
      return ask('다음은 4초짜리 3번 요청이에요. 어느 서버로 갈까요?', ['서버 A', '서버 B'], '서버 ' + letter(target),
        policy === 'round' ? '차례대로 나누면 A, B 다음은 다시 A예요. A가 바쁜지는 보지 않아요.' : '2번 요청은 곧 끝나서 B가 비어요. 맡은 일이 적은 B로 보내요.',
        policy === 'round' ? '1번은 A, 2번은 B로 갔어요.' : '1초 뒤에 각 서버에 남는 일이 몇 개일까요?');
    } },
    result: last => `모두 끝나는 데 ${last.time}초, 가장 오래 걸린 요청은 ${last.longest}초예요. ${policy === 'round' ? '무거운 요청이 모두 A로 몰렸어요. "맡은 일이 적은 곳"으로 바꿔 보세요.' : '지금 바쁜 정도를 보고 나누니 일이 덜 쏠려요.'}`,
  });
}

function failureStory(variant) {
  const check = variant === 'on';
  return frames({ requests: steady, servers: 3, down: { server: 1, at: 1 }, check }, {
    start: '서버 세 대가 요청을 나눠 받고 있어요. 1초 뒤에 서버 B가 멈춰요.',
    question: { at: 1, make: () => ask('서버 B가 멈춘 뒤에도 B로 요청을 보낼까요?', ['보낸다', '보내지 않는다'], check ? '보내지 않는다' : '보낸다',
      check ? '로드 밸런서가 서버의 상태를 확인하고 응답 없는 B를 빼요.' : '로드 밸런서가 B가 멈춘 것을 모르니 차례가 오면 그대로 보내요.', '로드 밸런서가 서버의 상태를 확인하고 있나요?') },
    result: last => check ? `B가 이미 맡고 있던 ${last.failed}개만 실패하고, 그 뒤의 요청은 모두 끝났어요. 남은 서버가 더 바빠지니 여유 있게 준비해야 해요.`
      : `요청 ${last.failed}개가 실패했어요. 상태 확인(헬스 체크)을 켜고 다시 실행해 보세요.`,
  });
}

export const loadBalancing = {
  id: 'load-balancing',
  label: '트래픽 분산',
  situation: '이벤트가 열려 요청이 한꺼번에 몰려요. 서버를 몇 대로, 어떤 규칙으로 나눠야 덜 기다릴까요?',
  pick: '상황',
  examples: [
    { id: 'scale', label: '요청이 몰릴 때', variantLabel: '서버 수', variants: ['1', '2', '3'].map(id => ({ id, label: id + '대' })), build: scaleStory },
    { id: 'policy', label: '나누는 규칙 고르기', variantLabel: '규칙', variants: [{ id: 'round', label: '차례대로 (라운드 로빈)' }, { id: 'least', label: '맡은 일이 적은 곳' }], build: policyStory },
    { id: 'failure', label: '서버 하나가 멈출 때', variantLabel: '상태 확인', variants: [{ id: 'off', label: '끄기' }, { id: 'on', label: '켜기' }], build: failureStory },
  ],
  notes: ['서버 한 대가 한 번에 하나씩 처리하는 단순한 모형이에요. 상태 확인도 바로 알아차린다고 정했어요. 실제로는 몇 초 간격으로 확인해서 그사이 몇 개는 실패할 수 있어요.'],
  links: [{ cs: 'login', label: '로그인 유지 실험하기' }, { cs: 'http-cache', label: 'HTTP 캐시로 요청 줄이기' }, { cs: 'cpu-scheduling', label: 'CPU 스케줄링 실험하기' }],
};
