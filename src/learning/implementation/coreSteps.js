// 단계 데이터를 보고 핵심 코드에서 강조할 줄의 이름을 고른다. now = 이번 단계, before = 바로 전.
// waiting(예측 퀴즈를 아직 못 맞힘)일 때는 다음에 실행할 줄을 강조하지 않는다. 답이 드러나기 때문이다.

export function dynamicArrayLines(step, predicting) {
  if (!step.values.length) return { now: [] };
  const added = step.copied ? ['check', 'grow', 'put'] : ['check', 'put'];
  return predicting ? { now: ['check'], before: ['put'] } : { now: added };
}

const queueLines = { full: ['full'], added: ['add'], empty: ['empty'], removed: ['take'] };
export const circularQueueLines = step => ({ now: queueLines[step.result?.kind] ?? [] });

export function mergeSortLines(step) {
  if (step.kind === 'take') return { now: ['compare'], before: step.picked ? [step.picked.side] : [] };
  return { now: [{ base: 'base', split: 'split', merged: 'copy' }[step.kind]] };
}

export function quickSortLines(step, previous) {
  if (step.kind === 'done') return { now: [] };
  if (step.kind === 'partitioned') return { now: ['fix', 'recurse'] };
  const moved = previous?.kind === 'compare' && step.boundary > previous.boundary;
  return { now: ['compare'], before: moved ? ['move'] : [] };
}

// 힙 단계는 실험실 기록을 함께 쓴다. row의 첫 칸이 그 단계에서 한 일이다.
const heapActions = {
  '맨 끝에 넣기': ['put'], '부모와 비교': ['pick', 'compare'], '자리 바꾸기': ['swap'], 끝: ['loop'],
  '맨 위 꺼내기': ['top'], '맨 끝을 맨 위로': ['last'], '자식 비교': ['pick', 'compare'],
};
export function heapLines(step, waiting) {
  if (step.finished) return { now: ['return'] };
  if (waiting) return { now: ['pick'] };
  if (step.row?.[0] === '자식 비교' && !step.comparison) return { now: ['loop'] };
  return { now: heapActions[step.row?.[0]] ?? [] };
}

export function bstLines(step, op, waiting) {
  if (step.kind === 'compare') {
    if (step.direction === 'match') return { now: ['match'] };
    return { now: waiting || op === 'remove' ? [op === 'remove' ? step.direction : 'compare'] : ['compare', step.direction] };
  }
  if (step.kind === 'choose-successor') return { now: ['start'] };
  if (step.kind === 'successor') return { now: ['walk'] };
  if (op === 'find') return { now: [step.found ? 'match' : 'empty'] };
  if (op === 'insert') return { now: step.found ? ['return'] : ['empty'], before: step.found ? [] : ['return'] };
  return { now: step.found ? ['replace', 'return'] : ['empty'] };
}

export function hashTableLines(step, op) {
  if (step.kind === 'bucket') return { now: ['bucket'] };
  if (step.kind === 'compare') return { now: step.found ? ['compare'] : ['compare', 'next'] };
  if (step.kind === 'relink') return { now: [step.from === null ? 'head' : 'link'] };
  if (!step.found) return { now: ['miss'] };
  return { now: [op === 'remove' ? 'found' : 'compare'] };
}
