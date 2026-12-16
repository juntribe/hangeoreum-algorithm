import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { problems } from './problems.js';
import { mountLearningSession } from './learning/session.js';
import LearningPanels from './learning/LearningPanels.jsx';
import Playback from './visualization/Playback.jsx';
import ProblemDirectory from './learning/ProblemDirectory.jsx';
import { courseReferences, originalProblemURL } from './curriculum/inflearn-course.js';
import { readThinkingNote } from './learning/thinking.js';
import { displayStatement, displayTitle } from './learning/judgments.js';
import JudgmentDrill from './learning/JudgmentDrill.jsx';
import { readProgress, recordProgress, writeProgress } from './learning/progress.js';
import BeginnerPath from './learning/BeginnerPath.jsx';
import { readLearnedTools, readLevel, readSkipLock, writeLearnedTools, writeLevel, writeSkipLock } from './learning/onboarding.js';
import ThinkingBasics from './learning/step0/ThinkingBasics.jsx';
import ListRace from './learning/race/ListRace.jsx';
import { readSolved, writeSolved } from './learning/step0/progress.js';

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

function ProblemNavigation({ problem, progress, masked, onSelect, onResume, path, thinking, race }) {
  const index = problems.indexOf(problem);
  return (
    <header>
      <div className="bar">
        <a className="brand" href="#add-two">한걸음 알고리즘</a>
        <nav aria-label="문제 탐색">
          <button className="pn" aria-label="이전 문제" disabled={index === 0}
            onClick={() => onSelect(problems[index - 1].id)}>◀</button>
          <select aria-label="문제 고르기" value={problem.id}
            onChange={event => onSelect(event.target.value)}>
            {stages.map(stage => (
              <optgroup key={stage} label={masked ? stage.split('.')[0] + '단계' : stage}>
                {problems.filter(item => item.stage === stage).map(item => (
                  <option key={item.id} value={item.id}>{displayTitle(item, masked)} · {item.level}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <button className="pn" aria-label="다음 문제" disabled={index === problems.length - 1}
            onClick={() => onSelect(problems[index + 1].id)}>▶</button>
        </nav>
        <div className="directory-actions">
          <ThinkingBasics {...thinking} />
          <BeginnerPath {...path} />
          <ListRace request={race} />
          <JudgmentDrill onSelect={onSelect} level={path.level} learned={path.learned} skipLock={path.skipLock} onLocked={path.onOpen} />
          <ProblemDirectory current={problem} problems={problems} stages={stages} progress={progress} onSelect={onSelect} onResume={onResume} />
        </div>
      </div>
    </header>
  );
}

function ProblemStatement({ problem, revealSolution }) {
  const sources = courseReferences.get(problem.id) ?? [];
  return (
    <div id="doc">
      <h1>{displayTitle(problem, !revealSolution)}</h1>
      <div className="tags">
        {revealSolution && problem.tags.map(tag => <span key={tag}>{tag}</span>)}
        <small>{revealSolution && problem.stage + ' · '}난이도 {problem.level} · 시간 제한 {problem.time} · 메모리 {problem.mem}</small>
      </div>
      {revealSolution && problem.complexity && (
        <div className="cx">
          <span>시간 복잡도<b>{problem.complexity.time}</b></span>
          <span>공간 복잡도<b>{problem.complexity.space}</b></span>
        </div>
      )}
      <details className="prob" open>
        <summary>문제 · 입력 · 출력 (눌러서 접기)</summary>
        <h2><b>문제</b></h2><p>{displayStatement(problem, !revealSolution)}</p>
        <h2><b>입력</b></h2><p>{problem.input}</p>
        <h2><b>출력</b></h2><p>{problem.output}</p>
        {sources.length > 0 && (
          <div className="source-problem">
            <h2><b>{sources[0].related ? '관련 강의 문제' : '원문'}</b></h2>
            <ul>
              {sources.map(source => (
                <li key={source.platform + source.number}>
                  <a href={originalProblemURL(source)} target="_blank" rel="noreferrer">
                    {source.title} ({source.platform} {source.number})
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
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

function ProblemExamples({ problem, revealSolution }) {
  return (
    <div id="docEx">
      <h2><b>예제</b></h2>
      {problem.ex.map(([input, output], index) => {
        const example = (
          <div className="ex" key={index}>
            <div><h3>예제 입력 {index + 1} <CopyInput input={input} /></h3><pre>{input}</pre></div>
            <div><h3>예제 출력 {index + 1}</h3><pre>{output}</pre></div>
          </div>
        );
        return !revealSolution && index > 0
          ? <details className="hint" key={index}><summary>예제 {index + 1} 보기</summary>{example}</details>
          : example;
      })}
      {revealSolution && <details className="hint"><summary>힌트 보기</summary><p>{problem.hint}</p></details>}
    </div>
  );
}

export default function App() {
  const id = useSyncExternalStore(subscribeToProblem, readProblemId);
  const problem = problems.find(candidate => candidate.id === id) ?? problems[0];
  const root = useRef(null);
  const session = useRef(null);
  const resume = useRef(null);
  const [progress, setProgress] = useState(() => {
    const previous = readProgress(problems);
    const linkedId = readProblemId();
    return problems.some(item => item.id === linkedId) ? recordProgress(previous, linkedId) : previous;
  });
  const [approaches, setApproaches] = useState(() => {
    const saved = {};
    for (const { id } of problems) {
      const plan = readThinkingNote(id, 'plan');
      if (plan) saved[id] = plan;
    }
    return saved;
  });
  const approach = approaches[problem.id];
  const [mode, setMode] = useState('think');
  const [step, setStep] = useState(initialStep);
  const [locked, setLocked] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [scene, setScene] = useState(null);
  const revealSolution = mode !== 'think' || approach !== undefined;
  const [level, setLevel] = useState(readLevel);
  const [learned, setLearned] = useState(readLearnedTools);
  const [skipLock, setSkipLock] = useState(readSkipLock);
  const [pathSignal, setPathSignal] = useState(0);
  const [step0Solved, setStep0Solved] = useState(readSolved);
  const [step0Signal, setStep0Signal] = useState(0);
  const [race, setRace] = useState(null);

  useEffect(() => { writeProgress(progress); }, [progress]);

  useLayoutEffect(() => {
    const learning = mountLearningSession(root.current, {
      onMode: setMode, onStep: setStep, onLock: setLocked, onPlaying: setPlaying, onScene: setScene,
      onActivity: (id, mode, event) => setProgress(previous => recordProgress(previous, id, mode, event)),
    });
    session.current = learning;
    return () => {
      learning.dispose();
      session.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    session.current?.setProblem(problem);
    if (resume.current?.id === problem.id) {
      session.current?.selectMode(resume.current.mode);
      resume.current = null;
    }
  }, [problem]);

  useEffect(() => {
    function rememberHash() {
      const nextId = readProblemId();
      if (problems.some(item => item.id === nextId)) setProgress(previous => recordProgress(previous, nextId));
    }
    window.addEventListener('hashchange', rememberHash);
    return () => window.removeEventListener('hashchange', rememberHash);
  }, []);

  useEffect(() => {
    document.title = displayTitle(problem, !revealSolution) + ' · 한걸음 알고리즘';
  }, [problem, revealSolution]);

  useLayoutEffect(() => {
    if (mode === 'code') session.current?.syncEditor();
  }, [mode]);

  function selectProblem(nextId) {
    setProgress(previous => recordProgress(previous, nextId));
    window.location.hash = nextId;
  }

  function recordThinking() {
    setProgress(previous => recordProgress(previous, problem.id, mode, 'working'));
  }

  function reviewApproach(plan) {
    setApproaches(previous => ({ ...previous, [problem.id]: plan }));
    if (plan) recordThinking();
  }

  function chooseLevel(nextLevel) {
    setLevel(nextLevel);
    writeLevel(nextLevel);
  }

  function learnTool(tool) {
    setLearned(previous => {
      if (previous.includes(tool)) return previous;
      const next = [...previous, tool];
      writeLearnedTools(next);
      return next;
    });
  }

  function resetLearned() {
    setLearned([]);
    writeLearnedTools([]);
  }

  function chooseSkipLock(next) {
    setSkipLock(next);
    writeSkipLock(next);
  }

  function tryTool(problemId) {
    if (problemId === problem.id) session.current?.selectMode('guide');
    else resume.current = { id: problemId, mode: 'guide' };
    selectProblem(problemId);
  }

  function solveStep0(id) {
    setStep0Solved(previous => {
      if (previous.includes(id)) return previous;
      const next = [...previous, id];
      writeSolved(next);
      return next;
    });
  }

  const openPath = () => setPathSignal(count => count + 1);
  const openStep0 = () => setStep0Signal(count => count + 1);
  const path = { level, onLevel: chooseLevel, learned, onLearn: learnTool, onReset: resetLearned, skipLock, onSkipLock: chooseSkipLock, onTry: tryTool, onPractice: selectProblem, onRace: id => setRace(previous => ({ id, seq: (previous?.seq ?? 0) + 1 })), openSignal: pathSignal, onOpen: openPath, step0Solved, onStep0: openStep0 };
  const thinking = { level, solved: step0Solved, onSolved: solveStep0, openSignal: step0Signal, onFinish: openPath, onTry: tryTool };

  function resumeProblem() {
    const nextId = progress.lastId;
    if (!nextId) return;
    const nextMode = progress.records[nextId]?.mode ?? "think";
    if (nextId === problem.id) session.current?.selectMode(nextMode);
    else resume.current = { id: nextId, mode: nextMode };
    selectProblem(nextId);
  }

  return (
    <div ref={root}>
      <ProblemNavigation problem={problem} progress={progress} masked={!revealSolution} onSelect={selectProblem} onResume={resumeProblem} path={path} thinking={thinking} race={race} />
      <main>
        <section className="left" aria-label="문제와 실행 화면">
          <ProblemStatement key={'statement-' + problem.id} problem={problem} revealSolution={revealSolution} />
          <Playback step={step} locked={locked} playing={playing} scene={scene} session={session} hidden={!revealSolution} />
          <ProblemExamples key={'examples-' + problem.id} problem={problem} revealSolution={revealSolution} />
        </section>
        <LearningPanels mode={mode} onMode={nextMode => session.current?.selectMode(nextMode)}
          problem={problem} approach={approach} onReview={reviewApproach} onReasonSaved={recordThinking}
          level={level} learned={learned} skipLock={skipLock} onLearn={learnTool} onOpenPath={openPath} />
      </main>
      <footer><div>한걸음 알고리즘 · 학습용 프로토타입</div></footer>
    </div>
  );
}
