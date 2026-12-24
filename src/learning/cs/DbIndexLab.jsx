import { useState } from 'react';
import { csHref, implementationHref } from '../../routes.js';
import { bookPages, compareIndexScan, dbExamples, indexLeaves, indexProblemId, indexRoot } from './dbIndex.js';
import { CsPlayback } from './CsPlayback.jsx';
import { useCsTimeline } from './useCsTimeline.js';

const dataPageList = bookPages.map(page => ({ id: page.id, label: page.books.map(book => book.id).join(', ') }));
const indexPageList = [
  { id: indexRoot.id, label: '경계 ' + indexRoot.separators.join(', ') },
  ...indexLeaves.map(leaf => ({ id: leaf.id, label: leaf.entries.map(({ key, dataPage }) => key + '→' + dataPage).join(' · ') })),
];

function Pages({ label, pages, read, active, indexed = false }) {
  return (
    <>
      <h4 className="db-pages-label">{label}</h4>
      <ul className={indexed ? 'db-pages db-index-pages' : 'db-pages'} aria-label={label}>
        {pages.map(page => (
          <li key={page.id} data-read={read.has(page.id) || undefined} aria-current={page.id === active || undefined}>
            <b>{page.id}</b><span>{page.label}</span>
            {page.id === active && <small>이번에 읽음</small>}
          </li>
        ))}
      </ul>
    </>
  );
}

function ScanPanel({ heading, frames, index, indexed = false }) {
  const visited = frames.slice(0, index);
  const read = new Set(visited.map(frame => frame.id));
  const latest = visited.at(-1);
  const active = index <= frames.length ? latest?.id : undefined;
  const found = visited.flatMap(frame => frame.found).sort((a, b) => a.id - b.id);
  return (
    <section className="cs-panel" aria-label={heading}>
      <h3>{heading} <small>{visited.length}페이지 읽음</small></h3>
      <div className="cs-lab-panel-body">
        {indexed && <Pages label="인덱스 페이지" pages={indexPageList} read={read} active={active} indexed />}
        <Pages label="데이터 페이지" pages={dataPageList} read={read} active={active} />
        <p className="cs-lab-status" role="status">{!latest ? '아직 페이지를 읽지 않았어요.' : active ? latest.detail : '읽을 페이지를 모두 확인했어요.'}</p>
        <p className="cs-found"><b>찾은 책</b> {found.length ? found.map(book => `${book.id} ${book.title}`).join(' · ') : '없음'}</p>
      </div>
    </section>
  );
}

function IndexComparison({ example }) {
  const [{ scan, indexed, firstLeaf }] = useState(() => compareIndexScan(example));
  const timeline = useCsTimeline(Math.max(scan.length, indexed.length));
  const question = timeline.index === 1 ? {
    prompt: '인덱스에서 어느 리프를 먼저 읽을까요?',
    options: indexLeaves.map(leaf => ({ value: leaf.id, label: leaf.id })),
    answer: firstLeaf,
    explanation: `조건의 시작 ID ${example.min}이(가) ${firstLeaf}가 맡는 구간에 있어요.`,
    hint: '루트 I0의 경계 31, 55와 조건의 시작 ID를 비교해 보세요.',
  } : null;
  return (
    <>
      <pre className="cs-query"><code>SELECT id, title FROM books WHERE {example.condition};</code></pre>
      <div className="cs-workspace cs-comparison">
        <ScanPanel heading="전체 스캔" frames={scan} index={timeline.index} />
        <ScanPanel heading="인덱스 스캔" frames={indexed} index={timeline.index} indexed />
      </div>
      <CsPlayback timeline={timeline} question={question} />
      {timeline.index === timeline.last && (
        <p className="cs-step" role="status">전체 스캔은 <b>{scan.length}페이지</b>, 인덱스 스캔은 <b>{indexed.length}페이지</b>를 읽어 같은 결과를 얻었어요.</p>
      )}
    </>
  );
}

export default function DbIndexLab() {
  const [selected, setSelected] = useState(dbExamples[0].id);
  const example = dbExamples.find(item => item.id === selected);
  return (
    <>
      <p className="cs-situation">같은 도서 목록을 두 가지 방식으로 읽고, 쿼리에 따라 읽어야 할 페이지 수를 비교해요.</p>
      <label className="cs-lab-input">검색 조건 <select value={selected} onChange={event => setSelected(event.target.value)}>
        {dbExamples.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select></label>
      <IndexComparison key={example.id} example={example} />
      <p className="mute cs-lab-note">저장된 데이터를 읽는 순서를 보여 주는 모형이에요. 리프에는 ID와 데이터 페이지 번호가 있어요. 제목이 필요하면 해당 데이터 페이지를 읽어요. 같은 페이지는 한 번씩만 세어요.</p>
      <p className="mute cs-lab-note">결과가 많으면 인덱스와 데이터 페이지를 함께 읽는 비용이 커질 수 있어요. 실제 DB는 예상 비용을 비교해 실행 계획을 골라요.</p>
      <div className="cs-links">
        <a className="pn-link" href={'#' + indexProblemId}>사물함 번호 찾기 문제로 가기</a>
        <a className="pn-link" href={implementationHref('bst')}>이진 탐색 트리 복습하기</a>
        <a className="pn-link" href={csHref('http')}>HTTP 요청·응답 실험하기</a>
        <a href="https://www.postgresql.org/docs/current/indexes-intro.html" target="_blank" rel="noreferrer">PostgreSQL 인덱스 문서</a>
      </div>
    </>
  );
}
