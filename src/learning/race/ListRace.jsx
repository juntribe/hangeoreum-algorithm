import { useEffect, useRef, useState } from 'react';
import { createRunner } from '../../runtimes/runner.js';
import { RACES, RACE_SIZES, RACE_COLOR as COLOR, RACE_FRAMES as FRAMES, estimateMs, formatMs, formatSteps, growthQuestion, raceById, verdict } from './races.js';
import { WHY, beatsOf, laneAt, storyOf } from './why.js';
import { LANE_COLOR, whyView } from './whyView.js';
import { raceView } from '../lab/labViews.js';
import { LABS } from '../lab/labs.js';
import { problems } from '../../problems.js';
import { labHref } from '../../routes.js';
import { toolLabel } from '../judgments.js';
import CoreCode from '../implementation/CoreCode.jsx';
import { useCoreLanguage } from '../implementation/coreLanguage.js';
import CameraControls from '../../visualization/CameraControls.jsx';

// 실제로 돌리면 이보다 오래 걸릴 것 같은 크기는 걸음 수 비율로 어림한다.
const RUN_LIMIT_MS = 3000;
const MIN_BASE_MS = 50;
const BEAT_MS = 750;
const titleOf = id => problems.find(problem => problem.id === id)?.title ?? id;

function useScene(host, canvas, active) {
  const scene = useRef(null);
  const [state, setState] = useState(null);
  useEffect(() => {
    if (!active || scene.current || !canvas.current) return undefined;
    let cancelled = false;
    import('../../visualization/labScene.js').then(({ createLabScene }) => {
      if (cancelled) return;
      scene.current = createLabScene(host.current, canvas.current);
      setState(true);
    }).catch(() => { if (!cancelled) setState(false); });
    return () => { cancelled = true; };
  }, [active, host, canvas]);
  useEffect(() => () => { scene.current?.dispose(); scene.current = null; }, []);
  return [scene, state];
}

function Predict({ race, names, answer, onAnswer }) {
  const question = growthQuestion(race, names);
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
          {question.why} 아래에서 직접 확인해 보세요.
        </p>
      )}
    </div>
  );
}

// 작은 입력으로 "왜 느린지"를 보여 준다. list와 자료구조가 한 박자에 한 걸음씩 똑같이 움직인다.
function WhyStory({ raceId, names, language }) {
  const host = useRef(null);
  const canvas = useRef(null);
  const [beat, setBeat] = useState(0);
  const [auto, setAuto] = useState(false);
  const [scene, sceneState] = useScene(host, canvas, true);
  const story = storyOf(raceId), last = beatsOf(story);
  const lanes = [['list', laneAt(story.list, beat)], ['ds', laneAt(story.ds, beat)]];

  useEffect(() => { if (sceneState) scene.current?.set(whyView(raceId, beat)); }, [sceneState, raceId, beat]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!auto) return undefined;
    const timer = setTimeout(() => { if (beat >= last) setAuto(false); else setBeat(beat + 1); }, beat >= last ? 0 : BEAT_MS);
    return () => clearTimeout(timer);
  }, [auto, beat, last]);

  function jump(next) { setAuto(false); setBeat(next); }

  return (
    <div className="why-story">
      <div className="stage race-stage lab3d" ref={host}>
        {sceneState && <CameraControls overview={() => scene.current?.overview()} />}
        <canvas ref={canvas} aria-label="list와 자료구조가 한 걸음씩 움직이는 3D 장면" hidden={sceneState === false} />
        {sceneState === false && <p>이 브라우저에서 3D 화면을 열 수 없어요. 아래 설명으로 따라갈 수 있어요.</p>}
      </div>
      <div className="lab-ctrl why-ctrl" role="group" aria-label="걸음 이동">
        <button type="button" disabled={beat === 0} onClick={() => jump(0)}>처음</button>
        <button type="button" disabled={beat === 0} onClick={() => jump(beat - 1)}>이전 걸음</button>
        <button type="button" disabled={beat >= last} onClick={() => jump(beat + 1)}>다음 걸음</button>
        <button type="button" className="go" onClick={() => { if (beat >= last) setBeat(0); setAuto(on => !on); }}>{auto ? '멈춤' : beat >= last ? '다시 자동으로' : '자동으로 보기'}</button>
      </div>
      <div className="why-lanes">
        {lanes.map(([lane, now]) => (
          <section key={lane} className="why-lane" aria-label={names[lane]}>
            <div className="lab-say">
              <div className="why-lane-head">
                <span><i style={{ background: LANE_COLOR[lane] }} />{names[lane]}</span>
                <b>{now.steps}걸음{now.done && ' · 끝'}</b>
              </div>
              <p>{now.say}</p>
            </div>
            <CoreCode code={WHY[raceId].code[lane]} now={now.at} title={lane === 'list' ? 'list 코드' : '자료구조 코드'} language={language} />
          </section>
        ))}
      </div>
      {beat >= last && (
        <p className="fb ok" role="status">같은 일을 하는 데 list는 {story.list.length - 1}걸음, 자료구조는 {story.ds.length - 1}걸음이 걸렸어요. 값이 몇 개뿐일 때도 이만큼 차이가 나요. 많아지면 어떨까요?</p>
      )}
    </div>
  );
}

