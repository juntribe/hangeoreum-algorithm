import { useState } from 'react';
import CoreCode from './CoreCode.jsx';
import JavaExercise from './JavaExercise.jsx';
import { circularQueueCore } from './coreStructures.js';
import { circularQueueLines } from './coreSteps.js';
import { circularQueueCases, circularQueueSolution, circularQueueSource, circularQueueStarter, circularQueueSteps, queueCapacity } from './circularQueue.js';

const wrapStep = circularQueueSteps.findIndex((step, index) =>
  step.result?.kind === 'added' && step.changed === 0 && circularQueueSteps[index - 1].front > 0) - 1;

const questions = {
  [wrapStep]: {
    prompt: '배열의 마지막 칸 다음에 값을 어디에 넣을까요?',
    options: ['0번 칸', '2번 칸', '3번 칸'],
    answer: 0,
    explanation: '앞 위치 2에 저장 개수 2를 더하면 4예요. (2 + 2) % 4 = 0이므로 비워 둔 0번 칸에 넣어요.',
  },
};

function QueueCells({ title, cells, front, next, changed, moved }) {
  return (
    <div>
      <h4>{title}</h4>
      <ol className="implementation-cells circular-queue-cells">
        {cells.map((value, i) => (
          <li key={i} data-state={i === changed ? 'added' : i < moved ? 'copied' : undefined}>
            <span>{i}번</span>
            <b>{value ?? '빈칸'}</b>
            <small>{[i === front && '앞', i === next && '다음 삽입'].filter(Boolean).join(' · ') || '\u00a0'}</small>
          </li>
        ))}
      </ol>
    </div>
  );
}

function operationText([kind, value]) {
  return kind === 'enqueue' ? `enqueue(${value})` : 'dequeue()';
}

function stepText(result, moved) {
  if (!result) return '두 큐에 같은 순서로 연산을 실행해요.';
  if (result.kind === 'full') return '큐가 꽉 찼어요. 새 값이 들어오지 않았어요.';
  if (result.kind === 'empty') return '큐가 비었어요. 꺼낼 값이 없어요.';
  if (result.kind === 'added') return `맨 뒤에 넣은 값은 ${result.value}입니다.`;
  return `두 큐가 꺼낸 값은 ${result.value}입니다. 배열 큐는 남은 값 ${moved}개를 앞당겼고 원형 큐는 앞 위치를 옮겼어요.`;
}

export function CircularQueueTrace() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const step = circularQueueSteps[index];
  const next = circularQueueSteps[index + 1];
  const question = questions[index];
  const selected = answers[index];
  const correct = question && selected === question.answer;

  return (
    <>
      <div className="implementation-workspace">
        <div className="implementation-column">
          <section className="implementation-card circular-queue-board" aria-labelledby="queue-slots">
            <h3 id="queue-slots">같은 큐를 두 배열로 보기</h3>
            <QueueCells title="배열 큐 · 앞에서 빼고 당기기" cells={step.linear} front={step.size ? 0 : null}
              next={step.size < queueCapacity ? step.size : null} moved={step.moved}
              changed={step.result?.kind === 'added' ? step.size - 1 : null} />
            <QueueCells title="원형 큐 · 앞 위치만 옮기기" cells={step.ring} front={step.front}
              next={step.size < queueCapacity && (!question || correct) ? step.nextSlot : null} changed={step.result?.kind === 'added' ? step.changed : null} />
            <p className="implementation-state">
              <span>저장한 값 <b>{step.size}/{queueCapacity}개</b></span>
              <span>원형 큐 앞 위치 <b>{step.front}번</b></span>
              <span>배열 큐 누적 이동 <b>{step.totalMoves}회</b></span>
              <span>원형 큐 누적 이동 <b>0회</b></span>
            </p>
          </section>
          <section className="implementation-card" aria-labelledby="queue-step">
            <h3 id="queue-step">같은 연산 실행하기</h3>
            <p className="implementation-message" role="status" aria-atomic="true">{stepText(step.result, step.moved)}</p>
            <p>{next ? <>다음 연산 <code>{operationText(next.operation)}</code></> : '모든 연산이 끝났어요.'}</p>
            <div className="runbar">
              <button type="button" disabled={index === 0} onClick={() => { setIndex(0); setAnswers({}); }}>처음부터</button>
              <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>이전 단계</button>
              <button type="button" className="go" disabled={!next || (Boolean(question) && !correct)}
                onClick={() => setIndex(index + 1)}>다음 연산</button>
            </div>
            {question && (
              <fieldset className="implementation-quiz">
                <legend>{question.prompt}</legend>
                <div className="implementation-answers">
                  {question.options.map((option, choice) => (
                    <button type="button" key={option} aria-pressed={selected === choice} aria-disabled={correct || undefined}
                      onClick={() => { if (!correct) setAnswers({ ...answers, [index]: choice }); }}>{option}</button>
                  ))}
                </div>
                <p role="status" className={correct ? 'fb ok' : 'fb no'}>{correct ? question.explanation
                  : selected !== undefined ? '배열의 칸은 0번부터 3번까지예요. 마지막 다음 칸이 어디인지 생각해 보세요.' : ''}</p>
              </fieldset>
            )}
          </section>
        </div>
        <CoreCode code={circularQueueCore} {...circularQueueLines(step)} open={answers[wrapStep] === 0 ? [1] : []}
          note="원형 큐의 코드예요." />
      </div>
      <div className="implementation-analysis">
        <h3>꺼내기에서 발생하는 이동 횟수</h3>
        <p>남은 값을 한 칸 당길 때마다 이동 1회로 셉니다. 용량이 고정된 원형 큐는 다음 칸을 나머지 연산으로 구해서 빈 칸을 다시 써요.</p>
        {!next && <p role="status">배열 큐는 이번 실험에서 값을 <b>{step.totalMoves}회</b> 옮겼고, 원형 큐는 값을 옮기지 않았어요. 저장된 값이 N개일 때
          모든 값을 당기는 꺼내기는 <b>Θ(N)</b>, 앞 위치를 한 번 갱신하는 원형 큐의 꺼내기는 <b>Θ(1)</b>이에요.</p>}
      </div>
    </>
  );
}

export function CircularQueueExercise() {
  return (
    <JavaExercise draftKey="hg-circular-queue-java-v1" starter={circularQueueStarter} sourceOf={circularQueueSource}
      cases={circularQueueCases} solution={circularQueueSolution} title="Java로 enqueue와 dequeue 구현하기" instruction="data, front, size를 사용해 원형 큐를 완성하세요.">
      <ul className="implementation-rules">
        <li>배열은 4칸이에요. <code>front</code>는 맨 앞 위치, <code>size</code>는 저장 개수예요.</li>
        <li><code>enqueue</code>는 가득 차면 <code>false</code>를 반환해요. 자리가 있으면 값을 넣고 <code>true</code>를 반환해요.</li>
        <li><code>dequeue</code>는 비어 있으면 <code>null</code>을 반환해요. 값이 있으면 맨 앞 값을 돌려주고, 나머지 값을 옮기지 않고 앞 위치만 갱신해요.</li>
      </ul>
      <details className="hint">
        <summary>배열의 처음으로 돌아가는 힌트</summary>
        <p>다음에 넣을 위치는 <code>(front + size) % data.length</code>예요. 꺼낸 뒤에는 <code>(front + 1) % data.length</code>가 새 앞 위치예요.</p>
      </details>
      <p className="mute implementation-methods">채점기는 꺼낸 값의 순서와 front, size, 배열 길이를 확인해요.</p>
    </JavaExercise>
  );
}
