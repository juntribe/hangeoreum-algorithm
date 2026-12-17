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
import { ResetLearned } from './learning/BeginnerPath.jsx';
import HomeGuide from './learning/HomeGuide.jsx';
import { readLearnedTools, readLevel, readSkipLock, writeLearnedTools, writeLevel, writeSkipLock } from './learning/onboarding.js';
import { readSolved, writeSolved } from './learning/step0/progress.js';
import { MENU, go, parseRoute, toolHref } from './routes.js';
import LearnPage from './learning/LearnPage.jsx';
import { LEVELS, drillLocked } from './learning/onboarding.js';

const stages = [...new Set(problems.map(problem => problem.stage))];
const initialStep = {
  count: 0, current: 0, message: '불러오는 중…',
  input: '', output: '', stats: [], variables: [], legend: [],
};

function subscribeToHash(callback) {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}

const readHash = () => window.location.hash;

function readProblemId() {
  const route = parseRoute(window.location.hash);
  return route.page === 'problem' ? route.id : null;
}

// 사이트 상단 메뉴. 새 기능은 단추를 늘리지 않고 메뉴 안 화면으로 들어간다.
// 내 수준과 자주 쓰지 않는 설정(익힘 기록 초기화, 잠금 건너뛰기)을 한곳에 모은다.
function LevelMenu({ level, onLevel, learned, onReset, skipLock, onSkipLock }) {
  const levelLabel = LEVELS.find(item => item.id === level)?.label;
  return (
    <details className="level-menu">
      <summary className="chip">내 수준: {levelLabel ?? '고르기'} ▾</summary>
      <div className="level-pop">
        <fieldset className="level-choice">
          <legend>내 수준</legend>
          {LEVELS.map(item => (
            <label key={item.id} className={level === item.id ? 'on' : undefined}>
              <input type="radio" name="hg-level" value={item.id} checked={level === item.id} onChange={() => onLevel(item.id)} />
              <span><b>{item.label}</b><small>{item.about}</small></span>
            </label>
          ))}
        </fieldset>
        {level === 'beginner' && (
          <div className="path-controls">
            <label className="tog">
              <input type="checkbox" checked={skipLock} onChange={event => onSkipLock(event.target.checked)} />
              익힘 건너뛰고 빠른 판단 연습 바로 열기
            </label>
            <ResetLearned count={learned.length} onReset={onReset} />
          </div>
        )}
      </div>
    </details>
  );
}

function SiteNav({ page, resume, drillOpen, levelMenu }) {
  return (
    <header>
      <div className="bar">
        <a className="brand" href="#/">한걸음 알고리즘</a>
        <nav className="site-menu" aria-label="사이트 메뉴">
          {MENU.map(item => (
            <a key={item.page} href={item.href} aria-current={page === item.page || (page === 'problem' && item.page === 'problems') ? 'page' : undefined}>
              {item.label}{item.page === 'drill' && !drillOpen ? ' 🔒' : ''}
            </a>
          ))}
        </nav>
        <div className="site-status">
          {resume && <button className="chip" onClick={resume.onClick}>{resume.label} ▸ {resume.title}</button>}
          <LevelMenu {...levelMenu} />
        </div>
      </div>
    </header>
  );
}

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
        <div className="cx">
          <span>시간 복잡도<b>{problem.complexity.time}</b></span>
          <span>공간 복잡도<b>{problem.complexity.space}</b></span>
        </div>
      )}
      <details className="prob" open={!reviewing}>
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
    </div>
  );
}

