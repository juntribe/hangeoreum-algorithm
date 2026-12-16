import { useEffect, useRef } from 'react';

// ① 생각하기의 작은 단계 하나. 같은 이름(name="think")의 details라서 한 번에 한 칸만 펼쳐진다.
// openKey가 바뀌면서 open이 참이면 이 칸을 펼친다 (문제를 바꾸거나 판단을 제출했을 때).
export default function ThinkStep({ id, n, title, note, hidden, open = false, openKey, className = '', children }) {
  const ref = useRef(null);
  useEffect(() => { if (open && ref.current) ref.current.open = true; }, [open, openKey]);
  return (
    <li className={'tk ' + className} id={id} hidden={hidden}>
      <details name="think" ref={ref}>
        <summary>
          <h3><span className="n">{n}</span>{title}</h3>
          {note && <span className="tk-note">{note}</span>}
        </summary>
        <div className="tk-body">{children}</div>
      </details>
    </li>
  );
}
