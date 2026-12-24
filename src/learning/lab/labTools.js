// 실험실들이 함께 쓰는 색과 예측 선택지.
export const LAB_COLOR = { base: '#9aa5ae', hot: '#2f6fed', out: '#f08a24', ok: '#00a862', shelf: '#e2ecf7' };

const codes = text => [...String(text)].reduce((sum, char) => sum + char.codePointAt(0), 0);

// 오답 선택지를 정답과 겹치지 않게 만든다.
export function choices(right, wrongs, labelOf = String) {
  const seen = new Set([String(right)]);
  const options = [{ t: labelOf(right), ok: true }];
  for (const wrong of wrongs) {
    if (options.length >= 3) break;
    if (wrong === undefined || seen.has(String(wrong))) continue;
    seen.add(String(wrong));
    options.push({ t: labelOf(wrong), ok: false });
  }
  // 값이 하나뿐이면 오답 후보가 없으니 "비었다"는 착각을 오답으로 둔다.
  if (options.length < 2) options.push({ t: '아무것도 안 나와요', ok: false });
  // 정답 위치가 늘 첫째가 되지 않게 값으로 정해진 순서로 돌린다.
  const shift = codes(String(right)) % options.length;
  return [...options.slice(shift), ...options.slice(0, shift)];
}
