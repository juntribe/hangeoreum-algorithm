import assert from 'node:assert/strict';
import test from 'node:test';
import { readLanguage, writeLanguage } from '../src/learning/language.js';

function withStorage(saved, run) {
  const data = new Map(Object.entries(saved));
  globalThis.localStorage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  try { run(); } finally { delete globalThis.localStorage; }
}

test('고른 적이 없으면 Java, 고르면 모든 화면이 같은 값을 읽는다', () => {
  withStorage({}, () => {
    assert.equal(readLanguage(), 'java');
    writeLanguage('py');
    assert.equal(readLanguage(), 'py');
  });
});

test('배우기 화면에서 따로 고른 예전 선택은 문제 화면 선택이 없을 때만 쓴다', () => {
  withStorage({ 'hg-core-lang': 'py' }, () => assert.equal(readLanguage(), 'py'));
  withStorage({ 'hg-core-lang': 'py', 'hg-lang': 'java' }, () => assert.equal(readLanguage(), 'java'));
});
