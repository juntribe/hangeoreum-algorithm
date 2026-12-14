import loaderURL from 'pyodide/pyodide.mjs?url';
import asmURL from 'pyodide/pyodide.asm.js?url';
import wasmURL from 'pyodide/pyodide.asm.wasm?url';
import lockFileURL from 'pyodide/pyodide-lock.json?url';
import stdLibURL from 'pyodide/python_stdlib.zip?url';
import harness from './harness.py?raw';

let engine;

export function loadPython() {
  engine ??= initializePython().catch(error => {
    engine = undefined;
    throw error;
  });
  return engine;
}

async function initializePython() {
  // Pyodide loads the JavaScript and WASM files by name from the same directory.
  const indexURL = new URL('.', new URL(asmURL, document.baseURI));
  if (new URL('pyodide.asm.wasm', indexURL).href !== new URL(wasmURL, document.baseURI).href) {
    throw new Error('Pyodide runtime assets must share a directory');
  }
  const { loadPyodide } = await import(/* @vite-ignore */ new URL(loaderURL, document.baseURI).href);
  const python = await loadPyodide({
    indexURL: indexURL.href,
    lockFileURL: new URL(lockFileURL, document.baseURI).href,
    stdLibURL: new URL(stdLibURL, document.baseURI).href,
  });
  python.runPython(harness);
  return python.globals.get('run');
}
