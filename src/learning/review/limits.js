// 문제의 '입력' 설명에 적힌 형식·범위·보장을 코드로 옮긴 것. AI가 "이 입력에서 틀린다"며 내놓은 입력이
// 실제 채점에 나올 수 있는 입력인지 본다. 제한 밖 입력(예: 비용 1~20인데 40)에서 답이 달라도 학습자 코드의 잘못이 아니다.
// 문제를 새로 추가하면 여기에도 같은 id로 한 줄 넣는다(테스트가 빠진 문제를 알려 준다).

class OutOfLimits extends Error {}
const need = ok => { if (!ok) throw new OutOfLimits(); };

// 입력을 줄 단위로 읽는다. 줄 나눔이 다르면 input()으로 읽는 코드가 틀리므로 줄 나눔도 형식으로 본다.
function reader(input) {
  const lines = String(input).replace(/\r\n/g, '\n').replace(/\s+$/, '').split('\n').map(line => line.trim());
  let at = 0;
  const r = {
    left: () => lines.length - at,
    line() { need(at < lines.length); return lines[at++]; },
    // 정규식에 맞는 한 줄
    text(re) { const s = r.line(); need(re.test(s)); return s; },
    // 한 줄에 정수들. ranges는 [최소, 최대] 목록이고 개수도 맞아야 한다.
    row(...ranges) {
      const parts = r.line().split(/\s+/);
      need(parts.length === ranges.length);
      return parts.map((part, i) => {
        need(/^-?\d+$/.test(part));
        const v = Number(part);
        need(v >= ranges[i][0] && v <= ranges[i][1]);
        return v;
      });
    },
    int: (lo, hi) => r.row([lo, hi])[0],
    ints: (n, lo, hi) => r.row(...Array(n).fill([lo, hi])),
    times(n, read) { return Array.from({ length: n }, (_, i) => read(i)); },
  };
  return r;
}

const distinct = list => need(new Set(list).size === list.length);
const ascending = list => need(list.every((v, i) => i === 0 || list[i - 1] <= v));
const sum = list => list.reduce((a, b) => a + b, 0);
// 첫 줄 N, 다음 줄에 정수 N개
const list = (nLo, nHi, lo, hi) => r => r.ints(r.int(nLo, nHi), lo, hi);
const one = (lo, hi) => r => { r.int(lo, hi); };
const line = re => r => { r.text(re); };
// 두 정점과 가중치가 있는 간선 M줄
const edges = (r, n, m, ...weight) => r.times(m, () => r.row([1, n], [1, n], ...weight));
// 글자 격자 R줄
const grid = (r, rows, cols, chars) => r.times(rows, () => r.text(new RegExp(`^[${chars}]{${cols}}$`)));
// root에서 모든 정점에 닿고 간선이 N-1개이면 트리다. directed이면 부모→자식으로만 간다.
function tree(nodes, pairs, root, directed) {
  const seen = new Set([root]);
  for (let grew = true; grew;) {
    grew = false;
    for (const [a, b] of pairs) {
      if (seen.has(a) && !seen.has(b)) { seen.add(b); grew = true; }
      if (!directed && seen.has(b) && !seen.has(a)) { seen.add(a); grew = true; }
    }
  }
  need(seen.size === nodes && pairs.length === nodes - 1);
}
function reaches(n, links, from) {
  const seen = new Set([from]);
  for (const v of seen) for (const [a, b] of links) if (a === v) seen.add(b);
  return seen.size === n;
}
function sudokuSolutions(cells) {
  const at = cells.indexOf(0);
  if (at < 0) return 1;
  const row = at >> 2, col = at & 3;
  let count = 0;
  for (let v = 1; v <= 4; v++) {
    const clash = cells.some((w, i) => w === v && (i >> 2 === row || (i & 3) === col || (i >> 3 === row >> 1 && (i & 3) >> 1 === col >> 1)));
    if (!clash) count += sudokuSolutions(cells.map((w, i) => (i === at ? v : w)));
  }
  return count;
}

