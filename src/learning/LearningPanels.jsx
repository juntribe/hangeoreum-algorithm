import StrategyExercise, { StrategyReview } from './StrategyExercise.jsx';
import { ToolCheck } from './BeginnerPath.jsx';
import { TOOL_GUIDE, starterFor } from './onboarding.js';
import { judgmentOf, toolLabel } from './judgments.js';
import PseudoStep from './PseudoCards.jsx';
import { csHref, implementationHref } from '../routes.js';
import { schedulingProblemId } from './cs/cpuScheduling.js';
import { indexProblemId } from './cs/dbIndex.js';
import { cacheProblemId } from './cs/lruCache.js';
import { callStackExampleFor } from './cs/callStack.js';
import ThinkStep from './ThinkStep.jsx';
import { lessonsFor } from './nextUp.js';
import CodeReview from './review/CodeReview.jsx';

// 문제 화면 3단계: ① 생각하기 → ② 코드 쓰기 → ③ 풀이 보기. 순서를 보여 주지만 잠그지는 않는다.
const tabs = [
  {mode: "think", id: "tabThink", label: "① 생각하기"},
  {mode: "code", id: "tabCode", label: "② 코드 쓰기"},
  {mode: "guide", id: "tabGuide", label: "③ 풀이 보기"},
];

