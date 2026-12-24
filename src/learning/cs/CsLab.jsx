import { csHref } from '../../routes.js';
import CallStackLab from './CallStackLab.jsx';
import CpuSchedulingLab from './CpuSchedulingLab.jsx';
import DbIndexLab from './DbIndexLab.jsx';
import HttpRequestLab from './HttpRequestLab.jsx';
import HttpCacheLab from './HttpCacheLab.jsx';
import LruCacheLab from './LruCacheLab.jsx';
import EventLoopLab from './EventLoopLab.jsx';
import './callStack.css';
import './webLabs.css';

const topics = [
  { id: null, label: '호출 스택', Lab: CallStackLab },
  { id: 'event-loop', label: 'JS 이벤트 루프', Lab: EventLoopLab },
  { id: 'cpu-scheduling', label: 'CPU 스케줄링', Lab: CpuSchedulingLab },
  { id: 'db-index', label: 'DB 인덱스', Lab: DbIndexLab },
  { id: 'http', label: 'HTTP 요청·응답', Lab: HttpRequestLab },
  { id: 'http-cache', label: 'HTTP 캐시', Lab: HttpCacheLab },
  { id: 'lru-cache', label: 'LRU 캐시', Lab: LruCacheLab },
];

export default function CsLab({ exampleId }) {
  const selected = topics.find(topic => topic.id === exampleId) ?? topics[0];
  const { Lab } = selected;
  return (
    <section className="lesson-dialog lesson-page cs-lab" aria-labelledby="cs-title">
      <div className="dialog-heading"><h2 id="cs-title">CS 실험실</h2></div>
      <nav className="cs-lessons" aria-label="CS 실험 주제">
        {topics.map(topic => (
          <a key={topic.label} href={csHref(topic.id)} aria-current={topic === selected ? 'page' : undefined}>{topic.label}</a>
        ))}
      </nav>
      <Lab exampleId={exampleId} />
    </section>
  );
}
