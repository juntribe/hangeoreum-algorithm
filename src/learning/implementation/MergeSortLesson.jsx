import { useState } from 'react';
import CoreCode from './CoreCode.jsx';
import JavaExercise from './JavaExercise.jsx';
import { mergeSortCore } from './coreStructures.js';
import { mergeSortLines } from './coreSteps.js';
import { insertionExamples, traceInsertionSort } from './insertionSort.js';
import { mergeSortCases, mergeSortSolution, mergeSortSource, mergeSortStarter, traceMergeSort } from './mergeSort.js';

const cardLabel = card => `${card.value} · ${String.fromCharCode(65 + card.id)}`;

function Cards({ title, cards, highlight }) {
  return (
    <div className="merge-row">
      <h4>{title}</h4>
      {cards.length ? (
        <ol className="merge-cards">
          {cards.map((card, i) => <li key={card.id} data-highlight={i === highlight ? '' : undefined}>{cardLabel(card)}</li>)}
        </ol>
      ) : <p className="mute">비어 있음</p>}
    </div>
  );
}

function phaseText(step) {
  if (step.kind === 'base') return '카드가 한 장 이하라서 이 구간은 바로 끝나요.';
  if (step.kind === 'split') return '가운데를 기준으로 나눴어요. 왼쪽과 오른쪽을 각각 정렬한 다음 합칠 거예요.';
  if (step.kind === 'merged') return step.depth === 0 ? '두 구간을 합쳐 전체 배열을 정렬했어요.' : '이 구간을 정렬했어요. 합친 결과를 상위 구간에서 다시 사용해요.';
  if (!step.left.length || !step.right.length) return '한쪽을 모두 사용했어요. 다른 쪽의 남은 카드를 순서대로 가져와요.';
  return `왼쪽 맨 앞은 ${cardLabel(step.left[0])}, 오른쪽 맨 앞은 ${cardLabel(step.right[0])}예요. 두 카드의 숫자를 비교해요.`;
}

function MergeDemo({ values }) {
  const [steps] = useState(() => traceMergeSort(values));
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState(null);
  const step = steps[index];
  const done = index === steps.length - 1;
  const tieQuiz = steps.findIndex(item => item.tie);
  const predicting = index === tieQuiz;
  const correct = predicting && answer === 'left';
  const insertionComparisons = done ? traceInsertionSort(values).at(-1).comparisons : null;
  const merging = step.kind === 'take';

  return (
    <>
      <div className="implementation-workspace">
        <div className="implementation-column">
          <section className="implementation-card" aria-labelledby="merge-cards-heading">
            <h3 id="merge-cards-heading">나눈 구간과 합친 구간</h3>
            <p className="implementation-state"><span>현재 구간 <b>[{step.start}, {step.end})</b></span><span>분할 깊이 <b>{step.depth}</b></span></p>
            {step.kind !== 'base' && (
              <div className="merge-inputs">
                <Cards title={merging ? '왼쪽에 남은 카드' : `왼쪽 [${step.start}, ${step.middle})`} cards={step.left} highlight={merging ? 0 : -1} />
                <Cards title={merging ? '오른쪽에 남은 카드' : `오른쪽 [${step.middle}, ${step.end})`} cards={step.right} highlight={merging ? 0 : -1} />
              </div>
            )}
            <Cards title="합친 결과" cards={step.output} highlight={merging ? step.output.length - 1 : -1} />
            <p className="implementation-state">
              <span>숫자 비교 <b>{step.comparisons}회</b></span><span>임시 배열에 쓰기 <b>{step.bufferWrites}회</b></span>
            </p>
          </section>
          <section className="implementation-card" aria-labelledby="merge-action-heading">
            <h3 id="merge-action-heading">나누고 하나씩 합치기</h3>
            <p className="mute sorting-note">A, B, C는 카드의 원래 순서예요. 숫자로 비교하고 같은 값의 순서도 살펴보세요.</p>
            <p className="implementation-message" role="status" aria-atomic="true">{phaseText(step)}</p>
            {step.picked && <p className="mute">방금 합친 카드 <b>{cardLabel(step.picked.card)}</b> · {step.picked.side === 'left' ? '왼쪽' : '오른쪽'}에서 가져왔어요.</p>}
            {predicting && (
              <fieldset className="implementation-quiz">
                <legend>양쪽 값이 같을 때 어느 카드를 먼저 가져올까요?</legend>
                <div className="implementation-answers">
                  <button type="button" aria-pressed={answer === 'left'} aria-disabled={correct || undefined}
                    onClick={() => { if (!correct) setAnswer('left'); }}>왼쪽 카드</button>
                  <button type="button" aria-pressed={answer === 'right'} aria-disabled={correct || undefined}
                    onClick={() => { if (!correct) setAnswer('right'); }}>오른쪽 카드</button>
                </div>
                <p role="status" className={correct ? 'fb ok' : 'fb no'}>
                  {correct ? '왼쪽 카드가 원래 먼저 나온 카드예요. 먼저 가져오면 같은 값의 순서가 유지돼요.'
                    : answer !== null ? '두 카드 중 원래 배열에서 앞에 있던 카드를 찾아보세요.' : ''}
                </p>
              </fieldset>
            )}
            <div className="runbar">
              <button type="button" disabled={index === 0} onClick={() => { setIndex(0); setAnswer(null); }}>처음부터</button>
              <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>이전 단계</button>
              <button type="button" className="go" disabled={done || (predicting && !correct)} onClick={() => setIndex(index + 1)}>다음 단계</button>
            </div>
            <p className="mute sorting-note">{index + 1} / {steps.length} 단계</p>
          </section>
        </div>
        <CoreCode code={mergeSortCore} {...mergeSortLines(step)} open={tieQuiz === -1 || answer === 'left' ? [1] : []}
          note="카드의 숫자만 옮기는 코드예요." />
      </div>
      <div className="implementation-analysis">
        <h3>왜 N log N이 될까요?</h3>
        <p>N이 2의 거듭제곱이면 <code>T(N) = 2T(N/2) + O(N)</code>이에요. 절반 크기의 두 구간을 정렬한 뒤 카드 N장을 한 번 합쳐요. 같은 깊이의 구간을 모두 합치면 카드 N장이고, 깊이는 log₂ N이므로 전체 시간은 O(N log N)이에요.</p>
        {done && <p role="status">이 입력에서 <b>병합 정렬은 비교 {step.comparisons}회</b>, <b>삽입 정렬은 비교 {insertionComparisons}회</b> 했어요. 임시 배열에 카드를 한 장 넣을 때 쓰기 1회로 세었어요.</p>}
      </div>
    </>
  );
}

