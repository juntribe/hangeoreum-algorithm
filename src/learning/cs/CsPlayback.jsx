export function CsPlayback({ timeline, question }) {
  const { index, last, answer, choose, go, reset } = timeline;
  const correct = question && answer === question.answer;

  return (
    <>
      {question && (
        <fieldset className="cs-question">
          <legend>{question.prompt}</legend>
          <div className="cs-answers">
            {question.options.map(option => (
              <button key={option.value} type="button" aria-pressed={answer === option.value} aria-disabled={correct || undefined}
                onClick={() => { if (!correct) choose(option.value); }}>{option.label}</button>
            ))}
          </div>
          <p role="status" className={correct ? 'fb ok' : 'fb no'}>
            {correct ? question.explanation : answer !== undefined ? question.hint : ''}
          </p>
        </fieldset>
      )}
      <div className="cs-controls">
        <button type="button" disabled={index === 0 && answer === undefined} onClick={reset}>처음부터</button>
        <button type="button" disabled={index === 0} onClick={() => go(index - 1)}>이전 단계</button>
        <button type="button" className="go" disabled={index === last || (question && !correct)} onClick={() => go(index + 1)}>다음 단계</button>
        <span role="status" className="mute">단계 {index} / {last}</span>
      </div>
    </>
  );
}
