import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { problems } from './problems.js';
import { mountLearningSession } from './learning/session.js';
import LearningPanels from './learning/LearningPanels.jsx';
import Playback from './visualization/Playback.jsx';

const stages = [...new Set(problems.map(problem => problem.stage))];
const initialStep = {
  count: 0, current: 0, message: '불러오는 중…',
  input: '', output: '', stats: [], variables: [],
};

function subscribeToProblem(callback) {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}

function readProblemId() {
  return window.location.hash.slice(1);
}

function ProblemNavigation({ problem }) {
  const index = problems.indexOf(problem);
  return (
    <header>
      <div className="bar">
        <a className="brand" href="#add-two">한걸음 알고리즘</a>
        <nav aria-label="문제 탐색">
          <button className="pn" aria-label="이전 문제" disabled={index === 0}
            onClick={() => { window.location.hash = problems[index - 1].id; }}>◀</button>
          <select aria-label="문제 고르기" value={problem.id}
            onChange={event => { window.location.hash = event.target.value; }}>
            {stages.map(stage => (
              <optgroup key={stage} label={stage}>
                {problems.filter(item => item.stage === stage).map(item => (
                  <option key={item.id} value={item.id}>{item.title} · {item.level}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <button className="pn" aria-label="다음 문제" disabled={index === problems.length - 1}
            onClick={() => { window.location.hash = problems[index + 1].id; }}>▶</button>
        </nav>
      </div>
    </header>
  );
}

function ProblemStatement({ problem }) {
  return (
    <div id="doc">
      <h1>{problem.title}</h1>
      <div className="tags">
        {problem.tags.map(tag => <span key={tag}>{tag}</span>)}
        <small>{problem.stage} · 난이도 {problem.level} · 시간 제한 {problem.time} · 메모리 {problem.mem}</small>
      </div>
      {problem.complexity && (
        <div className="cx">
          <span>시간 복잡도<b>{problem.complexity.time}</b></span>
          <span>공간 복잡도<b>{problem.complexity.space}</b></span>
        </div>
      )}
      <details className="prob" open>
        <summary>문제 · 입력 · 출력 (눌러서 접기)</summary>
        <h2><b>문제</b></h2><p>{problem.statement}</p>
        <h2><b>입력</b></h2><p>{problem.input}</p>
        <h2><b>출력</b></h2><p>{problem.output}</p>
      </details>
    </div>
  );
}

function CopyInput({ input }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(input);
      clearTimeout(timer.current);
      setCopied(true);
      timer.current = setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  }
  return <button className="small" onClick={copy}>{copied ? '복사됨' : '복사'}</button>;
}

function ProblemExamples({ problem }) {
  return (
    <div id="docEx">
      <h2><b>예제</b></h2>
      {problem.ex.map(([input, output], index) => (
        <div className="ex" key={index}>
          <div><h3>예제 입력 {index + 1} <CopyInput input={input} /></h3><pre>{input}</pre></div>
          <div><h3>예제 출력 {index + 1}</h3><pre>{output}</pre></div>
        </div>
      ))}
      <details className="hint"><summary>힌트 보기</summary><p>{problem.hint}</p></details>
    </div>
  );
}

export default function App() {
  const id = useSyncExternalStore(subscribeToProblem, readProblemId);
  const problem = problems.find(candidate => candidate.id === id) ?? problems[0];
  const root = useRef(null);
  const session = useRef(null);
  const [mode, setMode] = useState('think');
  const [step, setStep] = useState(initialStep);
  const [locked, setLocked] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [scene, setScene] = useState(null);

  useLayoutEffect(() => {
    const learning = mountLearningSession(root.current, {
      onMode: setMode, onStep: setStep, onLock: setLocked, onPlaying: setPlaying, onScene: setScene,
    });
    session.current = learning;
    return () => {
      learning.dispose();
      session.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    document.title = problem.title + ' · 한걸음 알고리즘';
    session.current?.setProblem(problem);
  }, [problem]);

  useLayoutEffect(() => {
    if (mode === 'code') session.current?.syncEditor();
  }, [mode]);

  return (
    <div ref={root}>
      <ProblemNavigation problem={problem} />
      <main>
        <section className="left" aria-label="문제와 실행 화면">
          <ProblemStatement key={'statement-' + problem.id} problem={problem} />
          <Playback step={step} locked={locked} playing={playing} scene={scene} session={session} />
          <ProblemExamples key={'examples-' + problem.id} problem={problem} />
        </section>
        <LearningPanels mode={mode} onMode={nextMode => session.current?.selectMode(nextMode)} />
      </main>
      <footer><div>한걸음 알고리즘 · 학습용 프로토타입</div></footer>
    </div>
  );
}
