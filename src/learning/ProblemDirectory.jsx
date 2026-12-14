import { useRef, useState } from 'react';
import { progressLabels } from './progress.js';

const keyFor = text => text.toLocaleLowerCase('ko').replace(/\s+/g, '');

export default function ProblemDirectory({ problems, stages, progress, onSelect, onResume }) {
  const dialog = useRef(null);
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState('');
  const [level, setLevel] = useState('');
  const [status, setStatus] = useState('');
  const levels = [...new Set(problems.map(problem => problem.level))];
  const statusOf = id => progress.records[id]?.status ?? 'untouched';
  const solvedCount = problems.filter(problem => statusOf(problem.id) === 'solved').length;
  const recent = problems.find(problem => problem.id === progress.lastId);
  const queryKey = keyFor(query);
  const matches = problems.filter(problem =>
    (!stage || problem.stage === stage) && (!level || problem.level === level) &&
    (!status || statusOf(problem.id) === status) &&
    (!queryKey || [problem.title, problem.stage, ...problem.tags].some(text => keyFor(text).includes(queryKey)))
  );
  return (
    <div className="directory-actions">
      <button onClick={() => dialog.current.showModal()}>문제 목록</button>
      {recent && (
        <button onClick={onResume} title={recent.title}>이어서 풀기</button>
      )}
      <dialog className="lesson-dialog directory-dialog" ref={dialog} aria-labelledby="directoryTitle">
        <div className="dialog-heading">
          <div>
            <h2 id="directoryTitle">문제 목록</h2>
            <p>{problems.length}문제 중 {solvedCount}문제 채점 통과</p>
          </div>
          <form method="dialog"><button aria-label="문제 목록 닫기">닫기</button></form>
        </div>
        <div className="directory-filters">
          <label className="directory-search">검색
            <input type="search" value={query} placeholder="제목이나 알고리즘" onChange={event => setQuery(event.target.value)} />
          </label>
          <label>주제
            <select value={stage} onChange={event => setStage(event.target.value)}>
              <option value="">전체 주제</option>
              {stages.map(value => <option key={value}>{value}</option>)}
            </select>
          </label>
          <label>난이도
            <select value={level} onChange={event => setLevel(event.target.value)}>
              <option value="">전체 난이도</option>
              {levels.map(value => <option key={value}>{value}</option>)}
            </select>
          </label>
          <label>풀이 상태
            <select value={status} onChange={event => setStatus(event.target.value)}>
              <option value="">전체 상태</option>
              {Object.entries(progressLabels).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
            </select>
          </label>
        </div>
        <p className="directory-count" role="status">{matches.length}문제</p>
        {matches.length ? (
          <ul className="directory-list">
            {matches.map(problem => (
              <li key={problem.id}>
                <button onClick={() => { dialog.current.close(); onSelect(problem.id); }}>
                  <span><b>{problem.title}</b><small>{problem.stage} · {problem.level}</small></span>
                  <span className={'progress-label ' + statusOf(problem.id)}>{progressLabels[statusOf(problem.id)]}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : <p>조건에 맞는 문제가 없어요.</p>}
      </dialog>
    </div>
  );
}
