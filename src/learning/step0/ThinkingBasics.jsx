import { useCallback, useEffect, useRef, useState } from 'react';
import { CHAPTERS, STEP0 } from './problems.js';
import { emptyAnswer, grade } from './grade.js';
import { buildFrames } from './scenes.js';
import { isOpen, nextProblemIndex, step0Done } from './progress.js';
import CameraControls from '../../visualization/CameraControls.jsx';
import StageHint from '../../visualization/StageHint.jsx';
import { ClassifyEditor, MatchEditor, OrderEditor, PickEditor, PicksEditor, RuleEditor, TableEditor } from './Step0Editors.jsx';

const EDITORS = { order: OrderEditor, classify: ClassifyEditor, pick: PickEditor, match: MatchEditor, rule: RuleEditor, table: TableEditor, picks: PicksEditor };

const FRAME_MS = 1100;

// 3D 장면 하나를 대화상자 안에서 쓴다. WebGL 이 없으면 글로 된 설명만 보여 준다.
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

function Step0Problem({ problem, solved, onSolved, onNext, nextLabel, sceneReady, showFrame, onBridge }) {
  const [answer, setAnswer] = useState(() => emptyAnswer(problem));
  const [result, setResult] = useState(null);
  const [frames, setFrames] = useState([]);
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hints, setHints] = useState(0);
  const Editor = EDITORS[problem.type];

  // 답을 고치는 동안은 첫 장면만 보여 준다.
  useEffect(() => {
    if (frames.length) return;
    const preview = buildFrames(problem, answer, grade(problem, answer))[0];
    showFrame(preview);
  }, [problem, answer, frames.length, showFrame, sceneReady]);

  useEffect(() => {
    if (frames.length) showFrame(frames[frame]);
  }, [frames, frame, showFrame, sceneReady]);

  useEffect(() => {
    if (!playing || frame >= frames.length - 1) return undefined;
    const timer = setTimeout(() => {
      setFrame(frame + 1);
      if (frame + 1 === frames.length - 1) setPlaying(false);
    }, FRAME_MS);
    return () => clearTimeout(timer);
  }, [playing, frame, frames.length]);

  function change(next) {
    setAnswer(next);
    setResult(null);
    setFrames([]);
    setPlaying(false);
  }

  function check() {
    const graded = grade(problem, answer);
    setResult(graded);
    setFrames(buildFrames(problem, answer, graded));
    setFrame(0);
    setPlaying(true);
    if (graded.ok) onSolved(problem.id);
  }

  const done = frames.length > 0 && frame === frames.length - 1;
  return (
    <div className="s0-problem">
      <h3>{problem.title}</h3>
      <p>{problem.story}</p>
      <Editor problem={problem} answer={answer} onChange={change} wrong={result && !result.ok ? result.wrong : []} />
      <div className="runbar">
        <button type="button" className="go" onClick={check}>확인하고 3D로 보기 ▶</button>
        {hints < problem.hints.length && <button type="button" onClick={() => setHints(hints + 1)}>힌트 보기 ({hints}/{problem.hints.length})</button>}
      </div>
      {hints > 0 && <ul className="s0-hints">{problem.hints.slice(0, hints).map(hint => <li key={hint}>{hint}</li>)}</ul>}
      {frames.length > 0 && (
        <div className="s0-replay">
          <p className="s0-say" aria-live="polite"><b>{frame + 1} / {frames.length}</b> {frames[frame].say}</p>
          <div className="s0-ctrl">
            <button type="button" className="small" aria-label="이전 장면" disabled={frame === 0} onClick={() => { setPlaying(false); setFrame(frame - 1); }}>◀</button>
            <button type="button" className="small" onClick={() => { if (done) setFrame(0); setPlaying(!playing || done); }}>{playing ? '⏸ 멈춤' : done ? '↺ 다시 보기' : '▶ 재생'}</button>
            <button type="button" className="small" aria-label="다음 장면" disabled={done} onClick={() => { setPlaying(false); setFrame(frame + 1); }}>▶</button>
          </div>
        </div>
      )}
      {result && done && !result.ok && <p className="fb no" role="status">아직이에요. {result.why} 답을 고쳐서 다시 확인해 보세요.</p>}
      {(solved || (result?.ok && done)) && (
        <div className="s0-learned" role="status">
          <p className="fb ok">맞았어요!</p>
          <p><b>오늘의 생각</b> {problem.learned}</p>
          {problem.bridge && (
            <p className="s0-bridge"><b>이어지는 도구</b> {problem.bridge.text}{' '}
              <button type="button" className="small" onClick={() => onBridge(problem.bridge.problemId)}>3D로 미리 보기</button>
            </p>
          )}
          {onNext && <button type="button" className="go" onClick={onNext}>{nextLabel}</button>}
        </div>
      )}
    </div>
  );
}

