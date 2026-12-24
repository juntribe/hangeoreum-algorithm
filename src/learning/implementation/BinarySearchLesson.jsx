import { useState } from 'react';
import CoreCode from './CoreCode.jsx';
import JavaExercise from './JavaExercise.jsx';
import { binarySearchCore } from './coreCode.js';
import { binarySearchCases, binarySearchSolution, binarySearchSource, binarySearchStarter, boundaries, boundaryExamples, linearComparisons, traceBoundary } from './binarySearch.js';

const initialRun = { index: 0, answer: null };
const initialRuns = { lower: initialRun, upper: initialRun };
const moves = { lo: 'lo = mid + 1', hi: 'hi = mid' };

function updateReason(comparison, boundary, target) {
  const condition = `a[${comparison.mid}] = ${comparison.value}`;
  return comparison.move === 'hi'
    ? `${condition}은 조건(a[mid] ${boundary.symbol} ${target})을 만족해요. mid가 첫 위치일 수 있으므로 hi를 mid로 줄여요.`
    : `${condition}은 조건(a[mid] ${boundary.symbol} ${target})을 만족하지 않아요. mid까지 지나쳐도 되므로 lo를 mid + 1로 올려요.`;
}

function BoundaryTrace({ values, target }) {
  const [mode, setMode] = useState('lower');
  const [runs, setRuns] = useState(initialRuns);
  const traces = {
    lower: traceBoundary(values, target, 'lower'),
    upper: traceBoundary(values, target, 'upper'),
  };
  const { index, answer } = runs[mode];
  const boundary = boundaries[mode];
  const frame = traces[mode][index];
  const done = frame.mid === null;
  const predicting = !done && index === 0;
  const correct = predicting && answer === frame.move;
  const finishedBoth = Object.keys(traces).every(key => traces[key][runs[key].index].mid === null);
  const first = traces.lower.at(-1).lo;
  const after = traces.upper.at(-1).lo;

  function updateRun(patch) {
    setRuns(previous => ({ ...previous, [mode]: { ...previous[mode], ...patch } }));
  }

  return (
    <>
      <div className="implementation-workspace">
        <div className="implementation-column">
          <section className="implementation-card" aria-labelledby="boundary-array">
            <h3 id="boundary-array">정렬된 배열</h3>
            <p className="boundary-target">기준값 <b>{target}</b> · 처음으로 <b>a[i] {boundary.symbol} {target}</b>을 만족하는 위치</p>
            <ol className="implementation-cells boundary-cells">
              {[...values, 'N'].map((value, i) => {
                const inRange = i >= frame.lo && i < frame.hi;
                const status = done && i === frame.lo ? '결과' : i === frame.mid ? 'mid' : inRange ? '비교 범위' : '';
                return (
                  <li key={i} data-state={status === '결과' || status === 'mid' ? 'added' : inRange ? 'copied' : undefined}>
                    <span>{i}번</span><b>{value}</b>
                    <small>{status || (i === values.length ? '배열 끝' : '\u00a0')}</small>
                  </li>
                );
              })}
            </ol>
            <p className="implementation-state">
              <span>비교할 구간 <b>[{frame.lo}, {frame.hi})</b></span>
              <span>지금까지 비교 <b>{index}회</b></span>
            </p>
            <p className="mute boundary-note">비교 범위는 lo부터 hi 바로 전까지예요. lo 왼쪽은 조건을 만족하지 않고, hi부터 배열 끝까지는 조건을 만족해요. 조건을 만족하는 값이 없으면 배열 길이 N을 반환해요.</p>
          </section>
          <section className="implementation-card" aria-labelledby="boundary-action">
            <h3 id="boundary-action">가운데 값을 보고 범위 줄이기</h3>
            <div className="implementation-answers" role="group" aria-label="찾을 경계">
              {Object.entries(boundaries).map(([key, item]) => (
                <button type="button" key={key} aria-pressed={mode === key} onClick={() => setMode(key)}>{item.name}</button>
              ))}
            </div>
            <p className="implementation-message" role="status" aria-atomic="true">
              {done ? <>lo와 hi가 <b>{frame.lo}</b>에서 만났어요. 반환할 위치는 <b>{frame.lo}</b>입니다.</>
                : <>지금 볼 값은 <code>a[{frame.mid}] = {frame.value}</code>입니다.</>}
            </p>
            {frame.previous && <p className="mute boundary-note">{updateReason(frame.previous, boundary, target)}</p>}
            {predicting && (
              <fieldset className="implementation-quiz">
                <legend>이 값을 비교한 뒤 어떤 경계를 바꿀까요?</legend>
                <div className="implementation-answers">
                  {Object.entries(moves).map(([id, label]) => (
                    <button type="button" key={id} aria-pressed={answer === id} aria-disabled={correct || undefined}
                      onClick={() => { if (!correct) updateRun({ answer: id }); }}>{label}</button>
                  ))}
                </div>
                <p role="status" className={correct ? 'fb ok' : 'fb no'}>{correct ? updateReason(frame, boundary, target)
                  : answer !== null ? `가운데 값이 ${boundary.symbol} ${target} 조건을 만족하는지 확인해 보세요.` : ''}</p>
              </fieldset>
            )}
            <div className="runbar">
              <button type="button" disabled={index === 0 && answer === null} onClick={() => updateRun(initialRun)}>처음부터</button>
              <button type="button" disabled={index === 0} onClick={() => updateRun({ index: index - 1 })}>이전 단계</button>
              <button type="button" className="go" disabled={done || (predicting && !correct)}
                onClick={() => updateRun({ index: index + 1 })}>다음 비교</button>
            </div>
          </section>
        </div>
        <CoreCode code={binarySearchCore[mode]} now={done ? ['return'] : ['mid', 'compare']}
          before={frame.previous ? [frame.previous.move] : []} open={!predicting || correct ? [1] : []} />
      </div>
      {done && (
        <div className="implementation-analysis">
          <h3>비교 횟수로 확인하기</h3>
          <p>이 입력에서 <b>순차 탐색은 {linearComparisons(values, target, mode)}회</b>, <b>이분 탐색은 {index}회</b> 비교했어요. 정렬된 배열에서 이분 탐색은 남은 구간을 매번 절반 이하로 줄여 최악의 비교 횟수가 O(log N)이에요.</p>
          {finishedBoth && <p role="status">두 경계는 <b>[{first}, {after})</b>예요. 그 안에 있는 기준값 {target}의 개수는 <b>{after - first}개</b>입니다.</p>}
        </div>
      )}
    </>
  );
}