export default function LearningPanels({mode, onMode, problem, approach, solved = false, onReview, onReasonSaved, level, learned, skipLock, onLearn, onOpenPath, next = null, graded = null}) {
  const problemId = problem.id;
  const csExample = callStackExampleFor(problemId);
  const starter = level === 'beginner' ? starterFor(problemId) : null;
  const beforeReview = approach === undefined;
  // 접근 점검(객관식)은 판단 세우기와 같은 질문을 다시 묻는다. 처음이에요는 안내형 판단에 이미 객관식이 있으니 숨기고
  // (안내형이 없는 문제만 보임), 익숙해요는 접어 둔 '빠른 확인'으로 둔다.
  const skipCheck = level === 'beginner' && Boolean(judgmentOf(problemId));
  const quickCheck = level !== 'beginner';
  const checkFirst = !quickCheck && !skipCheck;
  const num = n => (skipCheck || checkFirst ? n - 1 : n);
  return (
    <section className="right" aria-label="코드 작성">
      <div className="tabs steps" role="tablist" aria-label="풀이 단계">
        {tabs.map(tab => {
          const done = (tab.mode === 'think' && Boolean(approach)) || (tab.mode === 'code' && solved);
          return (
            <button key={tab.id} id={tab.id} role="tab" aria-selected={mode === tab.mode} className={done ? 'done' : undefined}
              aria-controls={tab.mode + "Pane"} onClick={() => onMode(tab.mode)}>{tab.label}{done ? ' ✓' : ''}</button>
          );
        })}
      </div>
      <div id="thinkPane" role="tabpanel" aria-labelledby="tabThink" hidden={mode !== "think"}>
        <ol className="think">
          {!checkFirst && <StrategyExercise key={problemId + '-' + level} problem={problem} approach={approach} onReview={onReview}
            level={level} learned={learned} skipLock={skipLock} onOpenPath={onOpenPath} />}
          <ThinkStep id="tk1" n={checkFirst ? 1 : 2} title={quickCheck ? '빠른 확인: 핵심 결정 맞히기 (선택)' : '접근 점검하기'}
            hidden={skipCheck || (quickCheck && beforeReview)} open={checkFirst} openKey={problemId}>
            <p className="goal" id="tkGoal"></p><div id="tkAsk"></div>
            {checkFirst && beforeReview && <button type="button" onClick={() => onReview('')}>다른 풀이 단서 보기</button>}
          </ThinkStep>
          <ThinkStep id="tk3" n={num(3)} title="막히면 힌트를 하나씩" hidden={beforeReview}>
            <ol className="hints" id="tkHints"></ol><button id="hintMore"></button>
            {problem.hint && <details className="hint"><summary>한 줄 요약 힌트 보기</summary><p>{problem.hint}</p></details>}
          </ThinkStep>
          <ThinkStep id="tk2" n={num(4)} title="3D에서 손으로 풀어 보기" hidden={beforeReview}>
            <p id="tkHand"></p>
            <div className="runbar"><button className="go" id="handGo">손으로 풀기 시작 ▶</button><span id="handScore"></span></div>
          </ThinkStep>
          <ThinkStep id="tkP" n={num(5)} title="수도코드로 적어 보기" hidden={beforeReview}>
            <PseudoStep problem={problem} level={level}>
            <textarea className="mine pseudo" id="pseudo" spellCheck={false} aria-label="내 수도코드" placeholder="예)&#10;입력에서 N을 읽는다&#10;N번 반복하면서&#10;    ...&#10;답을 출력한다"></textarea>
            <p className="pgate" id="pseudoGate"></p>
            <div className="runbar"><button className="go" id="pseudoCheck">모범 수도코드와 비교하기</button><span className="score" id="pseudoMsg" aria-live="polite"></span></div>
            <div id="pseudoCmp" hidden>
              <div className="pcmp"><div><h4>내 수도코드</h4><pre id="pMine"></pre></div><div><h4>모범 수도코드 (하나의 예)</h4><pre id="pModel"></pre></div></div>
              <p style={{marginTop:10}}>핵심 생각이 내 수도코드에 들어 있나요? 들어 있으면 체크하세요. 빠진 것은 고쳐 쓴 뒤 다시 비교해 봐요.</p>
              <ul className="keys" id="pKeys"></ul>
            </div>
            </PseudoStep>
          </ThinkStep>
          <li className="tk tk-go" id="tk4" hidden={beforeReview}><h3><span className="n">{num(6)}</span>코드로 옮기기</h3><p>시작 코드는 빈 뼈대만 있어요. 입력 읽기부터 출력까지 직접 써 보세요. 위에 쓴 수도코드는 주석으로 옮겨 드려요.</p><button className="go" id="toCode">② 코드 쓰러 가기 →</button></li>
        </ol>
      </div>
      <div id="codePane" role="tabpanel" aria-labelledby="tabCode" hidden={mode !== "code"}>
        <div className="runbar editor-toolbar">
          <select id="lang" aria-label="언어"><option value="java">Java</option><option value="py">Python</option></select>
          <button className="go" id="run">▶ 실행</button>
          <button id="stopRun" hidden>실행 중지</button>
          <button id="reset">처음 코드로</button>
        </div>
        <div className="ed"><div className="gut" id="gut" aria-hidden="true"></div><div className="edw"><div className="hl" id="hl"></div><pre className="sx" id="sx" aria-hidden="true"></pre><textarea id="src" spellCheck={false} autoCapitalize="off" autoComplete="off" autoCorrect="off" aria-label="Python 코드 편집기"></textarea></div></div>
        <p className="edtip" id="edtip">Tab은 들여쓰기, Enter는 들여쓰기를 이어 줍니다. 편집기에서 나가려면 Esc를 누른 뒤 Tab을 누르세요. Ctrl+Enter로 바로 실행할 수 있어요.</p>
        <section className="editor-io" aria-label="실행 입력과 결과">
          <select id="which" aria-label="실행할 입력"></select>
          <p className="run-status" id="runStatus" role="status" hidden></p>
          <label className="stdlab" htmlFor="mine">입력 (stdin) · input()이나 Scanner가 여기서 읽어요. 직접 고쳐도 돼요.</label>
          <textarea className="mine" id="mine" rows="3" spellCheck={false}></textarea>
          <div id="runOutput" hidden><h3>실행 출력</h3><pre className="out" id="stdout"></pre></div>
          <div className="judge" id="judge"></div>
          <div id="impNote"></div>
          <div id="banner"></div>
          {graded && (
            <div className="next-up">
              {next ? <button type="button" className="go" onClick={next.onClick}>다음 문제: {next.title} ▶</button>
                : <a className="pn-link" href="#/drill">모두 통과했어요! 빠른 판단 연습하기</a>}
              {lessonsFor(problem).map(({ href, label }) => <a key={href} className="pn-link" href={href}>{label}</a>)}
            </div>
          )}
        </section>
        {graded && <CodeReview key={graded.source} problem={problem} graded={graded} />}
      </div>
      <div id="guidePane" role="tabpanel" aria-labelledby="tabGuide" hidden={mode !== "guide"}>
        {csExample && <a className="pn-link" href={csHref(csExample.id)}>CS 실험실에서 호출 스택 살펴보기</a>}
        {problemId === schedulingProblemId && <a className="pn-link" href={csHref('cpu-scheduling')}>CS 실험실에서 CPU 스케줄링 살펴보기</a>}
        {problemId === 'sushi-rail' && <a className="pn-link" href={implementationHref('circular-queue')}>원형 큐 구현 실습으로 가기</a>}
        {problemId === 'circle-out' && <a className="pn-link" href={implementationHref('linked-list')}>연결 리스트 구현 실습으로 가기</a>}
        {problemId === cacheProblemId && <a className="pn-link" href={csHref('lru-cache')}>CS 실험실에서 LRU 캐시 살펴보기</a>}
        {problemId === indexProblemId && <a className="pn-link" href={csHref('db-index')}>CS 실험실에서 DB 인덱스 살펴보기</a>}
        {problemId === 'locker-search' && <a className="pn-link" href={implementationHref('binary-search')}>이분 탐색 경계 실습으로 가기</a>}
        {problemId === 'insertion-cards' && <a className="pn-link" href={implementationHref('insertion-sort')}>삽입 정렬 구현 실습으로 가기</a>}
        <p className="mute guide-intro">모범 풀이를 한 줄씩 따라가며 3D로 봐요. 예측 퀴즈를 켜 두면 다음 단계를 먼저 맞혀 볼 수 있어요.</p>
        <div className="runbar guide-lang" id="guideLang" role="group" aria-label="풀이 코드 언어">
          <button type="button" className="small" data-lang="java">Java</button>
          <button type="button" className="small" data-lang="py">Python</button>
        </div>
        <pre className="code" id="code"></pre>
        <div className="runbar"><select id="gwhich" aria-label="따라갈 예제"></select><label className="tog"><input type="checkbox" id="predict" defaultChecked /> 예측 퀴즈</label><span className="score" id="score"></span>
          <button id="answer">모범 답안 코드 보기</button></div>
        <dialog className="lesson-dialog solution-dialog" id="solutionDialog" aria-labelledby="solutionTitle">
          <div className="dialog-heading">
            <h2 id="solutionTitle">모범 답안</h2>
            <form method="dialog"><button aria-label="모범 답안 닫기">닫기</button></form>
          </div>
          <textarea id="solutionCode" className="mine solution-code" aria-label="모범 답안 코드" readOnly spellCheck={false} />
          <p>편집기에 적용하면 현재 코드가 모범 답안으로 바뀌어요.</p>
          <button className="go" id="applySolution" onClick={() => onMode('code')}>편집기에 적용하고 ② 코드 쓰기로</button>
        </dialog>
        {starter && (
          <section className="tk tool-try" aria-labelledby="toolTryTitle">
            <h3 id="toolTryTitle">도구 도감 · {toolLabel(starter.tool)} 체험</h3>
            <p>{TOOL_GUIDE[starter.tool].plain} {starter.watch} 예측 퀴즈에 답하며 끝까지 본 뒤 확인 문제를 풀어 보세요.</p>
            <ToolCheck key={starter.tool} tool={starter.tool} learned={learned} onLearn={onLearn} />
            <div className="runbar"><a className="pn-link" href={'#/learn/tools/' + starter.tool}>← 도구 도감: {toolLabel(starter.tool)}</a></div>
          </section>
        )}
      </div>
      {(mode === 'code' || (mode === 'think' && !beforeReview)) && (
        <StrategyReview key={problemId} problemId={problemId} approach={approach} onActivity={onReasonSaved} />
      )}
      <p className="note">문제와 예제는 이 사이트를 위해 새로 작성한 학습용 샘플입니다. 코드는 내 브라우저 안에서만 실행됩니다.</p>
    </section>
  );
}
