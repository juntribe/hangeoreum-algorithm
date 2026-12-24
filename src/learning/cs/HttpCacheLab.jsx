import { useState } from 'react';
import { csHref } from '../../routes.js';
import { CsPlayback } from './CsPlayback.jsx';
import { useCsTimeline } from './useCsTimeline.js';
import { cacheVisits, simulateCache, statusNames } from './httpLab.js';

const activities = [
  { value: 'hit', label: '캐시에서 사용' },
  { value: 304, label: '서버가 304 응답' },
  { value: 200, label: '서버가 200 응답' },
];

const outcomes = {
  hit: '저장된 응답이 아직 신선해서 브라우저가 서버 요청 없이 사용해요.',
  304: '신선 기간은 지났지만 ETag가 같아요. 서버가 304로 알려 주면 저장된 본문을 다시 써요.',
  200: '처음 요청하거나 ETag가 다른 경우 서버가 200과 새 본문을 보내요.',
};

function resultLabel(step) {
  return step.status === null ? '캐시 적중' : step.status + ' ' + statusNames[step.status];
}

function CacheTable({ runs, index }) {
  return (
    <table className="cs-cache-table">
      <caption>시각별 책 조회 결과</caption>
      <thead><tr><th scope="col">시각</th><th scope="col">서버 버전</th><th scope="col">매번 서버에 요청</th><th scope="col">브라우저 캐시 사용</th><th scope="col">캐시 사용 시 표시</th></tr></thead>
      <tbody>
        {runs.map((run, i) => (
          <tr key={run.time} aria-current={i === index - 1 || undefined}>
            <th scope="row">{run.time}초</th><td>v{run.revision}</td>
            <td>{i < index ? '200 OK' : '대기'}</td>
            <td>{i < index ? resultLabel(run) : '대기'}</td>
            <td>{i < index ? 'v' + run.served : '—'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function CacheComparison({ maxAge }) {
  const [runs] = useState(() => simulateCache(cacheVisits, maxAge));
  const timeline = useCsTimeline(runs.length);
  const { index, last } = timeline;
  const next = runs[index];
  const current = runs[index - 1];
  const answer = next?.status === null ? 'hit' : next?.status;
  const question = next && [1, 2, 4].includes(index) ? {
    prompt: `${next.time}초 요청은 어떻게 처리될까요?`,
    options: activities, answer,
    explanation: outcomes[answer],
    hint: '요청 시각과 캐시가 신선한 기한을 비교한 뒤 서버 버전도 확인해 보세요.',
  } : null;
  const state = current?.status === null ? '서버에 요청하지 않았어요.'
    : current?.ifNoneMatch ? 'If-None-Match: ' + current.ifNoneMatch : '조건 헤더 없이 GET을 보내요.';
  const serverRequests = current?.serverRequests ?? 0;
  const bodies = current?.bodies ?? 0;
  return (
    <>
      <p className="cs-query"><code>GET /books/72</code> · 응답 헤더 <code>Cache-Control: max-age={maxAge}</code></p>
      <div className="cs-lab-table-scroll">
        <CacheTable runs={runs} index={index} />
      </div>
      <div className="cs-workspace cs-comparison cs-cache-comparison">
        <section className="cs-panel" aria-label="매번 서버에 요청">
          <h3>매번 서버에 요청</h3>
          <p className="cs-lab-panel-body">서버 요청 <b>{index}회</b> · 본문 전송 <b>{index}회</b></p>
        </section>
        <section className="cs-panel" aria-label="브라우저 캐시 사용">
          <h3>브라우저 캐시 사용</h3>
          <div className="cs-lab-panel-body">
            <p>서버 요청 <b>{serverRequests}회</b> · 본문 전송 <b>{bodies}회</b></p>
            {current && <p>{state} · 캐시 v{current.served}, {current.expires}초에 신선 기간 종료</p>}
          </div>
        </section>
      </div>
      <CsPlayback timeline={timeline} question={question} />
      {index === last && (
        <p className="cs-step" role="status">총 {last}번 조회했어요. 캐시를 쓰면 서버 요청은 <b>{serverRequests}회</b>, 본문 전송은 <b>{bodies}회</b>예요.</p>
      )}
    </>
  );
}

export default function HttpCacheLab() {
  const [maxAge, setMaxAge] = useState(5);
  return (
    <>
      <p className="cs-situation">같은 책을 여러 번 조회해요. 서버의 책 정보는 8초에 v2로 바뀌어요.</p>
      <label className="cs-lab-input">응답 신선 기간 <select value={maxAge} onChange={event => setMaxAge(Number(event.target.value))}>
        {[0, 5, 10].map(seconds => <option key={seconds} value={seconds}>{seconds}초</option>)}
      </select></label>
      <CacheComparison key={maxAge} maxAge={maxAge} />
      <p className="mute cs-lab-note">신선한 동안은 저장된 응답을 써요. 기한이 끝나면 <code>If-None-Match</code>로 ETag를 비교해요. 304 응답도 서버 요청에 포함되며 저장한 본문을 재사용해요.</p>
      <div className="cs-links">
        <a className="pn-link" href={csHref('http')}>HTTP 요청·응답 복습하기</a>
        <a className="pn-link" href={csHref('lru-cache')}>캐시가 꽉 차면? LRU 캐시 실험하기</a>
        <a href="https://www.rfc-editor.org/rfc/rfc9111.html#name-freshness" target="_blank" rel="noreferrer">RFC 9111 HTTP 캐시 신선도</a>
        <a href="https://www.rfc-editor.org/rfc/rfc9110.html#name-304-not-modified" target="_blank" rel="noreferrer">RFC 9110의 304 응답</a>
      </div>
    </>
  );
}
