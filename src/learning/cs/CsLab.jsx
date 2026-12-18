import { csHref } from '../../routes.js';
import CallStackLab from './CallStackLab.jsx';
import CpuSchedulingLab from './CpuSchedulingLab.jsx';
import './callStack.css';

export default function CsLab({ exampleId }) {
  const scheduling = exampleId === 'cpu-scheduling';
  return (
    <section className="lesson-dialog lesson-page cs-lab" aria-labelledby="cs-title">
      <div className="dialog-heading"><h2 id="cs-title">CS 실험실</h2></div>
      <nav className="cs-lessons" aria-label="CS 실험 주제">
        <a href={csHref()} aria-current={!scheduling ? 'page' : undefined}>호출 스택</a>
        <a href={csHref('cpu-scheduling')} aria-current={scheduling ? 'page' : undefined}>CPU 스케줄링</a>
      </nav>
      {scheduling ? <CpuSchedulingLab /> : <CallStackLab exampleId={exampleId} />}
    </section>
  );
}
