import { useState } from 'react';
import { problems } from '../problems.js';
import { racesFor } from './race/races.js';
import { toolLabel } from './judgments.js';
import { CARD_TOOLS, MORE_TOOLS, STARTER_TOOLS, TOOL_GUIDE, TOOL_WEB, UNLOCK_COUNT, learnedCount, practiceFor, toolCheck, withJosa } from './onboarding.js';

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

export function ToolCard({ item, learned, onLearn, onTry, onPractice, onRace }) {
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
      <p className="mute"><b>3D에서 볼 것</b> {item.watch}</p>
      <div className="runbar">
        <button type="button" className="go" onClick={() => onTry(item.problemId)}>{done ? '3D로 다시 보기' : '3D로 체험하기'}</button>
        {!done && !checking && <button type="button" onClick={() => setChecking(true)}>확인 문제 풀기</button>}
      </div>
      {checking && <ToolCheck tool={item.tool} learned={learned} onLearn={onLearn} />}
    </li>
  );
}

// 익힘 기록 초기화는 한 번 더 눌러야 실행한다. 실수로 기록을 지우지 않도록.
export function ResetLearned({ count, onReset }) {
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

// 도구 카드 묶음. 처음이에요 = 체험 도구 7개(잠금 조건) + 더 만나 보는 도구, 익숙해요 = 접어 둔 전체 카드.
export default function BeginnerPath({ level, learned, hrefOf }) {
  const count = learnedCount(learned);
  const card = item => (
    <li key={item.tool}>
      <a className="tool-card tool-summary" href={hrefOf(item.tool)}>
        <span className="tool-card-head"><b>{toolLabel(item.tool)} ›</b>
          <span className={'progress-label' + (learned.includes(item.tool) ? ' solved' : '')}>{learned.includes(item.tool) ? '익힘' : '아직'}</span>
        </span>
        <span>{TOOL_GUIDE[item.tool].signal}</span>
      </a>
    </li>
  );

  return (
    <section className="lesson-dialog lesson-page path-dialog" id="tools" aria-labelledby="pathTitle">
      <div className="dialog-heading">
        <div>
          <h2 id="pathTitle">도구 도감</h2>
          <p>{level === 'familiar'
            ? '도구가 언제 필요한지, 웹에서 어디서 이미 만나는지, 어떤 문제로 연습하면 좋은지 모아 두었어요. 카드를 열면 체험과 연습 문제를 볼 수 있어요.'
            : `도구를 3D로 체험하고 확인 문제를 맞히면 익힘으로 표시돼요. 체험 도구 ${UNLOCK_COUNT}개를 모두 익히면 빠른 판단 연습이 열려요. (지금 ${count}/${UNLOCK_COUNT}) 카드를 열면 체험과 연습 문제를 볼 수 있어요.`}</p>
        </div>
      </div>
      {level === 'familiar' ? (
        <details className="tool-more">
          <summary>도구 카드 {CARD_TOOLS.length}개 보기 (웹 실무 연결과 연습 문제)</summary>
          <ul className="tool-cards">{CARD_TOOLS.map(card)}</ul>
        </details>
      ) : (
        <>
          <ul className="tool-cards">{STARTER_TOOLS.map(card)}</ul>
          <h3 className="tool-more-title">자료구조 더 만나기</h3>
          <p className="mute">힙과 그래프(BFS·DFS)도 3D로 만나 봐요. 트리는 DFS 카드에서 함께 다뤄요. 여기 카드는 잠금 조건에 세지 않아요.</p>
          <ul className="tool-cards">{MORE_TOOLS.map(card)}</ul>
        </>
      )}
    </section>
  );
}
