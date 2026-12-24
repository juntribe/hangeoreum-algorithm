import { useState } from 'react';

export const coreLanguages = { java: 'Java', py: 'Python' };
const storageKey = 'hg-core-lang';

function savedLanguage() {
  try { return localStorage.getItem(storageKey) === 'py' ? 'py' : 'java'; } catch { return 'java'; }
}

// 핵심 코드의 언어. 구현 과정과 실험실이 같은 선택을 기억한다.
export function useCoreLanguage() {
  const [lang, setLang] = useState(savedLanguage);
  function choose(next) {
    setLang(next);
    try { localStorage.setItem(storageKey, next); } catch { /* Storage may be unavailable. */ }
  }
  return [lang, choose];
}