export const LIMITS = {
  'add-two': r => { r.row([1, 9], [1, 9]); },
  'apple-split': r => { r.row([1, 20], [1, 5]); },
  receipt: r => { r.times(r.int(1, 5), () => { const [, price, count] = r.text(/^[a-z]+\s+\d+\s+\d+$/).split(/\s+/).map(Number); need(price >= 100 && price <= 9000 && count >= 1 && count <= 5); }); },
  'even-odd-light': list(1, 10, 0, 20),
  'piggy-bank': r => { const [n] = r.row([1, 10], [1, 60]); r.ints(n, 1, 10); },
  'block-pyramid': one(1, 6),
  handshake: one(1, 7),
  'sum-race': one(1, 1e9),
  'pass-check': r => { r.int(1, 1e6); r.times(r.int(1, 4), () => r.text(/^(?:N|NlogN|N\^2|N\^3)$/)); },
  tallest: list(1, 10, 1, 20),
  'reverse-train': list(1, 10, 1, 20),
  'seat-rotate': r => { const n = r.int(1, 4); r.times(n, () => r.ints(n, 1, 99)); },
  palindrome: line(/^[a-z]{1,12}$/),
  caesar: r => { r.text(/^[a-z]{1,10}$/); r.int(0, 25); },
  compress: line(/^[a-z]{1,12}$/),
  'robot-cmd': r => { r.int(2, 6); r.text(/^[UDLR]{1,12}$/); },
  snail: one(1, 5),
  'block-drop': r => { const [h, w] = r.row([1, 5], [1, 5]); grid(r, h, w, '#.'); },
  'plate-stack': r => { r.times(r.int(1, 10), () => r.text(/^(?:push [1-9]|pop)$/)); },
  bracket: line(/^[()[\]]{1,12}$/),
  'warmer-day': list(1, 10, -20, 40),
  'ride-queue': r => { const [n] = r.row([2, 8], [1, 4]); r.ints(n, 1, 3); },
  'circle-out': r => { const [n, k] = r.row([1, 12], [1, 12]); need(k <= n); },
  'sushi-rail': r => { const [n, t] = r.row([2, 10], [1, 99]); const a = r.ints(n, 1, 99); distinct(a); need(a.includes(t)); },
  attendance: r => { r.times(r.int(1, 8), () => r.text(/^[a-z]{1,8}$/)); },
  'fruit-stock': r => {
    const stock = new Map();
    r.times(r.int(1, 8), () => {
      const [kind, name, raw] = r.text(/^(?:in|out)\s+[a-z]+\s+\d+$/).split(/\s+/);
      const count = Number(raw), have = stock.get(name) ?? 0;
      need(count >= 1 && count <= 20 && (kind === 'in' || (stock.has(name) && have >= count)));
      stock.set(name, kind === 'in' ? have + count : have - count);
    });
  },
  anagram: r => { r.times(r.int(1, 8), () => r.text(/^[a-z]{1,8}$/)); },
  'bubble-sort': list(2, 10, 1, 20),
  'insertion-cards': list(2, 8, 1, 15),
  'report-sort': r => {
    distinct(r.times(r.int(1, 8), () => {
      const [name, score] = r.text(/^[a-z]{1,8}\s+\d+$/).split(/\s+/);
      need(Number(score) <= 100);
      return name;
    }));
  },
  updown: r => { const [n, x] = r.row([2, 15], [1, 15]); need(x <= n); },
  'locker-search': r => { const [n] = r.row([1, 12], [1, 99]); ascending(r.ints(n, 1, 99)); },
  'lamp-radius': r => { const [l, n] = r.row([1, 20], [1, 6]); const a = r.ints(n, 0, l); ascending(a); distinct(a); },
  'two-boxes': r => { const [n] = r.row([2, 10], [1, 99]); ascending(r.ints(n, 1, 50)); },
  'visit-window': r => { const [n, k] = r.row([1, 12], [1, 12]); need(k <= n); r.ints(n, 0, 20); },
  'shortest-sum': r => { const [n] = r.row([1, 12], [1, 200]); r.ints(n, 1, 20); },
  'rain-sum': r => { const n = r.int(1, 8); r.ints(n, 0, 9); r.times(r.int(1, 4), () => { const [a, b] = r.ints(2, 1, n); need(a <= b); }); },
  'fast-queries': r => { const [n, q] = r.row([1, 100], [1, 100]); r.ints(n, 1, 9); r.times(q, () => { const [a, b] = r.ints(2, 1, n); need(a <= b); }); },
  'farm-sum': r => {
    const [h, w] = r.row([1, 4], [1, 4]);
    r.times(h, () => r.ints(w, 0, 9));
    r.times(r.int(1, 3), () => { const [r1, c1, r2, c2] = r.row([1, h], [1, w], [1, h], [1, w]); need(r1 <= r2 && c1 <= c2); });
  },
  'course-points': r => { r.times(r.int(1, 12), () => r.ints(2, -20, 20)); },
  'course-membership': r => { r.ints(r.int(1, 12), -30, 30); r.ints(r.int(1, 6), -30, 30); },
  'course-palindrome': r => { r.times(r.int(1, 5), () => r.text(/^[a-z]{1,12}$/)); },
  'course-cave': r => { const [n, h] = r.row([2, 10], [2, 10]); need(n % 2 === 0); r.times(n, () => r.int(1, h)); },
  'course-router': r => { const [n, c] = r.row([2, 8], [2, 8]); need(c <= n); distinct(r.times(n, () => r.int(0, 40))); },
  matryoshka: r => { r.row([1, 3], [1, 4]); },
  hanoi: one(1, 4),
  'folder-size': r => { const n = r.int(1, 10); r.ints(n, 0, 100); tree(n, edges(r, n, n - 1), 1, true); },
  outfit: r => { const [n, k] = r.row([1, 5], [1, 5]); need(k <= n); },
  'lock-code': one(1, 4),
  queens: one(1, 5),
  'coin-change': r => { need(r.int(10, 3000) % 10 === 0); },
  'booth-select': r => { r.times(r.int(1, 6), () => { const [s, e] = r.ints(2, 0, 12); need(s < e); }); },
  'biggest-number': list(1, 6, 1, 999),
  'fuel-stops': r => { const n = r.int(2, 10); r.ints(n - 1, 1, 20); r.ints(n, 1, 20); },
  'min-brackets': r => { need(r.text(/^\d{1,3}(?:[+-]\d{1,3})*$/).length <= 50); },
  'clay-merge': list(1, 10, 1, 50),
  'course-fibonacci': one(0, 12),
  'course-cantor': r => { const n = r.left(); need(n <= 3); r.times(n, () => r.int(0, 3)); },
  'course-password': r => { const [l, c] = r.row([3, 7], [3, 7]); need(l <= c); const a = r.text(/^[a-z](?:\s+[a-z])*$/).split(/\s+/); need(a.length === c); distinct(a); },
  'course-subset': r => { const [n] = r.row([1, 7], [-50, 50]); r.ints(n, -9, 9); },
  'course-treasure': r => { const n = r.int(1, 10); r.ints(n, 0, 30); r.ints(n, 0, 30); },
  'course-baseball': r => { r.times(r.int(1, 5), () => { const [guess, hit, near] = r.text(/^[1-5]{3} [0-3] [0-3]$/).split(' '); distinct([...guess]); need(Number(hit) + Number(near) <= 3); }); },
  'course-lucky': line(/^[a-d]{1,5}$/),
  'course-library': r => { const [n, m] = r.row([1, 8], [1, 8]); need(m <= n && !r.ints(n, -20, 20).includes(0)); },
  'course-chess-paint': r => { const [h, w, k] = r.row([2, 5], [2, 5], [2, 5]); need(k <= Math.min(h, w)); grid(r, h, w, 'BW'); },
  'course-candy': r => { const n = r.int(2, 4); grid(r, n, n, 'A-D'); },
  'course-alphabet-path': r => { const [h, w] = r.row([1, 3], [1, 3]); grid(r, h, w, 'A-F'); },
  'course-sudoku-four': r => {
    const cells = r.times(4, () => r.ints(4, 0, 4)).flat();
    need(cells.filter(v => v === 0).length <= 6);
    // 처음 적힌 숫자끼리 이미 부딪히면 해가 없는 표다.
    cells.forEach((v, i) => { if (v) need(sudokuSolutions([...cells.slice(0, i), 0, ...cells.slice(i + 1)].map((w, j) => (j === i ? 0 : w))) > 0); });
    need(sudokuSolutions(cells) === 1);
  },
  'course-archery': r => { const n = r.int(1, 12); need(sum(r.ints(5, 0, n)) === n); },
  'course-sheep-wolf': r => { const n = r.int(1, 8); need(r.text(/^S(?:\s+[SW])*$/).split(/\s+/).length === n); tree(n, r.times(n - 1, () => r.ints(2, 0, n - 1)), 0, true); },
  'course-vanishing-tiles': r => {
    const [h, w] = r.row([1, 3], [1, 3]);
    const board = grid(r, h, w, '01');
    const [a, b, c, d] = r.row([0, h - 1], [0, w - 1], [0, h - 1], [0, w - 1]);
    need(board[a][b] === '1' && board[c][d] === '1');
  },
  'maze-bfs': r => { const [h, w] = r.row([2, 6], [2, 6]); const g = grid(r, h, w, '.#'); need(g[0][0] === '.' && g[h - 1][w - 1] === '.'); },
  'island-count': r => { const [h, w] = r.row([1, 6], [1, 6]); grid(r, h, w, '01'); },
  'fire-maze': r => { const [h, w] = r.row([1, 6], [1, 6]); need(grid(r, h, w, '#.FJ').join('').split('J').length === 2); },
  'button-bfs': r => { const [m, s, t] = r.row([1, 30], [0, 30], [0, 30]); need(s <= m && t <= m); },
  'er-heap': list(1, 12, 0, 9),
  'org-depth': r => { const n = r.int(1, 10); if (n > 1) tree(n, r.ints(n - 1, 1, n).map((boss, i) => [boss, i + 2]), 1, true); },
  'running-median': list(1, 12, -30, 30),
  'subway-dijkstra': r => { const [n, m, s, t] = r.row([1, 7], [0, 12], [1, 7], [1, 7]); need(s <= n && t <= n); edges(r, n, m, [1, 20]); },
  'delivery-town': r => { const [n, m] = r.row([1, 7], [0, 12], [0, 80]); edges(r, n, m, [1, 20]); },
  'wall-break': r => { const [h, w] = r.row([1, 6], [1, 6]); const g = grid(r, h, w, '01'); need(g[0][0] === '0' && g[h - 1][w - 1] === '0'); },
  'friend-groups': r => { const [n, m] = r.row([1, 8], [0, 12]); edges(r, n, m); },
  'same-group': r => { const [n, m] = r.row([1, 8], [1, 12]); need(r.times(m, () => r.row([0, 1], [1, n], [1, n])).some(([kind]) => kind === 1)); },
  'bridge-cost': r => { const [n, m] = r.row([1, 8], [0, 12]); edges(r, n, m, [1, 30]); },
  'build-order': r => { const [n, m] = r.row([1, 8], [0, 12]); need(edges(r, n, m).every(([a, b]) => a !== b)); },
  'course-queues': r => { const n = r.int(1, 6); r.ints(n, 1, 15); r.ints(n, 1, 15); },
  'course-graph-orders': r => { const [n, m, s] = r.row([1, 7], [0, 12], [1, 7]); need(s <= n); edges(r, n, m); },
  'course-free-jump': r => { const [m, s, t] = r.row([1, 20], [0, 20], [0, 20]); need(s <= m && t <= m); },
  'course-party': r => {
    const [n, m, x] = r.row([2, 6], [2, 12], [1, 6]);
    need(x <= n);
    const roads = edges(r, n, m, [1, 20]);
    // 모든 정점이 행사장으로 갔다가 돌아올 수 있다.
    need(reaches(n, roads, x) && reaches(n, roads.map(([a, b]) => [b, a]), x));
  },
  stairs: one(1, 10),
  'grid-paths': r => { const [h, w] = r.row([1, 7], [1, 7]); const g = grid(r, h, w, '.#'); need(g[0][0] === '.' && g[h - 1][w - 1] === '.'); },
  'snack-bag': r => { const [n] = r.row([1, 8], [1, 15]); r.times(n, () => r.row([1, 15], [1, 30])); },
  'course-rgb': r => { r.times(r.int(2, 8), () => r.ints(3, 1, 30)); },
  'course-lis': list(1, 12, 1, 30),
  'course-lcs': r => { r.times(2, () => r.text(/^[A-Z]{1,6}$/)); },
  'course-kadane': list(1, 12, -30, 30),
  'course-bitonic': list(1, 9, -20, 20),
  'course-tile-three': one(0, 10),
  'park-day': r => { r.times(r.int(1, 8), () => { const [s, e] = r.row([0, 20], [0, 20], [1, 30]); need(s < e); }); },
  'truck-capacity': r => { const [n, t] = r.row([1, 12], [1, 12]); need(t <= n); r.ints(n, 1, 20); },
  'power-restore': r => { const [n, m] = r.row([1, 7], [0, 12]); r.ints(n, 1, 30); edges(r, n, m, [1, 30]); },
  'course-lotto-rank': r => { distinct(r.ints(6, 0, 45).filter(v => v > 0)); distinct(r.ints(6, 1, 45)); },
  'course-base-primes': r => { r.row([1, 63], [2, 9]); },
  'course-parking': r => {
    const [, , , , close] = r.ints(5, 1, 100);
    const [cars, n] = r.row([1, 4], [1, 10]);
    const inside = new Set(), came = new Set();
    let last = 0;
    r.times(n, () => {
      const [time, car, kind] = r.text(/^\d+ \d+ (?:IN|OUT)$/).split(' ');
      const t = Number(time), c = Number(car);
      need(t >= last && t <= close && c >= 1 && c <= cars && (kind === 'IN') !== inside.has(c));
      last = t;
      if (kind === 'IN') { inside.add(c); came.add(c); } else inside.delete(c);
    });
    need(came.size === cars);
  },
  'course-personality': r => { r.times(r.int(1, 8), () => r.text(/^(?:AB|BA|CD|DC|EF|FE|GH|HG) [1-7]$/)); },
  'course-gifts': r => { const [n, m] = r.row([2, 5], [0, 12]); need(edges(r, n, m).every(([a, b]) => a !== b)); },
  'course-card-rounds': r => { const [n, c] = r.row([6, 12], [0, 12]); need((n === 6 || n === 12) && c <= n); distinct(r.ints(n, 1, n)); },
  'window-peak': r => { const [n, k] = r.row([1, 10], [1, 10]); need(k <= n); r.ints(n, -20, 40); },
  'webtoon-cache': r => { const [, n] = r.row([1, 5], [1, 12]); r.ints(n, 1, 99); },
  'mural-tiles': r => { const n = r.int(1, 8); need([1, 2, 4, 8].includes(n)); grid(r, n, n, '01'); },
  'all-lights': one(1, 4),
  'leaf-count': r => { const n = r.int(2, 10); need(r.ints(n - 1, 1, n).every((parent, i) => parent < i + 2)); },
  'one-transfer': r => { const [n] = r.row([1, 8], [1, 100]); r.times(2, () => r.ints(n, 1, 50)); },
  'find-leader': r => {
    const n = r.int(1, 8), next = r.ints(n, 1, n);
    // 누구에게서 출발해도 N번 안에 자기 자신을 가리키는 대장에 닿아야 한다.
    need(next.every((_, i) => { let v = i + 1; for (let k = 0; k < n; k++) v = next[v - 1]; return next[v - 1] === v; }));
    r.ints(r.int(1, 5), 1, n);
  },
  'typo-fix': r => { r.times(2, () => r.text(/^[a-z]{1,7}$/)); },
};

// true: 문제의 형식·범위·보장을 모두 지킨 입력, false: 채점에 나올 수 없는 입력, null: 이 문제의 제한을 모름.
export function withinLimits(problemId, input) {
  const check = LIMITS[problemId];
  if (!check) return null;
  const r = reader(input);
  try {
    check(r);
    return r.left() === 0;
  } catch (error) {
    if (error instanceof OutOfLimits) return false;
    throw error;
  }
}
