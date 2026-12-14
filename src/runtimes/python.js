import loaderURL from 'pyodide/pyodide.mjs?url';
import asmURL from 'pyodide/pyodide.asm.js?url';
import wasmURL from 'pyodide/pyodide.asm.wasm?url';
import lockFileURL from 'pyodide/pyodide-lock.json?url';
import stdLibURL from 'pyodide/python_stdlib.zip?url';

export function pythonAssets() {
  const resolve = path => new URL(path, document.baseURI).href;
  const indexURL = new URL('.', resolve(asmURL));
  if (new URL('pyodide.asm.wasm', indexURL).href !== resolve(wasmURL)) {
    throw new Error('Pyodide runtime assets must share a directory');
  }
  return {
    loaderURL: resolve(loaderURL),
    indexURL: indexURL.href,
    lockFileURL: resolve(lockFileURL),
    stdLibURL: resolve(stdLibURL),
  };
}
