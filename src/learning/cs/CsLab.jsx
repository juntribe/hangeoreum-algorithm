import { csHref } from '../../routes.js';
import CallStackLab from './CallStackLab.jsx';
import CpuSchedulingLab from './CpuSchedulingLab.jsx';
import DbIndexLab from './DbIndexLab.jsx';
import HttpRequestLab from './HttpRequestLab.jsx';
import HttpCacheLab from './HttpCacheLab.jsx';
import LruCacheLab from './LruCacheLab.jsx';
import EventLoopLab from './EventLoopLab.jsx';
import ConcurrencyLab from './stories/ConcurrencyLab.jsx';
import StoryLab from './stories/StoryLab.jsx';
import { STORIES } from './stories/index.js';
import './callStack.css';
import './webLabs.css';

function story(id) {
  const found = STORIES.find(item => item.id === id);
  return { id, label: found.label, story: found };
}

const groups = [
  { name: '실행과 메모리', topics: [
    { id: null, label: '호출 스택', Lab: CallStackLab },
    { id: 'event-loop', label: 'JS 이벤트 루프', Lab: EventLoopLab },
    { id: 'cpu-scheduling', label: 'CPU 스케줄링', Lab: CpuSchedulingLab },
    { id: 'concurrency', label: '경쟁·교착 상태', Lab: ConcurrencyLab },
    story('virtual-memory'),
    { id: 'lru-cache', label: 'LRU 캐시', Lab: LruCacheLab },
  ] },
  { name: '네트워크와 웹', topics: [
    story('url-journey'),
    { id: 'http', label: 'HTTP 요청·응답', Lab: HttpRequestLab },
    { id: 'http-cache', label: 'HTTP 캐시', Lab: HttpCacheLab },
    story('login'),
    story('web-security'),
    story('load-balancing'),
  ] },
  { name: '데이터베이스', topics: [
    { id: 'db-index', label: 'DB 인덱스', Lab: DbIndexLab },
    story('transaction'),
    story('normalization'),
  ] },
];
const topics = groups.flatMap(group => group.topics);

export default function CsLab({ exampleId }) {
  const selected = topics.find(topic => topic.id === exampleId) ?? topics[0];
  const { Lab } = selected;
  return (
    <section className="lesson-dialog lesson-page cs-lab" aria-labelledby="cs-title">
      <div className="dialog-heading"><h2 id="cs-title">CS 실험실</h2></div>
      <nav className="cs-groups" aria-label="CS 실험 주제">
        {groups.map(group => (
          <div key={group.name} className="cs-lessons">
            <b>{group.name}</b>
            {group.topics.map(topic => (
              <a key={topic.label} href={csHref(topic.id)} aria-current={topic === selected ? 'page' : undefined}>{topic.label}</a>
            ))}
          </div>
        ))}
      </nav>
      {Lab ? <Lab exampleId={exampleId} /> : <StoryLab key={selected.id} story={selected.story} />}
    </section>
  );
}
