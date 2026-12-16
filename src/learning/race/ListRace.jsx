import { useEffect, useRef, useState } from 'react';
import { createRunner } from '../../runtimes/runner.js';
import { RACES, RACE_SIZES, RACE_COLOR as COLOR, RACE_FRAMES as FRAMES, estimateMs, formatMs, formatSteps, growthQuestion, raceById, raceFrame, verdict } from './races.js';

// 실제로 돌리면 이보다 오래 걸릴 것 같은 크기는 걸음 수 비율로 어림한다.
const RUN_LIMIT_MS = 3000;
const MIN_BASE_MS = 50;


function useScene(host, canvas, active) {
  const scene = useRef(null);
  const [state, setState] = useState(null);
  useEffect(() => {
    if (!active || scene.current || !canvas.current) return undefined;
    let cancelled = false;
    import('../../visualization/scene.js').then(({ createScene }) => {
      if (cancelled) return;
      scene.current = createScene(host.current, canvas.current);
      setState(true);
    }).catch(() => { if (!cancelled) setState(false); });
    return () => { cancelled = true; };
  }, [active, host, canvas]);
  useEffect(() => () => { scene.current?.dispose(); scene.current = null; }, []);
  return [scene, state];
}

function Predict({ race, answer, onAnswer }) {
  const question = growthQuestion(race);
  const picked = answer === null ? null : question.options[answer];
  return (
    <div className="race-predict">
      <p className="qh">먼저 예측해 보세요</p>
      <p>{question.q}</p>
      <div className="qo" role="group" aria-label="걸음 수 예측">
        {question.options.map((option, index) => (
          <button type="button" key={option.t} disabled={answer !== null}
            className={answer === index ? (option.ok ? 'right' : 'wrong') : undefined}
            onClick={() => onAnswer(index)}>{option.t}</button>
        ))}
      </div>
      {picked && (
        <p className={'fb ' + (picked.ok ? 'ok' : 'no')} role="status">
          {picked.ok ? '맞아요. ' : '실제로는 약 ' + Math.round(question.ratio) + '배예요. '}
          N이 10배가 되면 찾거나 옮길 대상도 10배, 그 일을 하는 횟수도 10배라서 곱하면 약 100배가 돼요. 아래에서 직접 확인해 보세요.
        </p>
      )}
    </div>
  );
}

