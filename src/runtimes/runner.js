import { pythonAssets } from './python.js';

const PREPARE_TIMEOUT = 45000;
const RUN_TIMEOUT = 12000;
const TIME_TIMEOUT = 15000;

export function createRunner() {
  let worker;
  let nextId = 0;
  const pending = new Map();

  function reset(error) {
    worker?.terminate();
    worker = undefined;
    for (const request of pending.values()) {
      clearTimeout(request.timer);
      request.reject(error);
    }
    pending.clear();
  }

  function getWorker() {
    if (worker) return worker;
    const instance = new Worker(new URL('./execution.worker.js', import.meta.url), { type: 'module' });
    worker = instance;
    instance.addEventListener('message', ({ data: { id, value, error } }) => {
      const request = pending.get(id);
      if (worker !== instance || !request) return;
      pending.delete(id);
      clearTimeout(request.timer);
      if (error) request.reject(new Error(error));
      else request.resolve(value);
    });
    instance.addEventListener('error', event => {
      if (worker !== instance) return;
      event.preventDefault();
      reset(new Error(event.message || '실행기를 열지 못했어요.'));
    });
    return instance;
  }

  async function send(message, timeout) {
    const payload = message.lang === 'py' ? { ...message, assets: pythonAssets() } : message;
    const target = getWorker();
    const id = ++nextId;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reset(new DOMException('실행 시간이 초과됐어요.', 'TimeoutError')), timeout);
      pending.set(id, { timer, resolve, reject });
      try {
        target.postMessage({ id, ...payload });
      } catch (error) {
        reset(error);
      }
    });
  }

  return {
    preparePython: () => send({ type: 'prepare', lang: 'py' }, PREPARE_TIMEOUT),
    run: request => send({ type: 'run', ...request }, RUN_TIMEOUT),
    time: request => send({ type: 'time', lang: 'py', ...request }, TIME_TIMEOUT),
    cancel: () => reset(new DOMException('실행을 중지했어요.', 'AbortError')),
  };
}
