import { useId, useState } from 'react';
import { visibleParts } from './coreCode.js';

const languages = { java: 'Java', py: 'Python' };
const storageKey = 'hg-core-lang';

function savedLanguage() {
  try { return localStorage.getItem(storageKey) === 'py' ? 'py' : 'java'; } catch { return 'java'; }
}

// now: 이번 단계의 줄, before: 바로 전에 실행한 줄, open: 가림을 풀 번호.
export default function CoreCode({ code, now, before = [], open, note }) {
  const titleId = useId();
  const [lang, setLang] = useState(savedLanguage);
  const lines = code[lang].map(line => ({ at: line.at, parts: visibleParts(line, open) }));
  const covered = lines.some(line => line.parts.some(part => part.hidden));

  function choose(next) {
    setLang(next);
    try { localStorage.setItem(storageKey, next); } catch { /* Storage may be unavailable. */ }
  }

  return (
    <section className="implementation-card core-code" aria-labelledby={titleId}>
      <div className="core-code-heading">
        <h3 id={titleId}>핵심 코드</h3>
        <div className="implementation-answers" role="group" aria-label="코드 언어">
          {Object.entries(languages).map(([id, label]) => (
            <button type="button" className="small" key={id} aria-pressed={lang === id} onClick={() => choose(id)}>{label}</button>
          ))}
        </div>
      </div>
      <pre className="lab-code">
        {lines.map(({ at, parts }, i) => {
          const state = now.includes(at) ? 'on' : before.includes(at) ? 'was' : undefined;
          return (
            <span key={i} className={state} aria-current={state === 'on' ? 'step' : undefined}>
              {!parts.length && ' '}
              {parts.map((part, j) => part.hidden
                ? <i key={j} className="core-gap" role="img" aria-label="가려진 코드">{part.text}</i> : part.text)}
            </span>
          );
        })}
      </pre>
      <p className="mute sorting-note">
        {now.length > 0 && '주황 줄이 이번 단계의 코드예요.'}{before.length > 0 && ' 파란 줄은 바로 전에 실행했어요.'}
        {covered && ' ▢▢▢는 예측 퀴즈를 맞히면 열려요.'}{note && ` ${note}`}
      </p>
    </section>
  );
}
