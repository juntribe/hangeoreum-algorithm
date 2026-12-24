// 시간 복잡도 단원 기록. 마친 탭 id만 브라우저에 저장한다. 걸음 세기는 끝까지 넘겨 보면, 나머지는 퀴즈를 모두 맞히면 마친 것이다.
import { LESSON_TABS } from './complexity.js';

const KEY = 'hg-complexity-v1';

export function readComplexity() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(saved) ? LESSON_TABS.map(tab => tab.id).filter(id => saved.includes(id)) : [];
  } catch {
    return [];
  }
}

export function writeComplexity(done) {
  try { localStorage.setItem(KEY, JSON.stringify(done)); } catch { /* Storage may be unavailable. */ }
}

export const complexityDone = done => LESSON_TABS.every(tab => done.includes(tab.id));
export const nextComplexityTab = done => LESSON_TABS.find(tab => !done.includes(tab.id)) ?? null;
