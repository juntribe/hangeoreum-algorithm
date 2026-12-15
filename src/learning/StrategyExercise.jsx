import { useState } from 'react';
import { readThinkingNote, writeThinkingNote } from './thinking.js';

export default function StrategyExercise({ problemId, approach, onReview }) {
  const [plan, setPlan] = useState(approach ?? '');
  const [status, setStatus] = useState('');
  const reviewed = approach !== undefined;

  function savePlan(event) {
    event.preventDefault();
    const text = plan.trim();
    if (!text) return;
    const saved = writeThinkingNote(problemId, 'plan', text);
    onReview(text);
    setStatus(saved ? '접근 계획을 저장했어요.' : '이번 방문에서 계획을 확인할 수 있어요.');
  }

  return (
    <li className="tk strategy">
      <h3><span className="n">1</span>내 접근 먼저 세우기</h3>
      <p>가장 단순한 풀이를 떠올려 보세요. 입력이 커지면 어떤 일이 얼마나 더 반복되나요? 그대로 풀 수 있는 경우에는 그 이유를 적어 보세요.</p>
      <form onSubmit={savePlan}>
        <label htmlFor="approachPlan">내 풀이 계획</label>
        <textarea id="approachPlan" className="mine" rows={2} maxLength={500} value={plan}
          onChange={event => { setPlan(event.target.value); setStatus(''); }} />
        <div className="runbar">
          <button type="submit" className="go" disabled={!plan.trim()}>{reviewed ? '계획 저장' : '계획을 적고 확인하기'}</button>
          {!reviewed && <button type="button" onClick={() => onReview('')}>먼저 풀이 단서 보기</button>}
          <span role="status">{status}</span>
        </div>
      </form>
    </li>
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
      {approach && <p className="goal"><strong>처음 세운 계획</strong> {approach}</p>}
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
