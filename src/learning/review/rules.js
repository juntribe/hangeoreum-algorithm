import { labHref } from '../../routes.js';

// 흔한 Python·Java 패턴은 AI 없이 규칙으로 먼저 잡는다. 빠르고, 공짜이고, 코드를 밖으로 보내지 않는다.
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

/* ---- Java ---- */

// 주석과 문자열·문자 안의 글자를 공백으로 지운다. 길이와 줄바꿈은 그대로 두어 위치로 줄 번호를 셀 수 있게 한다.
function javaCodeOnly(source) {
  return source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, m =>
    m[0] === '"' || m[0] === "'" ? m[0] + ' '.repeat(m.length - 2) + m[0] : m.replace(/[^\n]/g, ' '));
}

// open 위치의 여는 괄호와 짝인 닫는 괄호 위치. 없으면 끝.
function matching(src, open) {
  const pair = { '(': ')', '{': '}' }[src[open]];
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    if (src[i] === src[open]) depth++;
    else if (src[i] === pair && --depth === 0) return i;
  }
  return src.length - 1;
}

const skipSpace = (src, i) => { while (i < src.length && /\s/.test(src[i])) i++; return i; };

// i에서 시작하는 문장 하나의 끝 위치: { } 블록, if/for/while (…) 뒤의 문장, 또는 다음 ;까지.
function statementEnd(src, i) {
  i = skipSpace(src, i);
  if (src[i] === '{') return matching(src, i);
  const head = src.slice(i).match(/^(if|for|while)\s*\(/);
  if (head) {
    const end = statementEnd(src, matching(src, i + head[0].length - 1) + 1);
    const rest = src.slice(end + 1).match(/^\s*else\b/);
    return rest ? statementEnd(src, end + 1 + rest[0].length) : end;
  }
  let depth = 0;
  for (; i < src.length; i++) {
    if (src[i] === '(' || src[i] === '{') depth++;
    else if (src[i] === ')' || src[i] === '}') depth--;
    else if (src[i] === ';' && depth <= 0) return i;
  }
  return src.length - 1;
}

// for/while/do 반복이 차지하는 [시작, 끝] 위치들. 조건식도 매번 다시 계산되므로 반복 안으로 본다.
function javaLoops(src) {
  const ranges = [];
  for (const m of src.matchAll(/\b(for|while)\s*\(/g)) {
    const close = matching(src, m.index + m[0].length - 1);
    const next = skipSpace(src, close + 1);
    ranges.push([m.index, src[next] === ';' ? next : statementEnd(src, next)]);
  }
  for (const m of src.matchAll(/\bdo\s*\{/g)) ranges.push([m.index, matching(src, m.index + m[0].length - 1)]);
  return ranges;
}

const lineAt = (src, offset) => src.slice(0, offset).split('\n').length;
const UNBOX = { Integer: 'int', Long: 'long', Character: 'char', Double: 'double', Boolean: 'boolean' };

// ArrayList·LinkedList·List로 선언한 이름과 원소 자료형, 실제 종류(ArrayList/LinkedList).
function javaLists(src) {
  const lists = new Map();
  for (const m of src.matchAll(/\b(ArrayList|LinkedList|List)\s*<\s*([\w<>[\], ]*?)\s*>\s+([A-Za-z_]\w*)\s*([=;,)])/g)) {
    const made = m[4] === '=' ? src.slice(m.index + m[0].length).match(/^\s*new\s+(ArrayList|LinkedList)\b/) : null;
    const kind = m[1] === 'List' ? made?.[1] ?? 'ArrayList' : m[1];
    lists.set(m[3], { elem: m[2] || 'Integer', kind });
  }
  return lists;
}

// lists 중 accept를 통과한 이름에서 '이름.pattern'이 처음 나오는 곳. inLoop를 주면 반복 안만 본다.
function firstCall(src, lists, pattern, accept = () => true, inLoop = () => true) {
  let best = null;
  for (const [name, info] of lists) {
    if (!accept(info)) continue;
    for (const m of src.matchAll(new RegExp(`(?<![\\w.])${name}\\s*\\.\\s*${pattern}`, 'g'))) {
      if (!inLoop(m.index)) continue;
      if (!best || m.index < best.offset) best = { offset: m.index, name, ...info, method: m[1] };
      break;
    }
  }
  return best;
}

const JAVA_RULES = [
  {
    id: 'java-remove-front',
    find: ({ src, lists }) => firstCall(src, lists, 'remove\\(\\s*0\\s*\\)', info => info.kind === 'ArrayList'),
    build: ({ line, name, elem, src }) => {
      const usesGet = new RegExp(`(?<![\\w.])${name}\\s*\\.\\s*get\\s*\\(`).test(src);
      return {
        fix: {
          line,
          text: `${line}번째 줄에서 ${name}.remove(0)을 부를 때마다 ArrayList는 뒤의 원소를 모두 한 칸씩 앞으로 당겨요. 줄 앞에서 꺼내는 일이 잦다면 ArrayDeque로 만들고 ${name}.poll()로 바꿔 보세요.${usesGet ? ` 단, ArrayDeque에는 get(i)이 없어서 ${name}.get(...)을 쓰는 곳도 함께 바꿔야 해요.` : ''}`,
        },
        code: `import java.util.ArrayDeque;\n\nArrayDeque<${elem}> ${name} = new ArrayDeque<>();  // ArrayList 대신\n...\n${UNBOX[elem] ?? elem} front = ${name}.poll();  // remove(0) 대신`,
        link: QUEUE_LAB,
      };
    },
  },
  {
    id: 'java-add-front',
    find: ({ src, lists }) => firstCall(src, lists, 'add\\(\\s*0\\s*,', info => info.kind === 'ArrayList'),
    build: ({ line, name, elem }) => ({
      fix: {
        line,
        text: `${line}번째 줄에서 ${name}.add(0, ...)을 부를 때마다 ArrayList는 모든 원소를 한 칸씩 뒤로 밀어요. 앞에 자주 넣는다면 ArrayDeque로 만들고 ${name}.addFirst(...)로 바꿔 보세요.`,
      },
      code: `import java.util.ArrayDeque;\n\nArrayDeque<${elem}> ${name} = new ArrayDeque<>();\n...\n${name}.addFirst(x);  // add(0, x) 대신`,
      link: QUEUE_LAB,
    }),
  },
  {
    id: 'java-list-contains',
    find({ src, lists }) {
      const loops = javaLoops(src);
      const inLoop = offset => loops.some(([a, b]) => offset >= a && offset <= b);
      return firstCall(src, lists, '(contains|indexOf)\\s*\\(', undefined, inLoop);
    },
    build: ({ line, name, elem, method }) => ({
      fix: {
        line,
        text: method === 'contains'
          ? `${line}번째 줄의 ${name}.contains(...)는 리스트를 처음부터 끝까지 훑어서, 반복 안에서 부르면 원소가 늘수록 느려져요. 이미 본 것을 확인하는 용도라면 HashSet<${elem}>으로 만들어 contains와 add를 써 보세요. 넣은 순서도 지켜야 하면 LinkedHashSet을 쓰면 돼요.`
          : `${line}번째 줄의 ${name}.indexOf(...)는 리스트를 처음부터 끝까지 훑어서, 반복 안에서 부르면 원소가 늘수록 느려져요. 위치가 필요하다면 HashMap<${elem}, Integer>에 값과 위치를 넣어 두고 get으로 바로 찾아 보세요.`,
      },
      code: method === 'contains'
        ? `import java.util.HashSet;\n\nHashSet<${elem}> ${name} = new HashSet<>();\n...\nif (${name}.contains(x)) {  // HashSet은 바로 찾아요\n    ...\n}\n${name}.add(x);`
        : `import java.util.HashMap;\n\nHashMap<${elem}, Integer> where = new HashMap<>();\n...\nwhere.put(x, i);  // 넣을 때 위치를 기록\nInteger at = where.get(x);  // 없으면 null`,
      link: HASH_LAB,
    }),
  },
];

function checkJava(source) {
  const src = javaCodeOnly(source);
  const lists = javaLists(src);
  if (!lists.size) return null;
  for (const rule of JAVA_RULES) {
    const hit = rule.find({ src, lists });
    if (hit) return { rule: rule.id, ...rule.build({ ...hit, line: lineAt(src, hit.offset), src }) };
  }
  return null;
}

// 첫 번째로 걸린 규칙 하나만 돌려준다(가장 효과가 큰 개선 하나만 보여 준다는 원칙).
export function checkRules(source, lang = 'py') {
  const text = String(source).replace(/\r\n/g, '\n');
  if (lang === 'java') return checkJava(text);
  const lines = text.split('\n').map(codeOnly);
  for (const rule of RULES) {
    const hit = rule.find(lines);
    if (hit) return { rule: rule.id, ...rule.build(hit) };
  }
  return null;
}
