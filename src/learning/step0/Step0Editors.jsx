import { useState } from 'react';
import { withJosa } from '../onboarding.js';

// 문제 유형별 답 만들기 부품. 모두 { problem, answer, onChange, wrong } 를 받는다.
// wrong 은 채점에서 틀린 항목 id 목록이고, 그 항목을 빨갛게 표시한다.

function move(list, from, to) {
  if (to < 0 || to >= list.length || from === to) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

// 순서 배열: 카드를 끌어 놓거나, 위/아래 단추로 옮긴다.
export function OrderEditor({ problem, answer, onChange, wrong }) {
  const [dragging, setDragging] = useState(null);
  const text = id => problem.data.cards.find(card => card.id === id).text;
  return (
    <ol className="s0-order" aria-label="카드 순서. 위에 있는 카드부터 해요.">
      {answer.map((id, index) => (
        <li key={id} draggable
          className={(wrong.includes(id) ? 'wrong' : '') + (dragging === index ? ' dragging' : '')}
          onDragStart={event => { setDragging(index); event.dataTransfer.effectAllowed = 'move'; }}
          onDragOver={event => event.preventDefault()}
          onDrop={event => { event.preventDefault(); if (dragging !== null) onChange(move(answer, dragging, index)); setDragging(null); }}
          onDragEnd={() => setDragging(null)}>
          <span className="s0-num">{index + 1}</span>
          <span className="s0-text">{text(id)}</span>
          <button type="button" className="small" aria-label={`${text(id)} 위로`} disabled={index === 0}
            onClick={() => onChange(move(answer, index, index - 1))}>▲</button>
          <button type="button" className="small" aria-label={`${text(id)} 아래로`} disabled={index === answer.length - 1}
            onClick={() => onChange(move(answer, index, index + 1))}>▼</button>
        </li>
      ))}
    </ol>
  );
}

// 분류: 카드마다 넣을 상자를 고른다.
export function ClassifyEditor({ problem, answer, onChange, wrong }) {
  const { bins, cards } = problem.data;
  return (
    <ul className="s0-rows">
      {cards.map(card => (
        <li key={card.id} className={wrong.includes(card.id) && answer[card.id] ? 'wrong' : undefined}>
          <span className="s0-text">{card.text}</span>
          <span className="s0-choices" role="group" aria-label={card.text + ' 넣을 상자'}>
            {bins.map(bin => (
              <button type="button" key={bin.id} className="small" aria-pressed={answer[card.id] === bin.id}
                onClick={() => onChange({ ...answer, [card.id]: bin.id })}>{bin.text.split(' (')[0]}</button>
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}

// 골라 표시: 해당하는 것을 모두 누른다.
export function PickEditor({ problem, answer, onChange, wrong }) {
  const toggle = id => onChange(answer.includes(id) ? answer.filter(item => item !== id) : [...answer, id]);
  return (
    <div className="s0-pick" role="group" aria-label="바뀌는 값 고르기">
      {problem.data.items.map(item => (
        <button type="button" key={item.id} aria-pressed={answer.includes(item.id)}
          className={wrong.includes(item.id) ? 'wrong' : undefined} onClick={() => toggle(item.id)}>
          {item.text}
        </button>
      ))}
    </div>
  );
}

// 선 잇기: 왼쪽 값마다 오른쪽 짝을 고른다.
export function MatchEditor({ problem, answer, onChange, wrong }) {
  const { pairs, options } = problem.data;
  return (
    <ul className="s0-rows">
      {pairs.map(pair => (
        <li key={pair.id} className={wrong.includes(pair.id) && answer[pair.id] ? 'wrong' : undefined}>
          <label className="s0-match">
            <span className="s0-text">{problem.data.words
              ? <><b>{pair.text}</b> {problem.data.words.ask}</>
              : <><b>{withJosa(pair.text, '을', '를')}</b> 구하려면</>}</span>
            <select value={answer[pair.id] ?? ''} onChange={event => onChange({ ...answer, [pair.id]: event.target.value || undefined })}>
              <option value="">{problem.data.words?.choose ?? '알아야 하는 값 고르기'}</option>
              {options.map(option => <option key={option.id} value={option.id}>{option.text}</option>)}
            </select>
          </label>
        </li>
      ))}
    </ul>
  );
}

// 문장 빈칸: 문장 사이사이 빈칸에 알맞은 말을 고른다.
export function RuleEditor({ problem, answer, onChange, wrong }) {
  const { sentence, slots } = problem.data;
  return (
    <p className="s0-rule">
      {sentence.map((part, index) => typeof part === 'string'
        ? <span key={index}>{part}</span>
        : (
          <select key={index} aria-label={slots[part.slot].label} value={answer[part.slot] ?? ''}
            className={wrong.includes(part.slot) && answer[part.slot] ? 'wrong' : undefined}
            onChange={event => onChange({ ...answer, [part.slot]: event.target.value || undefined })}>
            <option value="">{slots[part.slot].label} 고르기</option>
            {slots[part.slot].options.map(option => <option key={option.id} value={option.id}>{option.text}</option>)}
          </select>
        ))}
    </p>
  );
}

// 표 채우기: 줄마다 값을 직접 적는다.
export function TableEditor({ problem, answer, onChange, wrong }) {
  const { rows, column, start } = problem.data;
  return (
    <table className="s0-table">
      <thead><tr><th scope="col">담은 물건</th><th scope="col">{column}</th></tr></thead>
      <tbody>
        <tr><th scope="row">처음</th><td>{start}</td></tr>
        {rows.map(row => (
          <tr key={row.id} className={wrong.includes(row.id) ? 'wrong' : undefined}>
            <th scope="row">{row.text}</th>
            <td><input inputMode="numeric" aria-label={row.text + ' 담은 뒤 합계'} value={answer[row.id] ?? ''}
              onChange={event => onChange({ ...answer, [row.id]: event.target.value })} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// 하나씩 고르기: 남은 것 중에서 차례로 고르고, 되돌릴 수 있다.
export function PicksEditor({ problem, answer, onChange, wrong }) {
  const { items } = problem.data;
  const text = id => items.find(item => item.id === id).text;
  const rest = items.filter(item => !answer.includes(item.id));
  return (
    <div className="s0-picks">
      <ol className="s0-line" aria-label="정한 줄">
        {answer.map(id => <li key={id} className={wrong.includes(id) ? 'wrong' : undefined}>{text(id)}</li>)}
        {!answer.length && <li className="mute">아직 아무도 없어요</li>}
      </ol>
      <div className="s0-pick" role="group" aria-label={`${answer.length + 1}번 자리로 보낼 친구 고르기`}>
        {rest.map(item => <button type="button" key={item.id} onClick={() => onChange([...answer, item.id])}>{item.text}</button>)}
      </div>
      <div className="s0-ctrl">
        <button type="button" className="small" disabled={!answer.length} onClick={() => onChange(answer.slice(0, -1))}>한 명 되돌리기</button>
        <button type="button" className="small" disabled={!answer.length} onClick={() => onChange([])}>처음부터</button>
      </div>
    </div>
  );
}
