import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { problems } from './problems.js';
import ProblemDirectory from './learning/ProblemDirectory.jsx';
import { readThinkingNote } from './learning/thinking.js';
import ProblemWorkspace from './learning/ProblemWorkspace.jsx';
import { displayTitle } from './learning/judgments.js';
import JudgmentDrill from './learning/JudgmentDrill.jsx';
import { readProgress, recordProgress, writeProgress } from './learning/progress.js';
import { ResetLearned } from './learning/BeginnerPath.jsx';
import HomeGuide from './learning/HomeGuide.jsx';
import { readLearnedTools, readLevel, readSkipLock, writeLearnedTools, writeLevel, writeSkipLock } from './learning/onboarding.js';
import { readSolved, writeSolved } from './learning/step0/progress.js';
import { readComplexity, writeComplexity } from './learning/complexity/complexityProgress.js';
import { nextProblem } from './learning/nextUp.js';
import { MENU, go, parseRoute, toolHref } from './routes.js';
import LearnPage from './learning/LearnPage.jsx';
import { LEVELS, drillLocked } from './learning/onboarding.js';

const stages = [...new Set(problems.map(problem => problem.stage))];
const emptyDirectoryFilters = { query: '', stage: '', section: '', level: '', status: '' };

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

export default function App() {
  const hash = useSyncExternalStore(subscribeToHash, readHash);
  const route = parseRoute(hash);
  const directoryPositionRef = useRef(0);
  const [directoryFilters, setDirectoryFilters] = useState(emptyDirectoryFilters);
  const [progress, setProgress] = useState(() => {
    const previous = readProgress(problems);
    const linkedId = readProblemId();
    return problems.some(item => item.id === linkedId) ? recordProgress(previous, linkedId) : previous;
  });
  const problem = problems.find(item => item.id === (route.page === 'problem' ? route.id : progress.lastId)) ?? problems[0];
  const [approaches, setApproaches] = useState(() => {
    const saved = {};
    for (const { id } of problems) {
      const plan = readThinkingNote(id, 'plan');
      if (plan) saved[id] = plan;
    }
    return saved;
  });
  const [level, setLevel] = useState(readLevel);
  const [learned, setLearned] = useState(readLearnedTools);
  const [skipLock, setSkipLock] = useState(readSkipLock);
  const [step0Solved, setStep0Solved] = useState(readSolved);

  const [complexity, setComplexity] = useState(readComplexity);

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
    if (titles[route.page]) document.title = titles[route.page] + ' · 한걸음 알고리즘';
  }, [route.page]);

  function selectProblem(nextId, mode) {
    if (route.page === 'problems') directoryPositionRef.current = window.scrollY;
    setProgress(previous => recordProgress(previous, nextId, mode));
    go('#' + nextId);
  }

  const recordActivity = useCallback((id, mode, event) => {
    setProgress(previous => recordProgress(previous, id, mode, event));
  }, []);

  const completeApproach = useCallback(id => {
    setApproaches(previous => previous[id] === undefined ? { ...previous, [id]: '' } : previous);
  }, []);

  function reviewApproach(id, plan) {
    setApproaches(previous => ({ ...previous, [id]: plan }));
    if (plan) recordActivity(id, 'think', 'working');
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
    selectProblem(problemId, 'guide');
  }

  function solveStep0(id) {
    setStep0Solved(previous => {
      if (previous.includes(id)) return previous;
      const next = [...previous, id];
      writeSolved(next);
      return next;
    });
  }

  const finishComplexity = useCallback(id => {
    setComplexity(previous => {
      if (previous.includes(id)) return previous;
      const next = [...previous, id];
      writeComplexity(next);
      return next;
    });
  }, []);

  const openPath = () => go(toolHref());
  const levelMenu = { level, onLevel: chooseLevel, learned, onReset: resetLearned, skipLock, onSkipLock: chooseSkipLock };
  const titleOf = id => displayTitle(problems.find(item => item.id === id), !approaches[id]);
  const recent = problems.find(item => item.id === progress.lastId);
  const recentSolved = progress.records[progress.lastId]?.status === 'solved';
  const recentProblem = recent && { title: titleOf(recent.id), label: recentSolved ? '복습하기' : '이어서 풀기', onClick: resumeProblem };

  const upNext = nextProblem(problems, progress, problem.id);

  function resumeProblem() {
    const nextId = progress.lastId;
    if (!nextId) return;
    const nextMode = recentSolved ? 'guide' : progress.records[nextId]?.mode ?? 'think';
    selectProblem(nextId, nextMode);
  }

  return (
    <>
      <SiteNav page={route.page} levelMenu={levelMenu} drillOpen={!drillLocked(level, learned, skipLock)}
        resume={recent && !(route.page === 'problem' && recent.id === problem.id) ? recentProblem : null} />
      <main>
        {route.page === 'home' && (
          <div className="page-wrap">
            <HomeGuide level={level} onLevel={chooseLevel} learned={learned} skipLock={skipLock} step0Solved={step0Solved} complexity={complexity}
              problems={problems} progress={progress} titleOf={titleOf} recentProblem={recentProblem} onTry={tryTool} onSelect={selectProblem} onResume={resumeProblem}
              onTools={openPath} go={go} />
          </div>
        )}
        {route.page === 'learn' && (
          <div className="page-wrap">
            <LearnPage route={route} level={level} learned={learned} onLearn={learnTool} resets={resets}
              step0Solved={step0Solved} onSolved={solveStep0} complexity={complexity} onComplexity={finishComplexity} onTry={tryTool} onPractice={selectProblem} />
          </div>
        )}
        {route.page === 'problems' && (
          <div className="page-wrap">
            <ProblemDirectory current={problem} problems={problems} stages={stages} progress={progress} onSelect={selectProblem}
              recentProblem={recentProblem} filters={directoryFilters} onFilters={setDirectoryFilters} onReset={() => setDirectoryFilters(emptyDirectoryFilters)} />
          </div>
        )}
        <div className="page-wrap" hidden={route.page !== 'drill'}>
          <JudgmentDrill active={route.page === 'drill'} onSelect={selectProblem} level={level} learned={learned} skipLock={skipLock} onLocked={openPath} />
        </div>
        {route.page === 'problem' && (
          <ProblemWorkspace key={problem.id} problem={problem} initialMode={progress.records[problem.id]?.mode}
            approach={approaches[problem.id]} solved={progress.records[problem.id]?.status === 'solved'}
            level={level} learned={learned} skipLock={skipLock} onLearn={learnTool} onOpenPath={openPath}
            next={upNext && { title: titleOf(upNext.id), onClick: () => selectProblem(upNext.id) }}
            onReview={reviewApproach} onActivity={recordActivity} onApproachComplete={completeApproach} />
        )}
      </main>
      <footer><div>한걸음 알고리즘 · 학습용 프로토타입</div></footer>
    </>
  );
}
