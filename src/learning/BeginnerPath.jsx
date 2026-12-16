import { useEffect, useRef, useState } from 'react';
import { problems } from '../problems.js';
import { racesFor } from './race/races.js';
import { toolLabel } from './judgments.js';
import { STEP0 } from './step0/problems.js';
import { step0Done } from './step0/progress.js';
import { CARD_TOOLS, LEVELS, MORE_TOOLS, STARTER_TOOLS, TOOL_GUIDE, TOOL_WEB, UNLOCK_COUNT, isUnlocked, learnedCount, practiceFor, toolCheck, withJosa } from './onboarding.js';

const titleOf = new Map(problems.map(problem => [problem.id, problem.title]));

// 도구를 체험한 뒤 "언제 꺼내나요?"를 처음 고른 답으로 맞혀야 그 도구를 익힌 것으로 기록한다.
// 틀리면 이유를 보여 주고, 3D를 다시 본 뒤 선택지 순서를 바꿔 다시 풀게 한다. 보기를 차례로 눌러 익힘이 되는 일을 막는다.
export function ToolCheck({ tool, learned, onLearn }) {
  const [attempt, setAttempt] = useState(0);
  const [picked, setPicked] = useState(null);
  const check = toolCheck(tool, attempt);
  if (learned.includes(tool)) return <p className="fb ok">{withJosa(toolLabel(tool), '을', '를')} 익혔어요.</p>;
  const last = picked === null ? null : check.opts[picked];
  return (
    <div className="tool-check">
      <p className="guided-q"><b>확인 문제</b> {check.q}</p>
      <div className="qo guided-options" role="group" aria-label={toolLabel(tool) + ' 확인 문제 선택지'}>
        {check.opts.map((option, index) => (
          <button type="button" key={attempt + '-' + index} disabled={picked !== null}
            className={picked === index ? (option.ok ? 'right' : 'wrong') : undefined}
            onClick={() => { setPicked(index); if (option.ok) onLearn(tool); }}>
            <span>{option.t}</span>
          </button>
        ))}
      </div>
      {last && !last.ok && (
        <>
          <p className="fb no" role="status">{last.why} 처음 고른 답이 맞아야 익힘으로 기록돼요. 3D를 한 번 더 보고 다시 풀어 보세요.</p>
          <div className="runbar"><button type="button" onClick={() => { setAttempt(attempt + 1); setPicked(null); }}>다시 풀기</button></div>
        </>
      )}
    </div>
  );
}

// 웹 실무에서 이미 만나는 곳, 평소 쓰는 기능의 정체, 더 풀어 볼 코테 문제를 한 묶음으로 보여 준다.
function ToolLinks({ item, onPractice, onRace }) {
  const web = TOOL_WEB[item.tool];
  const practice = practiceFor(item);
  const races = racesFor(item.tool);
  if (!web && !practice.length) return null;
  return (
    <div className="tool-links">
      {web && <p><b>웹에서 이미 만나요</b> {web.web}</p>}
      {web && <p className="mute"><b>평소 쓰는 것</b> {web.everyday}</p>}
      {practice.length > 0 && (
        <p className="tool-practice"><b>코테에서 연습해요</b>
          {practice.map(id => <button type="button" key={id} className="small" onClick={() => onPractice(id)}>{titleOf.get(id) ?? id}</button>)}
        </p>
      )}
      {races.length > 0 && (
        <p className="tool-practice"><b>list로만 풀면?</b>
          {races.map(race => <button type="button" key={race.id} className="small" onClick={() => onRace(race.id)}>{race.title} 경주</button>)}
        </p>
      )}
    </div>
  );
}

function ToolCard({ item, learned, onLearn, onTry, onPractice, onRace }) {
  const done = learned.includes(item.tool);
  const [checking, setChecking] = useState(false);
  return (
    <li className={'tool-card' + (done ? ' done' : '')}>
      <div className="tool-card-head">
        <h4>{toolLabel(item.tool)}</h4>
        <span className={'progress-label' + (done ? ' solved' : '')}>{done ? '익힘' : '아직'}</span>
      </div>
      <p>{TOOL_GUIDE[item.tool].plain}</p>
      <p className="mute"><b>이럴 때 꺼내요</b> {TOOL_GUIDE[item.tool].signal}</p>
      <ToolLinks item={item} onPractice={onPractice} onRace={onRace} />
      {!done && (
        <>
          <p className="mute"><b>3D에서 볼 것</b> {item.watch}</p>
          <div className="runbar">
            <button type="button" className="go" onClick={() => onTry(item.problemId)}>3D로 체험하기</button>
            {!checking && <button type="button" onClick={() => setChecking(true)}>확인 문제 풀기</button>}
          </div>
          {checking && <ToolCheck tool={item.tool} learned={learned} onLearn={onLearn} />}
        </>
      )}
    </li>
  );
}

// 익힘 기록 초기화는 한 번 더 눌러야 실행한다. 실수로 기록을 지우지 않도록.
function ResetLearned({ count, onReset }) {
  const [asking, setAsking] = useState(false);
  if (!count) return null;
  if (!asking) return <button type="button" className="small" onClick={() => setAsking(true)}>익힘 기록 초기화</button>;
  return (
    <span className="reset-ask" role="group" aria-label="익힘 기록 초기화 확인">
      익힌 도구 {count}개 기록을 지울까요?
      <button type="button" className="small" onClick={() => { onReset(); setAsking(false); }}>지우기</button>
      <button type="button" className="small" onClick={() => setAsking(false)}>취소</button>
    </span>
  );
}