export default function ThinkingBasics({ level, solved, onSolved, onFinish, onTry }) {
  const host = useRef(null);
  const canvas = useRef(null);
  const taskMenu = useRef(null);
  const [index, setIndex] = useState(() => nextProblemIndex(solved, level));
  const [scene, sceneState] = useScene(host, canvas, true);
  const [follow, setFollow] = useState(false);
  const problem = STEP0[index];
  const chapter = CHAPTERS.find(item => item.id === problem.chapter);
  const lastOfChapter = STEP0[index + 1]?.chapter !== problem.chapter;
  const latest = useRef(null);

  // 장면이 늦게 준비되어도 마지막으로 보여 달라고 한 프레임을 그린다.
  const showFrame = useCallback(frame => {
    latest.current = frame;
    if (frame) scene.current?.set(frame.items, frame.meta);
  }, [scene]);
  useEffect(() => { if (sceneState && latest.current) scene.current?.set(latest.current.items, latest.current.meta); }, [sceneState, scene]);

  function selectTask(i) {
    setIndex(i);
    taskMenu.current.open = false;
    taskMenu.current.querySelector('summary').focus();
  }

  const bridge = onTry;
  const finish = onFinish;

  const next = index < STEP0.length - 1
    ? { onNext: () => setIndex(index + 1), nextLabel: lastOfChapter ? `${chapter.title} 끝! 다음으로 ▶` : '다음 문제 ▶' }
    : { onNext: finish, nextLabel: '도구를 3D로 체험하러 가기 ▶' };

  return (
    <section className="lesson-dialog lesson-page s0-dialog" aria-labelledby="s0Title">
        <div className="dialog-heading">
          <div>
            <h2 id="s0Title">0단계 생각 기초</h2>
            <p>답을 확인하면 비트가 그대로 움직여요. 맞히면 다음 문제가 열려요.</p>
          </div>
        </div>
        <div className="s0-layout">
          <details className="s0-task-menu" ref={taskMenu}>
            <summary>{chapter.id < CHAPTERS.length ? chapter.id + '장 · ' : ''}{chapter.title} · 과제 목록 <small>{solved.length}/{STEP0.length} 완료</small></summary>
            <nav className="s0-list" aria-label="생각 기초 문제 목록">
              {CHAPTERS.map(item => (
                <details key={item.id} open={item.id === chapter.id}>
                  <summary>{item.id < CHAPTERS.length ? `${item.id}장. ${item.title}` : item.title}</summary>
                  <ol>
                    {STEP0.map((entry, i) => entry.chapter === item.id && (
                      <li key={entry.id}>
                        <button type="button" className={'small' + (i === index ? ' on' : '')} aria-current={i === index ? 'step' : undefined}
                          disabled={!isOpen(i, solved, level)} onClick={() => selectTask(i)}>
                          {solved.includes(entry.id) ? '✓ ' : isOpen(i, solved, level) ? '' : '🔒 '}{entry.title}
                        </button>
                      </li>
                    ))}
                  </ol>
                </details>
              ))}
            </nav>
          </details>
          <div className="s0-main">
            <Step0Problem key={problem.id} problem={problem} solved={solved.includes(problem.id)} sceneReady={sceneState}
              onSolved={onSolved} showFrame={showFrame} onBridge={bridge} {...next} />
            <div className="stage s0-stage orbit-stage" ref={host}>
              <canvas ref={canvas} aria-label="내 답대로 움직이는 로봇 비트의 3D 장면" hidden={sceneState === false} />
              {sceneState && <>
                <CameraControls overview={() => scene.current?.overview()} changeFollow={on => { setFollow(on); scene.current?.setFollow(on); }} follow={follow} />
                <StageHint />
              </>}
              {sceneState === false && <p>이 브라우저에서 3D 화면을 열 수 없어요. 단계 설명으로 따라갈 수 있어요.</p>}
            </div>
            {lastOfChapter && solved.includes(problem.id) && <p className="s0-chapter"><b>{chapter.title}에서 배운 생각</b> {chapter.learned}</p>}
            {step0Done(solved) && index === STEP0.length - 1 && (
              <p className="mute">이제 도구 이름을 하나씩 만나 볼 차례예요. 배우기 › 도구 도감에서 도구가 움직이는 모습을 3D로 봐요.</p>
            )}
          </div>
        </div>
    </section>
  );
}