export default function App() {
  const hash = useSyncExternalStore(subscribeToHash, readHash);
  const route = parseRoute(hash);
  // 다른 화면에 가 있어도 문제 화면은 마지막으로 연 문제를 그대로 들고 있는다.
  const [shownId, setShownId] = useState(() => readProblemId() ?? readProgress(problems).lastId ?? problems[0].id);
  if (route.page === 'problem' && route.id !== shownId) setShownId(route.id);
  const problem = problems.find(candidate => candidate.id === shownId) ?? problems[0];
  const root = useRef(null);
  const problemWorkspace = useRef(null);
  const session = useRef(null);
  const resume = useRef(null);
  const directoryPositionRef = useRef(0);
  const [directoryFilters, setDirectoryFilters] = useState({ query: '', stage: '', section: '', level: '', status: '' });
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
  const [step0Solved, setStep0Solved] = useState(readSolved);

  useEffect(() => { writeProgress(progress); }, [progress]);

  useLayoutEffect(() => {
    if (route.page !== 'problems') return undefined;
    window.scrollTo(0, directoryPositionRef.current);
    function rememberScroll() {
      if (parseRoute(window.location.hash).page === 'problems') directoryPositionRef.current = window.scrollY;
    }
    window.addEventListener('scroll', rememberScroll, { passive: true });
    return () => window.removeEventListener('scroll', rememberScroll);
  }, [route.page]);

  useLayoutEffect(() => {
    const learning = mountLearningSession(root.current, {
      onMode: setMode, onStep: setStep, onLock: setLocked, onPlaying: setPlaying, onScene: setScene,
      onActivity: (id, mode, event) => setProgress(previous => recordProgress(previous, id, mode, event)),
      onApproachComplete: id => setApproaches(previous => previous[id] === undefined ? { ...previous, [id]: '' } : previous),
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
    const titles = { home: '홈', learn: '배우기', problems: '문제 목록', drill: '빠른 판단 연습' };
    const head = route.page === 'problem' ? displayTitle(problem, !revealSolution) : titles[route.page];
    document.title = head + ' · 한걸음 알고리즘';
  }, [route.page, problem, revealSolution]);

  useLayoutEffect(() => {
    if (mode === 'code') session.current?.syncEditor();
    if (mode === 'guide' && route.page === 'problem' && problemWorkspace.current.getBoundingClientRect().top < 0) {
      problemWorkspace.current.scrollIntoView({ block: 'start' });
    }
  }, [mode, route.page]);

  function selectProblem(nextId) {
    if (route.page === 'problems') directoryPositionRef.current = window.scrollY;
    setProgress(previous => recordProgress(previous, nextId));
    go('#' + nextId);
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

  const [resets, setResets] = useState(0);
  function resetLearned() {
    setLearned([]);
    writeLearnedTools([]);
    setResets(count => count + 1);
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

  const openPath = () => go(toolHref());
  const levelMenu = { level, onLevel: chooseLevel, learned, onReset: resetLearned, skipLock, onSkipLock: chooseSkipLock };
  const titleOf = id => displayTitle(problems.find(item => item.id === id), !approaches[id]);
  const recent = problems.find(item => item.id === progress.lastId);
  const recentSolved = progress.records[progress.lastId]?.status === 'solved';
  const recentProblem = recent && { title: titleOf(recent.id), label: recentSolved ? '복습하기' : '이어서 풀기', onClick: resumeProblem };

  function resumeProblem() {
    const nextId = progress.lastId;
    if (!nextId) return;
    const nextMode = recentSolved ? 'guide' : progress.records[nextId]?.mode ?? 'think';
    if (nextId === problem.id) session.current?.selectMode(nextMode);
    else resume.current = { id: nextId, mode: nextMode };
    selectProblem(nextId);
  }

  return (
    <div ref={root}>
      <SiteNav page={route.page} levelMenu={levelMenu} drillOpen={!drillLocked(level, learned, skipLock)}
        resume={recent && !(route.page === 'problem' && recent.id === problem.id) ? recentProblem : null} />
      {route.page === 'home' && (
        <div className="page-wrap">
          <HomeGuide level={level} onLevel={chooseLevel} learned={learned} skipLock={skipLock} step0Solved={step0Solved}
            problems={problems} progress={progress} titleOf={titleOf} recentProblem={recentProblem} onTry={tryTool} onSelect={selectProblem} onResume={resumeProblem}
            onTools={openPath} go={go} />
        </div>
      )}
      {route.page === 'learn' && (
        <div className="page-wrap">
          <LearnPage route={route} level={level} learned={learned} onLearn={learnTool} resets={resets}
            step0Solved={step0Solved} onSolved={solveStep0} onTry={tryTool} onPractice={selectProblem} />
        </div>
      )}
      {route.page === 'problems' && (
        <div className="page-wrap">
          <ProblemDirectory current={problem} problems={problems} stages={stages} progress={progress} onSelect={selectProblem}
            recentProblem={recentProblem} filters={directoryFilters} onFilters={setDirectoryFilters} />
        </div>
      )}
      <div className="page-wrap" hidden={route.page !== 'drill'}>
        <JudgmentDrill active={route.page === 'drill'} onSelect={selectProblem} level={level} learned={learned} skipLock={skipLock} onLocked={openPath} />
      </div>
      <main ref={problemWorkspace} className={mode === 'guide' ? 'guide-workspace' : undefined} hidden={route.page !== 'problem'}>
        <section className="left" aria-label="문제와 실행 화면">
          <ProblemStatement key={'statement-' + problem.id} problem={problem} revealSolution={revealSolution} reviewing={mode === 'guide'} />
          <Playback step={step} locked={locked} playing={playing} scene={scene} session={session} hidden={!revealSolution} />
          <ProblemExamples key={'examples-' + problem.id} problem={problem} revealSolution={revealSolution} />
        </section>
        <LearningPanels mode={mode} onMode={nextMode => session.current?.selectMode(nextMode)}
          problem={problem} approach={approach} solved={progress.records[problem.id]?.status === 'solved'} onReview={reviewApproach} onReasonSaved={recordThinking}
          level={level} learned={learned} skipLock={skipLock} onLearn={learnTool} onOpenPath={openPath} />
      </main>
      <footer><div>한걸음 알고리즘 · 학습용 프로토타입</div></footer>
    </div>
  );
}
