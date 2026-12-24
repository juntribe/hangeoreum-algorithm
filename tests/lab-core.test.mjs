import assert from 'node:assert/strict';
import test from 'node:test';
import { LABS, adjacency, GRAPH_NODES, HASH_SLOTS } from '../src/learning/lab/labs.js';
import { LAB_CORE } from '../src/learning/lab/labCore.js';
import { fullCode, visibleParts } from '../src/learning/implementation/coreCode.js';
import { runJava } from '../src/runtimes/java.js';

const shown = (lines, open) => lines.map(line => visibleParts(line, open).map(part => part.text).join('')).join('\n');
const javaOf = labId => Object.values(LAB_CORE[labId]).map(code => fullCode(code.java)).join('\n');
const run = (members, body) => {
  const result = runJava(`import java.util.*;\npublic class Main {\n${members}\npublic static void main(String[] args) {\n${body}\n}\n}`, '');
  assert.ok(!result.error, JSON.stringify(result.error));
  return result.out.trim().split('\n').map(line => line.trim());
};

test('모든 연산에 두 언어의 핵심 코드가 있고, 예측을 묻는 연산만 답을 가린다', () => {
  for (const lab of LABS) {
    for (const { id, needsValue } of lab.ops) {
      const code = LAB_CORE[lab.id][id];
      const value = { hash: 'kim', bst: 60, graph: id === 'connect' ? 'F-G' : 'A' }[lab.id] ?? 5;
      const asks = Boolean(lab.predict(lab.initial(), id, needsValue ? value : undefined));
      for (const lang of ['java', 'py']) {
        assert.equal(shown(code[lang], []).includes('▢▢▢'), asks, `${lab.id} ${id} ${lang}`);
        assert.equal(shown(code[lang], [1, 2]), fullCode(code[lang]));
        for (const line of fullCode(code[lang]).split('\n')) assert.ok(line.length <= 48, line);
      }
    }
  }
});

// 화면에 보이는 Java 코드를 그대로 실행해, 실험실이 보여 주는 결과와 같은지 본다. 화면에 없는 도우미(grow, swap 등)만 덧붙인다.
const ringHelpers = `
static int[] data = new int[2];
static int front = 0;
static int size = 0;
static void grow() {
    int[] larger = new int[data.length * 2];
    for (int i = 0; i < size; i++) larger[i] = data[(front + i) % data.length];
    data = larger;
    front = 0;
}
`;
const linear = {
  stack: { names: { push: 'push', pop: 'pop', peek: 'peek' }, script: [['push', 5], ['push', 1], ['peek'], ['pop'], ['pop'], ['push', 9], ['pop'], ['pop'], ['pop']] },
  queue: {
    names: { append: 'offerLast', appendleft: 'offerFirst', popleft: 'pollFirst', pop: 'pollLast' },
    script: [['appendleft', 7], ['append', 1], ['popleft'], ['appendleft', 6], ['appendleft', 3], ['pop'], ['pop'], ['popleft'], ['popleft'], ['pop'], ['popleft']],
  },
};
for (const [id, { names, script }] of Object.entries(linear)) {
  test(`${id}: 보이는 Java 코드가 실험실과 같은 값을 꺼낸다`, () => {
    const lab = LABS.find(item => item.id === id);
    let state = [];
    const body = [], expected = [];
    for (const [op, value] of [...lab.initial().map(v => [id === 'stack' ? 'push' : 'append', v]), ...script]) {
      const result = lab.apply(state, op, value);
      assert.ok(!result.error);
      state = result.state;
      if (value !== undefined) body.push(`${names[op]}(${value});`);
      else { body.push(`System.out.println(${names[op]}());`); expected.push(String(result.result)); }
    }
    assert.deepEqual(run(ringHelpers + javaOf(id), body.join('\n')), expected);
  });
}

test('해시: 보이는 Java 코드가 같은 버킷을 쓰고 있음·없음이 실험실과 같다', () => {
  const lab = LABS.find(item => item.id === 'hash');
  let state = { order: [] };
  const body = [], expected = [];
  const script = [...lab.initial().order.map(key => ['add', key]), ['add', 'choi'], ['add', 'kim'], ['has', 'lee'], ['has', 'nope'], ['remove', 'park'], ['remove', 'park'], ['add', '김'], ['has', '김']];
  for (const [op, key] of script) {
    const result = lab.apply(state, op, key);
    state = result.state;
    body.push(`System.out.println(${{ add: 'add', has: 'contains', remove: 'remove' }[op]}("${key}"));`);
    expected.push(String(op === 'has' ? result.result === 'True' : result.result === null));
  }
  body.push('for (int head : heads) { String row = "|"; for (int n = head; n != 0; n = next[n]) row += keys[n] + "|"; System.out.println(row); }');
  const helpers = `
static int[] heads = new int[${HASH_SLOTS}];
static int[] next = new int[20];
static String[] keys = new String[20];
static int used = 0;
static int makeNode(String key) { used++; keys[used] = key; return used; }
`;
  // 세 연산이 저마다 같은 bucketOf를 보여 주므로 하나만 남긴다.
  const [first, ...rest] = Object.values(LAB_CORE.hash).map(code => fullCode(code.java));
  const members = [first, ...rest.map(code => code.replace(/static int bucketOf[\s\S]*?\n}\n/, ''))].join('\n');
  assert.deepEqual(run(helpers + members, body.join('\n')), [...expected, ...lab.slots(state).map(chain => ['', ...chain, ''].join('|').replace(/^\|\|$/, '|') || '|')]);
});

test('그래프: 보이는 Java 코드의 거리와 이웃이 실험실과 같다', () => {
  const lab = LABS.find(item => item.id === 'graph');
  const { edges } = lab.initial();
  const body = [
    'Map<String, List<String>> graph = new HashMap<>();',
    ...GRAPH_NODES.map(node => `graph.put("${node}", new ArrayList<>());`),
    ...[...edges, edges[0]].map(([a, b]) => `connect(graph, "${a}", "${b}");`),
    ...GRAPH_NODES.map(node => `System.out.println(String.join(" ", neighbors(graph, "${node}")));`),
    'Map<String, Integer> dist = bfs(graph, "A");',
    ...GRAPH_NODES.map(node => `System.out.println(dist.getOrDefault("${node}", -1));`),
  ];
  const graph = adjacency(edges);
  const { dist } = lab.apply({ edges }, 'bfs', 'A');
  // 마지막 점 G는 이어진 곳이 없어 빈 줄이다.
  assert.deepEqual(run(javaOf('graph'), body.join('\n')), [...GRAPH_NODES.map(node => graph[node].join(' ')), ...GRAPH_NODES.map(node => String(dist[node] ?? -1))]);
});
