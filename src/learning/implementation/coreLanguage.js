import { useState } from 'react';
import { readLanguage, writeLanguage } from '../language.js';

export const coreLanguages = { java: 'Java', py: 'Python' };

// 핵심 코드의 언어. 문제 화면과 같은 선택을 읽고 쓴다.
export function useCoreLanguage() {
  const [lang, setLang] = useState(readLanguage);
  function choose(next) {
    setLang(next);
    writeLanguage(next);
  }
  return [lang, choose];
}
