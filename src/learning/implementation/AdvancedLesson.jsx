import { useState } from 'react';
import CoreCode from './CoreCode.jsx';
import JavaExercise from './JavaExercise.jsx';
import { advancedSolutions } from './advancedSolutions.js';

function Walkthrough({ demo }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const step = demo.steps[index];
  const done = index === demo.steps.length - 1;
  const answer = answers[index];
  const correct = step.quiz && answer === step.quiz.answer;
  const waiting = step.quiz && !correct;
  const quizIndex = demo.steps.findIndex(item => item.quiz);
  const open = quizIndex === -1 || answers[quizIndex] === demo.steps[quizIndex].quiz.answer ? [1] : [];

  return (
    <div className="implementation-workspace">
      <div className="implementation-column">
        <section className="implementation-card" aria-labelledby="advanced-state">
          <h3 id="advanced-state">{demo.label}</h3>
          <table className="advanced-state-table" aria-labelledby="advanced-state">
            <thead><tr>{demo.columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
            <tbody>
              {step.rows.map(([label, ...cells]) => (
                <tr key={label} data-current={label === step.focus || undefined} aria-current={label === step.focus || undefined}>
                  <th scope="row">{label}</th>
                  {cells.map((cell, i) => <td key={demo.columns[i + 1]}>{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          {step.status && <p className="advanced-status" role="status">{step.status}</p>}
        </section>
        <section className="implementation-card" aria-labelledby="advanced-step">
          <h3 id="advanced-step">단계별 실행</h3>
          <p className="implementation-message" role="status" aria-atomic="true">{step.message}</p>
          {step.quiz && (
            <fieldset className="implementation-quiz">
              <legend>{step.quiz.question}</legend>
              <div className="implementation-answers">
                {step.quiz.choices.map(choice => (
                  <button key={choice} type="button" aria-pressed={answer === choice} aria-disabled={correct || undefined}
                    onClick={() => { if (!correct) setAnswers({ ...answers, [index]: choice }); }}>{choice}</button>
                ))}
              </div>
              <p role="status" className={correct ? 'fb ok' : 'fb no'}>
                {correct ? step.quiz.explanation : answer !== undefined ? '현재 표의 상태를 보고 다시 골라 보세요.' : ''}
              </p>
            </fieldset>
          )}
          <div className="runbar">
            <button type="button" disabled={index === 0 && answer === undefined}
              onClick={() => { setIndex(0); setAnswers({}); }}>처음부터</button>
            <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>이전 단계</button>
            <button type="button" className="go" disabled={done || waiting} onClick={() => setIndex(index + 1)}>다음 단계</button>
          </div>
          <p className="mute sorting-note">{index + 1} / {demo.steps.length} 단계</p>
        </section>
      </div>
      <CoreCode code={demo.code} now={step.now} open={open} note={demo.codeNote} />
    </div>
  );
}

export function AdvancedTrace({ lesson }) {
  const [selected, setSelected] = useState(0);
  const demo = lesson.demos[selected];
  return (
    <>
      {lesson.demos.length > 1 && (
        <label className="boundary-example">예제 <select value={selected} onChange={event => setSelected(Number(event.target.value))}>
          {lesson.demos.map((item, i) => <option value={i} key={item.label}>{item.label}</option>)}
        </select></label>
      )}
      <Walkthrough key={demo.label} demo={demo} />
      <div className="implementation-analysis">
        <h3>비용과 적용 조건</h3>
        <p>{lesson.explanation}</p>
      </div>
    </>
  );
}

export function AdvancedExercise({ lesson }) {
  const { rules, draft = 'v1', ...exercise } = lesson.exercise;
  return (
    <JavaExercise {...exercise} solution={advancedSolutions[lesson.id]} draftKey={`hg-${lesson.id}-java-${draft}`}>
      <ul className="implementation-rules">
        {rules.map(rule => <li key={rule}>{rule}</li>)}
      </ul>
    </JavaExercise>
  );
}
