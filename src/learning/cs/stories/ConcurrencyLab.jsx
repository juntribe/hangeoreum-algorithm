import { useEffect, useRef, useState } from 'react';
import CameraControls from '../../../visualization/CameraControls.jsx';
import CoreCode from '../../implementation/CoreCode.jsx';
import InterviewTalk from './InterviewTalk.jsx';
import { StoryLinks } from './StoryLab.jsx';
import { THREADS, canRun, concurrencyExamples, describeStep, isDeadlocked, isDone, lockRing, nextOp, outcome, questionFor, replay } from './concurrency.js';
import './stories.css';

const links = [{ cs: 'cpu-scheduling', label: 'CPU 스케줄링 실험하기' }, { cs: 'transaction', label: '트랜잭션 실험하기' },
  { href: 'https://docs.oracle.com/javase/tutorial/essential/concurrency/deadlock.html', label: 'Java 교착 상태 안내 (영어)' }];

function LockRing({ view }) {
  const host = useRef(null), canvas = useRef(null), scene = useRef(null);
  const [ready, setReady] = useState(null);
  useEffect(() => {
    let cancelled = false;
    import('../../../visualization/labScene.js').then(({ createLabScene }) => {
      if (cancelled) return;
      scene.current = createLabScene(host.current, canvas.current);
      setReady(true);
    }).catch(() => { if (!cancelled) setReady(false); });
    return () => { cancelled = true; scene.current?.dispose(); scene.current = null; };
  }, []);
  useEffect(() => { if (ready) scene.current?.set(view); }, [ready, view]);
  return (
    <div className="stage lab3d lock-ring" ref={host}>
      {ready && <CameraControls overview={() => scene.current?.overview()} />}
      <canvas ref={canvas} hidden={ready === false} aria-label="스레드와 잠금이 서로 가지고 기다리는 관계를 보여 주는 3D 장면" />
      {ready === false && <p>이 브라우저에서 3D 화면을 열 수 없어요. 아래 상태판으로 따라갈 수 있어요.</p>}
    </div>
  );
}

function threadNote(example, state, thread) {
  if (!nextOp(example, state, thread)) return '끝남';
  if (state.waiting[thread]) return `잠금 ${state.waiting[thread]} 기다리는 중`;
  return '실행할 수 있음';
}

function ThreadPanel({ example, state, thread }) {
  return (
    <section className="cs-panel" aria-label={'스레드 ' + thread}>
      <h3>스레드 {thread} <small>{threadNote(example, state, thread)}</small></h3>
      <div className="cs-lab-panel-body">
        <ol className="thread-ops">
          {example.programs[thread].map((op, i) => (
            <li key={i} data-past={i < state.pc[thread] || undefined} data-waiting={(i === state.pc[thread] && state.waiting[thread]) || undefined}
              aria-current={i === state.pc[thread] ? 'step' : undefined}>{op.label}</li>
          ))}
        </ol>
        {example.shared && <p className="cs-lab-status">자기 변수 <b>{state.value[thread] === null ? '비어 있음' : state.value[thread].toLocaleString('ko-KR') + '원'}</b></p>}
      </div>
    </section>
  );
}

function ConcurrencyRun({ example }) {
  const [picks, setPicks] = useState([]);
  const [answers, setAnswers] = useState({});
  const state = replay(example, picks);
  const question = questionFor(example, state);
  const answer = question && answers[question.id];
  const correct = question && answer === question.answer;
  const held = question && !correct;
  const end = outcome(example, state);
  const ring = example.locks?.length === 2;
  const [view, setView] = useState(() => lockRing(example, state));
  function move(next) { setPicks(next); if (ring) setView(lockRing(example, replay(example, next))); }

  return (
    <>
      <p className="cs-situation">{example.situation}</p>
      <p className="story-mission"><b>도전</b> {example.mission}</p>
      {ring && <LockRing view={view} />}
      <div className="cs-workspace cs-comparison thread-board">
        {THREADS.map(thread => <ThreadPanel key={thread} example={example} state={state} thread={thread} />)}
      </div>
      <p className="thread-shared">
        {example.shared && <span>함께 쓰는 잔액 <b>{state.balance.toLocaleString('ko-KR')}원</b></span>}
        {example.locks?.map(key => <span key={key}>잠금 {key} <b>{state.owner[key] ? `스레드 ${state.owner[key]}가 가짐` : '비어 있음'}</b></span>)}
      </p>
      <p className="cs-step" role="status">{describeStep(example, state)}</p>
      {question && (
        <fieldset className="cs-question">
          <legend>{question.prompt}</legend>
          <div className="cs-answers">
            {question.options.map(option => (
              <button key={option.value} type="button" aria-pressed={answer === option.value} aria-disabled={correct || undefined}
                onClick={() => { if (!correct) setAnswers({ ...answers, [question.id]: option.value }); }}>{option.label}</button>
            ))}
          </div>
          <p role="status" className={correct ? 'fb ok' : 'fb no'}>{correct ? question.explanation : answer !== undefined ? question.hint : ''}</p>
        </fieldset>
      )}
      <div className="cs-controls">
        <button type="button" disabled={!picks.length} onClick={() => move([])}>처음부터</button>
        <button type="button" disabled={!picks.length} onClick={() => move(picks.slice(0, -1))}>한 줄 되돌리기</button>
        {THREADS.map(thread => (
          <button type="button" className="go" key={thread} disabled={held || !canRun(example, state, thread)} onClick={() => move([...picks, thread])}>스레드 {thread} 한 줄 실행</button>
        ))}
        <span role="status" className="mute">{isDeadlocked(example, state) ? '둘 다 멈춤' : isDone(example, state) ? '모두 끝남' : `${picks.length}번 실행`}</span>
      </div>
      {end && <p className="cs-step story-result" data-bad={end.bad || undefined} role="status">{end.text}</p>}
      <CoreCode code={example.core} now={state.last ? [state.last.op.at] : []} note={state.last && `스레드 ${state.last.thread}가 실행했어요.`} />
    </>
  );
}

export default function ConcurrencyLab() {
  const [selected, setSelected] = useState(concurrencyExamples[0].id);
  const example = concurrencyExamples.find(item => item.id === selected);
  return (
    <>
      <div className="cs-lab-input story-pick">
        <label>예제 <select value={selected} onChange={event => setSelected(event.target.value)}>
          {concurrencyExamples.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select></label>
      </div>
      <ConcurrencyRun key={selected} example={example} />
      <p className="mute cs-lab-note">실제로는 운영체제가 순서를 정해서 실행할 때마다 달라질 수 있어요. 여기서는 그 순서를 직접 정해 보는 모형이에요. balance += amount처럼 한 줄로 적어도 안에서는 읽기, 더하기, 쓰기로 나뉘어요.</p>
      <InterviewTalk id="concurrency" />
      <StoryLinks links={links} />
    </>
  );
}
