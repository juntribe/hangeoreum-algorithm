import { useState } from 'react';
import CoreCode from './CoreCode.jsx';
import JavaExercise from './JavaExercise.jsx';
import { heapCore } from './coreStructures.js';
import { heapLines } from './coreSteps.js';
import { heapCases, heapExamples, heapLessonSteps, heapSolution, heapSource, heapStarter } from './heap.js';

const cellLabels = { current: '현재', related: '비교 칸' };

function HeapNode({ values, index, states }) {
  const left = 2 * index + 1;
  const right = left + 1;
  return (
    <li>
      <span className="heap-node" data-state={states[index]}><b>{values[index]}</b><small>[{index}]</small></span>
      {left < values.length && (
        <ul data-single={right >= values.length || undefined}>
          <HeapNode values={values} index={left} states={states} />
          {right < values.length && <HeapNode values={values} index={right} states={states} />}
        </ul>
      )}
    </li>
  );
}

function HeapDemo({ example }) {
  const [steps] = useState(() => heapLessonSteps(example));
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState(null);
  const step = steps[index];
  const inserting = example.op === 'push';
  const quizIndex = steps.findIndex(item => item.comparison?.candidates.length === (inserting ? 1 : 2));
  const predicting = index === quizIndex;
  const chosen = step.comparison?.chosen;
  const correct = predicting && answer === chosen;
  const waiting = predicting && !correct;
  const options = predicting ? (inserting ? [chosen, chosen + 1] : step.comparison.candidates) : [];
  const highlighted = waiting ? options : step.slots;
  const current = step.comparison?.current ?? step.mark?.touched;
  const states = step.state.map((_, i) => {
    if (i === current) return 'current';
    if (highlighted.includes(i)) return 'related';
    return undefined;
  });

  return (
    <>
      <div className="implementation-workspace">
        <div className="implementation-column">
          <section className="implementation-card heap-board" aria-labelledby="heap-tree-heading">
            <h3 id="heap-tree-heading">같은 힙을 트리와 배열로 보기</h3>
            <ul className="heap-tree" aria-hidden="true"><HeapNode values={step.state} index={0} states={states} /></ul>
            <ol className="implementation-cells heap-cells" aria-label="힙 배열">
              {step.state.map((value, i) => (
                <li key={i} data-state={states[i]}><span>[{i}]</span><b>{value}</b><small>{cellLabels[states[i]] ?? '\u00a0'}</small></li>
              ))}
            </ol>
            <p className="implementation-state">
              <span>사용 중인 칸 <b>{step.state.length}개</b></span><span>값 비교 <b>{step.comparisons}회</b></span>
            </p>
          </section>
          <section className="implementation-card" aria-labelledby="heap-action-heading">
            <h3 id="heap-action-heading">{inserting ? '부모를 따라 위로 올리기' : '작은 자식을 따라 아래로 내리기'}</h3>
            <p className="mute sorting-note">
              {inserting ? '0번이 맨 위예요. i번 칸의 부모는 (i − 1) ÷ 2의 몫에 있어요.'
                : 'i번 칸의 자식은 2i + 1번과 2i + 2번이에요. 자식 값이 같을 때는 이 실습에서 왼쪽을 골라요.'}
            </p>
            <p className="implementation-message" role="status" aria-atomic="true">
              {waiting ? `현재 [${current}]의 값은 ${step.state[current]}이에요.` : step.say}
            </p>
            {predicting && (
              <fieldset className="implementation-quiz">
                <legend>{inserting ? '부모는 몇 번 칸에 있을까요?' : '현재 값은 어느 자식과 비교할까요?'}</legend>
                <div className="implementation-answers">
                  {options.map(option => (
                    <button key={option} type="button" aria-pressed={answer === option} aria-disabled={correct || undefined}
                      onClick={() => { if (!correct) setAnswer(option); }}>
                      [{option}] · 값 {step.state[option]}
                    </button>
                  ))}
                </div>
                <p role="status" className={correct ? 'fb ok' : 'fb no'}>
                  {correct ? (inserting ? '부모를 찾았어요. 새 값이 부모보다 작으면 자리를 바꿔요.'
                    : '맞아요. 이 자식이 올라오면 새 부모는 다른 자식보다 크지 않아요.')
                    : answer !== null ? (inserting ? '현재 칸 번호에서 1을 빼고 2로 나눈 몫을 찾아보세요.'
                      : '두 자식의 값을 비교해 보세요. 값이 같으면 왼쪽이에요.') : ''}
                </p>
              </fieldset>
            )}
            <div className="runbar">
              <button type="button" disabled={index === 0} onClick={() => { setIndex(0); setAnswer(null); }}>처음부터</button>
              <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>이전 단계</button>
              <button type="button" className="go" disabled={step.finished || waiting} onClick={() => setIndex(index + 1)}>다음 단계</button>
            </div>
            <p className="mute sorting-note">{index + 1} / {steps.length} 단계</p>
          </section>
        </div>
        <CoreCode code={heapCore[example.op]} {...heapLines(step, waiting)}
          open={quizIndex === -1 || answer === steps[quizIndex].comparison.chosen ? [1] : []} />
      </div>
      <div className="implementation-analysis">
        <h3>어디까지 비교하면 될까요?</h3>
        <p>최소 힙에서는 부모가 두 자식보다 작거나 같아서 맨 위에 최솟값이 있어요. 위로 올리거나 아래로 내릴 때 한 층에서 다음 한 칸만 따라가므로, 배열 공간이 확보되어 있으면 삽입과 삭제는 최악 O(log N), 맨 위 값 확인은 O(1)이에요.</p>
        {step.finished && !inserting && <p role="status">이 힙에서 최솟값을 꺼내는 동안 <b>{step.comparisons}회</b> 비교했어요.
          같은 값을 정렬하지 않은 배열에서 최솟값을 찾을 때는 <b>{example.state.length - 1}회</b> 비교해요.</p>}
      </div>
    </>
  );
}

