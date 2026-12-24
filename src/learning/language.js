// 코드 언어. 문제 화면(②·③), 실험실, 구현 과정, 시간 복잡도가 같은 선택을 쓴다. 고른 적이 없으면 Java다.
const KEY = 'hg-lang';
const OLD_KEY = 'hg-core-lang'; // 배우기 화면이 따로 기억하던 예전 선택

export function readLanguage() {
  try {
    return (localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY)) === 'py' ? 'py' : 'java';
  } catch {
    return 'java';
  }
}

export function writeLanguage(lang) {
  try { localStorage.setItem(KEY, lang); } catch { /* Storage may be unavailable. */ }
}
