import { useRef, useState } from 'react';
import { courseGroups, courseTitle, courseURL, originalProblemURL } from '../curriculum/inflearn-course.js';

const normalize = value => value.toLowerCase().replace(/\s+/g, '');
const total = courseGroups.reduce((count, group) => count + group.entries.length, 0);

export default function CourseDirectory({ problems, onSelect }) {
  const dialog = useRef(null);
  const [query, setQuery] = useState('');
  const [section, setSection] = useState('');
  const key = normalize(query);
  const byId = new Map(problems.map(problem => [problem.id, problem]));
  const visible = courseGroups.filter(group => !section || group.label === section)
    .map(group => ({
      ...group,
      entries: group.entries.filter(problem =>
        [problem.title, problem.platform, String(problem.number), problem.topic, group.label]
          .some(value => normalize(value).includes(key))),
    })).filter(group => group.entries.length);
  const count = visible.reduce((sum, group) => sum + group.entries.length, 0);

  return (
    <div className="directory-actions">
      <button onClick={() => dialog.current.showModal()}>강의 문제</button>
      <dialog className="lesson-dialog directory-dialog" ref={dialog} aria-labelledby="courseTitle">
        <div className="dialog-heading">
          <div>
            <h2 id="courseTitle">강의 문제</h2>
            <p><a href={courseURL} target="_blank" rel="noreferrer">{courseTitle}</a></p>
          </div>
          <form method="dialog"><button aria-label="강의 문제 닫기">닫기</button></form>
        </div>
        <p className="directory-count">모든 항목을 사이트에서 연습할 수 있어요. 사이트 연습은 학습용 예제와 입력 범위를 사용해요.</p>
        <div className="directory-filters">
          <label className="directory-search">문제 검색
            <input type="search" value={query} placeholder="제목, 문제 번호, 알고리즘" onChange={event => setQuery(event.target.value)} />
          </label>
          <label>강의 섹션
            <select value={section} onChange={event => setSection(event.target.value)}>
              <option value="">전체 섹션</option>
              {courseGroups.map(group => <option key={group.label}>{group.label}</option>)}
            </select>
          </label>
        </div>
        <p className="directory-count" role="status">{total}문제 중 {count}문제</p>
        {visible.map(group => (
          <section className="course-section" key={group.label}>
            <h3>{group.label}</h3>
            <ul className="course-list">
              {group.entries.map(entry => {
                const practice = byId.get(entry.practice);
                return (
                  <li key={entry.platform + entry.number}>
                    <span>
                      <b>{entry.title}</b>
                      <small>{entry.platform} {entry.number} · {entry.topic}</small>
                      {practice && !practice.id.startsWith("course-") && <small>관련 연습 · {practice.title}</small>}
                    </span>
                    <div className="course-links">
                      {practice && (
                        <button className="go" aria-label={entry.title + " 사이트에서 풀기"}
                          onClick={() => { dialog.current.close(); onSelect(practice.id); }}>
                          사이트에서 풀기
                        </button>
                      )}
                      <a href={originalProblemURL(entry)} target="_blank" rel="noreferrer">원문 보기</a>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {!count && <p>조건에 맞는 문제가 없어요.</p>}
      </dialog>
    </div>
  );
}
