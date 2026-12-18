export const schedulingExamples = [
  {
    id: 'short-behind-long',
    title: '긴 작업 뒤에 짧은 작업',
    jobs: [
      { id: 'A', arrival: 0, duration: 6 },
      { id: 'B', arrival: 1, duration: 2 },
      { id: 'C', arrival: 2, duration: 1 },
    ],
  },
  {
    id: 'idle-then-arrive',
    title: 'CPU가 비어 있다가 작업 도착',
    jobs: [
      { id: 'A', arrival: 1, duration: 4 },
      { id: 'B', arrival: 3, duration: 2 },
      { id: 'C', arrival: 4, duration: 1 },
    ],
  },
];

export const schedulingProblemId = 'ride-queue';

export function simulateScheduling(jobs, quantum = Infinity) {
  const processes = jobs.map(job => ({
    ...job, remaining: job.duration, firstStart: null, finish: null,
  }));
  const pending = processes.slice().sort((first, second) => first.arrival - second.arrival);
  const queue = [];
  const intervals = [];
  const frames = [];
  let time = 0;
  let running = null;
  let slice = 0;
  let message = '시각 0에서 시작합니다.';

  function admitArrivals() {
    while (pending[0]?.arrival === time) queue.push(pending.shift());
  }

  admitArrivals();
  while (true) {
    frames.push({
      running: running?.id ?? null,
      ready: queue.map(job => ({ id: job.id, remaining: job.remaining })),
      message,
    });
    running ??= queue.shift() ?? null;
    if (!running && !pending.length) break;

    const from = time;
    time += 1;
    if (!running) {
      intervals.push(null);
      message = `${from}~${time}에 도착을 기다렸습니다.`;
      admitArrivals();
      continue;
    }

    intervals.push(running.id);
    running.firstStart ??= from;
    running.remaining -= 1;
    slice += 1;
    message = `${from}~${time}에 작업 ${running.id}를 실행했습니다.`;

    // 새로 도착한 작업을 먼저 받고, 실행 시간을 다 쓴 작업을 그 뒤에 넣는다.
    admitArrivals();
    if (running.remaining === 0) {
      running.finish = time;
      message += ` 작업 ${running.id}가 끝났습니다.`;
      running = null;
      slice = 0;
    } else if (slice === quantum) {
      queue.push(running);
      message += ` 작업 ${running.id}는 준비 큐의 맨 뒤로 돌아갑니다.`;
      running = null;
      slice = 0;
    }
  }

  return { frames, intervals, processes };
}

export function schedulingQuestion(result) {
  const time = result.frames.findIndex(frame => frame.running === null && frame.ready.length > 1);
  if (time < 0) return null;
  const { ready } = result.frames[time];
  return {
    time,
    options: result.processes.filter(job => ready.some(item => item.id === job.id)).map(job => job.id),
    answer: ready[0].id,
  };
}
