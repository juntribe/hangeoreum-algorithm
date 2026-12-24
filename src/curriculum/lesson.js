export const stages = {
  tools: '3. 자료구조',
  sort: '4. 정렬·탐색',
  search: '5. 재귀·완전탐색',
  graph: '6. 그래프·트리',
  dp: '7. DP',
  practice: '8. 실전',
};

export const visited = '#3ecf8e';
export const active = '#2f6fed';
export const blocked = '#637488';
export const accent = '#f08a24';

export function matrix(rows, cols, value) {
  return Array.from({length: rows}, () => Array(cols).fill(value));
}

export function board(rows, colors = [], ids = []) {
  return rows.flatMap((row, r) => [...row].flatMap((value, c) => {
    const x = (c - (row.length - 1) / 2) * 1.35;
    const z = (r - (rows.length - 1) / 2) * 1.35;
    const id = ids[r]?.[c] ?? 'cell-' + r + '-' + c;
    return [
      {id, free:true, x, y:.5, z, sx:1.12, sy:.24, sz:1.12, notile:true, color:colors[r]?.[c] || '#e2ecf7'},
      {id:id + ':label', free:true, tag:String(value === Infinity ? '∞' : value), x, y:1.05, z},
    ];
  }));
}

export function graphItems(values, edges, focus = -1, directed = false) {
  const radius = Math.max(2, values.length * .52);
  const positions = values.map((_, i) => {
    const angle = Math.PI * 2 * i / values.length - Math.PI / 2;
    return [radius * Math.cos(angle), radius * Math.sin(angle)];
  });
  return [
    ...edges.flatMap(([from, to, weight], i) => {
      const start = positions[from], end = positions[to];
      const edge = {id:'edge-' + i, arrow:true, flat:true, directed, from:start, to:end, color:'#8396aa'};
      if (weight == null) return [edge];
      const distance = Math.hypot(start[0]-end[0], start[1]-end[1]);
      const t = end[1] >= start[1] ? .6 : .4;
      return [edge, {
        id:edge.id + ':weight', free:true, tag:String(weight),
        // 떠 있는 숫자는 화면에서 뒤쪽 점에 겹쳐 보이므로 앞쪽(z가 큰) 점으로 조금 당긴다.
        x:start[0]*(1-t)+end[0]*t, z:start[1]*(1-t)+end[1]*t, y:.7+Math.min(.5,distance*.07)/2,
      }];
    }),
    ...values.map((value, i) => ({
      id:'vertex-' + i, node:true, big:true, x:positions[i][0], z:positions[i][1], val:String(value),
      color:i === focus ? active : '#9aa5ae',
    })),
  ];
}

export function gridInput(tokens) {
  const rows = Number(tokens[0]), cols = Number(tokens[1]);
  return {rows, cols, grid:tokens.slice(2, 2 + rows).map(row => [...row])};
}

export function groups(n) {
  const parent = Array.from({length:n}, (_, i) => i);
  const size = Array(n).fill(1);
  function find(value) {
    while (value !== parent[value]) {
      parent[value] = parent[parent[value]];
      value = parent[value];
    }
    return value;
  }
  function join(a, b) {
    let x = find(a), y = find(b);
    if (x === y) return false;
    if (size[x] < size[y]) [x, y] = [y, x];
    parent[y] = x;
    size[x] += size[y];
    return true;
  }
  return {parent, find, join};
}

export function defineLesson(config) {
  const {
    id, title, stage, tags, level = '보통', time, space, statement, input, output, ex,
    approach, decision, hand = decision[0], hints, pseudo, keys, python, java, trace, legend,
  } = config;
  const code = python.trim().split('\n');
  const opts = approach[1].map((text, index) => ({t:text, ok:index === approach[2], why:approach[3]}));
  return {
    id, title, stage:stages[stage], tags, level, time:'1초', mem:'128 MB',
    complexity:{time, space}, statement, input, output, ex, code,
    hint:hints[0], view:{r:14, y:3}, python, java,
    ...(legend ? {legend} : {}),
    think:{
      goal:statement,
      ask:[{q:approach[0], opts}],
      hand,
      hints, pseudo, keys,
    },
    parse: raw => raw.trim().split(/\s+/),
    steps(tokens) {
      const steps = [];
      function record(message, variables, items, marker, pick) {
        const line = marker ? code.findIndex(text => text.includes(marker)) : 0;
        steps.push({line:Math.max(0, line), msg:message, vars:structuredClone(variables), items, pick});
      }
      const answer = String(trace(tokens, record));
      const [question, options, correct, explanation] = decision;
      if (steps.length < 2) throw new Error('Missing walkthrough steps for ' + id);
      steps[1].quiz = {q:question, opts:options, ans:correct, why:explanation};
      if (!steps.some(step => step.pick)) {
        steps[1].pick = {ask:question, acts:options, ans:options[correct], why:explanation};
      }
      const last = steps.at(-1);
      steps.push({
        ...last, line: code.findLastIndex(line => /^\s*print\(/.test(line)), vars:{...last.vars, '결과':answer},
        msg:'계산을 마쳤어요. 출력: ' + answer, out:answer, done:true, quiz:undefined, pick:undefined,
      });
      return steps;
    },
  };
}
