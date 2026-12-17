import { useEffect, useRef, useState } from 'react';
import { LABS, labById, parseValue, suggestValue } from './labs.js';
import { viewFor } from './labViews.js';

// mode 'stage'는 새 실험실 무대(labScene.js), 'old'는 예전 섬 장면(scene.js). 바뀌면 장면을 새로 만든다.
function useScene(host, canvas, mode) {
  const scene = useRef(null);
  const [state, setState] = useState(null);
  useEffect(() => {
    let cancelled = false;
    setState(null); // eslint-disable-line react-hooks/set-state-in-effect
    const load = mode === 'stage'
      ? import('../../visualization/labScene.js').then(({ createLabScene }) => createLabScene)
      : import('../../visualization/scene.js').then(({ createScene }) => createScene);
    load.then(create => {
      if (cancelled || !canvas.current) return;
      scene.current = create(host.current, canvas.current);
      setState(mode);
    }).catch(() => { if (!cancelled) setState(false); });
    return () => { cancelled = true; scene.current?.dispose(); scene.current = null; };
  }, [host, canvas, mode]);
  return [scene, state];
}

const fresh = lab => ({ history: [{ state: lab.initial(), mark: {}, entry: null }], cursor: 0 });

// 실험실 한 판: 연산 고르기 → (예측) → 실행 → 3D와 걸음 수, 코드 한 줄. 지난 상태로 앞뒤 이동할 수 있다.
export default function DataLab({ initial, onChoose }) {
  const host = useRef(null);
  const canvas = useRef(null);
  const [labId, setLabId] = useState(() => (labById(initial) ? initial : LABS[0].id));
  const toView = viewFor(labId);
  const mode = toView ? 'stage' : 'old';
  const [scene, sceneState] = useScene(host, canvas, mode);
  const [follow, setFollow] = useState(true);
  const [runs, setRuns] = useState({});
  const [opId, setOpId] = useState(null);
  const [valueText, setValueText] = useState('');
  const [asking, setAsking] = useState(true);
  const [question, setQuestion] = useState(null);
  const [lang, setLang] = useState('py');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const lab = labById(labId);
  const run = runs[labId] ?? fresh(lab);
  const shown = run.history[run.cursor];
  const latest = run.history[run.history.length - 1];
  const op = lab.ops.find(item => item.id === opId) ?? lab.ops[0];
  const entries = run.history.slice(1, run.cursor + 1).map(item => item.entry);
  const total = entries.reduce((sum, entry) => ({ cost: sum.cost + entry.cost, listCost: sum.listCost + entry.listCost }), { cost: 0, listCost: 0 });

  // 주소(#/learn/lab/<id>)가 바뀌면 그 실험실로 바꾼다.
  useEffect(() => { if (initial && initial !== labId && labById(initial)) choose(initial); }, [initial]); // eslint-disable-line react-hooks/exhaustive-deps, react/set-state-in-effect

  useEffect(() => {
    if (sceneState !== mode) return;
    if (mode === 'stage') scene.current?.set(toView(shown.state, shown.mark));
    else scene.current?.set(lab.items(shown.state, shown.mark), { focus: null, act: shown.entry ? 'read' : 'idle', plain: true });
  }, [sceneState, lab, shown]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (sceneState === 'stage') scene.current?.setFollow(follow); }, [sceneState, follow]); // eslint-disable-line react-hooks/exhaustive-deps

  function choose(id) {
    setLabId(id);
    setOpId(null);
    setQuestion(null);
    setMessage(''); setIsError(false);
    setValueText('');
  }

  function save(next) {
    setRuns(all => ({ ...all, [labId]: next }));
  }

  function valueFor() {
    if (!op.needsValue) return { value: undefined };
    const text = valueText.trim() || String(suggestValue(lab, latest.state, run.history.length, op.id));
    const value = parseValue(lab, text, op.id);
    if (value === null) return { error: lab.valueHint ?? (lab.id === 'hash' ? '넣을 이름을 적어 주세요.' : '-999부터 999 사이의 정수를 적어 주세요.') };
    return { value };
  }

  function apply(value) {
    const result = lab.apply(latest.state, op.id, value);
    if (result.error) { setMessage(result.error); setIsError(true); return; }
    const entry = { op: op.id, value, ...result };
    const history = [...run.history.slice(0, run.cursor + 1), { state: result.state, mark: { touched: result.touched, slot: result.slot, path: result.path, dist: result.dist }, entry }];
    save({ history, cursor: history.length - 1 });
    setMessage(result.note);
    setIsError(false);
    setValueText('');
  }

  function start() {
    setQuestion(null);
    if (run.cursor !== run.history.length - 1) save({ ...run, history: run.history.slice(0, run.cursor + 1) });
    const { value, error } = valueFor();
    if (error) { setMessage(error); setIsError(true); return; }
    const ask = asking && lab.predict(shown.state, op.id, value);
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
              onClick={() => { setOpId(item.id); setQuestion(null); }}>{item.label}</button>
          ))}
        </div>
        <div className="runbar">
          {op.needsValue && (
            <label className="lab-value">값
              <input value={valueText} onChange={event => setValueText(event.target.value)} maxLength={12}
                placeholder={String(suggestValue(lab, latest.state, run.history.length, op.id))} aria-label="넣거나 찾을 값"
                onKeyDown={event => { if (event.key === 'Enter') start(); }} />
            </label>
          )}
          <button type="button" className="go" onClick={start} disabled={Boolean(question && question.picked === null)}>실행</button>
          <label className="tog"><input type="checkbox" checked={asking} onChange={event => setAsking(event.target.checked)} /> 실행 전에 예측하기</label>
          <button type="button" className="small" onClick={() => { save(fresh(lab)); setMessage(''); setIsError(false); setQuestion(null); }}>처음 상태로</button>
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

      <div className={'stage race-stage' + (mode === 'stage' ? ' lab3d' : '')} ref={host}>
        <canvas key={mode} ref={canvas} aria-label={lab.title + ' 상태를 보여 주는 3D 장면'} hidden={sceneState === false} />
        {mode === 'stage' && sceneState === 'stage' && (
          <div className="lab3d-hud">
            <button type="button" onClick={() => scene.current?.overview()}>전체 보기</button>
            <label><input type="checkbox" checked={follow} onChange={event => setFollow(event.target.checked)} /> 카메라 따라가기</label>
          </div>
        )}
        {mode === 'stage' && <span className="lab3d-hint">휠: 확대 · 드래그: 회전 · 오른쪽 드래그: 이동 · 블록에 마우스를 올리면 설명</span>}
        {sceneState === false && <p>이 브라우저에서 3D 화면을 열 수 없어요. 아래 기록으로 따라갈 수 있어요.</p>}
        <span className="count lab-now" title="실행 기록에서 지금 보고 있는 위치">
          {shown.entry ? <>{run.cursor}번째 연산 <code>{shown.entry[lang]}</code>{shown.entry.result != null && <> → {String(shown.entry.result)}</>}</> : '처음 상태'}
          {run.history.length > 1 && <small> ({run.cursor} / {run.history.length - 1})</small>}
        </span>
      </div>
      <div className="race-legend lab-legend" aria-label="3D 화면 읽는 법">
        {(toView && lab.legend3d ? lab.legend3d : lab.legend).map(([color, text]) => <span key={text}><i style={{ background: color }} />{text}</span>)}
      </div>
      <p className="mute lab-reading">{toView && lab.reading3d ? lab.reading3d : lab.reading}</p>
      <div className={'msg' + (isError ? ' err' : '')} aria-live="polite">
        {run.cursor === run.history.length - 1 ? message || '연산을 고르고 실행해 보세요.' : (shown.entry?.note ?? '처음 상태예요.')}
      </div>
      <div className="runbar lab-steps">
        <button type="button" aria-label="이전 상태" disabled={run.cursor === 0} onClick={() => save({ ...run, cursor: run.cursor - 1 })}>◀ 이전</button>
        <button type="button" aria-label="다음 상태" disabled={run.cursor === run.history.length - 1} onClick={() => save({ ...run, cursor: run.cursor + 1 })}>다음 ▶</button>
        <span className="lab-total">지금까지 걸음 <b>{lab.title} {total.cost}</b> · 같은 일을 list로 하면 <b>{total.listCost}</b></span>
      </div>

      <div className="lab-log">
        <div className="runbar">
          <b>실행 기록</b>
          <div className="qo" role="group" aria-label="코드 언어">
            {[['py', 'Python'], ['java', 'Java']].map(([id, label]) => (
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
                  <td>{entry.result ?? '-'}</td>
                  <td>{entry.cost}</td>
                  <td className={entry.listCost > entry.cost ? 'lab-worse' : undefined}>{entry.listCost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="mute">아직 실행한 연산이 없어요.</p>}
      </div>
    </section>
  );
}
