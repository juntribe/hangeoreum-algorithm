import { runJava } from './java.js';
import { gradeSubmission } from './judge.js';
import harness from './harness.py?raw';

let python;

function preparePython({ loaderURL, ...options }) {
  python ??= (async () => {
    const { loadPyodide } = await import(/* @vite-ignore */ loaderURL);
    const engine = await loadPyodide(options);
    engine.runPython(harness);
    const run = engine.globals.get('run');
    return { run: (source, input) => JSON.parse(run(source, input)) };
  })().catch(error => {
    python = undefined;
    throw error;
  });
  return python;
}

self.addEventListener('message', async ({ data }) => {
  const { id, type, lang, assets, source, input, cases } = data;
  try {
    const run = lang === 'py' ? (await preparePython(assets)).run : runJava;
    self.postMessage({ id, value: type === 'run' ? gradeSubmission(run, source, input, cases) : null });
  } catch (error) {
    self.postMessage({ id, error: error instanceof Error ? error.message : String(error) });
  }
});
