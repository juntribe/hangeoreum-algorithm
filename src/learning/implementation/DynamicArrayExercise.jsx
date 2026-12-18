import { useEffect, useRef, useState } from 'react';
import { createRunner } from '../../runtimes/runner.js';
import { dynamicArrayCases, dynamicArraySource, dynamicArrayStarter, exerciseLineOffset } from './dynamicArray.js';

const draftKey = 'hg-dynamic-array-java-v1';

function readDraft() {
  try {
    return localStorage.getItem(draftKey) ?? dynamicArrayStarter;
  } catch {
    return dynamicArrayStarter;
  }
}

function errorLabel(error, source) {
  const editorLine = error.line - exerciseLineOffset;
  if (!Number.isInteger(editorLine) || editorLine < 1 || editorLine > source.split('\n').length) return error.msg;
  return `편집기 ${editorLine}줄 · ${error.msg}`;
}

export default function DynamicArrayExercise() {
  const [source, setSource] = useState(readDraft);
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
        source: dynamicArraySource(source),
        input: dynamicArrayCases[0].input,
        cases: dynamicArrayCases,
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
      <section aria-labelledby="array-editor-title">
        <h3 id="array-editor-title">Java로 add와 get 구현하기</h3>
        <label className="mute" htmlFor="dynamic-array-code">data와 size를 사용해 두 메서드의 빈 부분을 채워 보세요.</label>
        <textarea id="dynamic-array-code" className="mine implementation-editor"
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
      <section className="implementation-card" aria-labelledby="array-rules-title">
        <h3 id="array-rules-title">구현 조건</h3>
        <ul className="implementation-rules">
          <li>처음에는 용량이 2인 배열과 <code>size = 0</code>으로 시작해요.</li>
          <li><code>add</code>는 빈칸이 없을 때만 용량을 두 배로 늘려요. 값을 순서대로 복사한 뒤 새 값을 맨 뒤에 넣어요.</li>
          <li><code>get</code>은 0부터 세는 인덱스의 값을 돌려줘요. 채점에는 저장된 값의 범위 안에 있는 인덱스만 들어와요.</li>
        </ul>
        <details className="hint">
          <summary>배열을 늘리는 힌트</summary>
          <p><code>size == data.length</code>일 때 새 배열을 만드세요. <code>0</code>부터 <code>size - 1</code>까지 복사한 다음 <code>data</code>를 새 배열로 바꾸면 돼요.</p>
        </details>
        <p className="mute implementation-methods">채점기는 두 메서드를 여러 번 호출하고 값, 저장 개수, 배열 길이를 검사해요.</p>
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
      </section>
    </div>
  );
}
