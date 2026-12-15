// 0단계 진행 기록. 푼 문제 id 목록만 브라우저에 저장한다 (기존 문제 진행 기록과 따로).
import { STEP0 } from './problems.js';

const KEY = 'hg-step0-v1';

export function readSolved() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {};
    return Array.isArray(saved.solved) ? saved.solved.filter(id => STEP0.some(problem => problem.id === id)) : [];
  } catch {
    return [];
  }
}

export function writeSolved(solved) {
  try { localStorage.setItem(KEY, JSON.stringify({ solved })); } catch { /* Storage may be unavailable. */ }
}

// 앞 문제를 풀면 다음 문제가 열린다. '익숙해요' 수준은 처음부터 모두 열려 있다.
export function isOpen(index, solved, level) {
  if (level === 'familiar' || index === 0) return true;
  return solved.includes(STEP0[index - 1]?.id);
}

// 처음 열 문제: 아직 안 푼 문제 중 열린 첫 문제, 모두 풀었으면 마지막 문제.
export function nextProblemIndex(solved, level) {
  const index = STEP0.findIndex((problem, i) => !solved.includes(problem.id) && isOpen(i, solved, level));
  return index < 0 ? STEP0.length - 1 : index;
}

export const step0Done = solved => STEP0.every(problem => solved.includes(problem.id));
