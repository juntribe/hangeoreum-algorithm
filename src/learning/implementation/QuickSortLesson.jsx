import { useState } from 'react';
import CoreCode from './CoreCode.jsx';
import JavaExercise from './JavaExercise.jsx';
import { quickSortCore } from './coreStructures.js';
import { quickSortLines } from './coreSteps.js';
import { quickSortCases, quickSortExamples, quickSortSolution, quickSortSource, quickSortStarter, traceQuickSort } from './quickSort.js';

const cellLabels = {
  less: '작음',
  right: '이상',
  scan: '비교 중',
  pivot: '피벗',
  fixed: '확정',
  pending: '비교 전',
  outside: '구간 밖',
  sorted: '정렬됨',
};

function cellState(step, i) {
  if (step.kind === 'done') return 'sorted';
  if (i < step.lo || i >= step.hi) return 'outside';
  if (step.kind === 'partitioned' && i === step.boundary) return 'fixed';
  if (step.kind === 'compare') {
    if (i === step.hi - 1) return 'pivot';
    if (i === step.scan) return 'scan';
    if (i > step.scan) return 'pending';
  }
  return i < step.boundary ? 'less' : 'right';
}

function describeStep(step) {
  if (step.kind === 'done') return '모든 구간의 정렬을 마쳤어요.';
  if (step.kind === 'compare') return `${step.scan}번 카드(${step.values[step.scan]})와 피벗(${step.pivot})을 비교해요.`;

  const leftSize = step.boundary - step.lo;
  const rightSize = step.hi - step.boundary - 1;
  return `피벗 ${step.pivot}의 위치는 ${step.boundary}번으로 확정됐어요. 왼쪽 ${leftSize}장과 오른쪽 ${rightSize}장이 남았어요. 두 장 이상인 구간을 같은 방식으로 나눠요.`;
}

function QuickSortDemo({ values }) {
  const [steps] = useState(() => traceQuickSort(values));
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState(null);
  const step = steps[index];
  const done = step.kind === 'done';
  const quizIndex = steps.findIndex(item => item.kind === 'compare' && item.values[item.scan] >= item.pivot);
  const predictsLeft = quizIndex === -1;
  const predicting = step.kind === 'compare' && index === (predictsLeft ? 0 : quizIndex);
  const expected = predictsLeft ? 'left' : 'right';
  const correct = predicting && answer === expected;
  const orderedCost = done ? traceQuickSort([...values].sort((a, b) => a - b)).at(-1).comparisons : null;

  function reset() {
    setIndex(0);
    setAnswer(null);
  }

  return (
    <>
      <div className="implementation-workspace">
        <div className="implementation-column">
          <section className="implementation-card" aria-labelledby="quick-sort-cards">
            <h3 id="quick-sort-cards">피벗을 기준으로 나눈 배열</h3>
            <ol className="implementation-cells quick-sort-cells" aria-label="현재 카드 순서">
              {step.values.map((value, i) => {
                const state = cellState(step, i);
                return (
                  <li key={i} data-state={state}>
                    <span>{i}번</span><b>{value}</b><small>{cellLabels[state]}</small>
                  </li>
                );
              })}
            </ol>
            <p className="implementation-state">
              {!done && <>
                <span>현재 구간 <b>[{step.lo}, {step.hi})</b></span>
                <span>분할 깊이 <b>{step.depth}</b></span>
                {step.kind === 'compare' && <span>왼쪽 경계 <b>{step.boundary}번</b></span>}
              </>}
              <span>피벗과 비교 <b>{step.comparisons}회</b></span>
              <span>카드 교환 <b>{step.swaps}회</b></span>
            </p>
          </section>
          <section className="implementation-card" aria-labelledby="quick-sort-action">
            <h3 id="quick-sort-action">마지막 카드를 피벗으로 고르기</h3>
            <p className="mute sorting-note">왼쪽부터 읽으며 피벗보다 작은 카드만 왼쪽 구간으로 옮겨요. 모두 비교한 뒤 피벗을 경계 자리와 바꿔요.</p>
            <p className="implementation-message" role="status" aria-atomic="true">{describeStep(step)}</p>
            {predicting && (
              <fieldset className="implementation-quiz">
                <legend>지금 비교하는 카드는 어느 구간에 놓일까요?</legend>
                <div className="implementation-answers">
                  <button type="button" aria-pressed={answer === 'left'} aria-disabled={correct || undefined}
                    onClick={() => { if (!correct) setAnswer('left'); }}>피벗보다 작은 왼쪽 구간</button>
                  <button type="button" aria-pressed={answer === 'right'} aria-disabled={correct || undefined}
                    onClick={() => { if (!correct) setAnswer('right'); }}>피벗 이상인 오른쪽 구간</button>
                </div>
                <p role="status" className={correct ? 'fb ok' : 'fb no'}>
                  {correct ? '피벗보다 작을 때만 왼쪽 경계와 바꿔요. 피벗과 같은 값은 오른쪽 구간에 남아요.'
                    : answer !== null ? '지금 비교 중인 값이 피벗보다 작은지 확인해 보세요.' : ''}
                </p>
              </fieldset>
            )}
            <div className="runbar">
              <button type="button" disabled={index === 0 && answer === null} onClick={reset}>처음부터</button>
              <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>이전 단계</button>
              <button type="button" className="go" disabled={done || (predicting && !correct)}
                onClick={() => setIndex(index + 1)}>다음 단계</button>
            </div>
            <p className="mute sorting-note">{index + 1} / {steps.length} 단계</p>
          </section>
        </div>
        <CoreCode code={quickSortCore} {...quickSortLines(step, steps[index - 1])} open={answer === expected ? [1] : []} />
      </div>
      <div className="implementation-analysis">
        <h3>피벗을 고르면 비교 횟수가 어떻게 달라질까요?</h3>
        <p>양쪽 크기가 비슷하면 분할 깊이가 Θ(log N)이어서 전체 비교는 Θ(N log N)이에요.
          매번 한쪽이 비면 N−1, N−2, …, 1번씩 비교해 Θ(N²)이 돼요. 서로 다른 값이 이미 오름차순일 때 마지막 값을 피벗으로 고르면 매번 왼쪽 구간만 남아요.</p>
        {done && <p role="status">이 입력은 <b>비교 {step.comparisons}회</b>가 필요했어요.
          같은 카드가 처음부터 오름차순이면 <b>비교 {orderedCost}회</b>가 필요해요. 서로 다른 두 위치를 바꿀 때 교환 1회로 세었어요.</p>}
      </div>
    </>
  );
}

