import { useState } from 'react';
import CameraControls from './CameraControls.jsx';
import StageHint from './StageHint.jsx';

export default function Playback({step, locked, playing, scene, session, hidden}) {
  const [follow, setFollow] = useState(false);
  const changeFollow = on => { setFollow(on); session.current?.setFollow(on); };
  return (
    <div className="viz" hidden={hidden}>
      <div className="ctrl">
        <button aria-label="처음으로" disabled={step.current === 0} onClick={() => session.current?.jump(0)}>⏮</button>
        <button aria-label="이전 단계" disabled={step.current === 0} onClick={() => session.current?.jump(step.current - 1)}>◀ 이전</button>
        <button className="go" disabled={locked || !step.count} onClick={() => session.current?.play()}>{playing ? "⏸ 정지" : "▶ 재생"}</button>
        <button aria-label="다음 단계" disabled={locked || step.current + 1 >= step.count} onClick={() => session.current?.next()}>다음 ▶</button>
        <input type="range" min="0" max={Math.max(0, step.count - 1)} value={step.current} aria-label="단계 이동"
          onChange={event => session.current?.jump(Number(event.target.value))} />
        <select id="speed" aria-label="재생 속도" defaultValue="800" onChange={() => session.current?.changeSpeed()}>
          <option value="1400">느리게</option><option value="800">보통</option>
          <option value="350">빠르게</option><option value="120">아주 빠르게</option>
        </select>
      </div>
      <div className="stage orbit-stage" id="stage">
        <canvas id="sceneCanvas" aria-label="알고리즘 실행을 보여주는 3D 장면" hidden={scene === false} />
        {scene && <CameraControls overview={() => session.current?.overview()} changeFollow={changeFollow} follow={follow} />}
        {!!step.count && <span className="count">{step.current + 1} / {step.count}</span>}
        {scene === false ?
          <p>3D 화면을 열지 못했습니다. 사이트가 방금 새로 바뀌었다면 새로고침하면 열려요. 단계 설명, 변수 표, 코드 실행은 그대로 쓸 수 있습니다. <button type="button" className="small" onClick={() => window.location.reload()}>새로고침</button></p> :
          (scene ? <StageHint /> : <span className="hint">3D 화면 불러오는 중…</span>)}
        {scene && !!step.legend?.length && (
          <div className="lab3d-legend" aria-label="3D 색의 뜻">
            {step.legend.map(({color, label}) => <span key={color}><i style={{background: color}} />{label}</span>)}
          </div>
        )}
      </div>
      <div className={"msg" + (step.error ? " err" : "")} aria-live="polite">{step.message}</div>
      <div className="quiz" id="quiz" hidden>
        <p className="qh">먼저 예측해 보세요</p>
        <p id="qq"></p>
        <div className="qo" id="qo"></div>
        <p className="qf" id="qf" aria-live="polite"></p>
        <button className="go" id="qnext" hidden>결과 보기 ▶</button>
      </div>
      <div className="pick" id="pickBox" hidden>
        <p className="qh">직접 해 보세요</p>
        <p id="pkq"></p>
        <div className="qo" id="pko"></div>
        <p className="tip" id="pktip">3D 화면에서 물체를 직접 누르거나, 아래 단추를 눌러도 돼요.</p>
        <p className="qf" id="pkf" aria-live="polite"></p>
        <button className="go" id="pknext" hidden>계속 ▶</button>
      </div>
      <div className="twin">
        <div className="panel">
          <h3>변수</h3>
          <table className="vars"><tbody>
            {step.variables.map(({name, value, changed}) => (
              <tr key={name}><th scope="row">{name}</th><td className={changed ? "chg" : undefined}>{String(value)}</td></tr>
            ))}
          </tbody></table>
          <div className="stats">{step.stats.map(([name, value]) => <div key={name}>{name}<b>{value}</b></div>)}</div>
        </div>
        <div className="panel">
          <h3>입력 <small style={{fontWeight:400}}>(초록 = 이미 읽은 부분)</small></h3>
          <pre className="inbox">{step.read == null ? step.input :
            <><mark>{step.input.slice(0, step.read)}</mark><i />{step.input.slice(step.read)}</>}</pre>
          <h3>출력</h3><pre className="out">{step.output}</pre>
        </div>
      </div>
    </div>
  );
}
