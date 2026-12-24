import { csHref, labHref, raceHref } from '../../routes.js';
import { topicFor } from './topics.js';

// '내 코드 개선 방향 보기'는 모든 문제(Python·Java)에서 보인다. 기본 설정은 문제 태그로 고른 주제(topics.js)에서 오고,
// 아래는 자료구조나 반복 횟수 차이가 뚜렷해서 손으로 다듬은 문제별 설정이다. 여기 있는 값이 주제 값보다 앞선다.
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
  'fast-queries': {
    good: '수 목록이 바뀌지 않는다는 점을 써서 질문에 빠르게 답하는 흐름을 잡았어요.',
    retest: '모든 수가 9이고 전체 구간과 한 칸 구간을 함께 묻는 경우에도 합이 맞는지 확인해 보세요.',
    retestInput: '10 3\n9 9 9 9 9 9 9 9 9 9\n1 10\n10 10\n1 1',
    focus: '질문마다 구간을 다시 더하는지(sum(arr[a-1:b])나 안쪽 for는 질문마다 O(N), 전체 O(N·Q)), 누적 합 배열을 한 번 만들고 P[b] - P[a-1]로 답하는지(O(N+Q)), a-1 경계',
    focusJava: '질문마다 안쪽 for로 구간을 다시 더하는지(전체 O(N·Q)), 누적 합 배열을 한 번 만들고 P[b] - P[a-1]로 답하는지(O(N+Q)), 배열 크기 n+1과 a-1 경계',
    challenge: '도전으로, 누적 합 없이 질문마다 직접 더하면 덧셈이 몇 번(N×Q) 일어나는지 세어 보고, 지금 풀이의 횟수(N+Q)와 비교해 보세요.',
    link: { href: raceHref('range-sums'), label: '구간 합 비교에서 차이 보기' },
  },
  'er-heap': {
    good: '등급이 낮은 환자부터, 같은 등급이면 먼저 온 환자부터 꺼내는 우선순위 흐름을 잡았어요.',
    retest: '환자가 가장 많고 같은 등급(0과 9)이 앞뒤에 섞인 경우에도 먼저 온 환자가 먼저 나오는지 확인해 보세요.',
    retestInput: '12\n9 8 7 6 5 4 3 2 1 0 0 9',
    focus: '진료할 때마다 남은 환자 전체에서 min을 찾거나 다시 정렬하는지(한 번에 O(N), 전체 O(N²)), 힙(heapq)으로 꺼낼 때 O(log N)인지, 같은 등급일 때 번호 순서를 지키는 (등급, 번호) 튜플',
    focusJava: 'ArrayList에서 매번 가장 작은 등급을 찾아 remove하는지(전체 O(N²)), PriorityQueue로 꺼내는지(O(log N)), 같은 등급일 때 번호 순서를 지키는 방법(등급*100+번호처럼 한 정수로 묶기)',
    challenge: '도전으로, 모든 환자가 처음부터 다 와 있다는 점을 써서 (등급, 번호)로 한 번 정렬해 순서를 구하는 방법으로도 풀어 보세요. 진료 중에 새 환자가 오면 왜 힙이 필요한지도 생각해 보세요.',
    link: { href: labHref('heap'), label: '힙 실험에서 차이 보기' },
  },
  'warmer-day': {
    good: '아직 더 따뜻한 날을 못 찾은 날을 모아 두었다가 따뜻한 날이 오면 한꺼번에 답을 채우는 흐름을 잡았어요.',
    retest: '기온이 매일 1도씩 오르는 가장 긴 경우에 마지막 날만 0이 나오는지 확인해 보세요.',
    retestInput: '10\n1 2 3 4 5 6 7 8 9 10',
    focus: '날마다 뒤의 날을 모두 살펴보는 이중 반복(O(N²))인지, 답을 못 찾은 날의 번호를 스택에 쌓아 한 번씩만 넣고 빼는지(O(N)), 같은 기온은 더 따뜻한 날이 아니라는 비교(<)',
    focusJava: '날마다 뒤의 날을 모두 살펴보는 이중 반복(O(N²))인지, 답을 못 찾은 날의 번호를 ArrayDeque(push·pop·peek)에 쌓아 한 번씩만 넣고 빼는지(O(N)), 같은 기온은 더 따뜻한 날이 아니라는 비교(<)',
    challenge: '도전으로, 날마다 뒤를 모두 살펴보는 이중 반복 풀이를 손으로 따라가 비교 횟수를 세어 보세요. 스택 풀이에서는 날마다 한 번 들어가고 한 번 나와서 많아야 2N번이에요.',
    link: { href: raceHref('next-warmer'), label: '더 따뜻한 날 비교에서 차이 보기' },
  },
  'same-group': {
    good: '사람마다 대표를 따라 올라가 같은 대표인지로 그룹을 확인하는 흐름을 잡았어요.',
    retest: '여러 번 합친 뒤 이어진 사람과 이어지지 않은 사람을 각각 확인하는 경우를 확인해 보세요.',
    retestInput: '8 6\n0 1 2\n0 3 4\n0 2 4\n1 1 3\n0 5 6\n1 6 7',
    focus: '합칠 때마다 모든 사람의 그룹 번호를 바꾸는지(합치기 한 번에 O(N)), parent 배열과 find로 대표를 찾는지, find에서 경로 줄이기, 작은 그룹을 큰 그룹 밑에 붙이기',
    focusJava: '합칠 때마다 for로 모든 사람의 그룹 번호를 바꾸는지(합치기 한 번에 O(N)), static parent 배열과 find로 대표를 찾는지, find에서 경로 줄이기, 작은 그룹을 큰 그룹 밑에 붙이기',
    challenge: '도전으로, find의 경로 줄이기 줄(parent[x] = parent[parent[x]])을 빼고 1-2, 2-3, 3-4…처럼 한 줄로 이어 붙이면 find가 몇 번 올라가는지 세어 보세요.',
    link: { href: raceHref('same-group'), label: '같은 그룹 비교에서 차이 보기' },
  },
  stairs: {
    good: '작은 칸의 방법 수로 다음 칸의 방법 수를 만드는 점화식 흐름을 잡았어요.',
    retest: '계단이 1칸뿐인 가장 작은 경우에 1이 나오는지 확인해 보세요.',
    retestInput: '1',
    focus: '같은 칸의 방법 수를 다시 계산하는 재귀(호출 수가 약 2^N)인지, 배열이나 메모로 칸마다 한 번만 계산하는지(N번), dp[0]=1 같은 시작값과 n=1 경계',
    focusJava: '같은 칸의 방법 수를 다시 계산하는 재귀(호출 수가 약 2^N)인지, int 배열이나 static 메모 배열로 칸마다 한 번만 계산하는지(N번), dp[0]=1 같은 시작값과 n=1 경계',
    challenge: '도전으로, 배열 전체 대신 바로 앞 두 칸의 값만 변수 두 개로 들고 가며 같은 답을 구해 보세요.',
    link: { href: csHref('fibonacci'), label: '호출 스택 실험에서 같은 계산 반복 보기' },
  },
};

const GENERIC_RETEST = '입력 제한에서 가장 작은 경우(예: 개수가 1개)와 가장 큰 경우를 직접 만들어 넣고 결과가 맞는지 확인해 보세요.';

// 문제 객체를 받아 그 문제의 설정을 만든다. 문제별 설정이 없어도 주제 설정과 문제의 복잡도로 채운다.
// retestInput이 빈 문자열이면 기본 안내에 '이 입력 불러오기'를 보여 주지 않는다(문제마다 올바른 입력을 자동으로 만들 수 없어서).
export function reviewConfigFor(problem) {
  if (!problem?.id) return null;
  const topic = topicFor(problem);
  const own = REVIEW_PROBLEMS[problem.id] ?? {};
  return {
    topic: topic.key,
    good: topic.good,
    retest: GENERIC_RETEST,
    retestInput: '',
    focus: topic.focus,
    focusJava: topic.focusJava,
    caution: topic.caution || '',
    challenge: topic.challenge,
    link: topic.link ?? null,
    targetTime: problem.complexity?.time ?? '',
    ...own,
  };
}
