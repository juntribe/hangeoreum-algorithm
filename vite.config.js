import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: { groups: [{ name: "problems", test: /[/\\]src[/\\]problems\.js$/ }] },
        assetFileNames: asset => {
          const runtimeFile = asset.names.find(name => /^pyodide\.asm\.(?:js|wasm)$/.test(name));
          return runtimeFile ? 'assets/pyodide/' + runtimeFile : 'assets/[name]-[hash][extname]';
        },
      },
    },
  },
});
