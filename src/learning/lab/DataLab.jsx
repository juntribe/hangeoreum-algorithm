import { useEffect, useMemo, useRef, useState } from 'react';
import { LABS, labById, parseValue, suggestValue } from './labs.js';
import { viewFor } from './labViews.js';
import { ARRAY_TITLE, arrayCells, traceFrames, traceMeta } from './labTraces.js';
import { LAB_CORE_NOTE } from './labCore.js';
import CoreCode from '../implementation/CoreCode.jsx';
import { coreLanguages, useCoreLanguage } from '../implementation/coreLanguage.js';
import CameraControls from '../../visualization/CameraControls.jsx';

function useScene(host, canvas) {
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
  }, [host, canvas]);
  return [scene, state];
}

const fresh = lab => ({ history: [{ state: lab.initial(), mark: {}, entry: null }], cursor: 0, frame: 0 });
const START = state => ({ state, mark: {}, say: '처음 상태예요. 연산을 고르고 실행하면 단계마다 여기서 따라가요.', lines: [], row: null, slots: [] });

// 찾기 결과의 참·거짓은 고른 언어의 모양으로 보여 준다.
const inLanguage = (value, lang) => (lang === 'java' && (value === 'True' || value === 'False') ? value.toLowerCase() : value);

// 실험실 한 판: 연산 고르기 → (예측) → 실행 → 3D와 걸음 수, 핵심 코드. 지난 상태로 앞뒤 이동할 수 있다.
export default function DataLab({ initial, onChoose }) {
  const host = useRef(null);
  const canvas = useRef(null);
  const workspace = useRef(null);
  const [labId, setLabId] = useState(() => (labById(initial) ? initial : LABS[0].id));
  const toView = viewFor(labId);
  const [scene, sceneState] = useScene(host, canvas);
  const [follow, setFollow] = useState(true);
  const [hoverSlots, setHoverSlots] = useState([]);
  const [auto, setAuto] = useState(false);
  const [runs, setRuns] = useState({});
  const [opId, setOpId] = useState(null);
  const [valueText, setValueText] = useState('');
  const [asking, setAsking] = useState(true);
  const [question, setQuestion] = useState(null);
  const language = useCoreLanguage();
  const [lang, setLang] = language;
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState('');

  const lab = labById(labId);
  const blank = useMemo(() => fresh(lab), [lab]);
  const run = runs[labId] ?? blank;
  const cur = run.history[run.cursor];
  const op = lab.ops.find(item => item.id === opId) ?? lab.ops[0];
  // 지금 보는 연산을 단계(프레임)로 쪼갠 것. 단계 하나가 3D·코드 줄·배열·변수 표를 한꺼번에 정한다.
  const frames = useMemo(() => cur.entry?.trace ?? [START(cur.state)], [cur]);
  const fi = Math.min(run.frame ?? 0, frames.length - 1);
  const f = frames[fi];
  const complete = fi === frames.length - 1;
  const meta = traceMeta(lab.id, cur.entry?.op ?? op.id);
  // 연산을 새로 골랐거나 예측을 묻는 동안에는 곧 실행할 코드를 보여 주고, 예측의 실마리는 맞힐 때까지 가린다.
  const pending = Boolean(question && !question.options[question.picked]?.ok);
  const previewing = !cur.entry || preview || pending;
  const codeOp = previewing ? op : lab.ops.find(item => item.id === cur.entry.op);
  const covered = previewing && (pending || (asking && Boolean(lab.predict(cur.state, op.id, valueFor().value ?? suggested()))));
  const labelOf = item => (lang === 'java' && item.java) || item.label;
  const cells = arrayCells(lab.id, f.state, f.mark);
  const hot = new Set(hoverSlots);
  const touches = slots => slots?.some(slot => hot.has(slot));
  const hasNext = fi < frames.length - 1 || run.cursor < run.history.length - 1;
  const hasPrev = fi > 0 || run.cursor > 0;
  const entries = run.history.slice(1, run.cursor + 1).map(item => item.entry);
  const finishedEntries = complete ? entries : entries.slice(0, -1);
  const total = finishedEntries.reduce((sum, entry) => ({ cost: sum.cost + entry.cost, listCost: sum.listCost + entry.listCost }), { cost: 0, listCost: 0 });

  // 주소(#/learn/lab/<id>)가 바뀌면 그 실험실로 바꾼다.
  useEffect(() => { if (initial && initial !== labId && labById(initial)) choose(initial); }, [initial]); // eslint-disable-line react-hooks/exhaustive-deps, react/set-state-in-effect

  useEffect(() => { if (sceneState) scene.current?.set(toView(f.state, f.mark)); }, [sceneState, lab, f]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (sceneState) scene.current?.setFollow(follow); }, [sceneState, follow]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (sceneState) scene.current?.setSlots(hoverSlots); }, [sceneState, hoverSlots]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!sceneState) return undefined;
    const current = scene.current;
    current.setOnHover(slot => setHoverSlots(slot == null ? [] : [slot]));
    return () => current.setOnHover(null);
  }, [sceneState]); // eslint-disable-line react-hooks/exhaustive-deps
  // 자동: 1.3초마다 한 단계씩, 끝나면 멈춘다.
  useEffect(() => {
    if (!auto) return undefined;
    if (!hasNext) { setAuto(false); return undefined; } // eslint-disable-line react-hooks/set-state-in-effect
    const timer = setTimeout(forward, 1300);
    return () => clearTimeout(timer);
  }, [auto, run, hasNext]); // eslint-disable-line react-hooks/exhaustive-deps

  function forward() {
    if (fi < frames.length - 1) save({ ...run, frame: fi + 1 });
    else if (run.cursor < run.history.length - 1) save({ ...run, cursor: run.cursor + 1, frame: 0 });
  }
  function backward() {
    if (fi > 0) save({ ...run, frame: fi - 1 });
    else if (run.cursor > 0) { const before = run.history[run.cursor - 1].entry?.trace; save({ ...run, cursor: run.cursor - 1, frame: before ? before.length - 1 : 0 }); }
  }

  function choose(id) {
    setAuto(false);
    setLabId(id);
    setOpId(null);
    setQuestion(null);
    setError('');
    setValueText('');
    setPreview(false);
  }

  function suggested() {
    return op.needsValue ? suggestValue(lab, cur.state, run.history.length, op.id) : undefined;
  }

  function save(next) {
    setPreview(false);
    setRuns(all => ({ ...all, [labId]: next }));
  }

  function valueFor() {
    if (!op.needsValue) return { value: undefined };
    const text = valueText.trim() || String(suggestValue(lab, cur.state, run.history.length, op.id));
    const value = parseValue(lab, text, op.id);
    if (value === null) return { error: lab.valueHint ?? (lab.id === 'hash' ? '넣을 이름을 적어 주세요.' : '-999부터 999 사이의 정수를 적어 주세요.') };
    return { value };
  }

  function apply(value) {
    const base = run.history[run.cursor].state;
    const result = lab.apply(base, op.id, value);
    if (result.error) { setError(result.error); return; }
    const entry = { op: op.id, value, ...result, trace: traceFrames(lab, base, op.id, value, result) };
    const history = [...run.history.slice(0, run.cursor + 1), { state: result.state, mark: { touched: result.touched, slot: result.slot, path: result.path, dist: result.dist }, entry }];
    save({ history, cursor: history.length - 1, frame: 0 });
    setAuto(false);
    setError('');
    setValueText('');
    workspace.current?.scrollIntoView({ block: 'nearest' });
  }

  function start() {
    setQuestion(null);
    setError('');
    if (run.cursor !== run.history.length - 1) save({ ...run, history: run.history.slice(0, run.cursor + 1) });
    const { value, error } = valueFor();
    if (error) { setError(error); return; }
    const ask = asking && lab.predict(cur.state, op.id, value);
    if (ask) setQuestion({ ...ask, value, picked: null });
    else apply(value);
  }

  function answer(index) {
    const picked = question.options[index];
    setQuestion({ ...question, picked: index });
    if (picked.ok) apply(question.value);
  }

  return (
    <section className="lesson-dialog lesson-page lab-page" aria-labelledby="labTitle">
      <div className="dialog-heading">
        <div>
          <h2 id="labTitle">자료구조 실험실</h2>
          <p>자료구조 하나를 골라 넣고 빼고 찾아봐요. 실행 전에 결과를 먼저 예측하고, 같은 일을 list로 했을 때와 걸음 수를 비교해요.</p>
        </div>
      </div>
      <div className="race-tabs" role="group" aria-label="자료구조 고르기">
        {LABS.map(item => (
          <button type="button" key={item.id} className={item.id === labId ? 'on' : undefined} aria-pressed={item.id === labId}
            onClick={() => (onChoose ? onChoose(item.id) : choose(item.id))}>{item.title}</button>
        ))}
      </div>
      <p>{lab.about}</p>
      <p className="mute">{lab.web}</p>

      <div className="lab-controls">
        <div className="qo" role="group" aria-label="연산 고르기">
          {lab.ops.map(item => (
            <button type="button" key={item.id} className={item.id === op.id ? 'go' : undefined} aria-pressed={item.id === op.id}
              onClick={() => { setOpId(item.id); setQuestion(null); setPreview(true); }}>{labelOf(item)}</button>
          ))}
        </div>
        <div className="runbar">
          {op.needsValue && (
            <label className="lab-value">값
              <input value={valueText} onChange={event => setValueText(event.target.value)} maxLength={12}
                placeholder={String(suggestValue(lab, cur.state, run.history.length, op.id))} aria-label="넣거나 찾을 값"
                onKeyDown={event => { if (event.key === 'Enter') start(); }} />
            </label>
          )}
          <button type="button" className="go" onClick={start} disabled={Boolean(question && question.picked === null)}>실행</button>
          <label className="tog"><input type="checkbox" checked={asking} onChange={event => setAsking(event.target.checked)} /> 실행 전에 예측하기</label>
          <button type="button" className="small" onClick={() => { save(fresh(lab)); setError(''); setQuestion(null); }}>처음 상태로</button>
        </div>
      </div>

      {question && (
        <div className="race-predict" role="group" aria-label="실행 전 예측">
          <p className="qh">먼저 예측해 보세요</p>
          <p>{question.q}</p>
          <div className="qo">
            {question.options.map((option, index) => (
              <button type="button" key={option.t} disabled={question.picked !== null && question.options[question.picked].ok}
                className={question.picked === index ? (option.ok ? 'right' : 'wrong') : undefined}
                onClick={() => answer(index)}>{option.t}</button>
            ))}
          </div>
          {question.picked !== null && !question.options[question.picked].ok && <p className="fb no" role="status">다시 생각해 보세요. 맞히면 바로 실행돼요.</p>}
        </div>
      )}

      {error && <p className="msg err" role="alert">{error}</p>}
      <div className="lab-workspace" ref={workspace}>
        <div className="lab-visual">
          <div className="stage race-stage lab3d" ref={host}>
            <canvas ref={canvas} aria-label={lab.title + ' 상태를 보여 주는 3D 장면'} hidden={sceneState === false} />
            {sceneState === false && <p>이 브라우저에서 3D 화면을 열 수 없어요. 단계 설명과 변수 표로 따라갈 수 있어요.</p>}
            {sceneState && <CameraControls overview={() => scene.current?.overview()} changeFollow={setFollow} follow={follow} />}
            {sceneState && <span className="hint">휠: 확대 · 드래그: 회전 · 블록에 마우스를 올리면 설명</span>}
          </div>
          <div className="lab3d-legend" aria-label="3D 화면 읽는 법">
            {(lab.legend3d ?? lab.legend).map(([color, text]) => <span key={text}><i style={{ background: color }} />{text}</span>)}
          </div>
          <p className="mute lab-reading">{lab.reading3d ?? lab.reading}</p>
        </div>

        <div className="lab-panel">
          <div className="lab-ctrl" role="group" aria-label="단계 이동">
            <button type="button" disabled={fi === 0} onClick={() => { setAuto(false); save({ ...run, frame: 0 }); }}>처음</button>
            <button type="button" disabled={!hasPrev} onClick={() => { setAuto(false); backward(); }}>이전</button>
            <button type="button" className="go" disabled={!hasNext} onClick={() => { setAuto(false); forward(); }}>다음</button>
            <button type="button" disabled={!hasNext && !auto} onClick={() => setAuto(on => !on)}>{auto ? '멈춤' : '자동'}</button>
          </div>
          <div className="lab-say" aria-live="polite">
            <div className="n">{cur.entry ? `${run.cursor}번째 연산 · ${fi + 1} / ${frames.length}단계` : '처음 상태'}</div>
            {cur.entry && <code>{cur.entry[lang]}</code>}
            <p>{f.say}</p>
            {!complete && cur.entry?.op === 'bfs' && <div className="n">발견한 점 {f.mark.path.join(' → ')}</div>}
            {complete && cur.entry?.result != null && <div><b>결과</b> {inLanguage(String(cur.entry.result), lang)}</div>}
          </div>
          <CoreCode code={traceMeta(lab.id, codeOp.id).code} now={previewing ? [] : f.lines} open={covered ? [] : [1]}
            title={'핵심 코드 · ' + labelOf(codeOp).split(' (')[0]} note={LAB_CORE_NOTE[lab.id]} language={language} />
        </div>
      </div>

      <section className="lab-arr-box">
        <h3>{ARRAY_TITLE[lab.id]}</h3>
        {cells.length ? (
          <div className="lab-arr" onPointerLeave={() => setHoverSlots([])}>
            {cells.map(cell => (
              <div key={cell.label} tabIndex={0} className={'cell' + (cell.hot ? ' new' : '') + (cell.empty ? ' empty' : '') + (touches(cell.slots) ? ' linked' : '')}
                onPointerEnter={() => setHoverSlots(cell.slots)} onFocus={() => setHoverSlots(cell.slots)} onBlur={() => setHoverSlots([])}>
                <i>{cell.label}</i><b>{cell.text}</b>
              </div>
            ))}
          </div>
        ) : <p className="mute">비어 있어요.</p>}
      </section>

      <section className="lab-vars">
        <h3>변수 표</h3>
        <p className="mute">줄에 마우스를 올리면 3D에서 그 자리 블록이 떠오르고, 3D 블록이나 배열 칸에 올리면 이 표의 줄이 빛나요. 줄을 누르면 그 단계로 가요.</p>
        {cur.entry ? (
          <div className="scroll">
            <table className="race-table">
              <thead><tr><th scope="col">단계</th><th scope="col">하는 일</th>{meta.cols.map(col => <th scope="col" key={col}>{col}</th>)}</tr></thead>
              <tbody>
                {frames.map((frameRow, n) => (
                  <tr key={n} tabIndex={0} className={(n === fi ? 'cur' : n > fi ? 'later' : '') + (n <= fi && touches(frameRow.slots) ? ' linked' : '')}
                    onPointerEnter={() => setHoverSlots(n <= fi ? frameRow.slots : [])} onPointerLeave={() => setHoverSlots([])}
                    onFocus={() => setHoverSlots(n <= fi ? frameRow.slots : [])} onBlur={() => setHoverSlots([])}
                    onClick={() => { setAuto(false); save({ ...run, frame: n }); }}
                    onKeyDown={event => { if (event.key === 'Enter') { setAuto(false); save({ ...run, frame: n }); } }}>
                    <td>{n + 1}</td>
                    {n > fi ? <td colSpan={1 + meta.cols.length}>아직 보지 않은 단계</td> : frameRow.row.map((cell, k) => <td key={k}>{inLanguage(cell, lang)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="mute">연산을 실행하면 단계마다 변수가 이 표에 쌓여요.</p>}
      </section>

      {complete && cur.entry && cur.entry.note !== f.say && <div className="msg" role="status">{cur.entry.note}</div>}
      <div className="runbar lab-steps">
        <span className="lab-total">지금까지 걸음 <b>{lab.title} {total.cost}</b> · 같은 일을 list로 하면 <b>{total.listCost}</b></span>
      </div>

      <div className="lab-log">
        <div className="runbar">
          <b>실행 기록</b>
          <div className="qo" role="group" aria-label="코드 언어">
            {Object.entries(coreLanguages).map(([id, label]) => (
              <button type="button" key={id} className={'small' + (lang === id ? ' go' : '')} aria-pressed={lang === id} onClick={() => setLang(id)}>{label}</button>
            ))}
          </div>
        </div>
        {entries.length ? (
          <table className="race-table">
            <thead><tr><th scope="col">#</th><th scope="col">코드 한 줄</th><th scope="col">결과</th><th scope="col">{lab.title} 걸음</th><th scope="col">list 걸음</th></tr></thead>
            <tbody>
              {entries.map((entry, index) => (
                <tr key={index}>
                  <th scope="row">{index + 1}</th>
                  <td><code>{entry[lang]}</code></td>
                  {index < finishedEntries.length ? <>
                    <td>{inLanguage(entry.result, lang) ?? '-'}</td>
                    <td>{entry.cost}</td>
                    <td className={entry.listCost > entry.cost ? 'lab-worse' : undefined}>{entry.listCost}</td>
                  </> : <td colSpan={3}>단계 진행 중</td>}
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="mute">아직 실행한 연산이 없어요.</p>}
      </div>
    </section>
  );
}
