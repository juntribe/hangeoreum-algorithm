import { runJava } from './java.js';
import { gradeSubmission } from './judge.js';
import harness from './harness.py?raw';

let python;

function preparePython({ loaderURL, ...options }) {
  python ??= (async () => {
    const { loadPyodide } = await import(/* @vite-ignore */ loaderURL);
    const engine = await loadPyodide(options);
    engine.runPython(harness);
    const run = engine.globals.get('run'), timed = engine.globals.get('timed');
    return {
      run: (source, input) => JSON.parse(run(source, input)),
      timed: (source, input) => JSON.parse(timed(source, input)),
    };
  })().catch(error => {
    python = undefined;
    throw error;
  });
  return python;
}

self.addEventListener('message', async ({ data }) => {
  const { id, type, lang, assets, source, input, cases } = data;
  try {
    if (type === 'time') {
      // 경주: 파이썬 코드를 단계 기록 없이 실행해 시간만 잰다.
      const engine = await preparePython(assets);
      self.postMessage({ id, value: engine.timed(source, input) });
      return;
    }
    const run = lang === 'py' ? (await preparePython(assets)).run : runJava;
    self.postMessage({ id, value: type === 'run' ? gradeSubmission(run, source, input, cases) : null });
  } catch (error) {
    self.postMessage({ id, error: error instanceof Error ? error.message : String(error) });
  }
});
