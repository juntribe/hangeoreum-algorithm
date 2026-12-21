import { csHref, labHref } from '../../routes.js';

// '내 코드 개선 방향 보기'를 먼저 시험하는 문제 5개(Python·Java).
// good·retest·retestInput은 규칙 검사나 AI를 쓸 수 없을 때 보여 줄 기본 안내이고(retest는 채점에 없는 새 경우), focus는 AI에게 주는 관찰 포인트이고, challenge는 AI가 코드에 없는 것을 말했을 때 대신 보여 줄 도전 문장이고, focusJava가 있으면 Java 코드에는 그것을 준다.
// link는 피드백 아래에 붙이는 3D 실험 링크다. AI가 무엇을 말하든 같은 실험으로 이어 준다.
export const REVIEW_PROBLEMS = {
  'ride-queue': {
    good: '줄 맨 앞에서 꺼내 태우고, 더 타고 싶은 손님을 줄 뒤로 다시 세우는 큐 흐름을 잡았어요.',
    retest: '손님이 가장 많고 한 번에 한 명씩 타서 줄이 가장 길게 도는 경우에도 순서가 맞는지 확인해 보세요.',
    retestInput: '8 1\n3 3 3 3 3 3 3 3',
    focus: '줄 앞에서 꺼내는 연산(list.pop(0) 대신 deque.popleft()), 한 회차에 태울 인원 계산(min), 다시 줄 서는 순서',
    focusJava: '줄 앞에서 꺼내는 연산(ArrayList.remove(0) 대신 ArrayDeque.poll()), 한 회차에 태울 인원 계산(Math.min), 다시 줄 서는 순서',
    challenge: '지금 풀이는 이미 효율적이에요. 도전으로, 한 회차에 탄 손님을 따로 모았다가 다시 줄 세우지 말고 꺼내자마자 남은 횟수를 줄여 바로 줄 뒤로 보내도 같은 답이 나오는지 따라가 보세요.',
    link: { href: labHref('queue'), label: '큐·덱 실험에서 차이 보기' },
  },
  'maze-bfs': {
    good: '가까운 칸부터 차례로 방문하는 BFS 흐름을 잡았어요.',
    retest: '벽이 하나도 없는 가장 큰 6×6 미로에서 10이 나오는지 확인해 보세요.',
    retestInput: '6 6\n......\n......\n......\n......\n......\n......',
    focus: '큐에서 앞을 꺼내는 연산(deque.popleft()), 방문 표시를 넣을 때 하는지 꺼낼 때 하는지, 범위 검사 순서',
    focusJava: '큐에서 앞을 꺼내는 연산(ArrayDeque.poll()), 방문 표시를 넣을 때 하는지 꺼낼 때 하는지, 범위 검사 순서와 charAt 비교',
    challenge: '도전으로, 도착 칸에 처음 닿는 순간 바로 거리를 출력하고 멈추는 방법으로도 풀어 보세요. 끝까지 못 닿았을 때 -1을 출력하는 것도 잊지 마세요.',
    link: { href: labHref('queue'), label: '큐·덱 실험에서 차이 보기' },
  },
  attendance: {
    good: '처음 본 이름과 다시 나온 이름을 구분해 기록하는 흐름을 잡았어요.',
    retest: '같은 이름만 8번 적힌 경우에도 그 이름이 한 번만 나오는지 확인해 보세요.',
    retestInput: '8\nbo\nbo\nbo\nbo\nbo\nbo\nbo\nbo',
    focus: '이미 본 이름 확인을 list의 in 대신 set·dict로 하는지, 출력 순서(두 번째로 나온 순서) 유지',
    focusJava: '이미 본 이름 확인을 ArrayList.contains 대신 HashSet·HashMap으로 하는지, 출력 순서(두 번째로 나온 순서) 유지(LinkedHashSet), 문자열 비교를 ==가 아닌 equals로 하는지',
    challenge: '도전으로, 이름마다 나온 횟수를 세는 dict(Java는 HashMap)를 두고 횟수가 정확히 2가 되는 순간에만 출력 목록에 넣는 방법으로도 풀어 보세요.',
    link: { href: labHref('hash'), label: '해시 실험에서 차이 보기' },
  },
  bracket: {
    good: '여는 괄호를 쌓아 두고 닫는 괄호가 나오면 맨 위와 짝을 맞추는 스택 흐름을 잡았어요.',
    retest: '닫는 괄호 하나만 있는 경우에 오류 없이 NO가 나오는지 확인해 보세요.',
    retestInput: ')',
    focus: '빈 스택에서 꺼내기 전 검사, 짝 비교를 dict로 줄이는지, 끝에 스택이 비었는지 확인',
    focusJava: '빈 스택에서 꺼내기 전 isEmpty 검사, char 비교, 끝에 스택이 비었는지 확인',
    challenge: '도전으로, 닫는 괄호와 여는 괄호의 짝을 dict(Java는 HashMap)에 적어 두고 짝 비교를 한 번의 조회로 줄이는 방법으로도 풀어 보세요.',
    link: { href: labHref('stack'), label: '스택 실험에서 차이 보기' },
  },
  matryoshka: {
    good: '큰 인형 하나를 세고 안쪽 인형 수를 같은 함수로 세는 재귀 흐름을 잡았어요.',
    retest: '깊이가 1이라 인형이 하나뿐인 경우에 1이 나오는지 확인해 보세요.',
    retestInput: '3 1',
    focus: '종료 조건(가장 작은 인형)의 위치, 반환값을 더하는 흐름, 같은 값을 반복 계산하는지',
    focusJava: '종료 조건(가장 작은 인형)의 위치, 반환값을 더하는 흐름, 같은 값을 반복 계산하는지(static 배열 메모)',
    challenge: '도전으로, 깊이가 같으면 안쪽 인형 수도 같다는 점을 써서 깊이별 결과를 배열에 적어 두는 메모로도 풀어 보세요.',
    link: { href: csHref('base-case'), label: '호출 스택 실험에서 종료 조건 보기' },
  },
};

export const reviewConfigFor = problemId => REVIEW_PROBLEMS[problemId] ?? null;
