import { useEffect, useId, useRef, useState } from 'react';
import { createRunner } from '../../runtimes/runner.js';
import { exerciseLineOffset } from './javaExercise.js';

function readDraft(draftKey, starter) {
  try {
    return localStorage.getItem(draftKey) ?? starter;
  } catch {
    return starter;
  }
}

function errorLabel(error, source) {
  const editorLine = error.line - exerciseLineOffset;
  if (!Number.isInteger(editorLine) || editorLine < 1 || editorLine > source.split('\n').length) return error.msg;
  return `편집기 ${editorLine}줄 · ${error.msg}`;
}

export default function JavaExercise({ draftKey, starter, sourceOf, cases, title, instruction, solution, children }) {
  const editorId = useId();
  const [source, setSource] = useState(() => readDraft(draftKey, starter));
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState(null);
  const [failure, setFailure] = useState('');
  const runner = useRef(null);

  useEffect(() => () => {
    runner.current?.cancel();
    runner.current = null;
  }, []);

  function change(value) {
    setSource(value);
    setResults(null);
    setFailure('');
    try { localStorage.setItem(draftKey, value); } catch { /* Storage may be unavailable. */ }
  }

  async function check() {
    if (running) return;
    const activeRunner = runner.current ??= createRunner();
    setRunning(true);
    setResults(null);
    setFailure('');
    try {
      const evaluation = await activeRunner.run({
        lang: 'java',
        source: sourceOf(source),
        input: cases[0].input,
        cases: cases,
      });
      if (runner.current === activeRunner) setResults(evaluation.results);
    } catch (error) {
      if (runner.current === activeRunner) setFailure(error.name === 'TimeoutError'
        ? '실행 시간이 초과됐어요. 반복문의 종료 조건을 확인해 보세요.'
        : '실행기를 열지 못했어요. 다시 채점해 보세요.');
    } finally {
      if (runner.current === activeRunner) setRunning(false);
    }
  }

  const passed = results?.filter(result => result.ok).length;
  return (
    <div className="implementation-workspace">
      <section aria-labelledby={editorId + '-title'}>
        <h3 id={editorId + '-title'}>{title}</h3>
        <label className="mute" htmlFor={editorId}>{instruction}</label>
        <textarea id={editorId} className="mine implementation-editor"
          value={source} onChange={event => change(event.target.value)} readOnly={running}
          spellCheck={false} autoCapitalize="off" autoComplete="off"
          onKeyDown={event => {
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
              event.preventDefault();
              check();
            }
          }} />
        <div className="runbar">
          <button type="button" className="go" disabled={running} onClick={check}>{running ? '채점 중…' : '코드 채점하기'}</button>
          <span className="mute">Ctrl+Enter로 채점</span>
        </div>
      </section>
      <section className="implementation-card" aria-labelledby={editorId + '-rules'}>
        <h3 id={editorId + '-rules'}>구현 조건</h3>
        {children}
        <p role="status" className={failure ? 'fb no' : results && passed === results.length ? 'fb ok' : undefined}>
          {failure || (results ? `검사 ${results.length}개 중 ${passed}개 통과` : '')}
        </p>
        {results && (
          <ul className="implementation-tests">
            {results.map(result => (
              <li key={result.label}>
                <strong className={result.ok ? 'fb ok' : 'fb no'}>{result.label} · {result.ok ? '통과' : '다시 확인'}</strong>
                {!result.ok && (
                  <>
                    <p>{result.description}</p>
                    {result.err ? <p>{errorLabel(result.err, source)}</p> : (
                      <details className="hint">
                        <summary>실행값과 기대값 보기</summary>
                        <p>실행값</p><pre>{result.out || '(출력 없음)'}</pre>
                        <p>기대값</p><pre>{result.expected}</pre>
                      </details>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
        {solution && results && passed === results.length && (
          <details className="hint model-code">
            <summary>모범 코드와 비교하기</summary>
            <p>내 코드와 달라도 통과했다면 맞는 풀이예요. 반복 조건과 값을 옮기는 순서를 견줘 보세요.</p>
            <pre className="lab-code">{solution.trim()}</pre>
          </details>
        )}
      </section>
    </div>
  );
}
