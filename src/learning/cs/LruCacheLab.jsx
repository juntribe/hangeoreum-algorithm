import { useState } from 'react';
import { csHref, implementationHref } from '../../routes.js';
import { CsPlayback } from './CsPlayback.jsx';
import { useCsTimeline } from './useCsTimeline.js';
import { cacheExamples, cacheProblemId, evictionQuestions, simulateEviction } from './lruCache.js';

function describe(step, policy) {
  if (!step) return '아직 요청이 없어요.';
  const { key, hit, evicted } = step;
  if (hit) return policy === 'lru' ? `${key} 적중. 방금 썼으니 맨 뒤로 옮겨요.` : `${key} 적중. 들어온 순서는 그대로예요.`;
  if (evicted) return `${key} 없음. 맨 앞의 ${evicted} 버리고 ${key} 저장.`;
  return `${key} 없음. 빈칸에 저장해요.`;
}

function CachePanel({ title, policy, runs, index, capacity }) {
  const step = runs[index - 1];
  const cache = step?.cache ?? [];
  return (
    <section className="cs-panel" aria-label={title}>
      <h3>{title} <small>적중 {step?.hits ?? 0}회</small></h3>
      <div className="cs-lab-panel-body">
        <div className="lru-ends mute"><span>먼저 버릴 글</span><span>나중에 버릴 글</span></div>
        <ol className="lru-slots" aria-label={title + ' 캐시, 먼저 버릴 순서'} style={{ '--slots': capacity }}>
          {Array.from({ length: capacity }, (_, i) => (
            <li key={i} data-latest={(cache[i] !== undefined && cache[i] === step.key) || undefined}>{cache[i] ?? <span className="mute">빈칸</span>}</li>
          ))}
        </ol>
        <p className="cs-lab-status">{describe(step, policy)}</p>
      </div>
    </section>
  );
}

function CacheComparison({ requests, capacity }) {
  const [{ fifo, lru, asks }] = useState(() => {
    const fifo = simulateEviction(requests, capacity, 'fifo');
    const lru = simulateEviction(requests, capacity, 'lru');
    return { fifo, lru, asks: evictionQuestions(fifo, lru) };
  });
  const timeline = useCsTimeline(requests.length);
  const { index, last } = timeline;
  const next = lru[index];
  const question = asks.has(index) ? {
    prompt: `LRU 캐시가 꽉 찼는데 ${next.key} 요청이 왔어요. 무엇을 버릴까요?`,
    options: next.before.toSorted().map(key => ({ value: key, label: key })),
    answer: next.evicted,
    explanation: `지금 캐시에 있는 글 중 ${next.evicted}를 가장 오래전에 썼어요.`,
    hint: '글마다 마지막으로 요청한 때를 요청 순서에서 찾아 보세요.',
  } : null;
  const fifoHits = fifo.at(-1).hits;
  const lruHits = lru.at(-1).hits;
  return (
    <>
      <ol className="lru-requests" aria-label="요청 순서">
        {requests.map((key, i) => (
          <li key={i} data-past={i < index - 1 || undefined} aria-current={i === index - 1 ? 'step' : undefined}>{key}</li>
        ))}
      </ol>
      <div className="cs-workspace cs-comparison">
        <CachePanel title="FIFO · 먼저 들어온 글부터" policy="fifo" runs={fifo} index={index} capacity={capacity} />
        <CachePanel title="LRU · 오래 안 쓴 글부터" policy="lru" runs={lru} index={index} capacity={capacity} />
      </div>
      <CsPlayback timeline={timeline} question={question} />
      {index === last && (
        <p className="cs-step" role="status">
          요청 {last}번 중 FIFO는 <b>{fifoHits}번</b>, LRU는 <b>{lruHits}번</b> 적중했어요.{' '}
          {lruHits > fifoHits ? '다시 쓴 글을 남겨 둔 덕분에 LRU가 DB를 덜 찾아가요.'
            : lruHits === 0 ? '다시 필요해지기 직전에 버려서 한 번도 적중하지 못했어요. LRU가 늘 좋은 것은 아니에요. 캐시를 4칸으로 늘려 보세요.'
              : '이 요청 순서와 크기에서는 두 방식의 적중 횟수가 같아요.'}
        </p>
      )}
    </>
  );
}

export default function LruCacheLab() {
  const [selected, setSelected] = useState(cacheExamples[0].id);
  const [capacity, setCapacity] = useState(3);
  const example = cacheExamples.find(item => item.id === selected);
  return (
    <>
      <p className="cs-situation">서버가 DB에서 읽은 글을 메모리 캐시에 담아 둬요. 캐시가 꽉 차면 어떤 글을 버려야 다음 요청에 더 잘 맞을까요?</p>
      <div className="cs-lab-input">
        <label>요청 순서 <select value={selected} onChange={event => setSelected(event.target.value)}>
          {cacheExamples.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select></label>
        <label>캐시 크기 <select value={capacity} onChange={event => setCapacity(Number(event.target.value))}>
          {[2, 3, 4].map(size => <option key={size} value={size}>{size}칸</option>)}
        </select></label>
      </div>
      <CacheComparison key={selected + capacity} requests={example.requests} capacity={capacity} />
      <p className="mute cs-lab-note">LRU는 해시와 이중 연결 리스트를 함께 써서 만들어요. 해시로 글의 노드를 바로 찾고, 앞뒤 연결만 바꿔 맨 뒤로 옮겨요. 그래서 캐시가 커져도 찾기, 옮기기, 버리기가 평균 O(1)이에요.</p>
      <div className="cs-links">
        <a className="pn-link" href={'#' + cacheProblemId}>웹툰 임시 저장함 문제로 가기</a>
        <a className="pn-link" href={implementationHref('hash-table')}>해시 테이블 구현 복습하기</a>
        <a className="pn-link" href={implementationHref('linked-list')}>연결 리스트 구현 복습하기</a>
        <a className="pn-link" href={csHref('http-cache')}>HTTP 캐시 실험하기</a>
      </div>
    </>
  );
}
