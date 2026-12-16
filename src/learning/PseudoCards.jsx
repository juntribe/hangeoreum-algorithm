import { useMemo, useState } from 'react';
import { MAX_DEPTH, cardPuzzle, cardsToText, gradeCards, initialCards, lockedPrefix } from './pseudoCards.js';

const MODE_KEY = 'hg-pseudo-mode';
const store = {
  get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* 저장 못 해도 계속 */ } },
};

function move(list, from, to) {
  if (to < 0 || to >= list.length || from === to) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

// 5단계 수도코드: '직접 적어 보기'와 '카드로 정리하기' 두 방법을 나란히 둔다.
// children은 기존 직접 쓰기 화면(session.js가 다루는 #pseudo 등)이다.
export default function PseudoStep({ problem, level, children }) {
  const puzzle = useMemo(() => cardPuzzle(problem), [problem]);
  // 고른 방법은 기억하고, 고른 적 없으면 수준에 따라 처음이에요=카드, 익숙해요=직접 쓰기.
  // 직접 쓰기 칸(#pseudo)은 session.js가 붙잡고 있으므로 이 부품은 문제마다 다시 만들지 않는다.
  const [chosen, setChosen] = useState(() => {
    const saved = store.get(MODE_KEY);
    return saved === 'cards' || saved === 'write' ? saved : null;
  });
  const pick = next => { setChosen(next); store.set(MODE_KEY, next); };
  const mode = chosen || (level === 'beginner' ? 'cards' : 'write');
  const shown = puzzle ? mode : 'write';
  return (
    <>
      {puzzle && (
        <div className="pmode" role="group" aria-label="수도코드 연습 방법">
          <button type="button" aria-pressed={shown === 'write'} className={shown === 'write' ? 'on' : ''} onClick={() => pick('write')}>
            ✍ 직접 적어 보기<small>빈 칸에 내 말로 처음부터</small></button>
          <button type="button" aria-pressed={shown === 'cards'} className={shown === 'cards' ? 'on' : ''} onClick={() => pick('cards')}>
            🧩 카드로 정리하기<small>섞인 줄을 순서·들여쓰기대로</small></button>
        </div>
      )}
      {puzzle && shown === 'cards' && <CardBoard key={problem.id} problem={problem} puzzle={puzzle} onBring={() => pick('write')} />}
      <div hidden={shown !== 'write'}>
        <p>손으로 푼 순서를 말로 적어 보세요. 문법은 신경 쓰지 말고, 한 줄에 한 동작씩 적으면 돼요.</p>
        {children}
      </div>
    </>
  );
}

function CardBoard({ problem, puzzle, onBring }) {
  const key = 'hg-pcards-' + problem.id;
  const [state, setState] = useState(() => {
    const saved = store.get(key);
    const ids = new Set([...puzzle.model.map(line => line.id), ...(puzzle.decoy ? ['decoy'] : [])]);
    const valid = saved && saved.used && saved.unused
      && [...saved.used, ...saved.unused].length === ids.size && [...saved.used, ...saved.unused].every(card => ids.has(card.id));
    return valid ? saved : { ...initialCards(puzzle, problem.id), tries: 0, solved: false };
  });
  const [result, setResult] = useState(null);
  const [dragging, setDragging] = useState(null);
  const save = next => { setState(next); store.set(key, next); };
  const locked = state.solved ? state.used.length : state.tries >= 2 ? lockedPrefix(puzzle, state) : 0;
  const text = id => id === 'decoy' ? puzzle.decoy.text : puzzle.model.find(line => line.id === id).text;
  const wrong = result && !result.ok ? result.wrong : [];

  const change = patch => { setResult(null); save({ ...state, ...patch }); };
  const moveTo = (from, to) => { if (to >= locked) change({ used: move(state.used, from, to) }); };
  const indent = (index, delta) => change({ used: state.used.map((card, i) => i === index ? { ...card, depth: Math.max(0, Math.min(MAX_DEPTH, card.depth + delta)) } : card) });
  const drop = index => change({ used: state.used.filter((_, i) => i !== index), unused: [...state.unused, { ...state.used[index], depth: 0 }] });
  const restore = index => change({ unused: state.unused.filter((_, i) => i !== index), used: [...state.used, state.unused[index]] });
  const check = () => {
    const graded = gradeCards(puzzle, state);
    setResult(graded);
    save({ ...state, tries: graded.ok ? state.tries : state.tries + 1, solved: graded.ok || state.solved });
  };
  const reset = () => { setResult(null); save({ ...initialCards(puzzle, problem.id + Date.now()), tries: 0, solved: false }); };
  const bring = () => {
    const area = document.getElementById('pseudo');
    if (area) {
      const made = cardsToText(puzzle, state.used);
      area.value = area.value.trim() ? area.value.replace(/\s+$/, '') + '\n\n' + made : made;
      area.dispatchEvent(new Event('input', { bubbles: true }));
    }
    onBring();
  };

  return (
    <div className="pcards">
      <p>모범 수도코드의 줄을 섞어 뒀어요. 위에서부터 할 일 순서대로 놓고,
        {puzzle.indented ? ' 반복이나 조건 안에서 하는 줄은 ▶로 들여 넣으세요.' : ' 이 문제는 들여쓰기 없이 순서만 맞추면 돼요.'}
        {puzzle.decoy ? ' 필요 없는 카드가 한 장 섞여 있으니 🗑로 빼 주세요.' : ''}</p>
      <ol className="pc-list" aria-label="수도코드 카드. 위에 있는 줄부터 해요.">
        {state.used.map((card, index) => {
          const fixed = index < locked;
          return (
            <li key={card.id} draggable={!fixed}
              className={(wrong.includes(card.id) ? 'wrong' : '') + (fixed ? ' fixed' : '') + (dragging === index ? ' dragging' : '')}
              onDragStart={event => { setDragging(index); event.dataTransfer.effectAllowed = 'move'; }}
              onDragOver={event => event.preventDefault()}
              onDrop={event => { event.preventDefault(); if (dragging !== null) moveTo(dragging, index); setDragging(null); }}
              onDragEnd={() => setDragging(null)}>
              <span className="s0-num">{index + 1}</span>
              <span className="pc-text" style={{ paddingLeft: card.depth * 22 }}>
                {card.depth > 0 && <span className="pc-bar" aria-hidden="true">{'│ '.repeat(card.depth)}</span>}{text(card.id)}
                {fixed && !state.solved && <span className="pc-pin" title="맞게 놓인 줄이라 고정했어요"> 📌</span>}
              </span>
              {!fixed && <>
                {puzzle.indented && <>
                  <button type="button" className="small" aria-label={`${text(card.id)} 바깥으로`} disabled={card.depth === 0} onClick={() => indent(index, -1)}>◀</button>
                  <button type="button" className="small" aria-label={`${text(card.id)} 안으로 들여 넣기`} disabled={card.depth >= MAX_DEPTH} onClick={() => indent(index, 1)}>▶</button>
                </>}
                <button type="button" className="small" aria-label={`${text(card.id)} 위로`} disabled={index <= locked} onClick={() => moveTo(index, index - 1)}>▲</button>
                <button type="button" className="small" aria-label={`${text(card.id)} 아래로`} disabled={index === state.used.length - 1} onClick={() => moveTo(index, index + 1)}>▼</button>
                {puzzle.decoy && <button type="button" className="small" aria-label={`${text(card.id)} 빼기`} onClick={() => drop(index)}>🗑</button>}
              </>}
            </li>
          );
        })}
      </ol>
      {state.unused.length > 0 && (
        <div className="pc-out"><h4>뺀 카드</h4>
          <ul>{state.unused.map((card, index) => (
            <li key={card.id} className={wrong.includes(card.id) ? 'wrong' : ''}>
              <span className="pc-text">{text(card.id)}</span>
              {!state.solved && <button type="button" className="small" onClick={() => restore(index)}>다시 넣기</button>}
            </li>))}</ul>
        </div>
      )}
      <div className="runbar">
        {!state.solved && <button type="button" className="go" onClick={check}>정리 확인하기</button>}
        {state.solved && <button type="button" className="go" onClick={bring}>직접 쓰기 칸으로 가져가기 →</button>}
        <button type="button" onClick={reset}>처음부터 다시 섞기</button>
        <span className={'score' + (result ? (result.ok ? ' pc-ok' : ' pc-bad') : '')} aria-live="polite">
          {result && result.ok && '모두 맞았어요! 이제 이 뼈대를 직접 쓰기 칸으로 가져가 내 말로 다듬어 봐요.'}
          {result && !result.ok && `${result.at + 1}번 카드: ${result.why}`}
          {!result && state.solved && '정리를 끝냈어요.'}
        </span>
      </div>
      {!state.solved && state.tries >= 2 && locked > 0 && <p className="pgate ok">두 번 틀려서 맞게 놓인 앞의 {locked}줄을 📌 고정했어요.</p>}
    </div>
  );
}