export function BinarySearchTrace() {
  const [selected, setSelected] = useState(boundaryExamples[0].id);
  const example = boundaryExamples.find(item => item.id === selected);

  return (
    <>
      <label className="boundary-example">예제 <select value={selected} onChange={event => setSelected(event.target.value)}>
        {boundaryExamples.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select></label>
      <BoundaryTrace key={example.id} values={example.values} target={example.target} />
    </>
  );
}

export function BinarySearchExercise() {
  return (
    <JavaExercise draftKey="hg-binary-search-java-v1" starter={binarySearchStarter} sourceOf={binarySearchSource}
      cases={binarySearchCases} solution={binarySearchSolution} title="Java로 lowerBound와 upperBound 구현하기"
      instruction="오름차순 배열 a와 기준값 target을 받아 두 경계의 인덱스를 반환하세요.">
      <ul className="implementation-rules">
        <li><code>lowerBound</code>는 <code>target</code> 이상인 첫 인덱스를 반환해요.</li>
        <li><code>upperBound</code>는 <code>target</code>보다 큰 첫 인덱스를 반환해요.</li>
        <li>조건을 만족하는 값이 없거나 배열이 비어 있으면 <code>a.length</code>를 반환해요.</li>
      </ul>
      <details className="hint">
        <summary>범위를 줄이는 힌트</summary>
        <p><code>lo = 0</code>, <code>hi = a.length</code>에서 시작하세요. 가운데 값이 조건을 만족하면 <code>hi = mid</code>,
          만족하지 않으면 <code>lo = mid + 1</code>로 바꿔요. <code>lo == hi</code>가 되면 <code>lo</code>가 반환할 위치예요.</p>
      </details>
      <p className="mute implementation-methods">채점기는 중복 값, 빠진 값, 양 끝, 빈 배열에서 두 함수의 반환 위치를 검사해요.</p>
    </JavaExercise>
  );
}
