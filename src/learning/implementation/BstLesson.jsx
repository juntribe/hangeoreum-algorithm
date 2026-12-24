import { useState } from 'react';
import CoreCode from './CoreCode.jsx';
import JavaExercise from './JavaExercise.jsx';
import { bstCore } from './coreStructures.js';
import { bstLines } from './coreSteps.js';
import { bstCases, bstExamples, bstNodes, bstSolution, bstSource, bstStarter, traceBst } from './bst.js';

const directions = [
  { value: 'left', label: '왼쪽으로' },
  { value: 'right', label: '오른쪽으로' },
];

const [balancedCost, skewedCost] = bstExamples.filter(example => example.op === 'find')
  .map(example => traceBst(example).at(-1).path.length);

function BstBoard({ step, columns }) {
  const nodes = bstNodes(step.root);
  const relationships = nodes.map(({ node }) => {
    const links = [];
    if (node.left) links.push(`왼쪽 ${node.left.value}`);
    if (node.right) links.push(`오른쪽 ${node.right.value}`);
    return links.length ? `${node.value}의 ${links.join(', ')}` : null;
  }).filter(Boolean);
  return (
    <section className="implementation-card" aria-labelledby="bst-tree-heading">
      <h3 id="bst-tree-heading">이진 탐색 트리</h3>
      {step.root ? (
        <div className="bst-tree" role="img"
          aria-label={[`루트 ${step.root.value}`, ...relationships].join('. ')}
          style={{ '--bst-columns': columns.length }}>
          {nodes.map(({ node, parent, depth }) => {
            if (parent === null) return null;
            const from = columns.indexOf(parent) + 1;
            const to = columns.indexOf(node.value) + 1;
            return <span key={node.value} className="bst-edge" aria-hidden="true" data-left={to < from || undefined}
              style={{ gridColumn: `${Math.min(from, to)} / ${Math.max(from, to) + 1}`, gridRow: depth,
                '--edge-inset': `${50 / (Math.abs(from - to) + 1)}%` }} />;
          })}
          {nodes.map(({ node, depth }) => (
            <b key={node.value} className="bst-node" aria-hidden="true"
              data-state={node.value === step.active ? 'current' : step.path.includes(node.value) || step.successorPath?.includes(node.value) ? 'visited' : undefined}
              style={{ gridColumn: columns.indexOf(node.value) + 1, gridRow: depth + 1 }}>
              {node.value}
            </b>
          ))}
        </div>
      ) : <p className="mute">트리가 비어 있어요.</p>}
      <p className="implementation-state">
        <span>키 비교 <b>{step.path.length}회</b></span>
        <span>탐색 경로 <b>{step.path.join(' → ') || '없음'}</b></span>
        {step.successorPath && <span>후계자 경로 <b>{step.successorPath.join(' → ')}</b></span>}
      </p>
      {step.kind === 'done' && (
        <p className="sorting-note">중위 순회 <b>{nodes.map(({ node }) => node.value).join(' → ') || '비어 있음'}</b></p>
      )}
    </section>
  );
}

function describeStep(step, { op, key }) {
  if (step.kind === 'compare') {
    if (step.direction === 'match') return `현재 값 ${step.active}이 찾던 값과 같아요.`;
    return `${key}은(는) ${step.active}보다 ${step.direction === 'left' ? '작아서 왼쪽' : '커서 오른쪽'}으로 가요.`;
  }
  if (step.kind === 'choose-successor') return '오른쪽 서브트리에서 왼쪽으로 더 갈 수 없을 때까지 내려가요. 그 자리의 최솟값을 후계자라고 해요.';
  if (step.kind === 'successor') {
    if (step.left !== undefined) return `[${step.active}]의 왼쪽에 더 작은 값 ${step.left}이(가) 있어요.`;
    return step.right === undefined ? `${step.active}의 왼쪽이 비어 있어요. 이 값이 후계자예요.`
      : `${step.active}의 왼쪽이 비어 있어요. 이 값을 삭제한 자리에 놓고, 오른쪽 자식 ${step.right}은(는) 후계자가 있던 자리에 이어요.`;
  }
  if (op === 'find') return step.found ? `${key}을(를) 찾았어요.` : `${key}이(가) 트리에 없어요.`;
  if (op === 'insert') return step.found ? `${key}이(가) 이미 있어서 트리가 그대로예요.` : `비어 있던 자리에 ${key}을(를) 연결했어요.`;
  if (!step.found) return `${key}이(가) 트리에 없어요.`;
  return step.active === undefined ? `${key}을(를) 지워 자리가 비었어요.`
    : `${key}을(를) 지운 자리에 ${step.active}을(를) 놓았어요.`;
}

