const KEY = 'hg-progress-v1';
const modes = new Set(['think', 'code', 'guide']);

export function readProgress(problems) {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {};
    const records = {};
    for (const { id } of problems) {
      const record = saved.records?.[id];
      const priorDraft = ['hg-code2-' + id, 'hg-code2-' + id + '-java', 'hg-pseudo-' + id]
        .some(key => Boolean(localStorage.getItem(key)?.trim()));
      if (record?.status === 'solved') records[id] = { status: 'solved' };
      else if (record?.status === 'working' || priorDraft) records[id] = { status: 'working' };
      if (modes.has(record?.mode)) records[id] = { ...records[id], mode: record.mode };
    }
    return { records, lastId: problems.some(p => p.id === saved.lastId) ? saved.lastId : null };
  } catch {
    return { records: {}, lastId: null };
  }
}

export function writeProgress(progress) {
  try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch { /* Storage may be unavailable. */ }
}

export function recordProgress(progress, id, mode, event) {
  const previous = progress.records[id] ?? {};
  const status = previous.status === 'solved' || event === 'solved'
    ? 'solved'
    : event === 'working' ? 'working' : previous.status;
  const rememberedMode = mode ?? previous.mode;
  if (progress.lastId === id && previous.mode === rememberedMode && previous.status === status) return progress;
  return {
    lastId: id,
    records: { ...progress.records, [id]: { mode: rememberedMode, status } },
  };
}

export const progressLabels = {
  untouched: '시작 전',
  working: '풀이 중',
  solved: '채점 통과',
};