export function MergeSortTrace() {
  const [selected, setSelected] = useState(insertionExamples[0].id);
  const example = insertionExamples.find(item => item.id === selected);

  return (
    <>
      <label className="boundary-example">예제 <select value={selected} onChange={event => setSelected(event.target.value)}>
        {insertionExamples.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select></label>
      <MergeDemo key={example.id} values={example.values} />
    </>
  );
}

export function MergeSortExercise() {
  return (
    <JavaExercise draftKey="hg-merge-sort-java-v1" starter={mergeSortStarter} sourceOf={mergeSortSource}
      cases={mergeSortCases} solution={mergeSortSolution} title="Java로 안정 병합 정렬 구현하기"
      instruction="값을 오름차순으로 정렬하고, 각 카드의 원래 번호(ids)도 함께 옮겨 주세요.">
      <ul className="implementation-rules">
        <li><code>sort</code>에 들어오는 <code>[lo, hi)</code>의 길이가 0 또는 1이면 바로 끝내요.</li>
        <li>가운데를 기준으로 왼쪽·오른쪽을 먼저 정렬하고, 두 구간 맨 앞 값을 비교하며 임시 배열에 옮겨요.</li>
        <li>같은 값은 왼쪽 카드부터 넣어 원래 순서를 유지해요. 한쪽을 모두 썼으면 나머지를 붙이고, 합친 결과를 원래 배열에 되돌려 써요.</li>
      </ul>
      <details className="hint">
        <summary>두 구간을 어디까지 읽을까요?</summary>
        <p>왼쪽은 <code>lo</code>부터 <code>mid</code> 전까지, 오른쪽은 <code>mid</code>부터 <code>hi</code> 전까지 읽어요. 값을 옮길 때 원래 번호가 들어 있는 <code>ids</code>도 함께 옮겨야 해요.</p>
      </details>
      <p className="mute implementation-methods">채점기는 오름차순, 중복 카드의 순서, 한쪽에 남은 값과 빈 배열을 확인해요.</p>
    </JavaExercise>
  );
}
