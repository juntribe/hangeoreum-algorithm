import { useState } from 'react';
import { csHref } from '../../routes.js';
import { callStackLessons } from './callStack.js';
import './callStack.css';

function CallStackExample({ example, examples }) {
  const [steps] = useState(() => example.trace());
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const step = steps[index];
  const question = step.quiz;
  const selected = answers[index];
  const correct = question && selected === question.answer;

  return (
    <>
      {examples.length > 1 && (
        <nav className="cs-examples" aria-label="실험 예제">
          {examples.map(item => (
            <a href={csHref(item.id)} key={item.id} aria-current={example === item ? 'page' : undefined}>{item.title}</a>
          ))}
        </nav>
      )}
      <p className="cs-situation">{example.description}</p>
      <div className="cs-workspace">
        <section className="cs-panel" aria-labelledby="cs-code">
          <h3 id="cs-code">실행 코드</h3>
          <pre className="cs-code"><code>{example.code.map((line, i) => (
            <span key={i} aria-current={i + 1 === step.line ? 'step' : undefined}>
              <span className="cs-line-number" aria-hidden="true">{i + 1}</span>{line}
            </span>
          ))}</code></pre>
        </section>
        <section className="cs-panel" aria-labelledby="cs-frames">
          <h3 id="cs-frames">호출 스택 <small>{step.stack.length}개</small></h3>
          {step.stack.length ? (
            <ol className="cs-stack">
              {step.stack.slice().reverse().map((frame, i) => (
                <li key={frame.call} className={i === 0 ? 'cs-running' : undefined}>
                  <div><code>{frame.call}</code><span>{i === 0 ? '맨 위 · 실행 위치' : '반환값 대기'}</span></div>
                  <p>{frame.locals}{frame.waiting && <> · <code>{frame.waiting}</code></>}</p>
                </li>
              ))}
            </ol>
          ) : <p className="cs-empty mute">현재 스택이 비어 있어요.</p>}
        </section>
      </div>
      <div className="cs-controls">
        <button type="button" disabled={index === 0 && selected === undefined}
          onClick={() => { setIndex(0); setAnswers({}); }}>처음부터</button>
        <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>이전 단계</button>
        <button type="button" className="go" disabled={index === steps.length - 1 || (Boolean(question) && !correct)}
          onClick={() => setIndex(index + 1)}>다음 단계</button>
        <span className="mute">{index + 1} / {steps.length} 단계</span>
      </div>
      <div className={'cs-step' + (step.stopped ? ' cs-stopped' : '')} role="status" aria-atomic="true">
        <p><b>{step.line}행</b> {step.message}</p>
        {step.returned && <p><code>{step.returned.call} → {step.returned.value}</code></p>}
        {step.output !== undefined && <p><b>출력</b> <code>{step.output}</code></p>}
      </div>
      {question && (
        <fieldset className="cs-question">
          <legend>{question.question}</legend>
          <div className="cs-answers">
            {question.options.map((option, i) => (
              <button type="button" key={option} aria-pressed={selected === i} aria-disabled={correct || undefined}
                onClick={() => { if (!correct) setAnswers({ ...answers, [index]: i }); }}>{option}</button>
            ))}
          </div>
          <p role="status" className={correct ? 'fb ok' : 'fb no'}>{correct ? question.explanation : selected !== undefined ? '스택과 대기 중인 식을 다시 보고 골라 보세요.' : ''}</p>
        </fieldset>
      )}
      {example.problemId && <a className="pn-link cs-problem" href={'#' + example.problemId}>{example.title} 문제로 가기</a>}
    </>
  );
}

export default function CallStackLab({ exampleId }) {
  const lesson = callStackLessons.find(item => item.examples.some(example => example.id === exampleId)) ?? callStackLessons[0];
  const example = lesson.examples.find(item => item.id === exampleId) ?? lesson.examples[0];

  return (
    <section className="lesson-dialog lesson-page cs-lab" aria-labelledby="cs-title">
      <div className="dialog-heading">
        <div>
          <h2 id="cs-title">CS 실험실 · 호출 스택</h2>
        </div>
      </div>
      <nav className="cs-lessons" aria-label="호출 스택 과제">
        {callStackLessons.map(item => (
          <a key={item.title} href={csHref(item.examples[0].id)} aria-current={item === lesson ? 'page' : undefined}>{item.title}</a>
        ))}
      </nav>
      <CallStackExample key={example.id} example={example} examples={lesson.examples} />
    </section>
  );
}