export default function BeginnerPath({ level, onLevel, learned, onLearn, onReset, skipLock = false, onSkipLock, onTry, onPractice, onRace, openSignal, step0Solved, onStep0 }) {
  const dialog = useRef(null);
  const unlocked = isUnlocked(level, learned, skipLock);
  const count = learnedCount(learned);
  const [resets, setResets] = useState(0);

  // 처음 방문해서 수준을 고르지 않았으면 입문 경로를 먼저 연다. 다른 곳에서 열어 달라고 할 때도 연다.
  useEffect(() => {
    if ((level === null || openSignal > 0) && !dialog.current.open) dialog.current.showModal();
  }, [level, openSignal]);

  function openStep0() {
    dialog.current.close();
    onStep0();
  }

  function tryTool(problemId) {
    dialog.current.close();
    onTry(problemId);
  }

  function practice(problemId) {
    dialog.current.close();
    onPractice(problemId);
  }

  function race(raceId) {
    dialog.current.close();
    onRace(raceId);
  }

  const card = item => <ToolCard key={item.tool + ':' + resets} item={item} learned={learned} onLearn={onLearn} onTry={tryTool} onPractice={practice} onRace={race} />;

  return (
    <>
      <button onClick={() => dialog.current.showModal()}>입문 경로</button>
      <dialog className="lesson-dialog path-dialog" ref={dialog} aria-labelledby="pathTitle">
        <div className="dialog-heading">
          <div>
            <h2 id="pathTitle">입문 경로</h2>
            <p>코드 없이 생각하는 0단계부터 시작해 도구를 3D로 만나고, 선택지를 고르며 단순 풀이를 세운 뒤, 체험 도구 {UNLOCK_COUNT}개를 모두 익히면 도구 고르기와 빠른 판단 연습이 열려요.</p>
          </div>
          <form method="dialog"><button aria-label="입문 경로 닫기">닫기</button></form>
        </div>
        <fieldset className="level-choice">
          <legend>내 수준</legend>
          {LEVELS.map(item => (
            <label key={item.id} className={level === item.id ? 'on' : undefined}>
              <input type="radio" name="hg-level" value={item.id} checked={level === item.id} onChange={() => onLevel(item.id)} />
              <span><b>{item.label}</b><small>{item.about}</small></span>
            </label>
          ))}
        </fieldset>
        {level === 'familiar' ? (
          <>
            <p className="fb ok">판단 양식과 빠른 판단 연습이 모두 열려 있어요. 도구 설명이 필요하면 언제든 "처음이에요"로 바꿀 수 있어요.</p>
            <details className="tool-more">
              <summary>도구 카드 {CARD_TOOLS.length}개 보기 (웹 실무 연결과 연습 문제)</summary>
              <ul className="tool-cards">{CARD_TOOLS.map(card)}</ul>
            </details>
          </>
        ) : level === 'beginner' && (
          <>
            <ol className="path-stages">
              <li className={step0Done(step0Solved) ? 'done' : 'now'}>
                <b>0. 생각 기초 (추천)</b> 코드 없이 순서와 값을 생각해 봐요. 맞히면 비트가 내 답대로 움직여요. ({step0Solved.length}/{STEP0.length})
                <button type="button" className="small s0-start" onClick={openStep0}>{step0Done(step0Solved) ? '다시 보기' : step0Solved.length ? '이어서 하기' : '시작하기'}</button>
              </li>
              <li className={count >= UNLOCK_COUNT ? 'done' : 'now'}><b>1. 도구를 3D로 체험</b> 풀이 따라가기로 움직임을 보고 확인 문제를 맞혀요. ({count}/{UNLOCK_COUNT})</li>
              <li className="now"><b>2. 단순 풀이 직접 세우기</b> 문제의 ① 풀이 생각하기에서 힌트와 선택지로 조건, 단순 풀이, 반복 비용을 골라요. 지금 바로 할 수 있어요.</li>
              <li className={unlocked ? 'now' : 'locked'}><b>3. 도구 고르기와 빠른 판단 연습</b> {unlocked
                ? (count >= UNLOCK_COUNT ? '열렸어요. 선택지 4개 중에서 도구를 고르고 근거를 적어요.' : '잠금을 건너뛰어 열어 두었어요. 익힘 기록은 그대로예요.')
                : `체험 도구 ${UNLOCK_COUNT}개를 모두 익히면 열려요.`}</li>
            </ol>
            <div className="path-controls">
              <label className="tog">
                <input type="checkbox" checked={skipLock} onChange={event => onSkipLock(event.target.checked)} />
                익힘 건너뛰고 바로 열기
              </label>
              <ResetLearned count={learned.length} onReset={() => { onReset(); setResets(n => n + 1); }} />
            </div>
            <ul className="tool-cards">
              {STARTER_TOOLS.map(card)}
            </ul>
            <h3 className="tool-more-title">자료구조 더 만나기</h3>
            <p className="mute">힙과 그래프(BFS·DFS)도 3D로 만나 봐요. 트리는 DFS 카드에서 함께 다뤄요. 여기 카드는 잠금 조건에 세지 않아요.</p>
            <ul className="tool-cards">
              {MORE_TOOLS.map(card)}
            </ul>
          </>
        )}
      </dialog>
    </>
  );
}
