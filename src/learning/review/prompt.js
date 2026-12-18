// AI에게 보낼 질문을 만들고, 돌아온 답을 고정 형식으로 검사한다.
// 형식: 잘한 점 1개, 가장 효과가 큰 개선 1개(줄 번호 포함), 다시 확인할 테스트 1개. 고친 코드 조각은 선택.
// 모델 호출(aiClient.js)과 분리해 두어서 모델을 바꿔도 이 파일과 화면은 그대로 쓴다.

export const REVIEW_SCHEMA = {
  type: 'object',
  properties: {
    good: { type: 'string', description: '잘한 점 하나, 한두 문장' },
    kind: { type: 'string', enum: ['efficiency', 'robustness', 'readability', 'none'], description: '개선의 종류' },
    fixLine: { type: 'integer', description: '고칠 곳의 줄 번호(1부터). 고칠 곳이 없으면 0' },
    fixText: { type: 'string', description: '가장 효과가 큰 개선 하나와 그 이유, 두세 문장' },
    retest: { type: 'string', description: '고친 뒤 다시 확인할 새 테스트 하나와 확인할 점, 한 문장' },
    retestInput: { type: 'string', description: '그 테스트의 표준 입력 전체. 입력 형식과 제한을 지킨다' },
    code: { type: 'string', description: '고친 부분만 보여 주는 짧은 코드 조각(10줄 이하). 없으면 빈 문자열' },
  },
  required: ['good', 'kind', 'fixLine', 'fixText', 'retest', 'retestInput', 'code'],
};

const MAX_SOURCE = 4000;
const MAX_INPUT = 200;
const numbered = source => source.split('\n').map((line, i) => `${String(i + 1).padStart(3)}| ${line}`).join('\n');
const clip = text => (text.length > MAX_INPUT ? text.slice(0, MAX_INPUT) + '…' : text);

function testList(results) {
  return (results ?? []).map(r => {
    const head = `- ${r.label}: ${r.ok ? '통과' : '실패'}${r.description ? ` (${r.description})` : ''}`;
    return r.input === undefined ? head : `${head}\n  입력: ${JSON.stringify(clip(String(r.input).trim()))}`;
  }).join('\n');
}

export function buildReviewPrompt({ problem, config, source, results }) {
  const code = String(source).replace(/\r\n/g, '\n').slice(0, MAX_SOURCE);
  return [
    '너는 코딩테스트를 준비하는 초보 학습자를 돕는 한국어 코드 리뷰어다.',
    '학습자의 Python 코드는 이미 아래 테스트를 모두 통과했다. 정답 여부는 다시 판단하지 않는다.',
    '',
    '개선 하나를 고르는 순서(앞에서 찾으면 뒤는 보지 않는다):',
    '1. efficiency: 입력이 커질 때 반복 횟수나 시간 복잡도가 실제로 줄어드는 자료구조·알고리즘 선택(줄 수만 줄면 readability). 예) 리스트 앞에서 꺼내기→deque, 반복 안의 리스트 검색→set/dict, 같은 계산 반복→한 번만 계산하거나 메모.',
    '2. robustness: 문제의 입력 제한 안에서 학습자 코드가 실제로 틀리는 경계(빈 자료구조, 최소·최대 크기, 같은 값 반복). 코드가 이미 그 경우를 처리하면 고르지 않는다.',
    '3. readability: 위 둘이 정말 없을 때만. 이때도 흐름이 한눈에 들어오게 바꾸는 것(중복된 분기 합치기, 하는 일이 드러나는 함수·변수)만 말한다.',
    '- 다음처럼 사소한 문법 취향은 개선으로 고르지 않는다: += 같은 복합 대입, 비교 이어 쓰기(0 <= x < n), f-string, len(x) > 0 대신 x, 리스트 컴프리헨션으로 바꾸기, 변수 이름 한 글자 바꾸기.',
    '- 고칠 만한 것이 정말 없으면 kind를 none, fixLine을 0으로 하고, fixText에는 이 문제를 맞게 풀 수 있는 다른 방법 하나를 도전으로 적는다(예: 최단 거리 문제에 DFS처럼 답이 틀릴 수 있는 방법은 권하지 않는다).',
    '',
    'Python 정확성:',
    '- 실제로 그 자료형에 있는 기능만 말한다. 예) deque는 슬라이싱(q[a:b])을 지원하지 않는다. set은 순서를 지키지 않는다. dict는 넣은 순서를 지킨다.',
    '- code의 조각은 학습자 코드의 변수 이름을 그대로 쓰고, 그대로 붙여도 문법 오류가 없어야 한다.',
    '- 고친 코드는 이미 통과한 테스트를 똑같이 통과해야 한다. 바꾸기 전에 한 줄씩 따라가 보고, 반복하는 동안 값이 바뀌는 식(예: 꺼내는 중인 len(q))을 반복 조건에 넣지 않는다.',
    '',
    '다시 확인할 테스트:',
    '- 아래 "이미 통과한 테스트"와 입력이 다른 새 경우를 고른다. 고친 부분이 깨지기 쉬운 경우를 고른다.',
    '- retestInput에는 그 경우의 표준 입력 전체를 적고, 문제의 입력 형식과 제한을 반드시 지킨다. retest 문장은 그 입력이 어떤 경우인지 정확히 말한다.',
    '',
    '형식: 잘한 점 하나, 개선 하나(학습자 코드 왼쪽의 줄 번호), 테스트 하나. 모든 문장은 해요체(~해요, ~예요)로 짧게 쓰고 ~습니다는 쓰지 않는다. 전체 정답 코드는 다시 쓰지 않는다.',
    '',
    `문제: ${problem.title}`,
    `설명: ${problem.statement}`,
    `입력: ${problem.input}`,
    `출력: ${problem.output}`,
    config?.focus ? `살펴볼 점: ${config.focus}` : '',
    '',
    '이미 통과한 테스트:',
    testList(results) || '- 모두 통과',
    '',
    '학습자 코드:',
    numbered(code),
  ].join('\n');
}

const KINDS = new Set(['efficiency', 'robustness', 'readability', 'none']);
const sameInput = (a, b) => String(a).trim().replace(/\s+/g, ' ') === String(b).trim().replace(/\s+/g, ' ');

// 모델 답(JSON 문자열)을 화면이 쓰는 모양으로 바꾼다. 형식이 틀리면 null.
export function parseReview(text, source = '', results = []) {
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
  const kind = KINDS.has(data.kind) ? data.kind : null;
  // 이미 통과한 테스트와 같은 입력이면 불러오기 버튼을 주지 않는다.
  let retestInput = typeof data.retestInput === 'string' ? data.retestInput.replace(/\r\n/g, '\n').trim() : '';
  if (retestInput && results.some(r => r.input !== undefined && sameInput(r.input, retestInput))) retestInput = '';
  return { good, kind, fix: { line, text: fixText }, retest, retestInput, code };
}
