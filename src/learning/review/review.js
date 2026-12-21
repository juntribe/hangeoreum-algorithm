import { checkRules } from './rules.js';
import { buildReviewPrompt, parseReview } from './prompt.js';
import { reviewConfigFor } from './reviewProblems.js';

// 채점을 통과한 Python·Java 코드에 개선 방향 하나를 고른다.
// 1) 규칙으로 잡히면 그 결과(코드를 밖으로 보내지 않음) 2) 아니면 AI 3) AI를 못 쓰면 기본 안내.
// ask(prompt)는 aiClient.requestReview를 넣어 주고, 테스트에서는 가짜를 넣는다.

export const REVIEW_LANGS = ['py', 'java'];
export const canReview = (problem, lang) => REVIEW_LANGS.includes(lang) && Boolean(reviewConfigFor(problem));

export function ruleReview(problem, source, lang = 'py') {
  const config = reviewConfigFor(problem);
  const hit = checkRules(source, lang);
  if (!config || !hit) return null;
  return { from: 'rule', kind: 'efficiency', good: config.good, fix: hit.fix, retest: config.retest, retestInput: config.retestInput, code: hit.code, link: hit.link ?? config.link };
}

export function basicReview(problem, reason) {
  const config = reviewConfigFor(problem);
  return {
    from: 'basic', reason, good: config.good,
    fix: { line: null, text: `규칙 검사에서는 눈에 띄는 개선점을 찾지 못했어요. 이 문제에서는 이런 점을 스스로 한 번 훑어보세요: ${config.focus}.` },
    retest: config.retest, retestInput: config.retestInput, code: '', link: config.link,
  };
}

// 무료 한도(프로젝트 전체 분당 요청 수)에 걸린 실패인지 본다. 이때는 오늘 횟수를 돌려준다.
export const isRateLimited = error => /\b429\b|RESOURCE_EXHAUSTED|quota|rate.?limit/i.test(`${error?.message ?? ''} ${error?.customErrorData?.status ?? ''}`);

export async function aiReview({ problem, source, results, lang = 'py' }, ask) {
  const config = reviewConfigFor(problem);
  const text = await ask(buildReviewPrompt({ problem, config, source, results, lang }));
  const parsed = parseReview(text, source, results, lang, config.challenge);
  if (!parsed) throw new Error('AI_BAD_FORMAT');
  return { from: 'ai', ...parsed, link: config.link };
}
