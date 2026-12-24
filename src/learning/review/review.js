import { checkRules } from './rules.js';
import { withinLimits } from './limits.js';
import { buildReviewPrompt, claimsBoundary, parseReview } from './prompt.js';
import { reviewConfigFor } from './reviewProblems.js';
import { normalizeOutput } from '../../runtimes/judge.js';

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

// AI의 경계 지적('이 입력에서 틀린다')은 실제로 돌려 확인할 수 있다.
// run은 runner.run과 같은 모양(요청 → { results, replay })이고, reference는 같은 언어의 모범 풀이다.
// 돌려주는 값: true(학습자 코드가 실제로 틀림), false(모범 풀이와 같은 답이거나 모범 풀이도 오류).
export function makeVerifier(run, { lang, source, reference, aligned = false }) {
  if (!reference) return null;
  return async input => {
    const ask = code => run({ lang, source: code, input, cases: [] });
    const expected = (await ask(reference)).replay;
    if (expected.err) return false;
    let mine;
    try {
      mine = (await ask(source)).replay;
    } catch (error) {
      // 모범 풀이는 끝났는데 학습자 코드만 시간 초과면 그 입력에서 멈추지 않는 것이다.
      if (error?.name === 'TimeoutError') return true;
      throw error;
    }
    return Boolean(mine.err) || normalizeOutput(mine.out, aligned) !== normalizeOutput(expected.out, aligned);
  };
}

// 경계 지적은 '제한을 지킨 입력에서 학습자 코드가 정말 틀린다'가 확인될 때만 보여 준다.
// 입력을 못 내놓았거나, 제한 밖 입력이거나, 확인할 수 없으면 보여 주지 않는다(틀린 지적보다 도전 문장이 낫다).
async function boundaryIsReal(problem, input, verify) {
  if (!input || !verify || withinLimits(problem.id, input) === false) return false;
  return verify(input).catch(() => false);
}

export async function aiReview({ problem, source, results, lang = 'py', verify }, ask) {
  const config = reviewConfigFor(problem);
  const text = await ask(buildReviewPrompt({ problem, config, source, results, lang }));
  const parsed = parseReview(text, source, results, lang, config.challenge);
  if (!parsed) throw new Error('AI_BAD_FORMAT');
  // 모델이 종류를 efficiency·readability로 적고 문장에서는 '틀려요'라고 하는 경우도 같은 확인을 거친다.
  const boundary = parsed.kind === 'robustness' || claimsBoundary(parsed.fix.text);
  if (boundary && !(await boundaryIsReal(problem, parsed.retestInput, verify))) {
    return { from: 'ai', good: parsed.good, kind: 'none', fix: { line: null, text: config.challenge }, retest: config.retest, retestInput: config.retestInput, code: '', link: config.link };
  }
  // 채점에 나올 수 없는 입력을 '다시 확인할 테스트'로 권하지 않는다.
  if (parsed.retestInput && withinLimits(problem.id, parsed.retestInput) === false) {
    return { from: 'ai', ...parsed, retest: config.retest, retestInput: config.retestInput, link: config.link };
  }
  return { from: 'ai', ...parsed, link: config.link };
}
