import { bfsCore, dfsCore, shortestPathCore, spanningTreeCore, topologicalCore, unionFindCore } from './coreAlgorithms.js';

const show = values => values.length ? values.join(' → ') : '비어 있음';
const quiz = (question, choices, answer, explanation) => ({ question, choices, answer, explanation });

export function unionFindDemo() {
  const parent = [0, 0, 2, 2, 4, 4];
  const sizes = [2, 0, 2, 0, 2, 0];
  const steps = [];
  function record(now, message, focus, question, status) {
    const rows = parent.map((p, i) => [i, p, i === p ? sizes[i] : '—']);
    steps.push({ rows, now, message, focus, quiz: question, status });
  }
  function find(x) {
    if (parent[x] !== x) parent[x] = find(parent[x]);
    return parent[x];
  }
  function unite(x, y) {
    let a = find(x);
    let b = find(y);
    if (a === b) return;
    if (sizes[a] < sizes[b]) [a, b] = [b, a];
    parent[b] = a;
    sizes[a] += sizes[b];
  }

  record(['climb'], '각 원소에서 부모를 따라가면 자기 자신을 가리키는 대표에 도착해요.', 3, undefined, '집합 3개');
  unite(0, 2);
  record(['join'], '크기가 같은 두 집합을 합쳐 2의 부모를 0으로 바꿨어요. 3의 부모는 아직 2예요.', 3,
    quiz('find(3)이 돌려줄 대표는 무엇일까요?', [0, 2, 3], 0, '3에서 2를 거쳐 자기 자신을 가리키는 0에 도착해요.'), '집합 2개');
  const root = find(3);
  record(['climb', 'root'], `0으로 돌아오면서 3의 부모도 ${root}으로 바꿨어요. 다음 find(3)은 한 번에 대표에 닿아요.`, 3, undefined, '경로 압축 완료');
  unite(4, 3);
  record(['swap', 'join'], '대표 4의 집합이 더 작아서 그 대표를 0 아래에 붙였어요.', 4, undefined, '집합 1개');
  return { code: unionFindCore, label: '합치기와 경로 압축', columns: ['원소', '부모', '대표의 집합 크기'], steps };
}

const traversalEdges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [4, 5]];

function adjacency(size, edges, directed = false) {
  const neighbors = Array.from({ length: size }, () => []);
  for (const [from, to] of edges) {
    neighbors[from].push(to);
    if (!directed) neighbors[to].push(from);
  }
  for (const row of neighbors) row.sort((a, b) => a - b);
  return neighbors;
}

export function traversalDemo(breadthFirst) {
  const neighbors = adjacency(6, traversalEdges);
  const visited = new Set([0]);
  const order = [];
  const steps = [];
  function record(now, message, focus, pending, question) {
    const rows = neighbors.map((list, i) => [i, list.join(', '), order.includes(i) ? '방문' : visited.has(i) ? '발견' : '미발견']);
    const status = `${breadthFirst ? '대기열' : '호출 경로'} ${show(pending)} · 방문 순서 ${show(order)}`;
    steps.push({ rows, now, message, focus, status, quiz: question });
  }
  if (breadthFirst) {
    const queue = [0];
    record(['start'], '시작점 0에 방문 표시를 하고 대기열에 넣어요.', 0, queue);
    while (queue.length) {
      const vertex = queue.shift();
      order.push(vertex);
      for (const next of neighbors[vertex]) {
        if (visited.has(next)) continue;
        visited.add(next);
        queue.push(next);
      }
      record(['visit', 'push'], `${vertex}을 방문하고 처음 발견한 이웃을 대기열 뒤에 넣었어요.`, vertex, queue,
        vertex === 0 ? quiz('대기열에서 다음에 꺼낼 정점은 무엇일까요?', [1, 2, 3], 1, '먼저 넣은 1을 먼저 꺼내요.') : null);
    }
  } else {
    const path = [];
    function visit(vertex) {
      visited.add(vertex);
      order.push(vertex);
      path.push(vertex);
      record(['enter'], `${vertex}에 들어왔어요. 아직 방문하지 않은 이웃부터 한 갈래씩 내려가요.`, vertex, path,
        vertex === 1 ? quiz('1에서 아직 방문하지 않은 이웃 중 어디에 먼저 갈까요?', [0, 2, 3], 3, '0은 이미 방문했어요. 1의 미방문 이웃 3과 4 중 3이 먼저예요.') : null);
      for (const next of neighbors[vertex]) if (!visited.has(next)) visit(next);
      path.pop();
      if (path.length) record(['next'], `${vertex}에서 더 방문할 이웃이 없어 ${path.at(-1)}로 돌아가요.`, path.at(-1), path);
    }
    visit(0);
  }
  record(['end'], '시작점에서 도달할 수 있는 정점을 모두 방문했어요.', undefined, []);
  return { code: breadthFirst ? bfsCore : dfsCore, label: breadthFirst ? 'BFS에서 가까운 곳부터 방문' : 'DFS에서 한 갈래씩 방문', columns: ['정점', '이웃', '방문 상태'], steps };
}

