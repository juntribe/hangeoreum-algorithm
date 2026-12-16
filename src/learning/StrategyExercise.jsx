import ThinkStep from './ThinkStep.jsx';
import { useState } from 'react';
import { emptyJudgment, readJudgment, readThinkingNote, summarizeJudgment, writeThinkingNote } from './thinking.js';
import { TOOLS, judgeTool, modelJudgment, toolLabel, verdictText } from './judgments.js';
import GuidedJudgment from './GuidedJudgment.jsx';
import { UNLOCK_COUNT, guidedSteps, isUnlocked, learnedCount } from './onboarding.js';

function ToolSelect({ id, value, onChange, label, optional }) {
  return (
    <label className="judgment-field" htmlFor={id}>
      <span>{label}</span>
      <select id={id} value={value} onChange={event => onChange(event.target.value)} required={!optional}>
        <option value="">{optional ? '고르지 않음' : '도구 고르기'}</option>
        {TOOLS.map(tool => <option key={tool.id} value={tool.id}>{tool.label}</option>)}
      </select>
    </label>
  );
}

export function JudgmentForm({ idPrefix, value, onChange, onSubmit, submitLabel, extra }) {
  const set = field => text => onChange({ ...value, [field]: text });
  const field = (name, label, placeholder, rows = 2) => (
    <label className="judgment-field" htmlFor={idPrefix + name}>
      <span>{label}</span>
      <textarea id={idPrefix + name} className="mine" rows={rows} maxLength={400} placeholder={placeholder}
        value={value[name]} onChange={event => set(name)(event.target.value)} />
    </label>
  );
  return (
    <form className="judgment-form" onSubmit={event => { event.preventDefault(); if (value.tool) onSubmit(); }}>
      {field('conditions', '어떤 조건이 풀이를 바꾸나요?', '예) 목록이 바뀌지 않는다, 질문이 아주 많다')}
      {field('naive', '① 가장 단순한 풀이', '예) 질문마다 처음부터 다시 더한다')}
      {field('cost', '② 반복 비용: 입력이 커지면 무엇이 몇 번 반복되나요?', '예) 질문 하나에 N번, 전체 N × Q번')}
      <fieldset className="judgment-tool">
        <legend>③ 선택한 도구와 근거</legend>
        <ToolSelect id={idPrefix + 'tool'} value={value.tool} onChange={set('tool')} label="도구" />
        {field('reason', '근거', '예) 목록이 그대로라 한 번 만든 합을 계속 쓸 수 있다')}
      </fieldset>
      <fieldset className="judgment-tool">
        <legend>④ 버린 후보와 이유 (선택)</legend>
        <ToolSelect id={idPrefix + 'dropped'} value={value.dropped} onChange={set('dropped')} label="버린 도구" optional />
        {field('droppedWhy', '버린 이유', '예) 구간 위치가 질문마다 달라서 창을 밀 수 없다')}
      </fieldset>
      <div className="runbar">
        <button type="submit" className="go" disabled={!value.tool}>{submitLabel}</button>
        {extra}
      </div>
    </form>
  );
}

function Verdict({ problem, judgment }) {
  const verdict = judgeTool(problem, judgment.tool);
  if (verdict.kind === 'unverified' || verdict.kind === 'none') return <p className="fb judgment-verdict">{verdictText[verdict.kind]}</p>;
  const dropped = judgment.dropped ? judgeTool(problem, judgment.dropped) : null;
  return (
    <div className={'judgment-verdict ' + verdict.kind} role="status">
      <p><b>{toolLabel(judgment.tool)}</b> · {verdictText[verdict.kind]}{verdict.why && ' ' + verdict.why}</p>
      {dropped?.kind === 'model' && <p>버린 후보(<b>{toolLabel(judgment.dropped)}</b>)는 모범 판단이 고른 도구예요. 버린 이유를 다시 살펴보세요.</p>}
      {dropped?.kind === 'rejected' && <p>버린 후보(<b>{toolLabel(judgment.dropped)}</b>)는 모범 판단에서도 버렸어요. {dropped.why}</p>}
    </div>
  );
}

