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