export default function ListRace({ request }) {
  const dialog = useRef(null);
  const host = useRef(null);
  const canvas = useRef(null);
  const runner = useRef(null);
  const [open, setOpen] = useState(false);
  const [raceId, setRaceId] = useState(RACES[0].id);
  const [answers, setAnswers] = useState({});
  const [size, setSize] = useState(null);
  const [frame, setFrame] = useState(0);
  const [times, setTimes] = useState({});
  const [timing, setTiming] = useState('');
  const [mine, setMine] = useState({});
  const [mineResult, setMineResult] = useState(null);
  const [scene, sceneState] = useScene(host, canvas, open);

  const race = raceById(raceId);
  const answer = answers[raceId] ?? null;
  const counts = size === null ? null : race.run(size);
  const code = mine[raceId] ?? race.listCode;

  function show(id) {
    if (id && raceById(id)) choose(id);
    if (!dialog.current.open) dialog.current.showModal();
    setOpen(true);
  }

  useEffect(() => { if (request?.seq) show(request.id); }, [request]); // eslint-disable-line react-hooks/exhaustive-deps, react/set-state-in-effect

  // 막대 애니메이션: 프레임을 하나씩 올린다.
  useEffect(() => {
    if (size === null || frame >= FRAMES) return undefined;
    const timer = setTimeout(() => setFrame(value => value + 1), 60);
    return () => clearTimeout(timer);
  }, [size, frame]);

  useEffect(() => {
    if (!sceneState) return;
    const shown = counts ? raceFrame(counts, frame) : { items: [], meta: {} };
    scene.current?.set(shown.items, shown.meta);
  }, [sceneState, counts?.list, counts?.ds, frame]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => runner.current?.cancel(), []);

  function choose(id) {
    setRaceId(id);
    setSize(null);
    setFrame(0);
    setMineResult(null);
    setTiming('');
  }

  function close() {
    runner.current?.cancel();
    runner.current = null;
    setTiming('');
  }

  function startRace(n) {
    setSize(n);
    setFrame(0);
    setMineResult(null);
  }

  const time = request => {
    runner.current ??= createRunner();
    return runner.current.time(request);
  };

  // 작은 N부터 실제로 돌려 재고, 너무 오래 걸릴 크기는 바로 앞 크기의 실제 시간으로 어림한다.
  // 아주 짧은 시간(MIN_BASE_MS 미만)은 잡음이 커서 어림의 기준으로 쓰지 않고 실제로 돌린다.
  async function measure() {
    const current = race;
    const result = {};
    setTiming('파이썬을 준비하고 재는 중이에요. 처음에는 몇 초 걸려요.');
    try {
      let base = null, over = false;
      for (const n of RACE_SIZES) {
        const { list: steps, answer: expected } = current.run(n);
        const input = current.input(n);
        const ds = await time({ source: current.dsCode, input });
        const guess = base ? estimateMs(base.ms, base.steps, steps) : null;
        let list;
        if (over) list = { ms: null, over: true };
        else if (guess !== null && guess > RUN_LIMIT_MS) list = { ms: guess, estimated: true };
        else {
          try {
            const ran = await time({ source: current.listCode, input });
            list = { ms: ran.ms, same: ran.out.trim() === expected };
            if (ran.ms >= MIN_BASE_MS) base = { ms: ran.ms, steps };
          } catch (error) {
            if (error.name !== 'TimeoutError') throw error;
            list = { ms: null, over: true };
            over = true;
          }
        }
        result[n] = { list, ds: { ms: ds.ms } };
        setTimes(all => ({ ...all, [current.id]: { ...result } }));
      }
      setTiming('');
    } catch (error) {
      setTiming('시간을 재지 못했어요. ' + error.message);
    }
  }

  async function runMine() {
    const n = size ?? 1000;
    setMineResult({ status: 'N = ' + formatSteps(n) + '으로 내 코드를 실행하는 중이에요.' });
    try {
      const ran = await time({ source: code, input: race.input(n) });
      if (ran.err) setMineResult({ error: (ran.err.line ? ran.err.line + '번째 줄: ' : '') + ran.err.msg });
      else setMineResult({ n, ms: ran.ms, same: ran.out.trim() === race.run(n).answer });
    } catch (error) {
      setMineResult({ error: error.name === 'TimeoutError' ? '15초 안에 끝나지 않았어요. 더 작은 N으로 해 보거나 코드를 고쳐 보세요.' : error.message });
    }
  }

  const measured = times[raceId];
  return (
    <>
      <button onClick={() => show()}>list로 풀면?</button>
      <dialog className="lesson-dialog race-dialog" ref={dialog} aria-labelledby="raceTitle" onClose={close}>
        <div className="dialog-heading">
          <div>
            <h2 id="raceTitle">list로만 풀면? 경주</h2>
            <p>같은 일을 list 풀이와 자료구조 풀이로 나란히 돌려요. 입력이 커질수록 걸음 수가 얼마나 벌어지는지 봐요.</p>
          </div>
          <form method="dialog"><button aria-label="경주 닫기">닫기</button></form>
        </div>
        <div className="race-tabs" role="group" aria-label="경주 고르기">
          {RACES.map(item => (
            <button type="button" key={item.id} className={item.id === raceId ? 'on' : undefined} aria-pressed={item.id === raceId}
              onClick={() => choose(item.id)}>{item.title}</button>
          ))}
        </div>
        <p><b>상황</b> {race.situation}</p>
        <p className="mute">{race.web}</p>
        <Predict key={raceId} race={race} answer={answer} onAnswer={index => setAnswers(all => ({ ...all, [raceId]: index }))} />

        <div className="race-run" hidden={answer === null}>
          <div className="runbar race-sizes" role="group" aria-label="입력 크기 N">
            <b>N =</b>
            {RACE_SIZES.map(n => (
              <button type="button" key={n} className={size === n ? 'go' : undefined} onClick={() => startRace(n)}>{formatSteps(n)}</button>
            ))}
          </div>
          <div className="stage race-stage" ref={host}>
            <canvas ref={canvas} aria-label="두 풀이의 걸음 수를 막대로 비교하는 3D 장면" hidden={sceneState === false} />
            {sceneState === false && <p>이 브라우저에서 3D 화면을 열 수 없어요. 아래 표로 비교할 수 있어요.</p>}
            {size === null && sceneState !== false && <span className="hint">위에서 N을 골라 경주를 시작하세요</span>}
          </div>
          <div className="race-legend">
            <span><i style={{ background: COLOR.list }} />왼쪽: {race.listName}</span>
            <span><i style={{ background: COLOR.ds }} />오른쪽: {race.dsName}</span>
            <span><i style={{ background: COLOR.done }} />끝남</span>
          </div>

          <table className="race-table">
            <thead>
              <tr><th scope="col">N</th><th scope="col">{race.listName}</th><th scope="col">{race.dsName}</th><th scope="col">걸음 차이</th><th scope="col">코테 1초 제한이면 (list 쪽)</th></tr>
            </thead>
            <tbody>
              {RACE_SIZES.map(n => {
                const row = race.run(n);
                const real = measured?.[n];
                return (
                  <tr key={n} className={size === n ? 'on' : undefined}>
                    <th scope="row">{formatSteps(n)}</th>
                    <td>{formatSteps(row.list)}걸음{real && <small>{real.list.over ? '15초 넘어서 멈춤' : (real.list.estimated ? '예상 약 ' : '실제 ') + formatMs(real.list.ms)}</small>}</td>
                    <td>{formatSteps(row.ds)}걸음{real && <small>실제 {formatMs(real.ds.ms)}</small>}</td>
                    <td>{formatSteps(Math.round(row.list / row.ds))}배</td>
                    <td>{real?.list.over ? '시간 초과 (15초 넘음)' : verdict(row.list, real ? real.list.ms : null)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mute">걸음 1 = 값 하나를 비교하거나 옮기는 일 1번. 코테에서는 1초에 대략 1억 걸음으로 어림해요.</p>
          <div className="runbar">
            <button type="button" onClick={measure} disabled={Boolean(timing)}>실제 시간 재기</button>
            <span className="mute" role="status">{timing || (measured ? '내 브라우저에서 잰 시간이라 기계마다 달라요. 너무 오래 걸릴 크기는 바로 앞 크기의 실제 시간으로 어림했어요.' : '')}</span>
          </div>
          {race.timeNote && <p className="mute">{race.timeNote}</p>}

          <div className="race-why">
            <div><h4>{race.listName}</h4><p>{race.listWhy}</p></div>
            <div><h4>{race.dsName}</h4><p>{race.dsWhy}</p></div>
          </div>

          <div className="race-code">
            <div>
              <h4>list 풀이 <small>(고쳐서 다시 경주할 수 있어요)</small></h4>
              <textarea className="mine" spellCheck={false} aria-label="list 풀이 코드" value={code} rows={code.split('\n').length + 1}
                onChange={event => setMine(all => ({ ...all, [raceId]: event.target.value }))} />
              <div className="runbar">
                <button type="button" className="go" onClick={runMine}>내 코드로 N = {formatSteps(size ?? 1000)} 실행</button>
                {mine[raceId] !== undefined && <button type="button" className="small" onClick={() => setMine(all => { const next = { ...all }; delete next[raceId]; return next; })}>처음 코드로</button>}
              </div>
              {mineResult && (
                <p className={'fb ' + (mineResult.error ? 'no' : mineResult.same === false ? 'no' : 'ok')} role="status">
                  {mineResult.status ?? mineResult.error ?? (formatMs(mineResult.ms) + ' 걸렸어요. ' + (mineResult.same ? '답도 맞아요.' : '답이 달라요. 출력을 확인해 보세요.'))}
                </p>
              )}
            </div>
            <div>
              <h4>자료구조 풀이</h4>
              <pre className="race-ds">{race.dsCode}</pre>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
