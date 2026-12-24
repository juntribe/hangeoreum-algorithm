import { useState } from 'react';
import CoreCode from './CoreCode.jsx';
import JavaExercise from './JavaExercise.jsx';
import { insertionCore } from './coreCode.js';
import { insertionExamples, insertionSortCases, insertionSortSolution, insertionSortSource, insertionSortStarter, traceInsertionSort } from './insertionSort.js';

const tag = card => String.fromCharCode(65 + card.id);

function describe(step) {
  switch (step.kind) {
    case 'start': return '맨 앞 카드 한 장을 정렬된 구간으로 두고 시작해요.';
    case 'pick': return `손에 든 카드는 ${tag(step.held)}예요. 빈칸 바로 왼쪽의 값부터 비교해요.`;
    case 'compare': return `왼쪽 카드 ${tag(step.left)}는 ${step.left.value}, 들고 있는 카드 ${tag(step.held)}는 ${step.held.value}입니다. 두 값의 크기를 비교해요.`;
    case 'shift': return `카드 ${tag(step.left)}를 오른쪽 칸에 옮겼어요. 빈칸이 한 칸 왼쪽으로 이동해요.`;
    case 'place': return `들고 있던 카드를 ${step.placed}번 칸에 넣었어요. 앞의 ${step.sorted}장이 정렬돼 있어요.`;
    default: return '';
  }
}

function slotLabel(step, index) {
  if (index === step.hole) return '빈자리';
  if (index === step.movedTo) return '이동';
  if (index === step.placed) return '삽입';
  if (step.kind === 'compare' && index === step.hole - 1) return '비교';
  return step.held ? '' : index < step.sorted ? '정렬됨' : '';
}

function SortDemo({ values }) {
  const [steps] = useState(() => traceInsertionSort(values));
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const step = steps[index];
  const done = index === steps.length - 1;
  const moveQuiz = steps.findIndex(item => item.kind === 'compare' && item.move);
  const tieQuiz = steps.findIndex(item => item.kind === 'compare' && item.left.value === item.held.value);
  const predicting = index === moveQuiz || index === tieQuiz;
  const picked = answers[index];
  const correct = predicting && picked === (step.move ? 'shift' : 'place');
  const solved = quiz => quiz === -1 || answers[quiz] === (steps[quiz].move ? 'shift' : 'place');
  // 첫 퀴즈를 맞히면 무엇을 비교하는지, 모두 맞히면 비교 기호까지 연다.
  const open = solved(moveQuiz) && solved(tieQuiz) ? [1, 2] : moveQuiz !== -1 && solved(moveQuiz) ? [1] : [];

  return (
    <>
      <div className="implementation-workspace">
        <div className="implementation-column">
          <section className="implementation-card" aria-labelledby="sorting-cards">
            <h3 id="sorting-cards">카드와 빈자리</h3>
            <p className="mute sorting-note">A, B, C는 카드의 원래 순서예요. 비교할 때는 숫자만 봐요.</p>
            <ol className="implementation-cells sorting-cells">
              {step.cards.map((card, i) => {
                const label = slotLabel(step, i);
                return (
                  <li key={i} data-state={['삽입', '이동'].includes(label) ? 'added' : label === '비교' || label === '정렬됨' ? 'copied' : undefined}>
                    <span>{i}번 칸</span>
                    <b>{card ? `${card.value} · ${tag(card)}` : '—'}</b>
                    <small>{label || '\u00a0'}</small>
                  </li>
                );
              })}
            </ol>
            <p>손에 든 카드 <b>{step.held ? `${step.held.value} · ${tag(step.held)}` : '없음'}</b></p>
            <p className="implementation-state">
              <span>숫자 비교 <b>{step.comparisons}회</b></span>
              <span>기존 카드 밀기 <b>{step.shifts}회</b></span>
            </p>
          </section>
          <section className="implementation-card" aria-labelledby="sorting-step">
            <h3 id="sorting-step">어느 칸에 끼울까요?</h3>
            <p role="status" aria-atomic="true">{describe(step)}</p>
            {predicting && (
              <fieldset className="implementation-quiz">
                <legend>이 비교 다음에는 어떻게 할까요?</legend>
                <div className="implementation-answers">
                  <button type="button" aria-pressed={picked === 'shift'} aria-disabled={correct || undefined}
                    onClick={() => { if (!correct) setAnswers({ ...answers, [index]: 'shift' }); }}>왼쪽 카드 밀기</button>
                  <button type="button" aria-pressed={picked === 'place'} aria-disabled={correct || undefined}
                    onClick={() => { if (!correct) setAnswers({ ...answers, [index]: 'place' }); }}>빈자리에 카드 놓기</button>
                </div>
                <p role="status" className={correct ? 'fb ok' : 'fb no'}>{correct
                  ? step.move ? '왼쪽 값이 더 크므로 오른쪽으로 한 칸 밀어요.' : '같은 값은 밀지 않아요. 먼저 나온 카드의 순서가 유지돼요.'
                  : picked !== undefined ? '왼쪽 값이 손에 든 값보다 클 때만 밀어요.' : ''}</p>
              </fieldset>
            )}
            <div className="runbar">
              <button type="button" disabled={index === 0} onClick={() => { setIndex(0); setAnswers({}); }}>처음부터</button>
              <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>이전 단계</button>
              <button type="button" className="go" disabled={done || (predicting && !correct)}
                onClick={() => setIndex(index + 1)}>다음 단계</button>
            </div>
            <p className="mute sorting-note">{index + 1} / {steps.length} 단계</p>
          </section>
        </div>
        <CoreCode code={insertionCore} now={[step.kind === 'start' ? 'outer' : step.kind]} open={open}
          note="카드의 숫자만 옮기는 코드예요." />
      </div>
      <div className="implementation-analysis">
        <h3>왜 순서가 맞을까요?</h3>
        <p>한 장을 끼워 넣을 때마다 앞에서부터 처리한 카드가 오름차순을 유지해요. 왼쪽 값이 새 카드보다 클 때만 밀기 때문에 값이 같은 카드는 원래 순서대로 남아요.</p>
        {done && <p role="status">
          이 예제에서는 숫자를 <b>{step.comparisons}회</b> 비교하고 기존 카드를 <b>{step.shifts}회</b> 밀었어요.
          N장이 이미 오름차순이면 비교가 N−1회예요. 모든 값이 서로 다르고 내림차순이면 비교와 밀기가 각각 N(N−1)/2회까지 늘어나요.
        </p>}
      </div>
    </>
  );
}

