import { useState } from 'react';
import { csHref } from '../../routes.js';
import { CsPlayback } from './CsPlayback.jsx';
import { useCsTimeline } from './useCsTimeline.js';
import { formatMessage, httpExamples, simulateHttpRequest, statusNames } from './httpLab.js';

const phases = [
  { label: '브라우저', detail: '브라우저가 메서드, 경로, 헤더로 요청 메시지를 만들어요.' },
  { label: '요청 전송', detail: '연결이 준비되면 브라우저가 서버로 요청을 보내요.' },
  { label: '서버 처리', detail: '서버가 메서드와 경로를 보고 처리할 일을 정해요.' },
  { label: '응답 전송', detail: '서버가 상태 코드, 헤더, 본문을 브라우저에 보내요.' },
  { label: '화면 표시', detail: '브라우저가 응답을 읽어 화면에 결과를 보여 줘요.' },
];

const statusHints = {
  200: '기존 책이 있어서 조회 결과를 200 OK와 함께 반환해요.',
  201: '새 책을 만들어 201 Created를 반환하고 Location에 새 주소를 알려 줘요.',
  404: '요청한 ID의 책이 없어서 404 Not Found를 반환해요.',
};

function RequestFlow({ example }) {
  const [{ request, response }] = useState(() => simulateHttpRequest(example));
  const timeline = useCsTimeline(phases.length - 1);
  const { index, last } = timeline;
  const reply = index >= 3;
  const question = index === 2 ? {
    prompt: '서버는 어떤 상태 코드를 보낼까요?',
    options: [200, 201, 404].map(value => ({ value, label: value + ' ' + statusNames[value] })),
    answer: response.status,
    explanation: statusHints[response.status],
    hint: '요청이 기존 책을 읽는지, 새 책을 만드는지, 없는 책을 가리키는지 확인해 보세요.',
  } : null;
  return (
    <>
      <ol className="cs-http-flow" aria-label="HTTP 왕복 흐름">
        {phases.map(({ label }, i) => <li key={label} aria-current={i === index ? 'step' : undefined} data-past={i < index || undefined}>{label}</li>)}
      </ol>
      <p className="cs-step" role="status">{phases[index].detail}</p>
      <div className="cs-workspace cs-comparison">
        <section className="cs-panel" aria-labelledby="http-request-heading">
          <h3 id="http-request-heading">요청 메시지</h3>
          <pre className="cs-message-code"><code>{formatMessage(`${request.method} ${request.path} HTTP/1.1`, request.headers, request.body)}</code></pre>
        </section>
        <section className="cs-panel" aria-labelledby="http-response-heading">
          <h3 id="http-response-heading">응답 메시지</h3>
          {reply ? (
            <pre className="cs-message-code">
              <code>{formatMessage(`HTTP/1.1 ${response.status} ${statusNames[response.status]}`, response.headers, response.body)}</code>
            </pre>
          ) : <p className="cs-empty mute">응답 대기 중</p>}
        </section>
      </div>
      <CsPlayback timeline={timeline} question={question} />
      {index === last && (
        <p className="cs-step" role="status">
          {response.status === 404 ? response.body.message : `${response.status === 201 ? '등록' : '조회'} 결과 · ${response.body.id} ${response.body.title}`}
        </p>
      )}
    </>
  );
}

export default function HttpRequestLab() {
  const [selected, setSelected] = useState(httpExamples[0].id);
  const example = httpExamples.find(item => item.id === selected);
  return (
    <>
      <p className="cs-situation">도서 목록에서 책을 조회하거나 등록하는 HTTP 요청을 보내고, 어떤 응답이 오는지 확인해요.</p>
      <label className="cs-lab-input">요청 예제 <select value={selected} onChange={event => setSelected(event.target.value)}>
        {httpExamples.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select></label>
      <RequestFlow key={example.id} example={example} />
      <p className="mute cs-lab-note">메시지 형식과 서버 처리를 보여 주는 브라우저 안의 모형이에요. 서버가 받은 경로와 메서드에 따라 본문과 상태 코드가 달라져요.</p>
      <div className="cs-links">
        <a className="pn-link" href={csHref('db-index')}>DB 인덱스 실험 복습하기</a>
        <a className="pn-link" href={csHref('http-cache')}>HTTP 캐시 실험하기</a>
        <a href="https://www.rfc-editor.org/rfc/rfc9110.html#name-status-codes" target="_blank" rel="noreferrer">RFC 9110 HTTP 의미와 상태 코드</a>
      </div>
    </>
  );
}
