import { useState } from 'react';
import CoreCode from './CoreCode.jsx';
import JavaExercise from './JavaExercise.jsx';
import { hashTableCore } from './coreStructures.js';
import { hashTableLines } from './coreSteps.js';
import { hashTableCases, hashTableExamples, hashTableSolution, hashTableSource, hashTableStarter, traceHashTable } from './hashTable.js';

const keyLabel = key => key ?? '끝';

function Buckets({ buckets, selected, current, connected }) {
  return (
    <table className="hash-buckets" aria-label="해시 테이블 버킷">
      <thead><tr><th scope="col">버킷</th><th scope="col">연결된 키</th></tr></thead>
      <tbody>
        {buckets.map((keys, i) => (
          <tr key={i} data-selected={i === selected || undefined}>
            <th scope="row">{i}번</th>
            <td>{keys.length ? (
              <ol className="hash-chain">
                {keys.map((key, index) => (
                  <li key={key}>
                    {index > 0 && <span aria-hidden="true">→</span>}
                    <b data-state={key === current ? 'current' : key === connected ? 'connected' : undefined}>{key}</b>
                  </li>
                ))}
              </ol>
            ) : <span className="mute">비어 있음</span>}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function describeStep(step, example, bucket, waiting) {
  const { key, op } = example;
  if (step.kind === 'bucket') {
    if (waiting) return '나머지가 버킷의 배열 인덱스예요.';
    return `${bucket}번 버킷을 열어 첫 노드부터 확인해요.`;
  }
  if (step.kind === 'compare') {
    return step.found ? `${step.candidate}가 찾는 키와 같아요.`
      : `${step.candidate}와 ${key}가 달라서 다음 노드로 이동해요.`;
  }
  if (step.kind === 'relink') {
    if (waiting) return `${key}를 리스트에서 빼려면 앞의 연결을 바꿔야 해요.`;
    const from = step.from ?? `${bucket}번 버킷의 첫 칸`;
    return `${from}에서 ${keyLabel(step.to)}(으)로 바로 이어 주세요.`;
  }
  if (op === 'add') return step.found ? `${key}가 이미 있어서 집합이 그대로예요.`
    : `${bucket}번 버킷의 끝에 ${key}를 이었어요.`;
  if (op === 'remove' && step.found) return `${key}를 삭제했어요. 나머지 노드는 계속 연결돼 있어요.`;
  return step.found ? `${key}를 찾았어요.` : `${bucket}번 버킷에 ${key}가 없어요.`;
}

function HashDemo({ example }) {
  const [{ frames, bucket, sum, listComparisons }] = useState(() => traceHashTable(example));
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const step = frames[index];
  const { op, key } = example;
  const bucketCount = step.buckets.length;
  const choosingBucket = step.kind === 'bucket';
  const choosingLink = step.kind === 'relink';
  const predicting = choosingBucket || choosingLink;
  const expected = choosingBucket ? bucket : step.to;
  const answer = answers[step.kind];
  const correct = predicting && answer === expected;
  const waiting = predicting && !correct;
  const done = step.kind === 'done';
  const bucketOptions = [bucket, (bucket + 1) % bucketCount, (bucket + 3) % bucketCount].sort((a, b) => a - b);
  const relink = frames.find(frame => frame.kind === 'relink');
  const open = [...(answers.bucket === bucket ? [1] : []), ...(relink && answers.relink === relink.to ? [2] : [])];
  const focusedKey = step.candidate ?? (choosingLink || (done && op === 'add' && !step.found) ? key : undefined);
  const linkedKey = (choosingLink && correct) || done ? relink?.to : undefined;
  const title = op === 'add' ? `${key} 넣기` : op === 'remove' ? `${key} 삭제하기` : `${key} 찾기`;

  return (
    <>
      <div className="implementation-workspace">
        <div className="implementation-column">
          <section className="implementation-card" aria-labelledby="hash-table-heading">
            <h3 id="hash-table-heading">버킷 배열과 연결 리스트</h3>
            <Buckets buckets={step.buckets} selected={choosingBucket && waiting ? undefined : bucket} current={focusedKey} connected={linkedKey} />
            <p className="implementation-state">
              <span>키 비교 <b>{step.comparisons}회</b></span>
              <span>저장된 키 <b>{step.buckets.flat().length}개</b></span>
            </p>
          </section>
          <section className="implementation-card" aria-labelledby="hash-action-heading">
            <h3 id="hash-action-heading">{title}</h3>
            <p className="mute sorting-note">글자 코드 합 <b>{sum}</b>을 버킷 수 <b>{bucketCount}</b>로 나눈 나머지를 사용해요.</p>
            <p className="implementation-message" role="status" aria-atomic="true">{describeStep(step, example, bucket, waiting)}</p>
            {predicting && (
              <fieldset className="implementation-quiz">
                <legend>{choosingBucket ? '어느 버킷을 열어야 할까요?' : `${step.from ?? '버킷의 첫 칸'}에서 어디로 이어야 할까요?`}</legend>
                <div className="implementation-answers">
                  {(choosingBucket ? bucketOptions : [key, step.to]).map(option => (
                    <button key={option ?? 'end'} type="button" aria-pressed={answer === option} aria-disabled={correct || undefined}
                      onClick={() => { if (!correct) setAnswers({ ...answers, [step.kind]: option }); }}>
                      {choosingBucket ? `${option}번 버킷` : keyLabel(option)}
                    </button>
                  ))}
                </div>
                <p role="status" className={correct ? 'fb ok' : 'fb no'}>
                  {correct ? (choosingBucket ? `${sum}을 ${bucketCount}로 나눈 나머지는 ${bucket}예요.`
                    : '지울 노드를 지나 그다음 노드로 바로 연결해요.')
                    : answer !== undefined ? (choosingBucket ? '나눗셈의 몫 대신 나머지를 찾아보세요.'
                      : `${key} 뒤에 오는 키를 찾아보세요.`) : ''}
                </p>
              </fieldset>
            )}
            <div className="runbar">
              <button type="button" disabled={index === 0 && answer === undefined}
                onClick={() => { setIndex(0); setAnswers({}); }}>처음부터</button>
              <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>이전 단계</button>
              <button type="button" className="go" disabled={done || waiting} onClick={() => setIndex(index + 1)}>다음 단계</button>
            </div>
            <p className="mute sorting-note">{index + 1} / {frames.length} 단계</p>
          </section>
        </div>
        <CoreCode code={hashTableCore[op]} {...hashTableLines(step, op)} open={open} />
      </div>
      <div className="implementation-analysis">
        <h3>키가 같은 버킷에 모이면 어떻게 될까요?</h3>
        <p>서로 다른 키가 같은 버킷에 들어가는 일을 충돌이라고 해요. 해시 테이블은 그 버킷의 연결 리스트에서만 키를 비교해요. 키 N개가 버킷 B개에 고르게 퍼지면 한 버킷에 평균 N/B개가 들어가요. 한 버킷에 모두 모이면 최악에는 N개를 훑어요.</p>
        {done && <p role="status">이 연산에서 <b>버킷 안의 키 비교 {step.comparisons}회</b>가 필요했어요. 같은 키를 하나의 리스트에서 처음부터 찾아보면 <b>{listComparisons}회</b> 비교해요.</p>}
      </div>
    </>
  );
}

export function HashTableTrace() {
  const [selected, setSelected] = useState(hashTableExamples[0].id);
  const example = hashTableExamples.find(item => item.id === selected);
  return (
    <>
      <label className="boundary-example">예제 <select value={selected} onChange={event => setSelected(event.target.value)}>
        {hashTableExamples.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select></label>
      <HashDemo key={example.id} example={example} />
    </>
  );
}

export function HashTableExercise() {
  return (
    <JavaExercise draftKey="hg-hash-table-java-v1" starter={hashTableStarter} sourceOf={hashTableSource}
      cases={hashTableCases} solution={hashTableSolution} title="Java로 해시 집합 구현하기"
      instruction="버킷 배열과 연결 리스트로 영문 키를 넣고, 찾고, 삭제하는 메서드를 구현해 주세요.">
      <ul className="implementation-rules">
        <li><code>bucketOf(key)</code>는 버킷 번호, <code>heads[bucket]</code>은 그 버킷의 첫 노드 번호예요.</li>
        <li><code>keys[node]</code>는 저장된 키, <code>next[node]</code>는 다음 노드 번호예요. 번호 <code>0</code>은 빈 연결이에요. <code>contains</code>는 <code>equals</code>로 키를 비교해요.</li>
        <li><code>add</code>는 같은 키가 없을 때 <code>makeNode(key)</code>로 노드를 만들고 버킷의 끝에 이어요. 삽입했으면 <code>true</code>를 반환해요.</li>
        <li><code>remove</code>는 앞 노드가 삭제할 노드의 다음 노드를 가리키도록 연결해요. 첫 노드를 지우면 <code>heads[bucket]</code>을 바꿔요. 삭제했으면 <code>true</code>를 반환해요.</li>
      </ul>
      <details className="hint">
        <summary>앞 노드의 번호는 어떻게 기억할까요?</summary>
        <p>현재 노드를 따라가면서 방금 지난 노드 번호를 변수에 저장해요. 앞 노드가 없으면 번호는 <code>0</code>이에요.</p>
      </details>
      <p className="mute implementation-methods">채점기는 연산의 반환값과 각 버킷의 노드 순서를 확인해요.</p>
    </JavaExercise>
  );
}
