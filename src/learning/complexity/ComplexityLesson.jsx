// 배우기 '시간 복잡도': 걸음을 세고 → N을 키우고 → 코드에서 읽고 → 입력 크기로 통과할지 판단한다.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { problems } from '../../problems.js';
import { toolHref } from '../../routes.js';
import CameraControls from '../../visualization/CameraControls.jsx';
import CoreCode from '../implementation/CoreCode.jsx';
import { coreLanguages, useCoreLanguage } from '../implementation/coreLanguage.js';
import {
  CODE_QUIZ, GROWTH_QUIZ, GROWTH_SIZES, KINDS, LESSON_TABS, LIMIT_QUIZ, LIMIT_SIZES, LIMIT_TABLE, PRACTICE, STEP_SIZES, VERDICT,
  growthView, kindById, limitView, shortNumber, stepFrames, stepsView, tabHref, verdict,
} from './complexity.js';
import './complexity.css';

function Stage({ view, label, legend, wide = false }) {
  const host = useRef(null);
  const canvas = useRef(null);
  const scene = useRef(null);
  const [state, setState] = useState(null);
  useEffect(() => {
    let cancelled = false;
    import('../../visualization/labScene.js').then(({ createLabScene }) => {
      if (cancelled || !canvas.current) return;
      scene.current = createLabScene(host.current, canvas.current);
      setState(true);
    }).catch(() => { if (!cancelled) setState(false); });
    return () => { cancelled = true; scene.current?.dispose(); scene.current = null; };
  }, []);
  useEffect(() => { if (state) scene.current?.set(view); }, [state, view]);
  return (
    <div className={'lab-visual' + (wide ? ' cxl-wide' : '')}>
      <div className="stage race-stage lab3d" ref={host}>
        <canvas ref={canvas} aria-label={label} hidden={state === false} />
        {state === false && <p>이 브라우저에서 3D 화면을 열 수 없어요. 옆의 설명과 숫자로 따라갈 수 있어요.</p>}
        {state && <CameraControls overview={() => scene.current?.set(view)} />}
        {state && <span className="hint">휠: 확대 · 드래그: 회전</span>}
      </div>
      <div className="lab3d-legend" aria-label="3D 화면 읽는 법">
        {legend.map(([color, text]) => <span key={text}><i style={{ background: color }} />{text}</span>)}
      </div>
    </div>
  );
}

function Choices({ label, items, value, onChange }) {
  return (
    <div className="qo" role="group" aria-label={label}>
      {items.map(([id, text]) => (
        <button type="button" key={id} className={id === value ? 'go' : undefined} aria-pressed={id === value} onClick={() => onChange(id)}>{text}</button>
      ))}
    </div>
  );
}

// 맞힐 때까지 다시 고를 수 있고, 맞히면 이유를 보여 준다.
function Question({ item, lang, onRight, children }) {
  const [picked, setPicked] = useState(null);
  const right = picked === item.answer;
  return (
    <>
      <p className="cxl-question">{item.q}</p>
      {item[lang] && <pre className="lab-code cxl-code">{item[lang].split('\n').map((line, i) => <span key={i}>{line}</span>)}</pre>}
      <div className="qo" role="group" aria-label="답 고르기">
        {item.options.map(option => (
          <button type="button" key={option} disabled={right} className={picked === option ? (right ? 'right' : 'wrong') : undefined}
            onClick={() => { setPicked(option); if (option === item.answer) onRight?.(); }}>{option}</button>
        ))}
      </div>
      <div role="status">
        {picked !== null && (right ? <p className="fb ok">맞아요. {item.why}</p> : <p className="fb no">{item.retry ?? '아직이에요. 다시 골라 보세요.'}</p>)}
      </div>
      {right && children}
    </>
  );
}

function Quiz({ title, items, lang, onDone }) {
  const [index, setIndex] = useState(0);
  const last = index === items.length - 1;
  const [done, setDone] = useState(false);
  return (
    <section className="race-predict cxl-quiz" aria-label={title}>
      <p className="qh">{title} <small>{index + 1}/{items.length}</small></p>
      <Question key={index} item={items[index]} lang={lang} onRight={() => { if (last) { setDone(true); onDone(); } }}>
        {!last && <div className="runbar"><button type="button" className="go" onClick={() => setIndex(index + 1)}>다음 문제 ▶</button></div>}
      </Question>
      {done && <div className="runbar"><b>모두 맞혔어요!</b> <button type="button" className="small" onClick={() => { setIndex(0); setDone(false); }}>처음부터 다시</button></div>}
    </section>
  );
}

const guessFor = (kind, n) => ({
  q: `데이터가 ${n}개면 '${kind.work}'에 몇 걸음이 필요할까요?`, options: KINDS.map(item => item.steps(n) + '걸음'), answer: kind.steps(n) + '걸음',
  why: "'다음'을 눌러 정말 그런지 세어 봐요.", retry: "아직이에요. '다음'을 눌러 걸음을 세어 본 뒤 다시 골라 보세요.",
});