export function HeapTrace() {
  const [selected, setSelected] = useState(heapExamples[0].id);
  const example = heapExamples.find(item => item.id === selected);
  return (
    <>
      <label className="boundary-example">예제 <select value={selected} onChange={event => setSelected(event.target.value)}>
        {heapExamples.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select></label>
      <HeapDemo key={example.id} example={example} />
    </>
  );
}

export function HeapExercise() {
  return (
    <JavaExercise draftKey="hg-heap-java-v1" starter={heapStarter} sourceOf={heapSource}
      cases={heapCases} solution={heapSolution} title="Java로 최소 힙 구현하기"
      instruction="정수 배열에 최소 힙을 유지하는 offer와 removeMin을 구현해 주세요.">
      <ul className="implementation-rules">
        <li><code>size</code>는 배열에서 사용 중인 칸 수예요. <code>offer</code>는 <code>heap[size]</code>에 값을 넣고 위로 올린 다음 새 크기를 반환해요.</li>
        <li><code>removeMin</code>은 빈 힙에는 호출하지 않아요. 원래 <code>heap[0]</code>을 기억하고 마지막 값을 옮긴 뒤 <code>[0, size - 1)</code> 안에서 아래로 내리세요.</li>
        <li><code>removeMin</code>은 꺼낸 값을 반환하고, 호출하는 쪽에서 크기를 1 줄여요. 원소가 하나면 그 값을 바로 반환해도 돼요.</li>
      </ul>
      <details className="hint">
        <summary>어떤 자식과 바꿀까요?</summary>
        <p>먼저 왼쪽 자식이 남은 범위 안에 있는지 확인해요. 오른쪽 자식도 있으면 둘 중 더 작은 값을 골라요. 현재 값이 그 자식보다 크면 교환하고, 작거나 같으면 멈춰요.</p>
      </details>
      <p className="mute implementation-methods">채점기는 매번 연산한 뒤 최소 힙의 조건과 꺼낸 값의 순서를 확인해요.</p>
    </JavaExercise>
  );
}
