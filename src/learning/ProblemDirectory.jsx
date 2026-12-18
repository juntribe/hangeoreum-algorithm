import { courseGroups, courseReferences } from '../curriculum/inflearn-course.js';
import { progressLabels } from './progress.js';

const keyFor = text => text.toLocaleLowerCase('ko').replace(/\s+/g, '');

export default function ProblemDirectory({ current, problems, stages, progress, onSelect, recentProblem, filters, onFilters, onReset }) {
  const { query, stage, section, level, status } = filters;
  const change = key => event => onFilters({ ...filters, [key]: event.target.value });

  const levels = [...new Set(problems.map(problem => problem.level))];
  const statusOf = id => progress.records[id]?.status ?? 'untouched';
  const solvedCount = problems.filter(problem => statusOf(problem.id) === 'solved').length;
  const queryKey = keyFor(query);
  const matches = problems.flatMap(problem => {
    if ((stage && problem.stage !== stage) || (level && problem.level !== level) ||
        (status && statusOf(problem.id) !== status)) return [];
    const sources = courseReferences.get(problem.id) ?? [];
    const scopedSources = section ? sources.filter(source => source.section === section) : sources;
    if (section && scopedSources.length === 0) return [];
    const searchTerms = [
      problem.title, problem.stage, ...problem.tags,
      ...scopedSources.flatMap(source => [
        source.title, source.section, source.topic, String(source.number),
        source.platform + ' ' + source.number,
        ...(source.platform === 'BOJ' ? ['백준', '백준 ' + source.number] : []),
      ]),
    ];
    if (queryKey && !searchTerms.some(text => keyFor(text).includes(queryKey))) return [];
    return [{ problem, sources: scopedSources }];
  });
  function chooseMixedProblem() {
    const candidates = problems.filter(problem => problem.stage !== current.stage);
    const unsolved = candidates.filter(problem => statusOf(problem.id) !== 'solved');
    const available = unsolved.length ? unsolved : candidates;
    if (!available.length) return;
    const next = available[Math.floor(Math.random() * available.length)];
    onSelect(next.id);
  }

  return (
    <section className="lesson-dialog lesson-page directory-dialog" aria-labelledby="directoryTitle">
        <div className="dialog-heading">
          <div>
            <h2 id="directoryTitle">문제 목록</h2>
            <p>{problems.length}문제 중 {solvedCount}문제 채점 통과</p>
          </div>
          <div className="directory-actions">
            {recentProblem && <button className="go" onClick={recentProblem.onClick}>{recentProblem.label}: {recentProblem.title}</button>}
            <button onClick={chooseMixedProblem}>다른 주제 문제 풀기</button>
          </div>
        </div>
        <div className="directory-filters">
          <label className="directory-search">검색
            <input type="search" value={query} placeholder="제목, 알고리즘, 원문 번호" onChange={change('query')} />
          </label>
          <label>주제
            <select value={stage} onChange={change('stage')}>
              <option value="">전체 주제</option>
              {stages.map(value => <option key={value}>{value}</option>)}
            </select>
          </label>
          <label>난이도
            <select value={level} onChange={change('level')}>
              <option value="">전체 난이도</option>
              {levels.map(value => <option key={value}>{value}</option>)}
            </select>
          </label>
          <label>강의 섹션
            <select value={section} onChange={change('section')}>
              <option value="">전체 강의 섹션</option>
              {courseGroups.map(group => <option key={group.label}>{group.label}</option>)}
            </select>
          </label>
          <label>풀이 상태
            <select value={status} onChange={change('status')}>
              <option value="">전체 상태</option>
              {Object.entries(progressLabels).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
            </select>
          </label>
        </div>
        <div className="directory-results">
          <p className="directory-count" role="status">{matches.length}문제{!matches.length && ' · 조건에 맞는 문제가 없어요.'}</p>
          {Object.values(filters).some(Boolean) && <button type="button" className="small" onClick={onReset}>조건 모두 지우기</button>}
        </div>
        {matches.length > 0 && (
          <ul className="directory-list">
            {matches.map(({ problem, sources }) => (
              <li key={problem.id}>
                <button onClick={() => onSelect(problem.id)}>
                  <span>
                    <b>{problem.title}</b>
                    <small>{problem.stage} · {problem.level}</small>
                    {(queryKey || section) && sources.length > 0 && (
                      <small>{sources.map(source => source.title + ' (' + source.number + ')').join(' · ')}</small>
                    )}
                  </span>
                  <span className={'progress-label ' + statusOf(problem.id)}>{progressLabels[statusOf(problem.id)]}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
    </section>
  );
}