function StepsTab({ language, onDone }) {
  const [kindId, setKindId] = useState('one');
  const [n, setN] = useState(8);
  const [at, setAt] = useState(0);
  const [auto, setAuto] = useState(false);
  const view = useMemo(() => stepsView(kindId, n, at), [kindId, n, at]);
  const kind = kindById(kindId);
  const frames = stepFrames(kindId, n);
  const total = frames.length - 1;
  const done = at === total;
  const guess = guessFor(kind, n);

  // 걸음이 많을수록 빨리 넘겨서 한 판이 7초 안팎에 끝난다.
  useEffect(() => {
    if (!auto) return undefined;
    const timer = setTimeout(() => { setAt(at + 1); if (at + 1 >= total) setAuto(false); }, Math.max(110, Math.min(1000, 7000 / total)));
    return () => clearTimeout(timer);
  }, [auto, at, total]);

  useEffect(() => { if (done) onDone(); }, [done, onDone]);

  function reset(change) { change(); setAt(0); setAuto(false); }
  function move(next) { setAuto(false); setAt(next); }

  return (
    <>
      <p>시간 복잡도는 <b>데이터가 N개일 때 코드가 몇 걸음 일하는지</b>를 나타내요. 초로 재면 컴퓨터마다 다르니, 걸음 수를 세어 비교해요.</p>
      <div className="lab-controls">
        <Choices label="복잡도 고르기" items={KINDS.map(item => [item.id, item.label])} value={kindId} onChange={id => reset(() => setKindId(id))} />
        <Choices label="데이터 수 고르기" items={STEP_SIZES.map(size => [size, `N = ${size}`])} value={n} onChange={size => reset(() => setN(size))} />
      </div>
      <div className="race-predict cxl-quiz">
        <p className="qh">먼저 예측해 보세요</p>
        <Question key={kindId + n} item={guess} />
      </div>
      <div className="lab-workspace">
        <Stage view={view} label={`${kind.label} ${kind.work}: 앞에 놓인 블록 하나가 한 걸음`}
          legend={[['#5fa3a8', '선반 위: 데이터'], ['#f6f0e4', '앞 바닥: 블록 하나 = 한 걸음'], ['#ff5a1f', '이번 걸음']]} />
        <div className="lab-panel">
          <div className="lab-ctrl" role="group" aria-label="걸음 이동">
            <button type="button" disabled={at === 0} onClick={() => move(0)}>처음</button>
            <button type="button" disabled={at === 0} onClick={() => move(at - 1)}>이전</button>
            <button type="button" className="go" disabled={done} onClick={() => move(at + 1)}>다음</button>
            <button type="button" disabled={done} onClick={() => setAuto(on => !on)}>{auto ? '멈춤' : '자동'}</button>
          </div>
          <div className="lab-say" aria-live={auto ? 'off' : 'polite'}>
            <div className="n">{kind.label} · {kind.work}</div>
            <div className="cxl-count"><b>{at}</b>걸음{done && ' · 끝'}</div>
            <p>{frames[at].say}</p>
          </div>
          {done && <p className="cxl-about">{kind.about}</p>}
          <CoreCode code={kind.code} now={at ? ['look'] : []} open={[]} title={'핵심 코드 · ' + kind.work} note={kind.note} language={language} />
        </div>
      </div>
    </>
  );
}

