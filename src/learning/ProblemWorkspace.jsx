import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { courseReferences, originalProblemURL } from '../curriculum/inflearn-course.js';
import Playback from '../visualization/Playback.jsx';
import { complexityHref } from '../routes.js';
import { COMPLEXITY_WHY } from './complexity/why.js';
import { displayStatement, displayTitle } from './judgments.js';
import LearningPanels from './LearningPanels.jsx';
import { mountLearningSession } from './session.js';

const initialStep = {
  count: 0, current: 0, message: '불러오는 중…',
  input: '', output: '', stats: [], variables: [], legend: [],
};

function ProblemStatement({ problem, revealSolution, reviewing }) {
  const sources = courseReferences.get(problem.id) ?? [];
  return (
    <div id="doc">
      <h1>{displayTitle(problem, !revealSolution)}</h1>
      <div className="tags">
        {revealSolution && problem.tags.map(tag => <span key={tag}>{tag}</span>)}
        <small>{revealSolution && problem.stage + ' · '}난이도 {problem.level} · 시간 제한 {problem.time} · 메모리 {problem.mem}</small>
      </div>
      {revealSolution && problem.complexity && (
        <>
          <div className="cx">
            <span>시간 복잡도<b>{problem.complexity.time}</b></span>
            <span>공간 복잡도<b>{problem.complexity.space}</b></span>
          </div>
          <p className="cx-why"><b>왜 {problem.complexity.time}일까요?</b> {COMPLEXITY_WHY[problem.id]} <a href={complexityHref()}>시간 복잡도 배우기</a></p>
        </>
      )}
      <details className="prob" open={!reviewing}>
        <summary>문제 · 입력 · 출력</summary>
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
    </div>
  );
}

export default function ProblemWorkspace({ problem, initialMode = 'think', approach, solved, level, learned, skipLock, onLearn, onOpenPath, next, onReview, onActivity, onApproachComplete }) {
  const root = useRef(null);
  const session = useRef(null);
  const [entryMode] = useState(initialMode);
  const [mode, setMode] = useState(entryMode);
  const [step, setStep] = useState(initialStep);
  const [locked, setLocked] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [scene, setScene] = useState(null);
  const [graded, setGraded] = useState(null);
  const revealSolution = mode !== 'think' || approach !== undefined;

  useLayoutEffect(() => {
    const learning = mountLearningSession(root.current, {
      onMode: setMode, onStep: setStep, onLock: setLocked, onPlaying: setPlaying, onScene: setScene,
      onActivity, onApproachComplete, onGraded: setGraded,
    });
    session.current = learning;
    learning.setProblem(problem);
    learning.selectMode(entryMode);
    return () => {
      learning.dispose();
      session.current = null;
    };
  }, [problem, entryMode, onActivity, onApproachComplete]);

  useEffect(() => {
    if (revealSolution) session.current.ensureScene();
  }, [revealSolution]);

  useLayoutEffect(() => {
    if (mode === 'code') session.current.syncEditor();
    if (mode === 'guide' && root.current.getBoundingClientRect().top < 0) root.current.scrollIntoView({ block: 'start' });
  }, [mode]);

  useEffect(() => {
    document.title = displayTitle(problem, !revealSolution) + ' · 한걸음 알고리즘';
  }, [problem, revealSolution]);

  return (
    <div ref={root} className={'problem-workspace' + (mode === 'guide' ? ' guide-workspace' : '')}>
      <section className="left" aria-label="문제와 실행 화면">
        <ProblemStatement problem={problem} revealSolution={revealSolution} reviewing={mode === 'guide'} />
        <Playback step={step} locked={locked} playing={playing} scene={scene} session={session} hidden={!revealSolution} />
        <ProblemExamples problem={problem} revealSolution={revealSolution} />
      </section>
      <LearningPanels mode={mode} onMode={nextMode => session.current?.selectMode(nextMode)}
        problem={problem} approach={approach} solved={solved} onReview={plan => onReview(problem.id, plan)} onReasonSaved={() => onActivity(problem.id, mode, 'working')}
        level={level} learned={learned} skipLock={skipLock} onLearn={onLearn} onOpenPath={onOpenPath}
        next={next} graded={graded?.problemId === problem.id ? graded : null} />
    </div>
  );
}
