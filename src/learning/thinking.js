import { toolLabel } from './judgments.js';

export function readThinkingNote(id, field) {
  try {
    return localStorage.getItem('hg-strategy-' + field + '-' + id) ?? '';
  } catch {
    return '';
  }
}

export function writeThinkingNote(id, field, text) {
  try {
    localStorage.setItem('hg-strategy-' + field + '-' + id, text);
    return true;
  } catch {
    return false;
  }
}

export const emptyJudgment = { conditions: '', naive: '', cost: '', tool: '', reason: '', dropped: '', droppedWhy: '' };

export function readJudgment(problemId) {
  try {
    const saved = JSON.parse(readThinkingNote(problemId, 'judgment') || 'null');
    return saved && typeof saved === 'object' ? { ...emptyJudgment, ...saved } : null;
  } catch {
    return null;
  }
}

export function summarizeJudgment(judgment) {
  return [
    judgment.conditions && '조건: ' + judgment.conditions,
    judgment.tool && '도구: ' + toolLabel(judgment.tool) + (judgment.reason ? ' (' + judgment.reason + ')' : ''),
  ].filter(Boolean).join(' · ') || '판단을 적었어요.';
}

