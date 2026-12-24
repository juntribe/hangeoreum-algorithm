// 채점을 통과한 뒤 갈 곳: 목록 순서에서 다음 안 푼 문제와, 방금 쓴 도구를 배우는 화면.
import { complexityHref, csHref, implementationHref, toolHref, whyHref } from '../routes.js';

// 지금 문제 뒤에서 먼저 찾고, 없으면 앞에서 건너뛴 문제를 찾는다. 모두 풀었으면 null.
export function nextProblem(problems, progress, id) {
  const at = problems.findIndex(problem => problem.id === id);
  const order = [...problems.slice(at + 1), ...problems.slice(0, at)];
  return order.find(problem => progress.records[problem.id]?.status !== 'solved') ?? null;
}

const why = (id, name) => ({ href: whyHref(id), label: `${name}, 왜 쓸까?` });
const course = (id, label) => ({ href: implementationHref(id), label });

// 문제 태그 → 배우기 화면. 위에 있을수록 더 좁은 주제라 먼저 고른다.
const LESSONS = [
  [['원형 연결 리스트', '연결 리스트'], why('linked-list', '연결 리스트')],
  [['캐시'], { href: csHref('lru-cache'), label: 'LRU 캐시 살펴보기' }],
  [['최소 신장 트리'], course('minimum-spanning-tree', '최소 신장 트리 구현해 보기')],
  [['유니온 파인드'], why('union-find', '유니온 파인드')],
  [['위상 정렬'], course('topological-sort', '위상 정렬 구현해 보기')],
  [['다익스트라'], course('shortest-path', '다익스트라 구현해 보기')],
  [['우선순위 큐', '힙', '두 힙'], why('heap', '힙')],
  [['스택', '단조 스택'], why('stack', '스택')],
  [['BFS', '그래프', '다중 시작점 BFS', '상태 BFS', 'DFS·BFS', '0-1 BFS', '깊이 탐색', '상태 공간'], why('graph', '그래프')],
  [['최단 경로'], course('shortest-path', '최단 경로 구현해 보기')],
  [['큐', '덱', '단조 덱'], why('queue', '큐·덱')],
  [['해시', '집합', '딕셔너리'], why('hash', '해시 테이블')],
  [['누적 합', '누적 개수'], why('prefix-sum', '누적 합')],
  [['이분 탐색', '매개 변수 탐색', '매개변수 탐색'], course('binary-search', '이분 탐색 구현해 보기')],
  [['투 포인터'], { href: toolHref('two-pointer'), label: '도구 도감에서 투 포인터 보기' }],
  [['백트래킹'], course('backtracking', '백트래킹 구현해 보기')],
  [['동적 계획법', 'DP', '점화식', '타일링', '바이토닉'], course('dynamic-programming', '동적 계획법 구현해 보기')],
  [['그리디'], course('greedy', '그리디 구현해 보기')],
  [['삽입 정렬'], course('insertion-sort', '삽입 정렬 구현해 보기')],
  [['분할 정복', '정렬'], course('merge-sort', '병합 정렬 구현해 보기')],
  [['재귀'], { href: csHref('return-address'), label: '호출 스택으로 재귀 살펴보기' }],
  [['시간 복잡도'], { href: complexityHref(), label: '시간 복잡도 배우기' }],
  [['배열', '2차원 배열'], why('array', '동적 배열')],
];

export const lessonsFor = (problem, count = 2) =>
  LESSONS.filter(([tags]) => tags.some(tag => problem.tags.includes(tag))).slice(0, count).map(([, link]) => link);