function BstDemo({ example }) {
  const [steps] = useState(() => traceBst(example));
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState(null);
  const { op, keys, key } = example;
  const columns = [...new Set([...keys, key])].sort((a, b) => a - b);
  const step = steps[index];
  const done = step.kind === 'done';
  const choosingSuccessor = step.kind === 'choose-successor';
  const predicting = op === 'remove' ? choosingSuccessor : index === (op === 'insert' ? steps.length - 2 : 0);
  const expected = choosingSuccessor ? steps.at(-1).active : step.direction;
  const correct = predicting && answer === expected;
  const waiting = predicting && !correct;
  const quizStep = steps[op === 'insert' ? steps.length - 2 : 0];
  const solved = answer === (op === 'remove' ? steps.at(-1).active : quizStep.direction);
  const options = choosingSuccessor ? example.choices.map(value => ({ value, label: String(value) })) : directions;

  return (
    <>
      <div className="implementation-workspace">
        <div className="implementation-column">
          <BstBoard step={step} columns={columns} />
          <section className="implementation-card" aria-labelledby="bst-action-heading">
            <h3 id="bst-action-heading">
              {op === 'find' ? `${key} 찾기` : op === 'insert' ? `${key}을 넣을 자리 찾기` : `${key}을 지우고 다시 연결하기`}
            </h3>
            <p className="mute sorting-note">왼쪽 서브트리에는 현재 값보다 작은 키, 오른쪽에는 큰 키가 있어요.</p>
            <p className="implementation-message" role="status" aria-atomic="true">
              {waiting ? choosingSuccessor ? '지울 노드의 양쪽에 자식이 있어 새로 연결할 값이 필요해요.'
                : `현재 노드는 ${step.active}이에요.`
                : describeStep(step, example)}
            </p>
            {predicting && (
              <fieldset className="implementation-quiz">
                <legend>{choosingSuccessor ? '오른쪽 서브트리에서 어느 값이 삭제한 자리를 대신할까요?' : `${key}이(가) 갈 방향은 어디일까요?`}</legend>
                <div className="implementation-answers">
                  {options.map(option => (
                    <button key={option.value} type="button" aria-pressed={answer === option.value} aria-disabled={correct || undefined}
                      onClick={() => { if (!correct) setAnswer(option.value); }}>
                      {option.label}
                    </button>
                  ))}
                </div>
                <p role="status" className={correct ? 'fb ok' : 'fb no'}>
                  {correct ? '맞았어요. 다음 단계에서 경로를 확인해 보세요.'
                    : answer !== null ? choosingSuccessor ? '오른쪽 자식에서 시작해 더 작은 값이 있는 방향을 따라가 보세요.'
                      : `현재 노드의 값 ${step.active}과 ${key}을(를) 비교해 보세요.`
                    : ''}
                </p>
              </fieldset>
            )}
            <div className="runbar">
              <button type="button" disabled={index === 0 && answer === null}
                onClick={() => { setIndex(0); setAnswer(null); }}>처음부터</button>
              <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>이전 단계</button>
              <button type="button" className="go" disabled={done || waiting} onClick={() => setIndex(index + 1)}>다음 단계</button>
            </div>
            <p className="mute sorting-note">{index + 1} / {steps.length} 단계</p>
          </section>
        </div>
        <CoreCode code={bstCore[op]} {...bstLines(step, op, waiting)} open={solved ? [1] : []} />
      </div>
      <div className="implementation-analysis">
        <h3>같은 값으로 만든 트리의 높이가 왜 다를까요?</h3>
        <p>키 하나를 찾을 때 루트에서 한 경로만 따라가요. 검색·삽입·삭제는 높이에 따라 시간이 달라져, 고른 트리에서는 O(log N), 한쪽으로 길어지면 최악 O(N)이에요. 왼쪽 → 현재 노드 → 오른쪽 순서로 읽는 중위 순회는 키를 오름차순으로 보여 줘요.</p>
        {done && op === 'find' && <p role="status">이 트리에서는 {key}을 찾는 데 <b>{step.path.length}회</b> 비교했어요. 같은 키를 담은 고른 트리에서는 <b>{balancedCost}회</b>, 한쪽으로 긴 트리에서는 <b>{skewedCost}회</b> 비교해요.</p>}
      </div>
    </>
  );
}

export function BstTrace() {
  const [selected, setSelected] = useState(bstExamples[0].id);
  const example = bstExamples.find(item => item.id === selected);
  return (
    <>
      <label className="boundary-example">예제 <select value={selected} onChange={event => setSelected(event.target.value)}>
        {bstExamples.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select></label>
      <BstDemo key={example.id} example={example} />
    </>
  );
}

export function BstExercise() {
  return (
    <JavaExercise draftKey="hg-bst-java-v1" starter={bstStarter} sourceOf={bstSource}
      cases={bstCases} solution={bstSolution} title="Java로 이진 탐색 트리 구현하기"
      instruction="노드 번호로 연결된 트리에서 contains, insert, remove를 구현해 주세요.">
      <ul className="implementation-rules">
        <li><code>keys[node]</code>는 키, <code>left[node]</code>와 <code>right[node]</code>는 자식의 노드 번호예요. 번호 <code>0</code>은 빈 자리이고, 키 값 <code>0</code>도 저장할 수 있어요.</li>
        <li><code>contains</code>는 키가 있으면 <code>true</code>를 반환해요. <code>insert</code>는 빈 자리에 <code>makeNode(key)</code>로 노드를 만들고, 같은 키가 있으면 그 노드를 유지해요.</li>
        <li><code>insert</code>와 <code>remove</code>는 작업 후 서브트리의 루트 번호를 반환해요. 재귀 호출에서 받은 번호를 부모의 자식 칸에 다시 저장해야 해요.</li>
        <li><code>remove</code>에서는 자식이 하나면 그 자식을 반환해요. 둘이면 오른쪽 서브트리의 최솟값을 복사하고, 오른쪽 서브트리에서 그 값을 삭제해요.</li>
      </ul>
      <details className="hint">
        <summary>후계자의 오른쪽 자식은 어디로 갈까요?</summary>
        <p>후계자는 왼쪽 자식이 없어요. 원래 자리에서 후계자를 지운 뒤 그 오른쪽 자식 번호를 반환하면, 후계자의 부모가 그 자식을 이어받아요.</p>
      </details>
      <p className="mute implementation-methods">채점기는 전위 순회로 트리 모양을, 중위 순회로 키 순서를 확인해요.</p>
    </JavaExercise>
  );
}