export function InsertionSortTrace() {
  const [selected, setSelected] = useState(insertionExamples[0].id);
  const example = insertionExamples.find(item => item.id === selected);

  return (
    <>
      <label className="boundary-example">예제 <select value={selected} onChange={event => setSelected(event.target.value)}>
        {insertionExamples.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select></label>
      <SortDemo key={example.id} values={example.values} />
    </>
  );
}

export function InsertionSortExercise() {
  return (
    <JavaExercise draftKey="hg-insertion-sort-java-v1" starter={insertionSortStarter} sourceOf={insertionSortSource}
      cases={insertionSortCases} solution={insertionSortSolution} title="Java로 안정 삽입 정렬 구현하기"
      instruction="values와 ids는 같은 카드의 숫자와 원래 번호예요. 두 배열을 함께 바꿔 주세요.">
      <ul className="implementation-rules">
        <li><code>values</code>를 오름차순으로 정렬하세요. 카드를 옮길 때 같은 칸의 <code>ids</code>도 함께 옮겨요.</li>
        <li>값이 같은 카드끼리는 원래 순서가 유지돼야 해요. 예를 들어 <code>4:0</code>이 <code>4:2</code>보다 먼저 들어왔다면 정렬 후에도 앞에 있어야 해요.</li>
        <li>카드가 없거나 한 장이면 그대로 두세요.</li>
      </ul>
      <details className="hint">
        <summary>카드를 밀기 전에 저장할 값</summary>
        <p>현재 카드의 숫자와 번호를 먼저 따로 저장하세요. 왼쪽 값이 저장한 값보다 클 동안만 한 칸 오른쪽으로 밀고, 남은 빈자리에 그 카드를 넣어요.</p>
      </details>
      <p className="mute implementation-methods">채점기는 숫자의 오름차순과 같은 값의 원래 순서를 함께 확인해요.</p>
    </JavaExercise>
  );
}
