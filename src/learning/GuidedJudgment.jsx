import { useState } from 'react';
import { emptyJudgment } from './thinking.js';
import { guidedSteps, reasonExample } from './onboarding.js';

const marks = { prediction: '출력 예측', conditions: '조건', naive: '① 단순 풀이', cost: '② 반복 비용', tool: '③ 도구' };

// 초보 수준의 판단 양식: 한 단계를 맞혀야 다음 단계가 열리고, 단계마다 선택지 3~4개와 힌트를 준다.
// 고른 문장은 예시일 뿐이라 내 말로 고쳐 쓸 수 있다.
export default function GuidedJudgment({ problem, idPrefix, withTool = true, lockedTool, onSubmit, submitLabel, extra }) {
  const steps = guidedSteps(problem, { withTool });
  const [open, setOpen] = useState(0);
  const [tried, setTried] = useState({});
  const [judgment, setJudgment] = useState(emptyJudgment);

  function choose(stepIndex, optionIndex) {
    const step = steps[stepIndex];
    const option = step.opts[optionIndex];
    setTried(previous => ({ ...previous, [stepIndex]: [...(previous[stepIndex] ?? []), optionIndex] }));
    if (!option.ok) {
      if (step.field === 'tool' && !judgment.dropped) setJudgment(previous => ({ ...previous, dropped: option.tool, droppedWhy: option.why }));
      return;
    }
    if (step.field !== 'prediction') setJudgment(previous => ({ ...previous, [step.field]: option.tool ?? option.t }));
    setOpen(current => Math.max(current, stepIndex + 1));
  }

  const done = open >= steps.length && (!withTool || judgment.reason.trim());
  const set = field => event => setJudgment(previous => ({ ...previous, [field]: event.target.value }));

  return (
    <form className="judgment-form guided" onSubmit={event => { event.preventDefault(); if (done) onSubmit(judgment); }}>
      <ol className="guided-steps">
        {steps.map((step, stepIndex) => {
          if (stepIndex > open) {
            return <li key={step.field} className="guided-step locked"><b>{marks[step.field]}</b> 앞 단계를 마치면 열려요.</li>;
          }
          const picked = tried[stepIndex] ?? [];
          const solved = stepIndex < open;
          const last = step.opts[picked[picked.length - 1]];
          return (
            <li key={step.field} className={'guided-step' + (solved ? ' solved' : '')}>
              <p className="guided-q"><b>{marks[step.field]}</b> {step.q}</p>
              {step.input && <pre className="inbox" aria-label="예측할 입력">{step.input}</pre>}
              {!solved && <details className="hint"><summary>힌트 보기</summary><p>{step.hint}</p></details>}
              <div className="qo guided-options" role="group" aria-label={marks[step.field] + ' 선택지'}>
                {step.opts.map((option, optionIndex) => {
                  const used = picked.includes(optionIndex);
                  const state = used ? (option.ok ? ' right' : ' wrong') : '';
                  return (
                    <button type="button" key={optionIndex} className={state.trim() || undefined} disabled={solved || used}
                      aria-pressed={used} onClick={() => choose(stepIndex, optionIndex)}>
                      {step.input ? <code className="prediction-output">{option.t}</code> : <span>{option.t}</span>}
                      {option.plain && <small>{option.plain}</small>}
                    </button>
                  );
                })}
              </div>
              {last && (last.why || !last.ok) && <p className={'fb ' + (last.ok ? 'ok' : 'no')} role="status">{last.ok ? '타당해요. ' : '다시 골라 보세요. '}{last.why}</p>}
              {solved && step.field !== 'tool' && step.field !== 'prediction' && (
                <label className="judgment-field" htmlFor={idPrefix + step.field}>
                  <span>예시 문장이에요. 내 말로 고쳐 써도 돼요.</span>
                  <textarea id={idPrefix + step.field} className="mine" rows={2} maxLength={400}
                    value={judgment[step.field]} onChange={set(step.field)} />
                </label>
              )}
            </li>
          );
        })}
        {!withTool && lockedTool && <li className="guided-step locked"><b>③ 도구</b> {lockedTool}</li>}
        {withTool && open >= steps.length && (
          <li className="guided-step">
            <label className="judgment-field" htmlFor={idPrefix + 'reason'}>
              <span>고른 접근이 문제의 조건에 맞는 이유를 한 줄로 적어 보세요.</span>
              <textarea id={idPrefix + 'reason'} className="mine" rows={2} maxLength={400} value={judgment.reason} onChange={set('reason')}
                placeholder="앞에서 고른 조건을 넣어 써 보세요." />
            </label>
            {!judgment.reason.trim() && (
              <button type="button" className="small" onClick={() => setJudgment(previous => ({ ...previous, reason: reasonExample(problem) }))}>예시 문장 넣기</button>
            )}
          </li>
        )}
      </ol>
      <div className="runbar">
        <button type="submit" className="go" disabled={!done}>{submitLabel}</button>
        {extra}
      </div>
    </form>
  );
}
