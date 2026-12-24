// 3D 조작 안내. 마우스와 터치는 조작이 달라 기기에 맞는 쪽만 보인다(index.css의 .by-mouse·.by-touch).
export default function StageHint({ className = 'hint', mouse = '드래그: 회전 · 휠: 확대/축소' }) {
  return (
    <span className={className}>
      <span className="by-mouse">{mouse}</span>
      <span className="by-touch">두 손가락: 회전 · 확대/축소</span>
    </span>
  );
}