export function topologicalDemo(cyclic) {
  const edges = cyclic ? [[0, 1], [1, 2], [2, 1]] : [[0, 2], [1, 2], [1, 3], [2, 4], [3, 4]];
  const size = cyclic ? 3 : 5;
  const outgoing = adjacency(size, edges, true);
  const indegree = Array(size).fill(0);
  for (const [, to] of edges) indegree[to] += 1;
  const queue = indegree.flatMap((degree, i) => degree === 0 ? [i] : []);
  const order = [];
  const steps = [];
  function record(now, message, focus, question) {
    const rows = outgoing.map((list, i) => [i, list.join(', ') || '없음', order.includes(i) ? '완료' : indegree[i]]);
    steps.push({ rows, now, message, focus, quiz: question, status: `대기열 ${show(queue)} · 완료 순서 ${show(order)}` });
  }
  record(['count', 'ready'], '먼저 해야 할 일이 없는 정점, 즉 진입 차수가 0인 정점을 대기열에 넣어요.');
  while (queue.length) {
    const vertex = queue.shift();
    order.push(vertex);
    for (const next of outgoing[vertex]) {
      if (--indegree[next] === 0) queue.push(next);
    }
    record(['take', 'cut'], `${vertex}을 완료하고 이 정점에서 나가는 간선을 제거했어요.`, vertex,
      !cyclic && vertex === 0 ? quiz('0을 완료한 지금, 다음에 꺼낼 정점은 무엇일까요?', [1, 2, 3], 1,
        '2는 아직 1에서 오는 간선이 남아 있어요. 대기열의 1을 먼저 꺼내요.') : null);
  }
  record(['end'], order.length === size ? '모든 일을 선행 조건을 지키며 처리했어요.' : '남은 정점은 서로를 기다려요. 순환이 있어서 모든 일을 처리할 수 없어요.');
  return { code: topologicalCore, label: cyclic ? '순환 때문에 멈추는 경우' : '선행 조건대로 작업 배치', columns: ['정점', '다음 작업', '남은 진입 차수'], steps };
}

const routes = [[0, 1, 7], [0, 2, 2], [2, 1, 2], [1, 3, 3], [2, 3, 9], [3, 4, 1]];

export function shortestPathDemo() {
  const size = 6;
  const dist = Array(size).fill(Infinity);
  const settled = new Set();
  const steps = [];
  dist[0] = 0;
  function record(now, message, focus, question) {
    const rows = dist.map((value, i) => [
      i, routes.filter(([from]) => i === from).map(([, to, weight]) => `${to}(${weight})`).join(', ') || '없음',
      Number.isFinite(value) ? value : '∞', settled.has(i) ? '확정' : '미확정',
    ]);
    steps.push({ rows, now, message, focus, quiz: question, status: `확정 순서 ${show([...settled])}` });
  }
  record(['init'], '출발점 0의 거리만 0으로 두고, 나머지 거리는 아직 모른다고 표시해요.');
  for (;;) {
    let vertex = -1;
    for (let i = 0; i < size; i++) {
      if (!settled.has(i) && Number.isFinite(dist[i]) && (vertex === -1 || dist[i] < dist[vertex])) vertex = i;
    }
    if (vertex === -1) break;
    settled.add(vertex);
    for (const [from, to, weight] of routes) {
      if (from === vertex) dist[to] = Math.min(dist[to], dist[from] + weight);
    }
    record(['choose', 'settle', 'relax'], vertex === 2 ? '2를 거치면 1까지의 거리가 7에서 4로 줄어요.'
      : `${vertex}의 거리를 확정하고 이 정점에서 나가는 간선으로 더 짧게 갈 수 있는지 확인했어요.`, vertex,
    vertex === 0 ? quiz('다음에 거리를 확정할 정점은 무엇일까요?', [1, 2, 3], 2, '미확정 정점 중 현재 거리가 가장 작은 2를 골라요.') : null);
  }
  record(['stop'], '정점 5에 도달할 수 없어요. 나머지 정점의 최단 거리는 모두 확정됐어요.');
  return { code: shortestPathCore, label: '다익스트라 거리 갱신', columns: ['정점', '다음 정점(비용)', '거리', '상태'], steps };
}

const bridges = [[0, 1, 1], [1, 2, 2], [0, 2, 3], [2, 3, 4], [1, 3, 6]];

export function spanningTreeDemo() {
  const groups = [0, 1, 2, 3];
  const states = bridges.map(() => '대기');
  const steps = [];
  let cost = 0;
  let chosen = 0;
  function record(now, message, index, question) {
    const rows = bridges.map(([a, b, weight], i) => [`${a}–${b}`, weight, states[i]]);
    const focus = index === undefined ? undefined : rows[index][0];
    steps.push({ rows, now, message, focus, quiz: question, status: `선택 ${chosen}개 · 비용 합 ${cost}` });
  }
  record(['order'], '비용이 작은 간선부터 확인해요. 양 끝이 같은 집합이면 고르지 않아요.');
  for (const [i, [a, b, costOfEdge]] of bridges.entries()) {
    if (groups[a] === groups[b]) {
      record(['check'], `${a}와 ${b}는 이미 연결되어 있어요.`, i,
        quiz('이 간선 0–2를 추가하면 어떻게 될까요?', ['사이클이 생겨 건너뜀', '새 정점이 연결돼 선택'], '사이클이 생겨 건너뜀',
          '0–1과 1–2가 이미 연결되어 있어 0–2를 추가하면 사이클이 생겨요.'));
      states[i] = '건너뜀';
      continue;
    }
    const old = groups[b];
    const next = groups[a];
    for (let j = 0; j < groups.length; j++) if (groups[j] === old) groups[j] = next;
    states[i] = '선택';
    cost += costOfEdge;
    chosen += 1;
    record(['check', 'pick'], `간선 ${a}–${b}를 골라 두 집합을 합쳤어요.`, i);
    if (chosen === groups.length - 1) break;
  }
  record(['end'], '정점 4개를 간선 3개로 연결했어요. 선택한 비용의 합이 7이에요.');
  return { code: spanningTreeCore, label: '크루스칼로 간선 고르기', columns: ['간선', '비용', '상태'], steps };
}