export default function ListRace({ initial, onChoose, pool = RACES, title = '왜 자료구조를 쓸까?' }) {
  const host = useRef(null);
  const canvas = useRef(null);
  const runner = useRef(null);
  const [raceId, setRaceId] = useState(() => (raceById(initial) ? initial : pool[0].id));
  const [answers, setAnswers] = useState({});
  const [size, setSize] = useState(null);
  const [frame, setFrame] = useState(0);
  const [times, setTimes] = useState({});
  const [timing, setTiming] = useState('');
  const [mine, setMine] = useState({});
  const [mineResult, setMineResult] = useState(null);
  const [scene, sceneState] = useScene(host, canvas, true);

  const language = useCoreLanguage();

  const race = raceById(raceId);
  const why = WHY[raceId], names = why.names[language[0]];
  const lab = LABS.find(item => item.tool === race.tool);
  const big = race.run(RACE_SIZES.at(-1));
  const answer = answers[raceId] ?? null;
  const counts = size === null ? null : race.run(size);
  const code = mine[raceId] ?? race.listCode;

  // 주소(#/learn/race/<id>)가 바뀌면 그 경주로 바꾼다.
  useEffect(() => { if (initial && initial !== raceId && raceById(initial)) choose(initial); }, [initial]); // eslint-disable-line react-hooks/exhaustive-deps, react/set-state-in-effect

  // 막대 애니메이션: 프레임을 하나씩 올린다.
  useEffect(() => {
    if (size === null || frame >= FRAMES) return undefined;
    const timer = setTimeout(() => setFrame(value => value + 1), 60);
    return () => clearTimeout(timer);
  }, [size, frame]);

  useEffect(() => {
    if (!sceneState) return;
    scene.current?.set(raceView(counts ?? { list: 1, ds: 1 }, counts ? frame : 0, names));
  }, [sceneState, names, counts?.list, counts?.ds, frame]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => runner.current?.cancel(), []);

  function choose(id) {
    setRaceId(id);
    setSize(null);
    setFrame(0);
    setMineResult(null);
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
    <section className="lesson-dialog lesson-page race-dialog" aria-labelledby="raceTitle">
        <div className="dialog-heading">
          <div>
            <h2 id="raceTitle">{title}</h2>
            <p>값을 담기만 할 거라면 list로 충분해요. 그런데 꺼내고 찾는 일을 10만 번 하면 이야기가 달라져요. 상황을 골라 list가 어디서 느려지는지 직접 봐요.</p>
          </div>
        </div>
        {pool.length > 1 && (
          <div className="race-tabs" role="group" aria-label="상황 고르기">
            {pool.map(item => (
              <button type="button" key={item.id} className={item.id === raceId ? 'on' : undefined} aria-pressed={item.id === raceId}
                onClick={() => (onChoose ? onChoose(item.id) : choose(item.id))}>{item.title}</button>
            ))}
          </div>
        )}
        <div className="why-question">
          <h3>{why.question}</h3>
          <p>{race.situation}</p>
        </div>

        <h3 className="why-step"><span>1</span>list는 왜 느릴까?</h3>
        <p className="mute">뒤쪽 주황 단은 list, 앞쪽 파란 단은 {toolLabel(race.tool)} 쪽이에요. 둘은 한 번에 한 걸음씩 똑같이 움직여요.</p>
        <WhyStory key={raceId} raceId={raceId} names={names} language={language} />

        <h3 className="why-step"><span>2</span>10만 개가 되면 얼마나 벌어질까?</h3>
        <Predict key={'predict-' + raceId} race={race} names={names} answer={answer} onAnswer={index => setAnswers(all => ({ ...all, [raceId]: index }))} />

        <div className="race-run" hidden={answer === null}>
          <p className="why-big">N이 100,000이면 list 쪽은 <b>{formatSteps(big.list)}걸음</b>, {toolLabel(race.tool)} 쪽은 <b>{formatSteps(big.ds)}걸음</b>이에요.</p>
          <div className="runbar race-sizes" role="group" aria-label="입력 크기 N">
            <b>N =</b>
            {RACE_SIZES.map(n => (
              <button type="button" key={n} className={size === n ? 'go' : undefined} onClick={() => startRace(n)}>{formatSteps(n)}</button>
            ))}
          </div>
          <div className="stage race-stage lab3d" ref={host}>
            {sceneState && <CameraControls overview={() => scene.current?.overview()} />}
            <canvas ref={canvas} aria-label="두 풀이의 걸음 수를 막대로 비교하는 3D 장면" hidden={sceneState === false} />
            {sceneState === false && <p>이 브라우저에서 3D 화면을 열 수 없어요. 아래 표로 비교할 수 있어요.</p>}
            {size === null && sceneState !== false && <span className="hint">위에서 N을 골라 보세요</span>}
            {sceneState && <span className="lab3d-hint">드래그: 회전 · 휠: 확대/축소</span>}
          </div>
          <div className="race-legend">
            <span><i style={{ background: COLOR.list }} />{names.list} (list)</span>
            <span><i style={{ background: COLOR.ds }} />{names.ds} (자료구조)</span>
            <span>막대 높이 = 지금까지 쓴 걸음 수 · 두 막대는 같은 빠르기로 자라고, 다 자라면 이름표에 "끝"이 붙어요</span>
          </div>

          <table className="race-table">
            <thead>
              <tr><th scope="col">N</th><th scope="col">{names.list}</th><th scope="col">{names.ds}</th><th scope="col">걸음 차이</th><th scope="col">코테 1초 제한이면 (list 쪽)</th></tr>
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
          <p className="mute">걸음 1 = 값 하나를 비교하거나 옮기는 일 1번. 코테에서는 1초에 대략 1억 걸음으로 어림해요.{race.stepNote && ' ' + race.stepNote}</p>
          <div className="runbar">
            <button type="button" onClick={measure} disabled={Boolean(timing)}>실제 시간 재기</button>
            <span className="mute" role="status">{timing || (measured ? '내 브라우저에서 파이썬 코드로 잰 시간이라 기계마다 달라요. 너무 오래 걸릴 크기는 바로 앞 크기의 실제 시간으로 어림했어요.' : '')}</span>
          </div>
          {race.timeNote && <p className="mute">{race.timeNote}</p>}

          <details className="why-mine">
          <summary>list 코드를 직접 고쳐서 재 보기 (Python)</summary>
          <div className="race-code">
            <div>
              <h4>list 풀이 <small>(고칠 수 있어요)</small></h4>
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
          </details>
        </div>

        <h3 className="why-step"><span>3</span>그래서 이럴 때 이 도구</h3>
        <div className="why-so">
          <p className="why-rule">{why.so.rule}</p>
          <p>{why.so.proof}</p>
          <dl>
            <div><dt>실무에서는</dt><dd>{why.so.work}</dd></div>
            <div><dt>코딩테스트에서는</dt><dd>{why.so.signal}</dd></div>
            <div><dt>list로 충분할 때</dt><dd>{why.so.enough}</dd></div>
          </dl>
        </div>

        <h3 className="why-step"><span>4</span>이 도구로 풀어 보기</h3>
        <ul className="why-problems">
          {why.problems.map(({ id, why: reason }) => (
            <li key={id}><a href={'#' + id}><b>{titleOf(id)}</b><span>{reason}</span></a></li>
          ))}
          {lab && <li><a href={labHref(lab.id)}><b>자료구조 실험실: {lab.title}</b><span>값을 직접 넣고 빼며 속을 들여다봐요.</span></a></li>}
        </ul>
    </section>
  );
}
