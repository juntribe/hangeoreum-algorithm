import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

// 전역 CSS에 "클래스 하나만" 쓴 규칙(.hl 등)이 요소를 숨기거나 떼어 내면(display:none, position:absolute),
// 같은 이름을 상태 표시로 쓴 컴포넌트의 칸이 마우스를 올릴 때 사라진다.
// (실제로 있었던 일: 배열 칸에 'hl' 클래스를 붙였더니 코드 편집기의 줄 강조 규칙 .hl{display:none}이 걸려 칸이 사라졌다.)
const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
// lab-·race- 로 시작하는 이름은 이 화면 전용이라 일부러 위치를 잡은 것이므로 제외한다.
const hiding = new Set();
for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  if (!/display:\s*none|position:\s*absolute/.test(body)) continue;
  for (const selector of selectors.split(',').map(item => item.trim())) if (/^\.[\w-]+$/.test(selector)) if (!/^\.(lab|race)/.test(selector)) hiding.add(selector.slice(1));
}

const classesIn = file => {
  const source = readFileSync(new URL(file, import.meta.url), 'utf8');
  const used = new Set();
  for (const [, braces, quoted] of source.matchAll(/className=(?:\{([^}]*)\}|"([^"]*)")/g)) {
    for (const [, a, b] of (braces ?? '').matchAll(/'([^']*)'|"([^"]*)"/g)) for (const word of (a ?? b ?? '').split(/\s+/)) if (word) used.add(word);
    for (const word of (quoted ?? '').split(/\s+/)) if (word) used.add(word);
  }
  return used;
};

test('전역 CSS가 숨기는 이름(.hl 등)을 실험실·왜 쓸까 화면이 상태 클래스로 쓰지 않는다', () => {
  assert.ok(hiding.has('hl'), '이 검사가 .hl 규칙을 찾아야 한다');
  for (const file of ['../src/learning/lab/DataLab.jsx', '../src/learning/why/WhyPage.jsx']) {
    const clash = [...classesIn(file)].filter(name => hiding.has(name));
    assert.deepEqual(clash, [], `${file}이(가) 전역에서 숨겨지는 클래스를 쓴다: ${clash.join(', ')}`);
  }
});
