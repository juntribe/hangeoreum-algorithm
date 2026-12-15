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
            <span className="s0-text"><b>{withJosa(pair.text, '을', '를')}</b> 구하려면</span>
            <select value={answer[pair.id] ?? ''} onChange={event => onChange({ ...answer, [pair.id]: event.target.value || undefined })}>
              <option value="">알아야 하는 값 고르기</option>
              {options.map(option => <option key={option.id} value={option.id}>{option.text}</option>)}
            </select>
          </label>
        </li>
      ))}
    </ul>
  );
}
