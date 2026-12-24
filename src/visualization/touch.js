// 휴대폰에서 3D 위를 한 손가락으로 쓸면 페이지가 스크롤되고, 두 손가락일 때만 3D가 움직이게 한다.
// OrbitControls(three 0.128)는 손가락 수와 상관없이 touchstart·touchmove에서 스크롤을 막으므로,
// 한 손가락 터치는 OrbitControls에 닿기 전에 여기서 멈춘다. 반드시 OrbitControls를 만들기 전에 부른다.
// (CSS의 .stage canvas{touch-action:pan-y}와 짝이다.)
export function keepPageScroll(canvas) {
  const skipOneFinger = event => { if (event.touches.length === 1) event.stopImmediatePropagation(); };
  canvas.addEventListener('touchstart', skipOneFinger, { capture: true, passive: true });
  canvas.addEventListener('touchmove', skipOneFinger, { capture: true, passive: true });
  // 펜으로 쓸어 브라우저가 스크롤을 가져가면 pointerup 없이 pointercancel만 온다.
  // OrbitControls는 pointercancel을 몰라 회전 상태로 남으므로 끝났다고 알려 준다.
  canvas.addEventListener('pointercancel', event => {
    if (event.pointerType === 'pen') canvas.ownerDocument.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'pen', pointerId: event.pointerId }));
  });
}
