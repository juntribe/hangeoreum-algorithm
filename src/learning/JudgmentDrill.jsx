import { useEffect, useState } from 'react';
import { problems } from '../problems.js';
import { displayStatement, displayTitle, judgeTool, verifiedProblemIds } from './judgments.js';
import { JudgmentComparison, JudgmentForm } from './StrategyExercise.jsx';
import { emptyJudgment } from './thinking.js';
import GuidedJudgment from './GuidedJudgment.jsx';
import { UNLOCK_COUNT, drillLocked, learnedCount } from './onboarding.js';
import { pickDrill } from './webCases.js';

const LIMIT = 60;
const pool = problems.filter(problem => verifiedProblemIds.includes(problem.id));
const titleOf = new Map(problems.map(problem => [problem.id, problem.title]));


export default function JudgmentDrill({ active, onSelect, level, learned = [], skipLock = false, onLocked }) {
  const [problem, setProblem] = useState(null);
  const [judgment, setJudgment] = useState(emptyJudgment);
  const [submitted, setSubmitted] = useState(false);
  const [timed, setTimed] = useState(false);
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(0);
  const [score, setScore] = useState({ right: 0, total: 0 });

  const running = timed && problem && !submitted;
  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [running]);

  function start(previousId) {
    setProblem(pickDrill(pool, previousId, score.total));
    setJudgment(emptyJudgment);
    setSubmitted(false);
    setStartedAt(Date.now());
    setNow(Date.now());
  }

  // 처음 이 화면에 들어올 때 첫 문제를 고른다. 화면을 떠나도 점수와 문제는 그대로 둔다.
  useEffect(() => { if (active && !problem && !drillLocked(level, learned, skipLock)) start(); }, [active, level, learned, skipLock]); // eslint-disable-line react-hooks/exhaustive-deps, react/set-state-in-effect

  function submit(next = judgment) {
    setJudgment(next);
    const verdict = judgeTool(problem, next.tool);
    const right = verdict.kind === 'model' || verdict.kind === 'alternative';
    setScore(previous => ({ right: previous.right + (right ? 1 : 0), total: previous.total + 1 }));
    setNow(Date.now());
    setSubmitted(true);
  }

  const elapsed = Math.max(0, Math.floor((now - startedAt) / 1000));
  const left = LIMIT - elapsed;

  if (drillLocked(level, learned, skipLock)) {
    return (
      <section className="lesson-dialog lesson-page drill-dialog" aria-labelledby="drillTitle">
        <div className="dialog-heading">
          <div>
            <h2 id="drillTitle">빠른 판단 연습 🔒</h2>
            <p>도구 도감에서 체험 도구 {UNLOCK_COUNT}개를 모두 익히거나, 위쪽 '내 수준' 메뉴에서 잠금 건너뛰기를 켜면 열려요. 지금 {learnedCount(learned)}/{UNLOCK_COUNT}개 익혔어요.</p>
          </div>
        </div>
        <div className="runbar"><button className="go" onClick={onLocked}>도구 도감에서 도구 익히기</button></div>
      </section>
    );
  }

  return (
    <section className="lesson-dialog lesson-page drill-dialog" aria-labelledby="drillTitle">
        <div className="dialog-heading">
          <div>
            <h2 id="drillTitle">빠른 판단 연습</h2>
            <p>코드를 쓰지 않고 문제만 보고 꺼낼 도구를 고르는 연습이에요. 4문제마다 웹 실무 상황이 하나씩 섞여요. 이번 연습 {score.total}문제 중 {score.right}문제 타당.</p>
          </div>
          <div className="directory-actions">
            <label className="tog"><input type="checkbox" checked={timed} onChange={event => { setTimed(event.target.checked); setStartedAt(Date.now()); setNow(Date.now()); }} /> {LIMIT}초 타이머</label>
          </div>
        </div>
        {problem && (
          <div className="drill-body">
            <section className="drill-problem" aria-labelledby="drillProblemTitle">
              {problem.web && <span className="web-badge">실무 상황</span>}
              <h3 id="drillProblemTitle">{displayTitle(problem, !submitted)}</h3>
              <p>{displayStatement(problem, !submitted)}</p>
              <p className="mute"><b>{problem.web ? '규모' : '입력'}</b> {problem.input}</p>
              {timed && !submitted && (
                <p className={'drill-timer' + (left <= 0 ? ' over' : '')} role="timer" aria-live="off">
                  {left > 0 ? `남은 시간 ${left}초` : '시간이 다 됐어요. 지금 생각대로 제출해 보세요.'}
                </p>
              )}
            </section>
            {submitted ? (
              <>
                {timed && <p className="mute">판단하는 데 {elapsed}초 걸렸어요.</p>}
                <JudgmentComparison problem={problem} judgment={judgment} />
                <div className="runbar">
                  <button className="go" onClick={() => start(problem.id)}>다음 문제</button>
                  {problem.web ? (
                    <button onClick={() => { onSelect(problem.same); }}>코테에서 같은 모양: {titleOf.get(problem.same)} 풀기</button>
                  ) : (
                    <button onClick={() => { onSelect(problem.id); }}>이 문제 풀러 가기</button>
                  )}
                </div>
              </>
            ) : level === 'beginner' ? (
              <GuidedJudgment key={problem.id} problem={problem} idPrefix="drill-guided-" onSubmit={submit}
                submitLabel="판단 제출" extra={<button type="button" onClick={() => start(problem.id)}>다른 문제</button>} />
            ) : (
              <JudgmentForm idPrefix="drill-" value={judgment} onChange={setJudgment} onSubmit={() => submit()}
                submitLabel="판단 제출" extra={<button type="button" onClick={() => start(problem.id)}>다른 문제</button>} />
            )}
          </div>
        )}
    </section>
  );
}
