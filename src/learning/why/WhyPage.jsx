import { useEffect, useRef, useState } from 'react';
import CameraControls from '../../visualization/CameraControls.jsx';
import { problems } from '../../problems.js';
import { labHref } from '../../routes.js';
import CoreCode from '../implementation/CoreCode.jsx';
import { labFor } from '../lab/labs.js';
import { WHY, storyOf, whyFor } from './why.js';
import { whyView } from './whyView.js';

const STEP_MS = 1800;
const titleOf = id => problems.find(problem => problem.id === id)?.title ?? id;

function useScene(host, canvas) {
  const scene = useRef(null);
  const [state, setState] = useState(null);
  useEffect(() => {
    let cancelled = false;
    import('../../visualization/labScene.js').then(({ createLabScene }) => {
      if (cancelled) return;
      scene.current = createLabScene(host.current, canvas.current);
      setState(true);
    }).catch(() => { if (!cancelled) setState(false); });
    return () => { cancelled = true; scene.current?.dispose(); scene.current = null; };
  }, [host, canvas]);
  return [scene, state];
}

// 자료구조가 자기 규칙대로 일하는 모습을 3D와 핵심 코드로 한 단계씩 보여 준다.
function WhyStory({ item }) {
  const host = useRef(null);
  const canvas = useRef(null);
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(false);
  const [scene, sceneState] = useScene(host, canvas);
  const { frames } = storyOf(item.tool), last = frames.length - 1, frame = frames[step];

  useEffect(() => { if (sceneState) scene.current?.set(whyView(item.tool, step)); }, [scene, sceneState, item, step]);
  useEffect(() => {
    if (!auto) return undefined;
    const timer = setTimeout(() => { setStep(step + 1); if (step + 1 >= last) setAuto(false); }, STEP_MS);
    return () => clearTimeout(timer);
  }, [auto, step, last]);

  function jump(next) { setAuto(false); setStep(next); }
  function toggleAuto() {
    if (step >= last) setStep(0);
    setAuto(on => !on);
  }

  return (
    <div className="lab-workspace">
      <div className="lab-visual">
        <div className="stage lab3d" ref={host}>
          {sceneState && <CameraControls overview={() => scene.current?.overview()} />}
          <canvas ref={canvas} aria-label={item.name + ' 자료구조가 일하는 모습을 보여 주는 3D 장면'} hidden={sceneState === false} />
          {sceneState === false && <p>이 브라우저에서 3D 화면을 열 수 없어요. 옆의 설명으로 따라갈 수 있어요.</p>}
        </div>
      </div>
      <div className="lab-panel">
        <div className="lab-ctrl" role="group" aria-label="단계 이동">
          <button type="button" disabled={step === 0} onClick={() => jump(0)}>처음</button>
          <button type="button" disabled={step === 0} onClick={() => jump(step - 1)}>이전</button>
          <button type="button" className="go" disabled={step >= last} onClick={() => jump(step + 1)}>다음</button>
          <button type="button" onClick={toggleAuto}>{auto ? '멈춤' : '자동'}</button>
        </div>
        <div className="lab-say why-say" aria-live="polite">
          <div className="n">{step} / {last}</div>
          <p>{frame.say}</p>
        </div>
        <CoreCode code={item.code} now={frame.at} />
      </div>
    </div>
  );
}

export default function WhyPage({ tool, onChoose }) {
  const item = whyFor(tool) ?? WHY[0];
  const lab = labFor(item.tool);
  const titleId = 'why-' + item.tool;
  return (
    <section className="lesson-dialog lesson-page why-page" aria-labelledby={titleId}>
      <div className="dialog-heading">
        <div>
          <h2 id={titleId}>{onChoose ? '왜 자료구조를 쓸까?' : `왜 쓸까? · ${item.name}`}</h2>
          {onChoose && <p>자료구조마다 맡은 일이 달라요. 어떤 일을 위해, 어떤 규칙으로 만들어졌는지 봐요.</p>}
        </div>
      </div>
      {onChoose && (
        <div className="race-tabs" role="group" aria-label="자료구조 고르기">
          {WHY.map(other => (
            <button type="button" key={other.tool} className={other === item ? 'on' : undefined} aria-pressed={other === item}
              onClick={() => onChoose(other.tool)}>{other.name}</button>
          ))}
        </div>
      )}

      <h3 className="why-step"><span>1</span>이런 일을 위해 있어요</h3>
      <div className="why-need">
        <p><b>{item.need}</b></p>
        <p>{item.scene}</p>
      </div>

      <h3 className="why-step"><span>2</span>이런 규칙으로 해결해요</h3>
      <div className="why-rule">
        <div><b>규칙</b><p>{item.rule}</p></div>
        <div><b>덕분에</b><p>{item.gain}</p></div>
      </div>
      <WhyStory key={item.tool} item={item} />

      <h3 className="why-step"><span>3</span>그래서 이만큼 걸려요</h3>
      <table className="race-table why-costs">
        <thead><tr><th scope="col">하는 일</th><th scope="col">비용</th><th scope="col">왜 그럴까</th></tr></thead>
        <tbody>
          {item.costs.map(({ op, cost, why }) => <tr key={op}><th scope="row">{op}</th><td><b>{cost}</b></td><td>{why}</td></tr>)}
        </tbody>
      </table>
      <p className="mute">N은 담은 개수예요. O(1)은 아무리 많이 담아도 걸음이 늘지 않는다는 뜻이에요.{item.note && ' ' + item.note}</p>

      <h3 className="why-step"><span>4</span>이런 곳에 써요</h3>
      <div className="why-use">
        <div><b>실무에서</b><ul>{item.work.map(text => <li key={text}>{text}</li>)}</ul></div>
        <div><b>코딩테스트에서 이런 말이 보이면</b><ul>{item.signal.map(text => <li key={text}>{text}</li>)}</ul></div>
      </div>

      <h3 className="why-step"><span>5</span>직접 풀어 봐요</h3>
      <ul className="why-problems">
        {item.problems.map(({ id, why }) => <li key={id}><a href={'#' + id}><b>{titleOf(id)}</b><span>{why}</span></a></li>)}
        {lab && <li><a href={labHref(lab.id)}><b>자료구조 실험실: {lab.title}</b><span>값을 직접 넣고 빼며 움직임을 봐요.</span></a></li>}
      </ul>
    </section>
  );
}
