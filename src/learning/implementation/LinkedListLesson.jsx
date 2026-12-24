import { useState } from 'react';
import CoreCode from './CoreCode.jsx';
import JavaExercise from './JavaExercise.jsx';
import { linkedListCore } from './coreStructures.js';
import { linkedListCases, linkedListSolution, linkedListSource, linkedListStarter, linkedListSteps, nodeValues } from './linkedList.js';

// n번째 퀴즈를 맞히면 n번 가림을 연다.
const quizSteps = linkedListSteps.flatMap(({ question }, i) => (question ? [i] : []));
const linkName = node => node === -1 ? '없음 (-1)' : `노드 ${node}`;

export function LinkedListTrace() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const step = linkedListSteps[index];
  const { question } = step;
  const picked = answers[index];
  const correct = question && picked === question.answer;
  const done = index === linkedListSteps.length - 1;
  const open = quizSteps.flatMap((quiz, i) => (answers[quiz] === linkedListSteps[quiz].question.answer ? [i + 1] : []));

  return (
    <>
      <div className="implementation-workspace">
        <div className="implementation-column">
          <section className="implementation-card" aria-labelledby="linked-layout-title">
            <h3 id="linked-layout-title">배열과 연결 리스트 비교</h3>
            <h4 className="linked-subtitle">배열 · 칸에 저장한 순서</h4>
            <ol className="implementation-cells circular-queue-cells">
              {step.array.map((node, slot) => (
                <li key={node} data-state={step.shifted?.includes(node) ? 'copied' : undefined}>
                  <span>{slot}번 칸</span><b>{nodeValues[node]}</b>
                  <small>{step.shifted?.includes(node) ? '이동' : '\u00a0'}</small>
                </li>
              ))}
            </ol>
            <h4 className="linked-subtitle">연결 리스트 · head부터 next 따라가기</h4>
            <ol className="linked-nodes">
              {step.order.map((node, i) => (
                <li key={node} data-updated={step.updated === node ? '' : undefined}>
                  <span>{i === 0 ? 'head · ' : ''}{linkName(node)}</span>
                  <b>{nodeValues[node]}</b>
                  <small>next → {linkName(step.next[node])}</small>
                </li>
              ))}
            </ol>
            {step.detached !== undefined && (
              <p className="linked-detached"><b>연결 대기</b> {linkName(step.detached)} ({nodeValues[step.detached]}) → {linkName(step.next[step.detached])}</p>
            )}
            <p className="implementation-state">
              <span>배열에서 옮긴 값 <b>{step.totalMoves}개</b></span>
              <span>연결 리스트에서 옮긴 값 <b>0개</b></span>
            </p>
          </section>
          <section className="implementation-card" aria-labelledby="linked-step">
            <h3 id="linked-step">노드를 잇고 빼기</h3>
            <p role="status" aria-atomic="true">{step.message}</p>
            <div className="runbar">
              <button type="button" disabled={index === 0} onClick={() => { setIndex(0); setAnswers({}); }}>처음부터</button>
              <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>이전 단계</button>
              <button type="button" className="go" disabled={done || (Boolean(question) && !correct)} onClick={() => setIndex(index + 1)}>다음 단계</button>
            </div>
            {question && (
              <fieldset className="implementation-quiz">
                <legend>{question.prompt}</legend>
                <div className="implementation-answers">
                  {question.options.map(node => (
                    <button type="button" key={node} aria-pressed={picked === node} aria-disabled={correct || undefined}
                      onClick={() => { if (!correct) setAnswers({ ...answers, [index]: node }); }}>{linkName(node)}</button>
                  ))}
                </div>
                <p role="status" className={correct ? 'fb ok' : 'fb no'}>{correct ? question.explanation
                  : picked !== undefined ? '바꿀 노드 뒤에 어떤 노드가 남아야 하는지 확인해 보세요.' : ''}</p>
              </fieldset>
            )}
          </section>
        </div>
        <CoreCode code={linkedListCore} now={step.now} open={open} />
      </div>
      <div className="implementation-analysis">
        <h3>연결 바꾸기와 위치 찾기</h3>
        <p>앞 노드가 주어지면 삽입이나 삭제에 필요한 연결 변경은 <b>Θ(1)</b>이에요. 앞 노드를 찾아야 한다면 head부터 next를 따라가므로 최악에는 <b>Θ(N)</b>이 걸려요. 배열은 인덱스로 바로 접근할 수 있고, 중간에 넣거나 빼면 뒤의 값들을 옮겨야 할 수 있어요.</p>
        {done && <p role="status">이번 예제에서 배열은 기존 값을 {step.totalMoves}개 옮겼고, 연결 리스트는 값이 있던 자리를 유지했어요.</p>}
      </div>
    </>
  );
}

export function LinkedListExercise() {
  return (
    <JavaExercise draftKey="hg-linked-list-java-v1" starter={linkedListStarter} sourceOf={linkedListSource}
      cases={linkedListCases} solution={linkedListSolution} title="Java로 insertAfter와 removeAfter 구현하기"
      instruction="노드는 배열의 번호로 표현해요. values는 값, next는 연결된 다음 노드의 번호입니다.">
      <ul className="implementation-rules">
        <li><code>head = 0</code>에서 시작하며 맨 끝 노드의 <code>next</code>는 <code>-1</code>이에요.</li>
        <li><code>insertAfter(anchor, node)</code>는 연결된 <code>anchor</code> 뒤에 목록 밖의 <code>node</code>를 넣어요.</li>
        <li><code>removeAfter(anchor)</code>는 바로 다음 노드의 값을 돌려주고 목록에서 빼요. 바로 뒤에 노드가 없으면 <code>null</code>을 반환해요.</li>
      </ul>
      <details className="hint">
        <summary>뒤쪽 연결을 유지하는 힌트</summary>
        <p>삽입할 때는 먼저 새 노드의 <code>next</code>에 기존 연결을 복사하세요. 삭제할 때는 지울 노드를 먼저 기억하고 <code>anchor</code>가 그 다음 노드를 가리키게 바꿔요.</p>
      </details>
      <p className="mute implementation-methods">채점기는 head부터 따라간 노드 번호와 삭제할 때 반환한 값을 검사해요.</p>
    </JavaExercise>
  );
}
