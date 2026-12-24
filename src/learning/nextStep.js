// 홈 '다음 할 일': 진행 기록을 보고 지금 할 일 하나만 고른다.
// 처음이에요 = 0단계 → 시간 복잡도 → 도구 체험 7개 → 문제 풀기 순서, 익숙해요 = 바로 문제 풀기.
import { STEP0 } from './step0/problems.js';
import { nextProblemIndex, step0Done } from './step0/progress.js';
import { STARTER_TOOLS, TOOL_GUIDE } from './onboarding.js';
import { toolLabel } from './judgments.js';
import { complexityHref } from '../routes.js';
import { nextComplexityTab } from './complexity/complexityProgress.js';

// 지도 칸 번호: 0 생각 기초, 1 시간 복잡도, 2 도구 만나기, 3 문제 풀기, 4 빠른 판단 연습 (배우기 메뉴의 번호와 같다)
export function nextStep({ level, step0Solved, complexity, learned, problems, progress }) {
  if (!level) return null;
  if (level === 'beginner') {
    if (!step0Done(step0Solved)) {
      const next = STEP0[nextProblemIndex(step0Solved, level)];
      return {
        stop: 0, href: '#/learn/step0',
        title: step0Solved.length ? `0단계 이어서: ${next.title}` : '0단계 생각 기초 시작하기',
        about: '코드 없이 순서와 값을 생각해 봐요. 맞히면 비트가 내 답대로 움직여요.',
      };
    }
    // 이미 도구를 익히기 시작한 사람은 되돌려 보내지 않는다.
    const tab = learned.length ? null : nextComplexityTab(complexity);
    if (tab) {
      return {
        stop: 1, href: complexityHref(tab.id),
        title: complexity.length ? `시간 복잡도 이어서: ${tab.label}` : '시간 복잡도 시작하기',
        about: '코드가 몇 걸음 일하는지 세어 봐요. 도구를 왜 꺼내는지 알게 돼요.',
      };
    }
    const tool = STARTER_TOOLS.find(item => !learned.includes(item.tool));
    if (tool) {
      return {
        stop: 2, tryId: tool.problemId,
        title: `도구 '${toolLabel(tool.tool)}' 3D로 체험하기`,
        about: `${TOOL_GUIDE[tool.tool].plain} 체험한 뒤 확인 문제를 맞히면 익힘으로 표시돼요.`,
      };
    }
  }
  const status = id => progress.records[id]?.status ?? 'untouched';
  const recent = problems.find(item => item.id === progress.lastId);
  if (recent && status(recent.id) !== 'solved') {
    return { stop: 3, resume: true, problemId: recent.id, title: '이어서 풀기', about: '마지막으로 풀던 문제로 돌아가요.' };
  }
  const fresh = problems.find(item => status(item.id) !== 'solved');
  if (fresh) return { stop: 3, problemId: fresh.id, title: '다음 문제 풀기', about: `${fresh.stage} 단계의 아직 안 푼 문제예요.` };
  return { stop: 4, href: '#/drill', title: '빠른 판단 연습', about: '모든 문제를 통과했어요. 문제를 보고 도구를 빨리 고르는 연습을 해요.' };
}

export const solvedCount = (problems, progress) =>
  problems.filter(item => progress.records[item.id]?.status === 'solved').length;
