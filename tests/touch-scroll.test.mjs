import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { keepPageScroll } from '../src/visualization/touch.js';

function touch(type, count) {
  const event = new Event(type, { cancelable: true });
  Object.defineProperty(event, 'touches', { value: Array(count).fill({}) });
  return event;
}

test('한 손가락 터치는 스크롤로 남기고 두 손가락만 3D 조작에 넘긴다', () => {
  const canvas = new EventTarget();
  keepPageScroll(canvas);
  // OrbitControls처럼 나중에 등록되어 스크롤을 막는 쪽
  for (const type of ['touchstart', 'touchmove']) canvas.addEventListener(type, event => event.preventDefault(), { passive: false });
  for (const type of ['touchstart', 'touchmove']) {
    const one = touch(type, 1), two = touch(type, 2);
    canvas.dispatchEvent(one);
    canvas.dispatchEvent(two);
    assert.equal(one.defaultPrevented, false, `${type}: 한 손가락은 막히지 않아야 한다`);
    assert.equal(two.defaultPrevented, true, `${type}: 두 손가락은 3D가 받아야 한다`);
  }
});

test('3D 캔버스의 touch-action이 세로 스크롤을 막지 않는다', () => {
  const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*touch-action:[^{}]*)\}/g)].filter(([, selector]) => selector.includes('.stage'));
  assert.ok(rules.length);
  for (const [, selector, body] of rules) assert.match(body, /touch-action:\s*pan-y/, selector.trim());
});