function GrowthTab({ onDone }) {
  const [n, setN] = useState(2);
  const view = useMemo(() => growthView(n), [n]);
  const at = GROWTH_SIZES.indexOf(n);
  return (
    <>
      <p>N을 2배씩 키워 보세요. 걸음 수 자체보다 <b>N이 커질 때 얼마나 빨리 늘어나는지</b>가 중요해요.</p>
      <div className="lab-controls">
        <div className="runbar">
          <Choices label="데이터 수 고르기" items={GROWTH_SIZES.map(size => [size, `N = ${size}`])} value={n} onChange={setN} />
          <button type="button" disabled={at === GROWTH_SIZES.length - 1} onClick={() => setN(GROWTH_SIZES[at + 1])}>N을 2배로 ▶</button>
        </div>
      </div>
      <Stage wide view={view} label={`N이 ${n}일 때 다섯 복잡도의 걸음 수 막대`} legend={[['#f6f0e4', '막대 높이 = 걸음 수 (다섯 막대의 눈금이 같아요)']]} />
      <Quiz title="N이 2배가 되면?" items={GROWTH_QUIZ} onDone={onDone} />
      <h3>N이 아주 커지면</h3>
      <div className="scroll">
        <table className="race-table cxl-table">
          <thead><tr><th scope="col">N</th>{KINDS.map(kind => <th scope="col" key={kind.id}>{kind.label}</th>)}</tr></thead>
          <tbody>
            {[10, 1000, 1e5, 1e6].map(size => (
              <tr key={size}><th scope="row">{shortNumber(size)}</th>{KINDS.map(kind => <td key={kind.id}>{shortNumber(kind.steps(size))}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>N이 100만이면 O(N)은 100만 걸음, O(N²)은 1조 걸음이에요. 그래서 2N이나 N ÷ 2 같은 상수는 버리고, 가장 빨리 커지는 부분만 적어요.</p>
    </>
  );
}

function CodeTab({ language: [lang, setLang], onDone }) {
  return (
    <>
      <p>코드를 돌려 보지 않아도 반복문을 보면 복잡도를 읽을 수 있어요.</p>
      <ul className="cxl-rules">
        <li><b>겹친 반복문은 곱해요</b><span>N번 안에서 N번이면 N × N = O(N²)</span></li>
        <li><b>나란한 반복문은 더해요</b><span>N번 다음에 N번이면 N + N = 2N</span></li>
        <li><b>상수와 작은 쪽은 버려요</b><span>2N은 O(N), N² + N은 O(N²)</span></li>
        <li><b>절반씩 줄면 log N이에요</b><span>2로 나누거나 2배씩 커지는 반복</span></li>
      </ul>
      <Choices label="코드 언어" items={Object.entries(coreLanguages)} value={lang} onChange={setLang} />
      <Quiz title="이 코드의 시간 복잡도는?" items={CODE_QUIZ} lang={lang} onDone={onDone} />
      <p className="mute">정렬 함수 한 줄도 공짜가 아니에요. Java의 Arrays.sort와 Python의 sort는 O(N log N)으로 세요.</p>
    </>
  );
}

function LimitTab({ onDone }) {
  const [n, setN] = useState(1000);
  const view = useMemo(() => limitView(n), [n]);
  return (
    <>
      <p>코딩테스트에서는 <b>1초에 약 1억 걸음</b>으로 어림해요. 문제의 N 최댓값을 복잡도에 넣어 1억을 넘는지 보면, 코드를 쓰기 전에 통과할지 알 수 있어요.</p>
      <div className="lab-controls">
        <Choices label="입력 크기 고르기" items={LIMIT_SIZES.map(size => [size, `N = ${shortNumber(size)}`])} value={n} onChange={setN} />
      </div>
      <Stage wide view={view} label={`N이 ${shortNumber(n)}일 때 1억 걸음 제한선과 비교한 막대`}
        legend={[['#ff7a45', '제한선 (1억 걸음)'], ...Object.values(VERDICT).map(item => [item.color, item.label])]} />
      <ul className="cxl-verdicts" aria-label={`N이 ${shortNumber(n)}일 때 판정`}>
        {KINDS.map(kind => {
          const steps = kind.steps(n), state = verdict(steps);
          return <li key={kind.id} className={state}><b>{kind.label}</b><span>{shortNumber(steps)} 걸음</span><span>{VERDICT[state].label}</span></li>;
        })}
      </ul>
      <p className="mute">제한선을 넘은 막대는 다 그리면 너무 커서 선 바로 위에서 잘랐어요. 1억은 어림값이에요. Python은 Java보다 느려서 1,000만 걸음쯤으로 낮춰 잡는 편이 안전해요.</p>
      <Quiz title="이 풀이, 1초 안에 통과할까요?" items={LIMIT_QUIZ} onDone={onDone} />
      <h3>N을 보고 거꾸로 고르기</h3>
      <div className="scroll">
        <table className="race-table cxl-table">
          <thead><tr><th scope="col">문제의 N</th><th scope="col">이 정도면 통과</th><th scope="col">떠올릴 방법</th></tr></thead>
          <tbody>{LIMIT_TABLE.map(row => <tr key={row.label}><th scope="row">{row.n}</th><td>{row.label}</td><td>{row.tools}</td></tr>)}</tbody>
        </table>
      </div>
      <h3>문제로 연습하기</h3>
      <ul className="cxl-practice">
        {PRACTICE.map(({ id, text }) => (
          <li key={id}><a href={'#' + id}><b>{problems.find(problem => problem.id === id).title}</b><span>{text}</span></a></li>
        ))}
      </ul>
    </>
  );
}

const BODIES = { steps: StepsTab, growth: GrowthTab, code: CodeTab, limit: LimitTab };

export default function ComplexityLesson({ tabId, onDone }) {
  const language = useCoreLanguage();
  const index = Math.max(0, LESSON_TABS.findIndex(tab => tab.id === tabId));
  const Body = BODIES[LESSON_TABS[index].id];
  const next = LESSON_TABS[index + 1];
  const tab = LESSON_TABS[index].id;
  const finish = useCallback(() => onDone(tab), [onDone, tab]);
  return (
    <section className="lesson-dialog lesson-page cxl" aria-labelledby="cxlTitle">
      <div className="dialog-heading"><h2 id="cxlTitle">시간 복잡도</h2></div>
      <nav className="cxl-tabs" aria-label="시간 복잡도 순서">
        {LESSON_TABS.map((tab, i) => <a key={tab.id} href={tabHref(i)} aria-current={i === index ? 'page' : undefined}>{tab.label}</a>)}
      </nav>
      <Body key={tab} language={language} onDone={finish} />
      <div className="runbar cxl-next">
        {index > 0 && <a className="pn-link" href={tabHref(index - 1)}>◀ {LESSON_TABS[index - 1].label}</a>}
        {next ? <a className="pn-link" href={tabHref(index + 1)}>{next.label} ▶</a> : <a className="pn-link" href={toolHref()}>도구 도감으로 ▶</a>}
      </div>
    </section>
  );
}
