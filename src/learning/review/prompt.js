// AI에게 보낼 질문을 만들고, 돌아온 답을 고정 형식으로 검사한다.
// 형식: 잘한 점 1개, 가장 효과가 큰 개선 1개(줄 번호 포함), 다시 확인할 테스트 1개. 고친 코드 조각은 선택.
// 모델 호출(aiClient.js)과 분리해 두어서 모델을 바꿔도 이 파일과 화면은 그대로 쓴다.

export const REVIEW_SCHEMA = {
  type: 'object',
  properties: {
    good: { type: 'string', description: '잘한 점 하나, 한두 문장' },
    fixLine: { type: 'integer', description: '고칠 곳의 줄 번호(1부터). 고칠 곳이 없으면 0' },
    fixText: { type: 'string', description: '가장 효과가 큰 개선 하나와 그 이유, 두세 문장' },
    retest: { type: 'string', description: '고친 뒤 다시 확인할 테스트 하나, 한 문장' },
    code: { type: 'string', description: '고친 부분만 보여 주는 짧은 코드 조각(10줄 이하). 없으면 빈 문자열' },
  },
  required: ['good', 'fixLine', 'fixText', 'retest', 'code'],
};

const MAX_SOURCE = 4000;
const numbered = source => source.split('\n').map((line, i) => `${String(i + 1).padStart(3)}| ${line}`).join('\n');

export function buildReviewPrompt({ problem, config, source, results }) {
  const code = String(source).replace(/\r\n/g, '\n').slice(0, MAX_SOURCE);
  const tests = (results ?? []).map(r => `- ${r.label}: ${r.ok ? '통과' : '실패'}${r.description ? ` (${r.description})` : ''}`).join('\n');
  return [
    '너는 코딩테스트를 처음 배우는 학습자를 돕는 친절한 한국어 코드 리뷰어다.',
    '학습자의 Python 코드는 이미 모든 채점을 통과했다. 정답 여부는 다시 판단하지 말고, 더 읽기 쉽거나 효율적으로 만드는 방향만 제안한다.',
    '규칙:',
    '- 잘한 점 하나, 가장 효과가 큰 개선 하나, 고친 뒤 다시 확인할 테스트 하나만 말한다.',
    '- 개선에는 학습자 코드의 줄 번호를 정확히 적는다(아래 코드 왼쪽 숫자).',
    '- 전체 정답 코드를 다시 쓰지 않는다. code에는 고친 부분만 10줄 이하로 적는다.',
    '- 해요체로, 초보자가 알아들을 말로 짧게 쓴다. 과장하거나 칭찬을 늘어놓지 않는다.',
    '- 고칠 것이 정말 없으면 fixLine을 0으로 하고, 다음에 시도해 볼 만한 다른 방법을 fixText에 적는다.',
    '',
    `문제: ${problem.title}`,
    `설명: ${problem.statement}`,
    `입력: ${problem.input}`,
    `출력: ${problem.output}`,
    config?.focus ? `살펴볼 점: ${config.focus}` : '',
    '',
    '채점 결과:',
    tests || '- 모두 통과',
    '',
    '학습자 코드:',
    numbered(code),
  ].join('\n');
}

// 모델 답(JSON 문자열)을 화면이 쓰는 모양으로 바꾼다. 형식이 틀리면 null.
export function parseReview(text, source = '') {
  let data;
  try {
    data = typeof text === 'string' ? JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, '')) : text;
  } catch {
    return null;
  }
  if (!data || typeof data !== 'object') return null;
  const str = v => (typeof v === 'string' ? v.trim() : '');
  const good = str(data.good), fixText = str(data.fixText), retest = str(data.retest);
  if (!good || !fixText || !retest) return null;
  const lineCount = String(source).split('\n').length;
  const line = Number.isInteger(data.fixLine) && data.fixLine >= 1 && data.fixLine <= lineCount ? data.fixLine : null;
  const code = str(data.code).split('\n').slice(0, 12).join('\n');
  return { good, fix: { line, text: fixText }, retest, code };
}
