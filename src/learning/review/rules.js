import { labHref } from '../../routes.js';

// 흔한 Python 패턴은 AI 없이 규칙으로 먼저 잡는다. 빠르고, 공짜이고, 코드를 밖으로 보내지 않는다.
// 결과는 AI 응답과 같은 모양({ fix: { line, text }, code, link })이라 화면이 같은 카드를 쓴다.

const QUEUE_LAB = { href: labHref('queue'), label: '큐·덱 실험에서 차이 보기' };
const HASH_LAB = { href: labHref('hash'), label: '해시 실험에서 차이 보기' };

// 주석과 문자열 안의 글자는 패턴으로 보지 않는다.
function codeOnly(line) {
  return line.replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"/g, '""').replace(/#.*$/, '');
}

const indentOf = line => line.match(/^\s*/)[0].replace(/\t/g, '    ').length;

// i번째 줄이 for/while 반복 안에 있는지: 위로 올라가며 들여쓰기가 더 얕은 반복문 머리를 찾는다.
function insideLoop(lines, i) {
  let indent = indentOf(lines[i]);
  for (let j = i - 1; j >= 0 && indent > 0; j--) {
    if (!lines[j].trim()) continue;
    const d = indentOf(lines[j]);
    if (d < indent) {
      if (/^\s*(for|while)\b/.test(lines[j])) return true;
      indent = d;
    }
  }
  return false;
}

const RULES = [
  {
    id: 'pop-front',
    find(lines) {
      for (let i = 0; i < lines.length; i++) {
        const m = lines[i].match(/\b([A-Za-z_]\w*)\.pop\(\s*0\s*\)/);
        if (m) return { line: i + 1, name: m[1] };
      }
      return null;
    },
    build: ({ line, name }) => ({
      fix: {
        line,
        text: `${line}번째 줄에서 ${name}.pop(0)을 부를 때마다 뒤의 원소가 모두 한 칸씩 앞으로 밀려요. 줄이 길어지는 문제라면 collections.deque로 만들고 ${name}.popleft()로 바꿔 보세요.`,
      },
      code: `from collections import deque\n\n${name} = deque(${name})  # 처음 만들 때 deque로\n...\nfront = ${name}.popleft()  # pop(0) 대신`,
      link: QUEUE_LAB,
    }),
  },
  {
    id: 'insert-front',
    find(lines) {
      for (let i = 0; i < lines.length; i++) {
        const m = lines[i].match(/\b([A-Za-z_]\w*)\.insert\(\s*0\s*,/);
        if (m) return { line: i + 1, name: m[1] };
      }
      return null;
    },
    build: ({ line, name }) => ({
      fix: {
        line,
        text: `${line}번째 줄에서 ${name}.insert(0, ...)을 부를 때마다 모든 원소가 한 칸씩 뒤로 밀려요. 앞에 자주 넣는다면 collections.deque의 ${name}.appendleft(...)로 바꿔 보세요.`,
      },
      code: `from collections import deque\n\n${name} = deque(${name})\n...\n${name}.appendleft(x)  # insert(0, x) 대신`,
      link: QUEUE_LAB,
    }),
  },
  {
    id: 'list-membership',
    find(lines) {
      const lists = new Set();
      for (const line of lines) {
        const m = line.match(/^\s*([A-Za-z_]\w*)\s*=\s*(\[\s*\]|list\(\s*\))\s*$/);
        if (m) lists.add(m[1]);
      }
      if (!lists.size) return null;
      for (let i = 0; i < lines.length; i++) {
        if (/^\s*for\b/.test(lines[i])) continue;
        for (const m of lines[i].matchAll(/(?<!\bfor\s+[\w\s,()]+)\b(?:not\s+)?in\s+([A-Za-z_]\w*)\b(?!\s*[.([])/g)) {
          if (lists.has(m[1]) && insideLoop(lines, i)) return { line: i + 1, name: m[1] };
        }
      }
      return null;
    },
    build: ({ line, name }) => ({
      fix: {
        line,
        text: `${line}번째 줄의 "in ${name}"은 리스트를 처음부터 끝까지 훑어서, 반복 안에서 부르면 이름이 늘수록 느려져요. 이미 본 것을 확인하는 용도라면 ${name} = set()으로 만들고 add()로 넣어 보세요.`,
      },
      code: `${name} = set()\n...\nif x in ${name}:  # set은 바로 찾아요\n    ...\n${name}.add(x)`,
      link: HASH_LAB,
    }),
  },
];

// 첫 번째로 걸린 규칙 하나만 돌려준다(가장 효과가 큰 개선 하나만 보여 준다는 원칙).
export function checkRules(source) {
  const lines = String(source).replace(/\r\n/g, '\n').split('\n').map(codeOnly);
  for (const rule of RULES) {
    const hit = rule.find(lines);
    if (hit) return { rule: rule.id, ...rule.build(hit) };
  }
  return null;
}
