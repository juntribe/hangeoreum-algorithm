import { useState } from 'react';
import { csHref, labHref } from '../../routes.js';
import { CsPlayback } from './CsPlayback.jsx';
import { useCsTimeline } from './useCsTimeline.js';
import { eventLoopExamples } from './eventLoop.js';

function Lane({ title, note, items, empty }) {
  return (
    <div className="loop-lane">
      <h4>{title} <small className="mute">{note}</small></h4>
      {items.length ? (
        <ol aria-label={title}>{items.map((name, i) => <li key={i} data-next={i === 0 || undefined}>{name}</li>)}</ol>
      ) : <p className="mute">{empty}</p>}
    </div>
  );
}

function EventLoopRun({ example }) {
  const [steps] = useState(() => example.trace());
  const timeline = useCsTimeline(steps.length - 1);
  const step = steps[timeline.index];
  return (
    <>
      <p className="cs-situation">{example.description}</p>
      <div className="cs-workspace cs-comparison">
        <section className="cs-panel" aria-labelledby="loop-code">
          <h3 id="loop-code">실행 코드</h3>
          <pre className="cs-code"><code>{example.code.map((line, i) => (
            <span key={i} aria-current={i + 1 === step.line ? 'step' : undefined}>
              <span className="cs-line-number" aria-hidden="true">{i + 1}</span>{line}
            </span>
          ))}</code></pre>
          <div className="cs-lab-panel-body">
            <h4 className="loop-console-title">콘솔 출력</h4>
            <pre className="loop-console">{step.output.join('\n') || ' '}</pre>
          </div>
        </section>
        <section className="cs-panel" aria-labelledby="loop-state">
          <h3 id="loop-state">이벤트 루프</h3>
          <div className="cs-lab-panel-body">
            <Lane title="호출 스택" note="맨 위를 실행 중" items={step.stack.toReversed()} empty="비어 있음" />
            <Lane title="마이크로태스크 큐" note="Promise · 스택이 비면 먼저 모두" items={step.microtasks} empty="비어 있음" />
            <Lane title="태스크 큐" note="setTimeout · 그다음 하나씩" items={step.tasks} empty="비어 있음" />
          </div>
        </section>
      </div>
      <p className="cs-step loop-message" role="status"><b>{step.line}행</b> {step.message}</p>
      <CsPlayback timeline={timeline} question={step.question} />
    </>
  );
}

export default function EventLoopLab() {
  const [selected, setSelected] = useState(eventLoopExamples[0].id);
  const example = eventLoopExamples.find(item => item.id === selected);
  return (
    <>
      <label className="cs-lab-input loop-pick">예제 <select value={selected} onChange={event => setSelected(event.target.value)}>
        {eventLoopExamples.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select></label>
      <EventLoopRun key={example.id} example={example} />
      <p className="mute cs-lab-note">순서를 보여 주는 모형이에요. <code>console.log</code> 호출은 스택에 따로 그리지 않고, 0밀리초 타이머는 바로 끝난 것으로 봐요. 실제로는 앞선 코드가 오래 걸리면 타이머 콜백도 그만큼 늦어져요.</p>
      <div className="cs-links">
        <a className="pn-link" href={csHref('return-address')}>호출 스택 복습하기</a>
        <a className="pn-link" href={labHref('queue')}>3D 실험실에서 큐 조작하기</a>
        <a href="https://developer.mozilla.org/ko/docs/Web/API/HTML_DOM_API/Microtask_guide" target="_blank" rel="noreferrer">MDN 마이크로태스크 안내</a>
      </div>
    </>
  );
}