export function JudgmentComparison({ problem, judgment, compact }) {
  const model = modelJudgment(problem);
  const mine = judgment ?? emptyJudgment;
  const modelTool = model.verified ? model.tools.map(toolLabel).join(', ') : model.toolText;
  const rows = [
    ['조건', mine.conditions, model.conditions.join(' / ')],
    ['① 단순 풀이', mine.naive, model.naive],
    ['② 반복 비용', mine.cost, model.cost],
    ['③ 도구와 근거', [mine.tool && toolLabel(mine.tool), mine.reason].filter(Boolean).join(' · '),
      [modelTool, model.reason, model.complexity && '시간 ' + model.complexity].filter(Boolean).join(' · ')],
    ['④ 버린 후보', [mine.dropped && toolLabel(mine.dropped), mine.droppedWhy].filter(Boolean).join(' · '),
      model.rejected.map(item => toolLabel(item.tool) + ': ' + item.why).join(' / ')],
  ].filter(([, , modelText]) => !compact || modelText);
  return (
    <div className="judgment-compare">
      <Verdict problem={problem} judgment={mine} />
      <table>
        <thead><tr><th scope="col">순서</th>{!compact && <th scope="col">내 판단</th>}<th scope="col">{model.verified ? '모범 판단' : '모범 판단 (기존 풀이 요약)'}</th></tr></thead>
        <tbody>
          {rows.map(([label, mineText, modelText]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {!compact && <td>{mineText || <span className="mute">적지 않음</span>}</td>}
              <td>{modelText || <span className="mute">아직 정리되지 않았어요</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {model.alternatives.length > 0 && (
        <p className="judgment-alt"><b>다른 타당한 풀이</b> {model.alternatives.map(item => toolLabel(item.tool) + ': ' + item.why).join(' / ')}</p>
      )}
    </div>
  );
}

export default function StrategyExercise({ problem, approach, onReview, level, learned = [], skipLock = false, onOpenPath }) {
  const [judgment, setJudgment] = useState(() => readJudgment(problem.id) ?? emptyJudgment);
  const [editing, setEditing] = useState(approach === undefined);
  const [status, setStatus] = useState('');

  function submit(next = judgment) {
    setJudgment(next);
    const saved = writeThinkingNote(problem.id, 'judgment', JSON.stringify(next));
    const summary = summarizeJudgment(next);
    writeThinkingNote(problem.id, 'plan', summary);
    onReview(summary);
    setEditing(false);
    setStatus(saved ? '' : '이 브라우저에 저장할 수 없어서 이번 방문에서만 볼 수 있어요.');
  }

  return (
    <ThinkStep className="strategy" n={1} title="풀이 판단 먼저 세우기" open={editing} openKey={problem.id + ':' + editing}
      note={!editing && approach ? approach : null}>
      {editing ? (
        level === 'beginner' ? (
          <BeginnerJudgment problem={problem} learned={learned} skipLock={skipLock} onSubmit={submit} onOpenPath={onOpenPath}
            clue={approach === undefined && <button type="button" onClick={() => onReview('')}>먼저 풀이 단서 보기</button>} />
        ) : (
        <>
          <p>코드를 쓰기 전에 어떤 도구를 꺼낼지 정해요. 가장 단순한 풀이에서 무엇이 반복되는지 보고, 그 반복을 줄일 도구를 고르세요. 단순 풀이로 충분하면 그 이유를 근거에 적으면 돼요.</p>
          <JudgmentForm idPrefix="judge-" value={judgment} onChange={next => { setJudgment(next); setStatus(''); }}
            onSubmit={() => submit()} submitLabel="판단 제출하고 비교하기"
            extra={approach === undefined && <button type="button" onClick={() => onReview('')}>먼저 풀이 단서 보기</button>} />
        </>
        )
      ) : (
        <>
          <JudgmentComparison problem={problem} judgment={Object.values(judgment).some(Boolean) ? judgment : null} />
          <div className="runbar">
            <button type="button" onClick={() => setEditing(true)}>내 판단 고쳐 쓰기</button>
            <span role="status">{status}</span>
          </div>
        </>
      )}
    </ThinkStep>
  );
}

// 초보 수준: 도구를 충분히 익히기 전에는 단순 풀이까지만, 익힌 뒤에는 도구 고르기까지 안내형으로 판단한다.
function BeginnerJudgment({ problem, learned, skipLock, onSubmit, onOpenPath, clue }) {
  const unlocked = isUnlocked('beginner', learned, skipLock);
  if (!guidedSteps(problem)) {
    return (
      <>
        <p>이 문제는 아직 안내형 판단이 준비되지 않았어요. 객관식 접근 점검과 힌트로 시작해 보세요.</p>
        <div className="runbar">{clue || null}<button type="button" onClick={onOpenPath}>도구 도감 열기</button></div>
      </>
    );
  }
  return (
    <>
      <p>{unlocked
        ? '한 단계씩 골라 가며 판단해요. 맞혀야 다음 단계가 열리고, 막히면 힌트를 열어 보세요.'
        : '먼저 단순 풀이를 세워요. 도구 이름은 몰라도 괜찮아요. 고른 문장은 예시라서 내 말로 고쳐 써도 돼요.'}</p>
      <GuidedJudgment key={unlocked ? 'full' : 'naive'} problem={problem} idPrefix="guided-" withTool={unlocked}
        lockedTool={<>도구 고르기는 체험 도구 {UNLOCK_COUNT}개를 모두 익히면 열려요. (지금 {learnedCount(learned)}/{UNLOCK_COUNT}) 위쪽 '내 수준' 메뉴에서 잠금을 건너뛸 수도 있어요. <button type="button" className="small" onClick={onOpenPath}>도구 도감 열기</button></>}
        onSubmit={onSubmit} submitLabel={unlocked ? '판단 제출하고 비교하기' : '단순 풀이 제출하고 비교하기'} extra={clue} />
    </>
  );
}

export function StrategyReview({ problemId, approach, onActivity }) {
  const [reason, setReason] = useState(() => readThinkingNote(problemId, 'reason'));
  const [status, setStatus] = useState('');

  function saveReason(event) {
    event.preventDefault();
    const text = reason.trim();
    if (!text) return;
    const saved = writeThinkingNote(problemId, 'reason', text);
    onActivity();
    setStatus(saved ? '판단 근거를 저장했어요.' : '이 브라우저에 저장할 수 없어요.');
  }

  return (
    <section className="tk strategy strategy-review" aria-labelledby="strategyReviewTitle">
      <h3 id="strategyReviewTitle">다음 문제에서도 쓸 판단 기준</h3>
      {approach && <p className="goal"><strong>처음 세운 판단</strong> {approach}</p>}
      <p>어떤 조건 때문에 지금 풀이를 골랐나요? 입력 크기, 질문 횟수, 값이 바뀌는지 같은 조건 하나를 바꿔도 같은 방법을 고를지 생각해 보세요.</p>
      <form onSubmit={saveReason}>
        <label htmlFor="strategyReason">풀이를 고른 이유와 조건이 바뀌면 달라질 점</label>
        <textarea id="strategyReason" className="mine" rows={2} maxLength={500} value={reason}
          onChange={event => { setReason(event.target.value); setStatus(''); }} />
        <div className="runbar">
          <button type="submit" disabled={!reason.trim()}>판단 근거 저장</button>
          <span role="status">{status}</span>
        </div>
      </form>
    </section>
  );
}
