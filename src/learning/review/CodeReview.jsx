import { useState } from 'react';
import { aiConfigured, requestReview } from './aiClient.js';
import { DAILY_LIMIT, refundOne, remainingToday, spendOne } from './quota.js';
import { aiReview, basicReview, canReview, isRateLimited, ruleReview } from './review.js';

const BADGE = {
  rule: '규칙 검사 · 코드가 브라우저 밖으로 나가지 않았어요',
  ai: 'AI 제안 · Gemini',
  basic: '기본 안내',
};

const REASON = {
  off: 'AI가 아직 연결되지 않아 규칙 검사만 했어요.',
  quota: `오늘 AI 요청 ${DAILY_LIMIT}회를 다 썼어요. 내일 다시 받을 수 있어요.`,
  error: 'AI 답을 받지 못했어요. 잠시 뒤 다시 눌러 보세요.',
  busy: '지금 AI 요청이 몰려 있어요. 1분쯤 뒤에 다시 눌러 보세요. 이번 요청은 오늘 횟수에서 빼지 않았어요.',
};

const KIND = {
  efficiency: '더 빠르게',
  robustness: '경계 사례 대비',
  readability: '읽기 쉽게',
  none: '다른 방법 도전',
};

// 편집기 아래 입력 칸(#mine)에 새 테스트 입력을 넣어 준다. 실행은 학습자가 직접 누른다.
function loadInput(text) {
  const box = document.getElementById('mine');
  if (!box) return;
  box.value = text;
  box.dispatchEvent(new Event('input', { bubbles: true }));
  box.focus({ preventScroll: false });
}

function Feedback({ review, source }) {
  const line = review.fix.line;
  const lineText = line ? source.split('\n')[line - 1] : null;
  return (
    <div className="cr-result" aria-live="polite">
      <p className="cr-badge">{BADGE[review.from]}</p>
      {review.reason && <p className="cr-reason">{REASON[review.reason]}</p>}
      <dl>
        <dt>잘한 점</dt><dd>{review.good}</dd>
        <dt>가장 효과가 큰 개선{review.kind && KIND[review.kind] ? ` · ${KIND[review.kind]}` : ''}{line ? ` · ${line}번째 줄` : ''}</dt>
        <dd>
          {lineText !== null && lineText !== undefined && <pre className="cr-line"><span>{line}</span>{lineText}</pre>}
          {review.fix.text}
        </dd>
        <dt>다시 확인할 테스트</dt>
        <dd>
          {review.retest}
          {review.retestInput && (
            <div className="cr-retest">
              <pre>{review.retestInput}</pre>
              <button type="button" className="small" onClick={() => loadInput(review.retestInput)}>이 입력 불러오기</button>
            </div>
          )}
        </dd>
      </dl>
      {review.code && (
        <details className="hint"><summary>고친 코드 조각 보기</summary><pre className="code">{review.code}</pre></details>
      )}
      <p className="cr-next">직접 고친 뒤 ▶ 실행으로 다시 채점해 보세요. {review.from === 'ai' && 'AI 제안은 틀릴 수 있으니 채점 결과로 확인해요.'}</p>
      {review.link && <a className="pn-link" href={review.link.href}>{review.link.label}</a>}
    </div>
  );
}

// 채점을 모두 통과한 뒤에만 보이는 '내 코드 개선 방향 보기'. graded가 바뀌면 부모가 key로 새로 만든다.
export default function CodeReview({ problem, graded }) {
  const [review, setReview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(() => remainingToday());
  if (!graded || !canReview(problem, graded.lang)) return null;
  const online = aiConfigured();

  async function show() {
    const byRule = ruleReview(problem, graded.source, graded.lang);
    if (byRule) return setReview(byRule);
    if (!online) return setReview(basicReview(problem, 'off'));
    if (remainingToday() <= 0) return setReview(basicReview(problem, 'quota'));
    setBusy(true);
    setLeft(spendOne());
    try {
      setReview(await aiReview({ problem, source: graded.source, results: graded.results, lang: graded.lang, verify: graded.verify }, requestReview));
    } catch (error) {
      console.warn('[code-review]', error);
      const limited = isRateLimited(error);
      if (limited) setLeft(refundOne());
      setReview(basicReview(problem, limited ? 'busy' : 'error'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="code-review" aria-labelledby="crTitle">
      <h3 id="crTitle">내 코드 개선 방향 보기</h3>
      {!review && <p>채점을 통과했어요. 이 코드를 더 읽기 쉽거나 빠르게 만들 방향을 하나 짚어 드려요.</p>}
      {(!review || review.reason === 'error' || review.reason === 'busy') && (
        <div className="runbar">
          <button type="button" className="go" onClick={show} disabled={busy}>
            {busy ? '살펴보는 중…' : review ? '다시 시도' : '내 코드 개선 방향 보기'}
          </button>
        </div>
      )}
      <p className="cr-notice">
        {online
          ? <>흔한 패턴은 이 브라우저 안에서 규칙으로 먼저 찾아요. 규칙으로 못 찾으면 <b>문제 조건, 내 코드, 채점 결과가 Google Gemini(Firebase AI Logic)로 전송</b>돼요.
            무료 구간이라 보낸 코드와 답변이 Google 제품 개선에 쓰일 수 있으니 코드에 개인 정보는 넣지 마세요. 오늘 남은 AI 요청 {left}회.</>
          : '지금은 이 브라우저 안의 규칙 검사만 해요. 코드는 밖으로 나가지 않아요.'}
      </p>
      {review && <Feedback review={review} source={graded.source} />}
    </section>
  );
}
