import { useEffect, useRef, useState } from 'react';

const reasonKey = 'hg-strategy-reason-fast-queries';
const number = new Intl.NumberFormat('ko-KR');
const itemCount = 100;
const questionCount = 100;
const repeatedAdds = itemCount * questionCount;

function readReason() {
  try {
    return localStorage.getItem(reasonKey) ?? '';
  } catch {
    return '';
  }
}

export default function StrategyExercise({ prediction, onPredict }) {
  const [choice, setChoice] = useState(null);
  const [reason, setReason] = useState(readReason);
  const [saveStatus, setSaveStatus] = useState('');
  const comparisonHeading = useRef(null);
  const focusComparison = useRef(false);

  useEffect(() => {
    if (prediction === null || !focusComparison.current) return;
    focusComparison.current = false;
    comparisonHeading.current?.focus();
  }, [prediction]);

  function submitPrediction(event) {
    event.preventDefault();
    const answer = event.currentTarget.elements.namedItem('operations').valueAsNumber;
    if (!Number.isSafeInteger(answer) || answer < 0) return;
    focusComparison.current = true;
    onPredict(answer);
  }

  function saveReason(event) {
    event.preventDefault();
    if (!reason.trim()) return;
    try {
      localStorage.setItem(reasonKey, reason.trim());
      setSaveStatus('선택 이유를 이 브라우저에 저장했어요.');
    } catch {
      setSaveStatus('이 브라우저에 저장할 수 없어요.');
    }
  }

  return (
    <li className="tk strategy">
      <h3><span className="n">1</span>무엇이 몇 번 반복될까?</h3>
      <p>수가 {itemCount}개 있고, 배열은 그대로예요. 매번 수 {itemCount}개를 모두 더해야 하는 구간 질문이 {questionCount}번 들어와요.</p>
      {prediction === null ? (
        <form onSubmit={submitPrediction}>
          <label htmlFor="strategyOperations">질문마다 0부터 다시 더하면 덧셈은 모두 몇 번일까요?</label>
          <div className="runbar">
            <input id="strategyOperations" name="operations" type="number" min="0" step="1" required />
            <button className="go">예측하고 비교하기</button>
          </div>
        </form>
      ) : (
        <>
          <h4 ref={comparisonHeading} tabIndex={-1}>같은 답을 구하는 두 방법</h4>
          <p className="fb">
            {prediction === repeatedAdds ? '맞았어요.' : '내 예측은 ' + number.format(prediction) + '번이었어요.'}
            {' '}한 질문에 {itemCount}번 더하고, 질문 {questionCount}개에 같은 계산을 반복해 총 {number.format(repeatedAdds)}번 더해요.
          </p>
          <table aria-label="두 풀이의 덧셈과 뺄셈 횟수">
            <thead><tr><th scope="col">풀이</th><th scope="col">준비</th><th scope="col">질문 한 번</th><th scope="col">전체</th></tr></thead>
            <tbody>
              <tr><th scope="row">매번 다시 더하기</th><td>0번</td><td>덧셈 {itemCount}번</td><td>{number.format(repeatedAdds)}번</td></tr>
              <tr><th scope="row">누적 합</th><td>덧셈 {itemCount}번</td><td>뺄셈 1번</td><td>{itemCount + questionCount}번</td></tr>
            </tbody>
          </table>
          <p>첫 수부터 각 위치까지의 합을 기록해 두면, 구간 양쪽의 누적 합을 한 번 빼서 답할 수 있어요. 대신 누적 합을 저장할 배열이 필요해요.</p>
          <h4 id="strategyChange">조건이 바뀌면?</h4>
          <p>같은 수 {itemCount}개 중 다섯 수의 합을 한 번만 묻는다면, 덧셈과 뺄셈을 더 적게 하는 쪽은 어느 쪽일까요?</p>
          <div className="qo" role="group" aria-labelledby="strategyChange">
            <button type="button" aria-pressed={choice === 'direct'} onClick={() => setChoice('direct')}>필요한 다섯 수만 더하기</button>
            <button type="button" aria-pressed={choice === 'prefix'} onClick={() => setChoice('prefix')}>누적 합을 만든 뒤 빼기</button>
          </div>
          <p className="fb" role="status">
            {choice === 'prefix' && '누적 합을 만드는 데 덧셈 100번이 들어요. 다섯 수만 한 번 더할 때와 비교해 보세요.'}
            {choice === 'direct' && '맞았어요. 바로 더하면 덧셈 5번이면 끝나요. 누적 합을 처음부터 만들고 답하면 덧셈과 뺄셈을 101번 해요.'}
          </p>
          {choice === 'direct' && (
            <form onSubmit={saveReason}>
              <h4>선택 이유 남기기</h4>
              <label htmlFor="strategyReason">처음 문제에서는 계산한 값을 저장해 두는 게 왜 유리할까요?</label>
              <textarea id="strategyReason" className="mine" rows={2} maxLength={300} value={reason}
                onChange={event => { setReason(event.target.value); setSaveStatus(''); }} />
              <div className="runbar">
                <button disabled={!reason.trim()}>이유 저장</button>
                <span role="status">{saveStatus}</span>
              </div>
            </form>
          )}
        </>
      )}
    </li>
  );
}