export function QuickSortTrace() {
  const [selected, setSelected] = useState(quickSortExamples[0].id);
  const example = quickSortExamples.find(item => item.id === selected);
  return (
    <>
      <label className="boundary-example">예제 <select value={selected} onChange={event => setSelected(event.target.value)}>
        {quickSortExamples.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select></label>
      <QuickSortDemo key={example.id} values={example.values} />
    </>
  );
}

export function QuickSortExercise() {
  return (
    <JavaExercise draftKey="hg-quick-sort-java-v1" starter={quickSortStarter} sourceOf={quickSortSource}
      cases={quickSortCases} solution={quickSortSolution} title="Java로 퀵 정렬 구현하기"
      instruction="마지막 값을 피벗으로 골라 [lo, hi) 구간을 오름차순으로 정렬해 주세요.">
      <ul className="implementation-rules">
        <li><code>partition</code>은 <code>values[hi - 1]</code>을 피벗으로 잡고 앞에서부터 한 칸씩 읽어요.</li>
        <li>피벗보다 작은 값을 만날 때마다 왼쪽 경계의 값과 바꾸고 경계를 한 칸 옮겨요. 마지막에 피벗과 경계의 값을 바꾸고 피벗의 위치를 반환해요.</li>
        <li><code>quickSort</code>는 구간 길이가 0 또는 1이면 끝내고, 피벗 양쪽을 각각 재귀로 정렬해요.</li>
      </ul>
      <details className="hint">
        <summary>재귀 구간은 어디까지일까요?</summary>
        <p>피벗이 <code>p</code>번에 자리 잡으면 다음 구간은 <code>[lo, p)</code>와 <code>[p + 1, hi)</code>예요. 이렇게 하면 피벗을 제외하고 구간이 줄어요.</p>
      </details>
      <p className="mute implementation-methods">채점기는 왼쪽부터 교환하는 분할 결과와 피벗 위치, 중복 값, 빈 구간을 확인해요.</p>
    </JavaExercise>
  );
}
