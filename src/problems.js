import { remainingLessons } from './curriculum/index.js';

const C = {a:'#2f6fed', b:'#f08a24', base:'#9aa5ae', cmp:'#2f6fed', swap:'#f08a24', done:'#00a862'};

/* ---------- 문제 데이터 ---------- */
const P = [
{
  id:'add-two', complexity:{time:'O(1)', space:'O(1)'}, stage:'1. 워밍업', title:'두 수 더하기', tags:['구현','사칙연산','입문'], time:'1초', mem:'128 MB', level:'쉬움',
  legend:{'#2f6fed':'A만큼 쌓은 블록', '#f08a24':'B만큼 쌓은 블록'},
  statement:'두 개의 양의 정수 A와 B가 주어진다. 두 수를 더한 값을 출력하는 프로그램을 작성하라.',
  input:'한 줄에 A와 B가 공백 하나를 사이에 두고 주어진다. (1 ≤ A, B ≤ 9)',
  output:'A와 B의 합을 한 줄에 출력한다.',
  ex:[['3 4','7'],['8 5','13']],
  hint:'입력 한 줄을 공백으로 나눈 뒤, 각각을 정수로 바꾸는 것이 핵심이다. 문자열 "3"과 "4"를 그대로 이으면 "34"가 된다.',
  code:['a, b = map(int, input().split())','print(a + b)'],
  view:{r:13, y:2.5},
  parse(t){
    const w = t.trim().split(/\s+/);
    if (w.length !== 2) return 'A와 B 두 수를 공백으로 구분해 입력하세요.';
    const [a,b] = w.map(Number);
    if (![a,b].every(v => Number.isInteger(v) && v >= 1 && v <= 9)) return '시각화를 위해 A와 B는 1부터 9까지의 정수만 받습니다.';
    return {a,b,raw:w};
  },
  steps({a,b,raw}){
    const col = (n, pre, color, x, base=0) => Array.from({length:n}, (_,i) => ({id:pre+i, x, y:base+i*1.05+.5, h:1, w:1, color}));
    const S = [];
    const sum = [...new Set([a+b, a*b, Number(raw[0]+raw[1])])].sort((x,y) => x-y);
    S.push({line:0, msg:`입력 한 줄 "${raw.join(' ')}"을 공백 기준으로 자르면 문자열 두 개 "${raw[0]}", "${raw[1]}"이 됩니다.`,
      vars:{'input()':`"${raw.join(' ')}"`, 'split()':`["${raw[0]}", "${raw[1]}"]`},
      items:[{id:'t1', tag:`"${raw[0]}"`, x:-2, y:1.5},{id:'t2', tag:`"${raw[1]}"`, x:2, y:1.5}]});
    S.push({line:0, msg:`map(int, …)로 정수로 바꿉니다. A = ${a}개의 파란 블록, B = ${b}개의 주황 블록으로 표현했습니다.`,
      pick:{ask:`잘라 낸 "${raw[0]}"과 "${raw[1]}"은 아직 글자예요. 더하기 전에 무엇을 해야 할까요?`, acts:['글자 그대로 더한다','정수로 바꾼다'], ans:'정수로 바꾼다',
        miss:() => `글자끼리 더하면 "${raw[0]}${raw[1]}"처럼 이어 붙여져요.`, why:'숫자처럼 보여도 input()으로 읽은 값은 문자열이에요. int로 바꿔야 더할 수 있어요.'},
      quiz:{q:`정수로 바꾸지 않고 문자열끼리 "${raw[0]}" + "${raw[1]}"처럼 계산하면 결과는 무엇일까요?`,
        opts:[String(a+b), `"${raw[0]}${raw[1]}"`, '오류가 난다'], ans:1,
        why:`파이썬에서 문자열끼리 +를 하면 이어 붙이기가 되어 "${raw[0]}${raw[1]}"이 됩니다. 그래서 map(int, …)로 정수로 바꾸는 단계가 꼭 필요합니다.`},
      vars:{'split()':`["${raw[0]}", "${raw[1]}"]`, a, b},
      items:[...col(a,'a',C.a,-3), ...col(b,'b',C.b,0), {id:'la', tag:'A = '+a, x:-3, y:a*1.05+1}, {id:'lb', tag:'B = '+b, x:0, y:b*1.05+1}]});
    S.push({line:1, msg:`a + b를 계산합니다. 먼저 A의 블록 ${a}개를 결과 칸으로 옮깁니다.`, vars:{a, b, 'a + b':'계산 중'},
      pick:{ask:'더하기는 두 묶음을 하나로 합치는 일이에요. 먼저 결과 칸으로 옮길 A(파란) 블록을 하나 눌러 보세요.', ids:[...Array(a).keys()].map(i => 'a'+i).concat([...Array(b).keys()].map(i => 'b'+i)),
        ans:[...Array(a).keys()].map(i => 'a'+i), names:id => (id[0] === 'a' ? 'A 블록 ' : 'B 블록 ') + (+id.slice(1) + 1), miss:() => '그건 B(주황) 블록이에요. A부터 옮겨 볼게요.', why:'파란 블록이 A예요.'},
      items:[...col(a,'a',C.a,3), ...col(b,'b',C.b,0), {id:'lb', tag:'B = '+b, x:0, y:b*1.05+1}]});
    S.push({line:1, msg:`그 위에 B의 블록 ${b}개를 쌓습니다. 더하기는 "두 묶음을 하나로 합치기"입니다.`, vars:{a, b, 'a + b':'계산 중'},
      items:[...col(a,'a',C.a,3), ...col(b,'b',C.b,3,a*1.05)]});
    S.push({line:1, msg:`블록은 모두 ${a+b}개. print가 ${a+b}을 출력하고 프로그램이 끝납니다.`, out:String(a+b), done:true, vars:{a, b, 'a + b':a+b},
      quiz:{q:'쌓인 블록은 모두 몇 개일까요? 출력될 값을 골라 보세요.', opts:sum.map(String), ans:sum.indexOf(a+b),
        why:`파란 블록 ${a}개와 주황 블록 ${b}개를 합치면 ${a+b}개입니다.`},
      items:[...col(a,'a',C.a,3), ...col(b,'b',C.b,3,a*1.05), {id:'res', tag:String(a+b), x:3, y:(a+b)*1.05+1, big:true}]});
    return S;
  }
},
{
  id:'bubble-sort', complexity:{time:'O(N²)', space:'O(N)'}, stage:'4. 정렬·탐색', title:'키 순서로 줄 세우기', tags:['정렬','버블 정렬','구현'], time:'1초', mem:'128 MB', level:'쉬움',
  statement:'학생 N명이 한 줄로 서 있다. 이웃한 두 학생의 자리만 바꿀 수 있을 때, 키가 작은 학생부터 큰 학생 순서로 줄을 다시 세운 결과를 출력하라.',
  input:'첫째 줄에 학생 수 N이 주어진다. (2 ≤ N ≤ 10) 둘째 줄에 앞에서부터 각 학생의 키 N개가 공백으로 구분되어 주어진다. 키는 1 이상 20 이하의 정수이다.',
  output:'오름차순으로 정렬한 키를 한 줄에 공백으로 구분해 출력한다.',
  ex:[['5\n5 1 4 2 8','1 2 4 5 8'],['6\n9 7 7 3 12 1','1 3 7 7 9 12']],
  hint:'한 회차 동안 이웃한 두 값을 비교해 큰 값을 뒤로 보내면, 그 회차가 끝날 때 남은 값 중 가장 큰 값이 맨 뒤에 자리 잡는다.',
  code:['n = int(input())','arr = list(map(int, input().split()))','for i in range(n - 1):','    for j in range(n - 1 - i):','        if arr[j] > arr[j + 1]:','            arr[j], arr[j + 1] = arr[j + 1], arr[j]','print(*arr)'],
  view:{r:17, y:3},
  parse(t){
    const L = t.trim().split(/\n+/);
    if (L.length < 2) return '첫째 줄에 N, 둘째 줄에 키 N개를 입력하세요.';
    const n = Number(L[0].trim()), v = L[1].trim().split(/\s+/).map(Number);
    if (!Number.isInteger(n) || n < 2 || n > 10) return 'N은 2 이상 10 이하로 입력하세요.';
    if (v.length !== n) return `키를 정확히 ${n}개 입력하세요. (지금 ${v.length}개)`;
    if (!v.every(x => Number.isInteger(x) && x >= 1 && x <= 20)) return '키는 1 이상 20 이하의 정수여야 합니다.';
    return {n, v};
  },
  steps({n, v}){
    const arr = v.map((x,i) => ({x, id:'s'+i}));
    const S = []; let cmp = 0, sw = 0, ci = null, cj = null; const done = new Set();
    const snap = (line, msg, mark={}, extra={}) => {
      const vars = {n, i:ci ?? '–', j:cj ?? '–', arr:'[' + arr.map(e => e.x).join(', ') + ']'};
      if (cj != null) vars['arr[j], arr[j+1]'] = `${arr[cj].x}, ${arr[cj+1].x}`;
      const items = arr.map((e,p) => ({id:e.id, x:(p-(n-1)/2)*1.4, y:0, h:.4+e.x*.32, w:1, bar:true, val:e.x,
        color: done.has(p) ? C.done : mark[p] || C.base}));
      if (extra.j != null) items.push({id:'ptr', tag:'j', x:(extra.j-(n-1)/2)*1.4, y:-.9});
      if (extra.j != null) items.push({id:'ptr2', tag:'j+1', x:(extra.j+1-(n-1)/2)*1.4, y:-.9});
      S.push({line, msg, items, vars, quiz:extra.quiz, pick:extra.pick, stats:{비교:cmp, 교환:sw}, out:extra.out, done:extra.out != null});
    };
    let lastKeep = null;
    snap(1, `학생 ${n}명의 키 [${v.join(', ')}]를 읽었습니다. 막대 높이가 키입니다.`);
    for (let i = 0; i < n-1; i++) {
      ci = i; cj = null;
      const restMax = Math.max(...arr.slice(0, n-i).map(e => e.x));
      const pickBig = i <= 1 && n - i > 2 ? {ask:`${i+1}회차를 시작해요. 이번 회차가 끝나면 맨 뒤(${n-1-i}번 자리)로 갈 학생을 미리 눌러 보세요.`,
        ids:arr.slice(0, n-i).map(e => e.id), ans:arr.slice(0, n-i).filter(e => e.x === restMax).map(e => e.id),
        why:`큰 값은 비교할 때마다 뒤로 밀려나요. 남은 학생 중 가장 큰 ${restMax}이(가) 맨 뒤에 도착해요.`, miss:() => '더 키가 큰 학생이 있어요. 큰 값이 계속 뒤로 밀려난다는 걸 떠올려 보세요.'} : null;
      snap(2, `${i+1}회차를 시작합니다. 앞에서부터 이웃한 두 명씩 비교합니다.`, {}, {pick:[lastKeep, pickBig].filter(Boolean)});
      lastKeep = null;
      for (let j = 0; j < n-1-i; j++) {
        cmp++; cj = j;
        const a = arr[j].x, b = arr[j+1].x;
        const quiz = i === 0 ? {q:`arr[${j}] = ${a}, arr[${j+1}] = ${b}. 두 학생의 자리를 바꿀까요?`,
          opts:['바꾼다','그대로 둔다'], ans:a > b ? 0 : 1,
          why:a > b ? `${a} > ${b} 이므로 큰 값이 뒤로 가야 합니다.` : `${a} ≤ ${b} 이므로 이미 순서가 맞습니다. 같은 값은 바꾸지 않습니다.`} : null;
        const pc = i === 0 ? {ask:`이웃한 두 학생을 비교할 차례예요. 지금 비교할 두 학생을 눌러 보세요.`, ids:arr.map(e => e.id), ans:[arr[j].id, arr[j+1].id], all:true,
          why:`버블 정렬은 바로 옆 두 명(${j}번, ${j+1}번 자리)만 비교해요.`, miss:() => '바로 옆에 붙은 두 명, 지난번 비교한 곳에서 한 칸 뒤를 골라요.'} : null;
        const dec = keep => i <= 1 ? {ask:`${a}와(과) ${b}를 비교했어요. 어떻게 할까요?`, acts:['자리를 바꾼다','그대로 둔다'], ans: keep ? '그대로 둔다' : '자리를 바꾼다',
          why: keep ? `${a} ≤ ${b}라 이미 작은 쪽이 앞에 있어요.` : `${a} > ${b}라 큰 값이 뒤로 가야 해요.`} : null;
        const pre = [lastKeep, pc].filter(Boolean); lastKeep = null;
        if (a > b) {
          snap(4, `arr[${j}] = ${a}, arr[${j+1}] = ${b}. ${a} > ${b} 이므로 자리를 바꿔야 합니다.`, {[j]:C.cmp,[j+1]:C.cmp}, {j, quiz, pick:pre});
          [arr[j], arr[j+1]] = [arr[j+1], arr[j]]; sw++;
          snap(5, `두 학생의 자리를 바꿨습니다. 큰 값 ${a}이 한 칸 뒤로 이동했습니다.`, {[j]:C.swap,[j+1]:C.swap}, {j, pick:dec(false)});
        } else {
          snap(4, `arr[${j}] = ${a}, arr[${j+1}] = ${b}. ${a} ≤ ${b} 이므로 그대로 둡니다.`, {[j]:C.cmp,[j+1]:C.cmp}, {j, quiz, pick:pre});
          lastKeep = dec(true);
        }
      }
      const rest = [...new Set(arr.slice(0, n-i).map(e => e.x))].sort((x,y) => y-x);
      const top = rest.slice(0, 4).sort((x,y) => x-y);
      const endQuiz = rest.length > 1 ? {q:`${i+1}회차가 끝나면 맨 뒤 ${n-1-i}번 자리에 확정되는 값은 무엇일까요?`,
        opts:top.map(String), ans:top.indexOf(rest[0]),
        why:`한 회차 동안 큰 값은 비교할 때마다 계속 뒤로 밀려나므로, 남은 값 중 가장 큰 ${rest[0]}이 맨 뒤에 도착합니다.`} : null;
      done.add(n-1-i); cj = null;
      snap(3, `${i+1}회차 끝. 남은 값 중 가장 큰 ${arr[n-1-i].x}이 맨 뒤(${n-1-i}번 자리)에 확정되었습니다.`, {}, {quiz:endQuiz, pick:[lastKeep].filter(Boolean)});
      lastKeep = null;
    }
    done.add(0); ci = null;
    snap(6, `정렬 완료! 비교 ${cmp}번, 교환 ${sw}번이 필요했습니다.`, {}, {out:arr.map(e=>e.x).join(' ')});
    return S;
  }
},
{
  id:'bracket', complexity:{time:'O(N)', space:'O(N)'}, stage:'3. 자료구조', title:'괄호 짝 맞추기', tags:['스택','문자열'], time:'1초', mem:'128 MB', level:'보통',
  legend:{'#2f6fed':'지금 읽는 글자 · 스택의 (', '#f08a24':'스택의 [ · 짝을 맞춰 보는 맨 위', '#00a862':'짝이 맞아 꺼낸 괄호', '#d5dbe0':'이미 읽은 글자'},
  statement:'소괄호 ( )와 대괄호 [ ]로만 이루어진 문자열이 주어진다. 모든 여는 괄호가 같은 종류의 닫는 괄호와 올바른 순서로 짝을 이루면 "올바른 괄호"라고 한다. 예를 들어 ([]())는 올바르지만, ([)]와 (()는 올바르지 않다. 주어진 문자열이 올바른 괄호인지 판별하라.',
  input:'한 줄에 괄호 문자열이 주어진다. 길이는 1 이상 12 이하이며 ( ) [ ] 네 문자만 쓰인다.',
  output:'올바른 괄호이면 YES, 아니면 NO를 출력한다.',
  ex:[['([]())','YES'],['([)]','NO'],['(()','NO']],
  hint:'여는 괄호는 스택에 쌓고, 닫는 괄호가 나오면 스택 맨 위를 꺼내 종류가 맞는지 본다. 스택이 비어 있는데 닫는 괄호가 나오거나, 끝났는데 스택에 괄호가 남아 있어도 올바르지 않다.',
  code:["s = input().strip()","stack = []","ok = True","for ch in s:","    if ch == '(' or ch == '[':","        stack.append(ch)","    elif not stack:","        ok = False","        break","    else:","        top = stack.pop()","        if (ch == ')' and top != '(') or (ch == ']' and top != '['):","            ok = False","            break","if stack:","    ok = False","print('YES' if ok else 'NO')"],
  view:{r:14, y:2.5},
  parse(t){
    const s = t.trim();
    if (!s.length || s.length > 12) return '괄호 문자열은 1자 이상 12자 이하로 입력하세요.';
    if (!/^[()[\]]+$/.test(s)) return '( ) [ ] 네 가지 문자만 쓸 수 있어요.';
    return {s};
  },
  steps({s}){
    const n = s.length, X = i => (i - (n-1)/2) * 1.15, SX = X(n-1) + 2.6;
    const RED = '#e5484d', S = [], st = [];
    let ok = true, ci = null, firstClose = true, hot = null, popped = null;
    const showStack = () => '[' + st.map(o => `'${o.c}'`).join(', ') + ']';
    const snap = (line, msg, extra = {}) => {
      const items = [...s].map((c, i) => ({id:'f'+i, x:X(i), y:0, h:.6, w:1, bar:true, val:c, color: i === ci ? C.cmp : ci != null && i < ci ? '#d5dbe0' : C.base}));
      if (ci != null) items.push({id:'ptr', tag:'ch', x:X(ci), y:-.8});
      st.forEach((o, k) => { items.push({id:o.id, x:SX, y:k*1.05 + .5, color: hot === k ? (extra.bad ? RED : C.swap) : o.c === '(' ? C.a : C.b}); items.push({id:o.id + 't', tag:o.c, x:SX + .95, y:k*1.05 + .5}); });
      if (popped) items.push({id:popped.id, x:SX + 1.3, y:.5, color: extra.bad ? RED : C.done});
      items.push({id:'stk', tag: st.length ? '스택 맨 위: ' + st[st.length-1].c : '스택: 비어 있음', x:SX, y:st.length*1.05 + 1.2});
      if (extra.out) items.push({id:'res', tag:extra.out, x:0, y:4.2, big:true});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out:extra.out, done:!!extra.out,
        vars:{s, ch: ci != null ? s[ci] : '–', stack:showStack(), ok:ok ? 'True' : 'False'}, stats:{'넣기':pushN, '꺼내기':popN}});
    };
    let pushN = 0, popN = 0;
    snap(1, `문자열 "${s}"를 읽었습니다. 왼쪽 발판 하나하나가 글자이고, 오른쪽에 빈 스택을 준비했습니다. 파란 블록은 (, 주황 블록은 [ 입니다.`);
    for (let i = 0; i < n; i++) {
      ci = i; popped = null; hot = null;
      const c = s[i];
      if (c === '(' || c === '[') {
        const pk = pushN < 2 ? {ask:`${i+1}번째 글자는 여는 괄호 '${c}'예요. 어떻게 할까요?`, acts:['스택에 쌓는다','스택에서 꺼낸다','무시한다'], ans:'스택에 쌓는다',
          why:'여는 괄호는 나중에 짝이 올 때까지 기다려야 해서 스택에 쌓아 둬요.'} : null;
        st.push({c, id:'b'+i}); pushN++;
        snap(5, `${i+1}번째 글자 '${c}'는 여는 괄호라서 스택 맨 위에 쌓습니다.`, {pick:pk});
        continue;
      }
      if (!st.length) {
        ok = false;
        snap(7, `닫는 괄호 '${c}'가 나왔는데 스택이 비어 있습니다. 짝이 될 여는 괄호가 없으니 올바르지 않습니다.`, {bad:true,
          pick:{ask:`닫는 괄호 '${c}'가 나왔는데 스택이 비어 있어요. 어떻게 될까요?`, acts:['짝이 없어 올바르지 않다','그냥 넘어간다'], ans:'짝이 없어 올바르지 않다', why:'닫을 상대가 없는 닫는 괄호는 짝이 맞을 수 없어요.'}});
        break;
      }
      const want = c === ')' ? '(' : '[', top = st[st.length-1];
      hot = st.length - 1;
      const quiz = firstClose ? {q:`닫는 괄호 '${c}'가 나왔습니다. 스택 맨 위는 '${top.c}'입니다. 두 괄호는 짝이 맞을까요?`,
        opts:['짝이 맞는다','짝이 안 맞는다'], ans: top.c === want ? 0 : 1,
        why: top.c === want ? `'${c}'의 짝은 '${want}'이고, 맨 위도 '${want}'이므로 짝이 맞습니다.` : `'${c}'의 짝은 '${want}'인데 맨 위는 '${top.c}'입니다. 가장 최근에 연 괄호부터 닫아야 해서 올바르지 않습니다.`} : null;
      firstClose = false;
      snap(10, `닫는 괄호 '${c}'. 스택 맨 위 '${top.c}'를 꺼내 비교합니다.`, {quiz,
        pick:{ask:`닫는 괄호 '${c}'가 나왔어요. 짝을 확인하려면 스택의 어느 블록을 꺼내야 할까요? 눌러 보세요.`, ids:st.map(o => o.id), ans:top.id,
          names:(z => id => { const k = z.findIndex(o => o.id === id); return `${k+1}층 '${z[k].c}'`; })(st.map(o => ({...o}))), map:id => id.replace(/t$/, ''), extra:st.map(o => o.id + 't'),
          why:'스택은 마지막에 넣은 것을 먼저 꺼내요. 가장 최근에 연 괄호가 가장 먼저 닫혀야 하니까요.', miss:() => '스택은 맨 위(가장 최근에 넣은 것)만 꺼낼 수 있어요.'}});
      st.pop(); popN++; hot = null; popped = top;
      if (top.c !== want) {
        ok = false;
        snap(12, `'${c}'의 짝은 '${want}'인데 꺼낸 괄호는 '${top.c}'입니다. 짝이 맞지 않으니 올바르지 않습니다.`, {bad:true,
          pick:{ask:`꺼낸 '${top.c}'와 닫는 괄호 '${c}'는 짝일까요?`, acts:['짝이 맞다','짝이 안 맞다'], ans:'짝이 안 맞다', why:`'${c}'의 짝은 '${want}'예요.`}});
        break;
      }
      snap(11, `'${top.c}'와 '${c}'는 짝이 맞습니다. 두 괄호가 함께 사라집니다.`, {pick:popN <= 2 ? {ask:`꺼낸 '${top.c}'와 닫는 괄호 '${c}'는 짝일까요?`, acts:['짝이 맞다','짝이 안 맞다'], ans:'짝이 맞다', why:`'${c}'의 짝은 '${want}'예요.`} : null});
      popped = null;
    }
    popped = null; hot = null;
    if (ok && st.length) {
      ok = false;
      snap(15, `문자열을 끝까지 읽었는데 스택에 여는 괄호 ${st.length}개가 남았습니다. 닫히지 않은 괄호가 있으니 올바르지 않습니다.`,
        {quiz:{q:'문자열을 다 읽었는데 스택에 괄호가 남아 있습니다. 결과는 무엇일까요?', opts:['YES','NO'], ans:1, why:'남은 괄호는 끝내 닫히지 않았다는 뜻이라 올바르지 않습니다.'}});
    }
    ci = null;
    const r = ok ? 'YES' : 'NO';
    snap(16, ok ? '모든 괄호가 짝을 찾아 스택이 비었습니다. YES를 출력합니다.' : 'NO를 출력합니다.',
      {out:r, pick:{ask:'끝까지 왔어요. 무엇을 출력할까요?', acts:['YES','NO'], ans:r, why: ok ? '모든 닫는 괄호가 짝을 찾았고 스택도 비었어요.' : '짝이 안 맞은 순간이 있었거나, 닫히지 않은 괄호가 남았어요.'}, quiz:{q:'출력은 무엇일까요?', opts:['YES','NO'], ans:ok ? 0 : 1, why: ok ? '모든 닫는 괄호가 맨 위 괄호와 짝이 맞았고, 마지막에 스택이 비었습니다.' : '짝이 맞지 않는 순간이 있었거나 괄호가 남았습니다.'}});
    return S;
  }
},
{
  id:'ride-queue', complexity:{time:'O(S)', space:'O(N)'}, stage:'3. 자료구조', title:'놀이기구 대기줄', tags:['큐','덱','시뮬레이션'], time:'1초', mem:'128 MB', level:'쉬움',
  legend:{'#2f6fed':'다시 줄 서는 사람', '#f08a24':'지금 타는 사람', '#ffd66b':'놀이기구'},
  statement:'손님 N명이 1번부터 N번까지 차례로 놀이기구 앞에 줄을 섰다. 놀이기구는 한 번에 줄 맨 앞의 K명을 태운다(남은 사람이 K명보다 적으면 남은 사람 모두). 손님마다 타고 싶은 횟수가 정해져 있고, 한 번 탄 손님은 아직 더 타고 싶으면 줄 맨 뒤에 다시 선다. 다 탄 손님은 집으로 간다. 회차마다 탑승한 손님 번호를 출력하라.',
  input:'첫째 줄에 N과 K가 주어진다. (2 ≤ N ≤ 8, 1 ≤ K ≤ 4) 둘째 줄에 1번부터 N번 손님이 타고 싶은 횟수가 공백으로 구분되어 주어진다. 횟수는 1 이상 3 이하이다.',
  output:'회차마다 한 줄에, 그 회차에 탄 손님 번호를 탑승 순서대로 공백으로 구분해 출력한다.',
  ex:[['4 2\n2 1 1 2','1 2\n3 4\n1 4'],['5 3\n1 3 1 2 1','1 2 3\n4 5 2\n4 2']],
  hint:'줄은 앞에서 꺼내고 뒤에 넣는 큐이다. 파이썬 리스트의 pop(0)은 줄이 길면 느리므로 collections.deque의 popleft()를 쓴다.',
  code:["from collections import deque","","n, k = map(int, input().split())","want = list(map(int, input().split()))","q = deque(range(1, n + 1))","while q:","    ride = []","    for _ in range(min(k, len(q))):","        ride.append(q.popleft())","    print(*ride)","    for p in ride:","        want[p - 1] -= 1","        if want[p - 1] > 0:","            q.append(p)"],
  view:{r:15, y:2.5},
  parse(t){
    const L = t.trim().split(/\n+/);
    if (L.length < 2) return '첫째 줄에 N K, 둘째 줄에 타고 싶은 횟수 N개를 입력하세요.';
    const [n, k] = L[0].trim().split(/\s+/).map(Number), w = L[1].trim().split(/\s+/).map(Number);
    if (!Number.isInteger(n) || n < 2 || n > 8) return 'N은 2 이상 8 이하로 입력하세요.';
    if (!Number.isInteger(k) || k < 1 || k > 4) return 'K는 1 이상 4 이하로 입력하세요.';
    if (w.length !== n || !w.every(x => Number.isInteger(x) && x >= 1 && x <= 3)) return `타고 싶은 횟수를 1~3 사이 정수로 정확히 ${n}개 입력하세요.`;
    return {n, k, w};
  },
  steps({n, k, w}){
    const want = [...w], S = [], QX = p => .6 - p*1.2, RX = t => 2.6 + t*1.2;
    let q = Array.from({length:n}, (_, i) => i + 1), ride = [], out = '', round = 0, hotQ = new Set(), back = new Set();
    const fmt = a => '[' + a.join(', ') + ']';
    const snap = (line, msg, extra = {}) => {
      const items = [];
      q.forEach((p, i) => items.push({id:'p'+p, x:QX(i), y:0, h:.4 + want[p-1]*1.1, w:1, bar:true, val:p+'번', color: back.has(p) ? C.cmp : hotQ.has(p) ? C.swap : C.base}));
      ride.forEach((p, t) => items.push({id:'p'+p, x:RX(t), y:0, h:.4 + Math.max(want[p-1], 0)*1.1, w:1, bar:true, val:p+'번', color:C.swap}));
      items.push({id:'lq', tag:'대기줄 (맨 앞 →)', x: q.length ? QX((q.length-1)/2) : QX(0), y:4.2});
      items.push({id:'lr', tag:'놀이기구', x:RX((k-1)/2), y:4.2});
      items.push({id:'car', x:RX((k-1)/2), y:.5, sx:k*1.2 + .3, sy:.2, sz:1.5, color:'#ffd66b', notile:true});
      if (q.length) items.push({id:'front', tag:'맨 앞', x:QX(0), y:-.8});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done,
        vars:{n, k, want:fmt(want), q:fmt(q), ride:fmt(ride)}, stats:{'회차':round}});
    };
    snap(4, `손님 ${n}명이 줄을 섰습니다. 막대 높이는 아직 더 타고 싶은 횟수입니다. 오른쪽이 줄의 맨 앞입니다.`);
    let qz = 0;
    while (q.length) {
      round++;
      const m = Math.min(k, q.length), next = q.slice(0, m);
      hotQ = new Set(next); back = new Set();
      const quiz = qz < 2 ? (() => {
        const wrong1 = q.slice(-m);
        const opts = [...new Set([next.join(', '), wrong1.join(', '), q.slice(1, m+1).join(', ')])].filter(Boolean);
        return opts.length > 1 ? {q:`${round}회차에 놀이기구에 탈 손님은 누구일까요?`, opts, ans:opts.indexOf(next.join(', ')),
          why:`큐는 먼저 선 사람이 먼저 나갑니다. 줄 맨 앞부터 ${m}명, ${next.join(', ')}번이 탑니다.`} : null;
      })() : null;
      if (quiz) qz++;
      const pk = round <= 3 ? {ask:`${round}회차예요. 놀이기구에 탈 손님 ${m}명을 눌러 보세요.`, ids:q.map(p => 'p'+p), ans:next.map(p => 'p'+p), all:m > 1,
        why:'줄은 큐예요. 먼저 선 사람(오른쪽 맨 앞)부터 나가요.', miss:() => '줄 맨 앞(오른쪽)부터 차례로 타요.'} : null;
      snap(7, `${round}회차. 줄 맨 앞부터 ${m}명을 태웁니다.`, {quiz, pick:pk});
      q = q.slice(m); ride = next; hotQ = new Set();
      snap(8, `${next.join(', ')}번 손님이 popleft()로 줄 앞에서 빠져 놀이기구에 탔습니다.`);
      out += next.join(' ') + '\n';
      ride.forEach(p => want[p-1]--);
      snap(9, `${round}회차 탑승자 "${next.join(' ')}"을 출력합니다. 한 번씩 탔으니 막대가 한 칸씩 줄었습니다.`);
      const again = ride.filter(p => want[p-1] > 0), home = ride.filter(p => want[p-1] <= 0);
      const q2 = round === 1 && again.length ? {q:`${again[0]}번 손님은 아직 더 타고 싶어요. 어디로 갈까요?`, opts:['줄 맨 앞','줄 맨 뒤','집으로'], ans:1,
        why:'q.append(p)는 큐의 맨 뒤에 넣습니다. 새치기 없이 다시 줄 끝에 섭니다.'} : null;
      q = [...q, ...again]; ride = []; back = new Set(again);
      const pk2 = round <= 2 && again.length ? {ask:`${again.join(', ')}번 손님은 아직 더 타고 싶어요. 어디로 갈까요?`, acts:['줄 맨 앞','줄 맨 뒤','집으로'], ans:'줄 맨 뒤',
        why:'다시 타려면 새치기 없이 줄 맨 뒤에 서야 해요. 큐의 append예요.'} : null;
      snap(13, (again.length ? `${again.join(', ')}번은 줄 맨 뒤에 다시 섭니다. ` : '') + (home.length ? `${home.join(', ')}번은 다 타서 집으로 갑니다.` : ''), {quiz:q2, pick:pk2});
      back = new Set();
    }
    snap(5, `줄이 비었습니다. 모두 원하는 만큼 탔고 ${round}회차로 끝났습니다.`, {done:true});
    return S;
  }
},
{
  id:'updown', complexity:{time:'O(log N)', space:'O(log N)'}, stage:'4. 정렬·탐색', title:'업다운 숫자 맞히기', tags:['이분 탐색'], time:'1초', mem:'128 MB', level:'쉬움',
  legend:{'#2f6fed':'지금 물어보는 수 (mid)', '#d5dbe0':'후보에서 빠진 수', '#00a862':'찾은 수'},
  statement:'1부터 N까지의 정수 중 하나가 숨은 수 X이다. 범위의 가운데 수 mid = (lo + hi) // 2를 부르고, 숨은 수가 더 크면 "업", 작으면 "다운"이라는 답을 듣는다. 답에 따라 범위를 절반으로 줄이며 X를 찾을 때, 부른 수를 차례대로 출력하고 몇 번 만에 찾았는지 출력하라.',
  input:'한 줄에 N과 X가 공백으로 구분되어 주어진다. (2 ≤ N ≤ 15, 1 ≤ X ≤ N)',
  output:'첫째 줄에 부른 수를 순서대로 공백으로 구분해 출력한다. 둘째 줄에 부른 횟수를 출력한다.',
  ex:[['15 11','8 12 10 11\n4'],['10 3','5 2 3\n3']],
  hint:'파이썬에서 /는 실수 나눗셈이라 8.0처럼 소수점이 붙는다. 정수 나눗셈은 //를 쓴다. 업이면 lo = mid + 1, 다운이면 hi = mid - 1로 이미 확인한 mid를 범위에서 뺀다.',
  code:["n, x = map(int, input().split())","lo, hi = 1, n","guesses = []","while lo <= hi:","    mid = (lo + hi) // 2","    guesses.append(mid)","    if mid == x:","        break","    elif mid < x:","        lo = mid + 1","    else:","        hi = mid - 1","print(*guesses)","print(len(guesses))"],
  view:{r:15, y:2.5},
  parse(t){
    const w = t.trim().split(/\s+/).map(Number);
    if (w.length !== 2) return 'N과 X 두 수를 입력하세요.';
    const [n, x] = w;
    if (!Number.isInteger(n) || n < 2 || n > 15) return 'N은 2 이상 15 이하로 입력하세요.';
    if (!Number.isInteger(x) || x < 1 || x > n) return 'X는 1 이상 N 이하로 입력하세요.';
    return {n, x};
  },
  steps({n, x}){
    const S = [], X = v => (v - 1 - (n-1)/2) * 1.1, G = [];
    let lo = 1, hi = n, mid = null, found = false, out = '';
    const maxTry = Math.ceil(Math.log2(n + 1));
    const snap = (line, msg, extra = {}) => {
      const items = [];
      for (let v = 1; v <= n; v++) {
        const inR = v >= lo && v <= hi && !found;
        items.push({id:'v'+v, x:X(v), y:0, h:.4 + v*.3, w:1, bar:true, val:v,
          color: found && v === x ? C.done : v === mid ? C.cmp : inR ? C.base : '#d5dbe0'});
      }
      if (!found && lo <= hi) { items.push({id:'Plo', tag:'lo', x:X(lo), y:-.8}); items.push({id:'Phi', tag:'hi', x:X(hi), y:-1.6}); }
      if (mid != null) items.push({id:'Pmid', tag:'mid', x:X(mid), y:-2.4});
      items.push({id:'secret', tag: found || extra.reveal ? `숨은 수 = ${x}` : '숨은 수 = ?', x:0, y:6.2, big:true});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus: mid != null ? X(mid) : null, act: mid != null ? 'read' : 'idle'},
        vars:{n, x:'(비밀)', lo, hi, mid: mid ?? '–', guesses:'[' + G.join(', ') + ']'}, stats:{'부른 횟수':G.length}});
    };
    const o1 = [...new Set([maxTry, Math.ceil(n/2), n])].sort((a,b) => a-b);
    snap(1, `1부터 ${n}까지 ${n}개의 수가 후보입니다. lo = 1, hi = ${n}.`,
      {quiz:{q:`1~${n}에서 범위를 절반씩 줄이면, 아무리 운이 나빠도 최대 몇 번이면 찾을까요?`, opts:o1.map(String), ans:o1.indexOf(maxTry),
        why:`한 번 부를 때마다 후보가 절반으로 줄어듭니다. ${n}개는 ${maxTry}번 절반으로 나누면 1개만 남습니다.`}});
    let k = 0;
    while (lo <= hi) {
      mid = Math.floor((lo + hi) / 2); G.push(mid); k++;
      const res = mid === x ? '찾았다' : mid < x ? '업' : '다운';
      const quiz = k <= 2 ? (() => {
        const b = `${lo} ~ ${mid-1}`;
        const opts = mid === x ? [`${lo} ~ ${mid-1}`, `${mid+1} ~ ${hi}`, '찾았다!'] : [b, `${mid+1} ~ ${hi}`, '찾았다!'];
        return {q:`mid = ${mid}을 불렀더니 "${res}"! 다음 후보 범위는?`, opts, ans: mid === x ? 2 : mid < x ? 1 : 0,
          why: mid === x ? '부른 수가 숨은 수와 같습니다.' : mid < x ? `숨은 수가 ${mid}보다 크니 ${mid}와 그 아래는 모두 버립니다.` : `숨은 수가 ${mid}보다 작으니 ${mid}와 그 위는 모두 버립니다.`};
      })() : null;
      const ids = []; for (let v = lo; v <= hi; v++) ids.push('v'+v);
      snap(4, `가운데 수 mid = (${lo} + ${hi}) // 2 = ${mid}을 부릅니다. 대답은 "${res}".`, {quiz,
        pick:{ask:`후보는 ${lo}부터 ${hi}까지예요. 어떤 수를 불러야 가장 빨리 찾을까요? 막대를 눌러 보세요.`, ids, ans:'v'+mid,
          why:`가운데 수 (${lo} + ${hi}) // 2 = ${mid}을 부르면 답이 무엇이든 후보가 절반으로 줄어요.`, miss:id => `${id.slice(1)}을 부르면 운이 나쁠 때 후보가 별로 안 줄어요. 가운데를 골라 보세요.`}});
      const dir = {ask:`${mid}을 불렀더니 "${res}"! 범위를 어떻게 줄일까요?`, acts:['lo = mid + 1','hi = mid - 1','lo = mid'], ans: mid < x ? 'lo = mid + 1' : 'hi = mid - 1',
        why: mid < x ? `숨은 수가 ${mid}보다 크니 ${mid}와 그 아래를 버려요.` : `숨은 수가 ${mid}보다 작으니 ${mid}와 그 위를 버려요.`, miss:k => k === 'lo = mid' ? `${mid}은 이미 아니라고 확인했으니 범위에서 빼야 해요.` : null};
      if (mid === x) { found = true; snap(7, `${mid}이 숨은 수입니다! ${G.length}번 만에 찾았습니다.`); break; }
      if (mid < x) { lo = mid + 1; snap(9, `업이므로 lo = ${lo}. ${mid} 이하는 회색으로 버립니다. 후보 ${hi - lo + 1}개.`, {pick:dir}); }
      else { hi = mid - 1; snap(11, `다운이므로 hi = ${hi}. ${mid} 이상은 회색으로 버립니다. 후보 ${hi - lo + 1}개.`, {pick:dir}); }
      mid = null;
    }
    out = G.join(' ') + '\n';
    snap(12, `부른 수 "${G.join(' ')}"을 출력합니다.`);
    out += G.length + '\n';
    snap(13, `부른 횟수 ${G.length}을 출력합니다. 한 칸씩 확인했다면 ${x}번이 걸렸을 거예요.`, {done:true});
    return S;
  }
},
{
  id:'hanoi', complexity:{time:'O(2^N)', space:'O(N)'}, stage:'5. 재귀·완전탐색', title:'하노이 탑', tags:['재귀','분할 정복'], time:'1초', mem:'128 MB', level:'보통',
  statement:'기둥이 세 개 있고, 1번 기둥에 크기가 다른 원판 N개가 큰 것부터 아래에 쌓여 있다. 한 번에 원판 하나만, 맨 위의 원판만 옮길 수 있으며, 큰 원판을 작은 원판 위에 올릴 수 없다. 모든 원판을 3번 기둥으로 옮기는 가장 적은 횟수와 그 순서를 출력하라.',
  input:'첫째 줄에 원판 수 N이 주어진다. (1 ≤ N ≤ 4)',
  output:'첫째 줄에 옮긴 횟수를 출력한다. 둘째 줄부터 한 줄에 하나씩 "출발 기둥 도착 기둥"을 출력한다.',
  ex:[['2','3\n1 2\n1 3\n2 3'],['3','7\n1 3\n1 2\n3 2\n1 3\n2 1\n2 3\n1 3']],
  hint:'N개를 start에서 end로 옮기려면, 위의 N-1개를 남는 기둥(via)으로 치우고, 맨 아래 원판을 end로 옮긴 뒤, 치워 둔 N-1개를 다시 end로 옮긴다. N-1개를 옮기는 일은 같은 함수를 다시 부르면 된다.',
  code:["def move(n, start, via, end):","    if n == 0:","        return","    move(n - 1, start, end, via)","    print(start, end)","    move(n - 1, via, start, end)","","n = int(input())","print(2 ** n - 1)","move(n, 1, 2, 3)"],
  view:{r:15, y:2.5},
  parse(t){
    const n = Number(t.trim());
    if (!Number.isInteger(n) || n < 1 || n > 4) return 'N은 1 이상 4 이하로 입력하세요.';
    return {n};
  },
  steps({n}){
    const S = [], PX = [-3.1, 0, 3.1], DC = ['#7fb8ff', '#ffb37f', '#b79cff', '#ff93b8'];
    const pegs = [[], [], []]; for (let s = n; s >= 1; s--) pegs[0].push(s);
    const calls = []; let out = (2 ** n - 1) + '\n', moves = 0, hot = null;
    const H = n * .75 + .9;
    const snap = (line, msg, extra = {}) => {
      const items = [];
      PX.forEach((x, i) => { items.push({id:'peg'+i, x, y:.6, sx:.22, sy:H/.86, sz:.22, color:'#c9a27a'}); items.push({id:'pf'+i, tag:(i+1)+'번', x, y:-.8}); });
      pegs.forEach((pg, i) => pg.forEach((s, lv) => items.push({id:'d'+s, x:PX[i], y:.66 + lv*.75, sx:.8 + s*.5, sy:.85, sz:.8 + s*.25, color: hot === s ? C.swap : DC[s-1], notile:true})));
      calls.forEach((c, d) => items.push({id:'cs'+d, tag:`move(${c[0]}, ${c[1]}→${c[3]})`, x:-5.9, y:.9 + d*.8}));
      items.push({id:'csl', tag:'호출 스택', x:-5.9, y:.9 + calls.length*.8 + .2});
      const hp = hot != null ? pegs.findIndex(pg => pg.includes(hot)) : -1;
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus: hp >= 0 ? PX[hp] : null, act: hot != null ? 'swap' : calls.length ? 'read' : 'idle'},
        vars:{n, '현재 호출': calls.length ? `move(${calls[calls.length-1].join(', ')})` : '–', '호출 깊이':calls.length, '옮긴 횟수':moves}, stats:{'옮긴 횟수':moves}});
    };
    const tot = 2 ** n - 1, o1 = [...new Set([tot, n*2, n*n, tot+1])].sort((a,b) => a-b).slice(0, 3);
    if (!o1.includes(tot)) o1[2] = tot;
    snap(8, `원판 ${n}개가 1번 기둥에 있습니다. 먼저 옮길 횟수 2^${n} - 1 = ${tot}을 출력합니다.`,
      {quiz:{q:`원판이 ${n}개일 때 가장 적게 옮기면 몇 번일까요?`, opts:o1.map(String), ans:o1.indexOf(tot),
        why:`원판이 하나 늘 때마다 "N-1개 치우기 + 1번 + N-1개 다시 옮기기"라 횟수가 두 배 + 1이 됩니다. 1, 3, 7, 15, …`}});
    let firstMoveQuiz = true, bigQuiz = true;
    const rec = (k, a, b, c) => {
      if (k === 0) return;
      calls.push([k, a, b, c]);
      snap(3, `move(${k}, ${a}→${c}) 호출. 맨 아래 원판 ${k}을 ${c}번으로 보내려면, 위의 ${k-1}개를 먼저 ${b}번 기둥으로 치워야 합니다.`);
      rec(k - 1, a, c, b);
      const s = pegs[a-1][pegs[a-1].length-1];
      let quiz = null;
      if (firstMoveQuiz) { firstMoveQuiz = false; quiz = {q:'가장 먼저 움직이는 원판(가장 작은 원판)은 몇 번 기둥으로 갈까요?', opts:['2번','3번'], ans:c === 2 ? 0 : 1,
        why:`원판이 ${n}개면 ${n % 2 ? '홀수라 3번' : '짝수라 2번'} 기둥이 첫 목적지입니다. 재귀 호출을 따라가면 저절로 그렇게 정해집니다.`}; }
      else if (s === n && bigQuiz) { bigQuiz = false; quiz = {q:`가장 큰 원판 ${n}이 움직이는 순간, 나머지 원판은 모두 어디에 있을까요?`, opts:['1번 기둥','2번 기둥','3번 기둥'], ans:b-1,
        why:`가장 큰 원판이 1번에서 3번으로 가려면 나머지가 모두 남는 기둥인 ${b}번에 모여 있어야 합니다.`}; }
      hot = s;
      const tops = pegs.map(pg => pg[pg.length-1]).filter(Boolean);
      const pkD = moves < 3 ? {ask:`${moves+1}번째로 옮길 원판을 눌러 보세요.`, ids:pegs.flat().map(d => 'd'+d), ans:'d'+s,
        names:id => `원판 ${id.slice(1)}`, why:`지금은 원판 ${s}을 옮길 차례예요. 위의 원판들을 치워야 아래 원판을 움직일 수 있어요.`,
        miss:id => tops.includes(+id.slice(1)) ? '움직일 수는 있지만, 지금 그 원판을 옮기면 목표에서 멀어져요.' : '맨 위에 있는 원판만 옮길 수 있어요.'} : null;
      snap(4, `원판 ${s}을 ${a}번에서 ${c}번 기둥으로 옮길 차례입니다.`, {quiz, pick:pkD});
      const legal = [0, 1, 2].filter(i => i !== a-1 && (!pegs[i].length || pegs[i][pegs[i].length-1] > s));
      pegs[c-1].push(pegs[a-1].pop()); moves++; out += `${a} ${c}\n`;
      snap(4, `원판 ${s}을 옮기고 "${a} ${c}"를 출력했습니다. (${moves}번째)`, {pick:{ask:`원판 ${s}을 몇 번 기둥으로 옮길까요? 기둥을 눌러 보세요.`, ids:['peg0','peg1','peg2'], extra:['pf0','pf1','pf2'],
        map:id => id.replace('pf', 'peg'), names:id => `${+id.slice(3) + 1}번 기둥`, ans:'peg'+(c-1),
        why: s === k ? `원판 ${s}은 이번 목표인 ${c}번 기둥으로 가요. 위에 있던 원판들은 이미 ${b}번에 치워 뒀어요.` : `원판 ${s}을 ${c}번으로 보내야 그 아래 원판이 움직일 자리가 생겨요.`,
        miss:id => !legal.includes(+id.slice(3)) ? (+id.slice(3) === a-1 ? '지금 원판이 있는 기둥이에요.' : '작은 원판 위에 큰 원판을 올릴 수 없어요.') : `${+id.slice(3)+1}번에도 놓을 수는 있지만, 그러면 가장 적은 횟수가 되지 않아요. 지금 호출 move(${k}, ${a}→${c})의 목적지를 보세요.`}});
      hot = null;
      if (k > 1) snap(5, `이제 ${b}번에 치워 둔 ${k-1}개를 ${c}번 기둥 위로 옮깁니다.`);
      rec(k - 1, b, a, c);
      calls.pop();
    };
    rec(n, 1, 2, 3);
    snap(9, `원판 ${n}개를 모두 3번 기둥으로 옮겼습니다. 모두 ${moves}번 움직였습니다.`, {done:true});
    return S;
  }
},
{
  id:'maze-bfs', complexity:{time:'O(RC)', space:'O(RC)'}, stage:'6. 그래프·트리', title:'미로 최단 거리', tags:['BFS','그래프','격자'], time:'1초', mem:'128 MB', level:'쉬움',
  legend:{'#2f6fed':'지금 꺼낸 칸', '#f08a24':'새로 큐에 넣은 칸', '#ffd9b0':'큐에서 기다리는 칸', '#cfe0ff':'방문을 마친 칸', '#00a862':'가장 짧은 길', '#8d7b68':'벽'},
  statement:'R행 C열 미로가 주어진다. .은 지나갈 수 있는 칸, #은 벽이다. 맨 왼쪽 위 칸에서 출발해 상하좌우로 한 칸씩 움직여 맨 오른쪽 아래 칸에 도착하려고 한다. 최소 몇 번 움직이면 되는지 출력하라. 도착할 수 없으면 -1을 출력한다.',
  input:'첫째 줄에 R과 C가 주어진다. (2 ≤ R, C ≤ 6) 둘째 줄부터 R줄에 걸쳐 미로가 한 줄씩 주어진다. 출발 칸과 도착 칸은 항상 .이다.',
  output:'최소 이동 횟수를 출력한다. 도착할 수 없으면 -1을 출력한다.',
  ex:[['5 5\n.....\n.###.\n.#...\n.#.##\n.....','8'],['3 4\n.#..\n...#\n#...','5'],['3 3\n.#.\n##.\n...','-1']],
  hint:'BFS는 출발점에서 가까운 칸부터 차례로 방문한다. 큐의 앞에서 꺼내고(popleft) 뒤에 넣어야 거리 순서가 지켜진다. 뒤에서 꺼내면(pop) 한 방향으로 깊이 들어가 버려서, 처음 적은 거리가 최단이 아닐 수 있다.',
  code:["from collections import deque","","r, c = map(int, input().split())","grid = [input() for _ in range(r)]","dist = [[-1] * c for _ in range(r)]","dist[0][0] = 0","q = deque([(0, 0)])","while q:","    y, x = q.popleft()","    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):","        ny, nx = y + dy, x + dx","        if 0 <= ny < r and 0 <= nx < c and grid[ny][nx] == '.' and dist[ny][nx] == -1:","            dist[ny][nx] = dist[y][x] + 1","            q.append((ny, nx))","print(dist[r - 1][c - 1])"],
  view:{r:15, y:2},
  parse(t){
    const L = t.trim().split(/\n+/).map(l => l.trim());
    const [r, c] = (L[0] || '').split(/\s+/).map(Number);
    if (!Number.isInteger(r) || !Number.isInteger(c) || r < 2 || c < 2 || r > 6 || c > 6) return 'R과 C는 2 이상 6 이하로 입력하세요.';
    const g = L.slice(1, r + 1);
    if (g.length !== r || !g.every(l => l.length === c && /^[.#]+$/.test(l))) return `미로를 ${r}줄, 한 줄에 . 또는 # ${c}개씩 입력하세요.`;
    if (g[0][0] !== '.' || g[r-1][c-1] !== '.') return '출발 칸(왼쪽 위)과 도착 칸(오른쪽 아래)은 .이어야 합니다.';
    return {r, c, g};
  },
  steps({r, c, g}){
    const S = [], X = x => (x - (c-1)/2) * 1.15, Z = y => (y - (r-1)/2) * 1.15;
    const dist = Array.from({length:r}, () => Array(c).fill(-1)), done = new Set(), inQ = new Set();
    let q = [[0, 0]], cur = null, fresh = new Set(), path = new Set(), pops = 0;
    dist[0][0] = 0; inQ.add('0,0');
    const key = (y, x) => y + ',' + x;
    const snap = (line, msg, extra = {}) => {
      const items = [];
      for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) {
        const k = key(y, x), wall = g[y][x] === '#';
        const col = wall ? '#8d7b68' : path.has(k) ? C.done : cur === k ? C.cmp : fresh.has(k) ? C.swap : inQ.has(k) ? '#ffd9b0' : done.has(k) ? '#cfe0ff' : '#fff7e6';
        items.push({id:'g'+k, x:X(x), y:.5, z:Z(y), sx:1.25, sy: wall ? 1.1 : .28, sz:1.25, color:col, notile:true});
        if (dist[y][x] >= 0) items.push({id:'n'+k, tag:String(dist[y][x]), x:X(x), y: .9, z:Z(y)});
      }
      items.push({id:'goal', tag:'도착', x:X(c-1), y:1.8, z:Z(r-1)});
      items.push({id:'startT', tag:'출발', x:X(0), y:1.8, z:Z(0)});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out:extra.out, done:!!extra.out, meta:{focus: cur ? X(+cur.split(',')[1]) : null, act: fresh.size ? 'swap' : cur ? 'read' : 'idle', grid:true},
        vars:{r, c, '(y, x)': cur ? `(${cur})` : '–', q:q.map(([a, b]) => `(${a},${b})`).join(' ') || '비어 있음', '도착 칸 dist':dist[r-1][c-1]}, stats:{'꺼낸 칸':pops, '큐 길이':q.length}});
    };
    snap(5, `출발 칸에 거리 0을 적고 큐에 넣습니다. 칸 위 숫자는 출발점에서 몇 번 움직여 왔는지입니다.`);
    let quizAsked = false;
    while (q.length) {
      const front = q[0], back = q[q.length-1];
      const quiz = !quizAsked && q.length >= 2 && key(...front) !== key(...back) ? (quizAsked = true, {q:`큐에 ${q.map(([a,b]) => `(${a},${b})`).join(' ')}가 들어 있습니다. 다음에 꺼낼 칸은?`,
        opts:[`(${front})`, `(${back})`], ans:0, why:'popleft()는 큐의 맨 앞, 즉 가장 먼저 들어온 칸을 꺼냅니다. 그래서 가까운 칸부터 차례로 퍼져 나갑니다.'}) : null;
      const open = []; for (let yy = 0; yy < r; yy++) for (let xx = 0; xx < c; xx++) if (g[yy][xx] === '.') open.push('g' + key(yy, xx));
      const nm = id => { const [a, b] = id.slice(1).split(','); return `(${a},${b})`; };
      const qset = new Set(q.map(([a, b]) => 'g' + key(a, b)));
      const pkPop = pops >= 1 && pops <= 4 ? {ask:`큐에는 ${q.map(([a,b]) => `(${a},${b})`).join(' ')}가 들어 있어요. 다음에 꺼낼 칸을 눌러 보세요.`, ids:open, extra:open.map(id => 'n' + id.slice(1)), map:id => id.replace(/^n/, 'g'),
        names:nm, ans:'g' + key(...q[0]), why:'BFS는 먼저 들어온 칸(큐의 맨 앞)부터 꺼내요. 그래서 가까운 칸부터 차례로 퍼져요.',
        miss:id => qset.has(id) ? '큐에 있긴 하지만 맨 앞이 아니에요. 먼저 들어온 칸부터 꺼내요.' : '그 칸은 지금 큐에 없어요.'} : null;
      const [y, x] = q.shift(); cur = key(y, x); inQ.delete(cur); fresh = new Set(); pops++;
      snap(8, `큐 맨 앞에서 (${y},${x})를 꺼냅니다. 거리 ${dist[y][x]}인 칸입니다. 상하좌우를 살펴봅니다.`, {quiz, pick:pkPop});
      for (const [dy, dx] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const ny = y + dy, nx = x + dx;
        if (ny >= 0 && ny < r && nx >= 0 && nx < c && g[ny][nx] === '.' && dist[ny][nx] === -1) {
          dist[ny][nx] = dist[y][x] + 1; q.push([ny, nx]); inQ.add(key(ny, nx)); fresh.add(key(ny, nx));
        }
      }
      const open2 = []; for (let yy = 0; yy < r; yy++) for (let xx = 0; xx < c; xx++) if (g[yy][xx] === '.') open2.push('g' + key(yy, xx));
      const pkNew = fresh.size && pops <= 3 ? {ask:`(${y},${x})에서 한 번 움직여 처음 가는 칸을 모두 눌러 보세요. 거리 ${dist[y][x] + 1}을 적을 칸이에요.`, ids:open2, extra:open2.map(id => 'n' + id.slice(1)), map:id => id.replace(/^n/, 'g'),
        names:id => { const [a, b] = id.slice(1).split(','); return `(${a},${b})`; }, ans:[...fresh].map(k => 'g' + k), all:true,
        why:'상하좌우로 붙어 있고, 벽이 아니고, 아직 거리를 적지 않은 칸이에요.',
        miss:id => { const [a, b] = id.slice(1).split(',').map(Number); return Math.abs(a - y) + Math.abs(b - x) !== 1 ? '상하좌우로 바로 붙은 칸만 한 번에 갈 수 있어요.' : '이미 거리를 적은 칸이에요. 다시 넣으면 더 먼 거리로 덮어써요.'; }} : null;
      if (fresh.size) snap(13, `처음 가 보는 칸 ${fresh.size}개에 거리 ${dist[y][x] + 1}을 적고 큐 뒤에 넣었습니다. (주황색)`, {pick:pkNew});
      else snap(11, '새로 갈 수 있는 칸이 없습니다. 벽이거나, 이미 거리를 적은 칸입니다.');
      done.add(cur); fresh = new Set();
    }
    cur = null;
    const ans = dist[r-1][c-1];
    if (ans >= 0) {
      let y = r - 1, x = c - 1; path.add(key(y, x));
      while (dist[y][x] > 0) {
        for (const [dy, dx] of [[1,0],[-1,0],[0,1],[0,-1]]) { const py = y + dy, px = x + dx;
          if (py >= 0 && py < r && px >= 0 && px < c && dist[py][px] === dist[y][x] - 1) { y = py; x = px; break; } }
        path.add(key(y, x));
      }
    }
    const o = ans >= 0 ? [...new Set([ans, ans + 2, Math.max(1, ans - 1)])].sort((a,b) => a-b) : [-1, (r - 1) + (c - 1), r * c];
    snap(14, ans >= 0 ? `큐가 비었습니다. 도착 칸의 거리 ${ans}이 최소 이동 횟수입니다. 초록색은 그 최단 경로 중 하나입니다.` : '큐가 비었는데 도착 칸의 거리가 -1입니다. 벽에 막혀 도착할 수 없습니다.',
      {out:String(ans), quiz:{q:'출력할 최소 이동 횟수는?', opts:o.map(String), ans:o.indexOf(ans), why: ans >= 0 ? `BFS가 도착 칸에 처음 적은 거리 ${ans}이 곧 최단 거리입니다.` : '도착 칸에 한 번도 닿지 못했습니다.'}});
    return S;
  }
},
{
  id:'stairs', complexity:{time:'O(N)', space:'O(N)'}, stage:'7. DP', title:'계단 오르는 방법', tags:['DP','점화식'], time:'1초', mem:'128 MB', level:'쉬움',
  statement:'계단 N칸을 오르려고 한다. 한 번에 1칸 또는 2칸씩 오를 수 있다. 맨 아래에서 N번째 칸까지 오르는 서로 다른 방법의 수를 구하라. 예를 들어 3칸은 1+1+1, 1+2, 2+1의 3가지이다.',
  input:'첫째 줄에 N이 주어진다. (1 ≤ N ≤ 10)',
  output:'N칸을 오르는 방법의 수를 출력한다.',
  ex:[['4','5'],['6','13']],
  hint:'i번째 칸에 도착하기 직전에는 i-1번째 칸(1칸 오르기) 아니면 i-2번째 칸(2칸 오르기)에 있었다. 그래서 dp[i] = dp[i-1] + dp[i-2]이다. 아무 칸도 오르지 않는 방법은 1가지로 두어야(dp[0] = 1) 식이 맞아떨어진다.',
  code:["n = int(input())","dp = [0] * (n + 1)","dp[0] = 1","for i in range(1, n + 1):","    dp[i] = dp[i - 1]","    if i >= 2:","        dp[i] += dp[i - 2]","print(dp[n])"],
  view:{r:15, y:2.5},
  parse(t){
    const n = Number(t.trim());
    if (!Number.isInteger(n) || n < 1 || n > 10) return 'N은 1 이상 10 이하로 입력하세요.';
    return {n};
  },
  steps({n}){
    const S = [], dp = Array(n + 1).fill(0), X = i => (i - n/2) * 1.3;
    const fin = [1, 1]; for (let i = 2; i <= n; i++) fin[i] = fin[i-1] + fin[i-2];
    const mx = fin[n];
    let ci = null, reads = [];
    const snap = (line, msg, extra = {}) => {
      const items = dp.map((v, i) => ({id:'s'+i, x:X(i), y:0, h:.3 + v/mx*5, w:1, bar:true, val:v,
        color: i === ci ? C.swap : reads.includes(i) ? C.cmp : i < (ci ?? n + 1) && v ? C.done : C.base}));
      dp.forEach((v, i) => items.push({id:'f'+i, tag:i + '칸', x:X(i), y:-.8}));
      if (ci != null) items.push({id:'Pi', tag:'i', x:X(ci), y:-1.6});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out:extra.out, done:!!extra.out,
        vars:{n, i:ci ?? '–', dp:'[' + dp.join(', ') + ']'}, stats:{'채운 칸':ci ?? 0}});
    };
    snap(1, `0칸부터 ${n}칸까지 방법의 수를 적을 표 dp를 0으로 만들었습니다. 막대 높이와 숫자가 방법의 수입니다.`);
    dp[0] = 1;
    snap(2, 'dp[0] = 1. 아무 칸도 오르지 않는 방법은 "가만히 있기" 1가지입니다.',
      {pick:{ask:'0칸을 오르는 방법(dp[0])은 몇 가지로 둘까요?', acts:['0가지','1가지'], ans:'1가지', why:'dp[2] = dp[1] + dp[0]이 2(1+1, 2)가 되려면 dp[0]이 1이어야 해요. "가만히 있기" 1가지예요.'},
       quiz:{q:'0칸을 오르는 방법은 몇 가지로 두어야 할까요?', opts:['0가지','1가지'], ans:1,
        why:'2칸을 오르는 방법은 1+1, 2로 2가지입니다. dp[2] = dp[1] + dp[0] = 1 + dp[0]이 2가 되려면 dp[0]이 1이어야 합니다.'}});
    for (let i = 1; i <= n; i++) {
      const pk = i >= 2 && i <= 5 ? {ask:`${i}칸에 도착하기 바로 전에는 어느 칸에 있었을까요? 가능한 칸 두 개를 눌러 보세요.`, ids:dp.slice(0, i).map((_, j) => 's'+j), extra:dp.slice(0, i).map((_, j) => 'f'+j),
        map:id => id.replace(/^f/, 's'), names:id => `${id.slice(1)}칸`, ans:['s'+(i-1), 's'+(i-2)], all:true,
        why:`한 번에 1칸 또는 2칸만 오르니 ${i-1}칸이나 ${i-2}칸에서 왔어요. 그래서 dp[${i}] = dp[${i-1}] + dp[${i-2}]예요.`, miss:id => `${id.slice(1)}칸에서는 한 번에 ${i}칸까지 올 수 없어요. 1칸이나 2칸만 오를 수 있어요.`} : null;
      ci = i; reads = [i-1];
      dp[i] = dp[i-1];
      snap(4, `${i}칸에 오는 방법 중, ${i-1}칸에서 1칸 오르는 경우가 dp[${i-1}] = ${dp[i-1]}가지입니다.`, {pick:pk});
      if (i >= 2) {
        reads = [i-1, i-2];
        const v = dp[i] + dp[i-2];
        const opts = [...new Set([v, dp[i-1] * 2, dp[i-1] + 1])].sort((a,b) => a-b);
        const quiz = i <= 4 ? {q:`dp[${i-1}] = ${dp[i-1]}, dp[${i-2}] = ${dp[i-2]}. dp[${i}]는 얼마일까요?`, opts:opts.map(String), ans:opts.indexOf(v),
          why:`${i}칸 직전에는 ${i-1}칸 아니면 ${i-2}칸에 있었습니다. 두 경우를 더해 ${dp[i-1]} + ${dp[i-2]} = ${v}입니다.`} : null;
        dp[i] = v;
        snap(6, `${i-2}칸에서 2칸 오르는 경우 dp[${i-2}] = ${dp[i-2]}가지를 더해 dp[${i}] = ${v}.`, {quiz});
      }
      reads = [];
    }
    ci = null;
    snap(7, `dp[${n}] = ${dp[n]}을 출력합니다. 앞에서 구한 값을 다시 쓰기 때문에 덧셈 ${Math.max(0, n-1)}번이면 끝납니다.`, {out:String(dp[n])});
    return S;
  }
}];
for (const p of P) if (!['add-two','bubble-sort'].includes(p.id)) p.steps = (f => a => { const S = f(a); S.forEach(s => (s.items || []).forEach(i => { if (!i.bar && !(i.tag && i.y < 0)) i.free = true; })); return S; })(p.steps);
{ const ORD = ['add-two','bracket','ride-queue','bubble-sort','updown','hanoi','maze-bfs','stairs']; P.sort((a, b) => ORD.indexOf(a.id) - ORD.indexOf(b.id)); }

const STARTER = {
"bracket":"s = input().strip()\nstack = []\nok = True\nfor ch in s:\n    if ch == '(' or ch == '[':\n        stack.append(ch)\n    else:\n        # 닫는 괄호가 나왔어요. 스택 맨 위 괄호와 짝이 맞는지 확인해 보세요.\n        # 스택이 비어 있을 때도 생각해 보세요.\n        stack.pop()\nif stack:\n    ok = False\nprint('YES' if ok else 'NO')\n",
"ride-queue":"from collections import deque\n\nn, k = map(int, input().split())\nwant = list(map(int, input().split()))\nq = deque(range(1, n + 1))\nwhile q:\n    ride = []\n    for _ in range(min(k, len(q))):\n        ride.append(q.popleft())\n    print(*ride)\n    for p in ride:\n        want[p - 1] -= 1\n        if want[p - 1] > 0:\n            q.appendleft(p)\n",
"updown":"n, x = map(int, input().split())\nlo, hi = 1, n\nguesses = []\nwhile lo <= hi:\n    mid = (lo + hi) / 2\n    guesses.append(mid)\n    if mid == x:\n        break\n    elif mid < x:\n        lo = mid + 1\n    else:\n        hi = mid - 1\nprint(*guesses)\nprint(len(guesses))\n",
"hanoi":"def move(n, start, via, end):\n    if n == 0:\n        return\n    # 맨 아래 원판을 옮기려면, 위의 n-1개를 먼저 어디로 치워야 할까요?\n    move(n - 1, start, via, end)\n    print(start, end)\n    move(n - 1, via, start, end)\n\nn = int(input())\nprint(2 ** n - 1)\nmove(n, 1, 2, 3)\n",
"maze-bfs":"from collections import deque\n\nr, c = map(int, input().split())\ngrid = [input() for _ in range(r)]\ndist = [[-1] * c for _ in range(r)]\ndist[0][0] = 0\nq = deque([(0, 0)])\nwhile q:\n    y, x = q.pop()\n    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):\n        ny, nx = y + dy, x + dx\n        if 0 <= ny < r and 0 <= nx < c and grid[ny][nx] == '.' and dist[ny][nx] == -1:\n            dist[ny][nx] = dist[y][x] + 1\n            q.append((ny, nx))\nprint(dist[r - 1][c - 1])\n",
"stairs":"n = int(input())\ndp = [0] * (n + 1)\ndp[0] = 0\nfor i in range(1, n + 1):\n    dp[i] = dp[i - 1]\n    if i >= 2:\n        dp[i] += dp[i - 2]\nprint(dp[n])\n",
'add-two':`# 두 정수 A, B를 읽어서 A + B를 출력해 보세요.
# 우선 이대로 실행해 보고, 결과가 왜 이렇게 나오는지 3D 화면에서 확인해 보세요.
a, b = input().split()
print(a + b)
`,
'bubble-sort':`n = int(input())
arr = list(map(int, input().split()))

for i in range(n - 1):
    for j in range(n - 1 - i):
        # arr[j]와 arr[j + 1]을 비교해서
        # 순서가 틀렸으면 두 값의 자리를 바꿔 보세요.
        pass

print(*arr)
`};

const JSTARTER = {
"bracket":"import java.util.Scanner;\nimport java.util.Stack;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n        Stack<Character> stack = new Stack<>();\n        boolean ok = true;\n        for (int i = 0; i < s.length(); i++) {\n            char ch = s.charAt(i);\n            if (ch == '(' || ch == '[') {\n                stack.push(ch);\n            } else {\n                // 닫는 괄호가 나왔어요. 스택 맨 위 괄호와 짝이 맞는지 확인해 보세요.\n                // 스택이 비어 있을 때도 생각해 보세요.\n                stack.pop();\n            }\n        }\n        if (!stack.isEmpty()) {\n            ok = false;\n        }\n        System.out.println(ok ? \"YES\" : \"NO\");\n    }\n}\n",
"ride-queue":"import java.util.ArrayDeque;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int k = sc.nextInt();\n        int[] want = new int[n];\n        for (int i = 0; i < n; i++) {\n            want[i] = sc.nextInt();\n        }\n        ArrayDeque<Integer> q = new ArrayDeque<>();\n        for (int i = 1; i <= n; i++) {\n            q.add(i);\n        }\n        while (!q.isEmpty()) {\n            int m = Math.min(k, q.size());\n            int[] ride = new int[m];\n            StringBuilder sb = new StringBuilder();\n            for (int t = 0; t < m; t++) {\n                ride[t] = q.poll();\n                sb.append(ride[t]).append(' ');\n            }\n            System.out.println(sb.toString().trim());\n            for (int t = 0; t < m; t++) {\n                int p = ride[t];\n                want[p - 1]--;\n                if (want[p - 1] > 0) {\n                    q.addFirst(p);\n                }\n            }\n        }\n    }\n}\n",
"updown":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int x = sc.nextInt();\n        int lo = 1, hi = n;\n        StringBuilder sb = new StringBuilder();\n        int count = 0;\n        while (lo <= hi) {\n            int mid = (lo + hi) / 2;\n            sb.append(mid).append(' ');\n            count++;\n            if (mid == x) {\n                break;\n            } else if (mid < x) {\n                lo = mid + 1;\n            } else {\n                hi = mid;\n            }\n        }\n        System.out.println(sb.toString().trim());\n        System.out.println(count);\n    }\n}\n",
"hanoi":"import java.util.Scanner;\n\npublic class Main {\n    static void move(int n, int start, int via, int end) {\n        if (n == 0) {\n            return;\n        }\n        // 맨 아래 원판을 옮기려면, 위의 n-1개를 먼저 어디로 치워야 할까요?\n        move(n - 1, start, via, end);\n        System.out.println(start + \" \" + end);\n        move(n - 1, via, start, end);\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        System.out.println((1 << n) - 1);\n        move(n, 1, 2, 3);\n    }\n}\n",
"maze-bfs":"import java.util.ArrayDeque;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int r = sc.nextInt();\n        int c = sc.nextInt();\n        String[] grid = new String[r];\n        for (int i = 0; i < r; i++) {\n            grid[i] = sc.next();\n        }\n        int[][] dist = new int[r][c];\n        for (int i = 0; i < r; i++) {\n            for (int j = 0; j < c; j++) {\n                dist[i][j] = -1;\n            }\n        }\n        int[] dy = {1, -1, 0, 0};\n        int[] dx = {0, 0, 1, -1};\n        ArrayDeque<int[]> q = new ArrayDeque<>();\n        dist[0][0] = 0;\n        q.add(new int[]{0, 0});\n        while (!q.isEmpty()) {\n            int[] cur = q.pollLast();\n            int y = cur[0], x = cur[1];\n            for (int d = 0; d < 4; d++) {\n                int ny = y + dy[d], nx = x + dx[d];\n                if (ny >= 0 && ny < r && nx >= 0 && nx < c && grid[ny].charAt(nx) == '.' && dist[ny][nx] == -1) {\n                    dist[ny][nx] = dist[y][x] + 1;\n                    q.add(new int[]{ny, nx});\n                }\n            }\n        }\n        System.out.println(dist[r - 1][c - 1]);\n    }\n}\n",
"stairs":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] dp = new int[n + 1];\n        dp[0] = 0;\n        for (int i = 1; i <= n; i++) {\n            dp[i] = dp[i - 1];\n            if (i >= 2) {\n                dp[i] += dp[i - 2];\n            }\n        }\n        System.out.println(dp[n]);\n    }\n}\n",
'add-two':`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // 우선 이대로 실행해 보고, 결과가 왜 이렇게 나오는지 3D 화면에서 확인해 보세요.
        String a = sc.next();
        String b = sc.next();
        System.out.println(a + b);
    }
}
`,
'bubble-sort':`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) {
            arr[i] = sc.nextInt();
        }

        for (int i = 0; i < n - 1; i++) {
            for (int j = 0; j < n - 1 - i; j++) {
                // arr[j]와 arr[j + 1]을 비교해서
                // 순서가 틀렸으면 두 값의 자리를 바꿔 보세요.
            }
        }

        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            sb.append(arr[i]).append(' ');
        }
        System.out.println(sb.toString().trim());
    }
}
`};
const JSOL = {
"bracket":"import java.util.Scanner;\nimport java.util.Stack;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n        Stack<Character> stack = new Stack<>();\n        boolean ok = true;\n        for (int i = 0; i < s.length(); i++) {\n            char ch = s.charAt(i);\n            if (ch == '(' || ch == '[') {\n                stack.push(ch);\n            } else if (stack.isEmpty()) {\n                ok = false;\n                break;\n            } else {\n                char top = stack.pop();\n                if ((ch == ')' && top != '(') || (ch == ']' && top != '[')) {\n                    ok = false;\n                    break;\n                }\n            }\n        }\n        if (!stack.isEmpty()) {\n            ok = false;\n        }\n        System.out.println(ok ? \"YES\" : \"NO\");\n    }\n}\n",
"ride-queue":"import java.util.ArrayDeque;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int k = sc.nextInt();\n        int[] want = new int[n];\n        for (int i = 0; i < n; i++) {\n            want[i] = sc.nextInt();\n        }\n        ArrayDeque<Integer> q = new ArrayDeque<>();\n        for (int i = 1; i <= n; i++) {\n            q.add(i);\n        }\n        while (!q.isEmpty()) {\n            int m = Math.min(k, q.size());\n            int[] ride = new int[m];\n            StringBuilder sb = new StringBuilder();\n            for (int t = 0; t < m; t++) {\n                ride[t] = q.poll();\n                sb.append(ride[t]).append(' ');\n            }\n            System.out.println(sb.toString().trim());\n            for (int t = 0; t < m; t++) {\n                int p = ride[t];\n                want[p - 1]--;\n                if (want[p - 1] > 0) {\n                    q.add(p);\n                }\n            }\n        }\n    }\n}\n",
"updown":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int x = sc.nextInt();\n        int lo = 1, hi = n;\n        StringBuilder sb = new StringBuilder();\n        int count = 0;\n        while (lo <= hi) {\n            int mid = (lo + hi) / 2;\n            sb.append(mid).append(' ');\n            count++;\n            if (mid == x) {\n                break;\n            } else if (mid < x) {\n                lo = mid + 1;\n            } else {\n                hi = mid - 1;\n            }\n        }\n        System.out.println(sb.toString().trim());\n        System.out.println(count);\n    }\n}\n",
"hanoi":"import java.util.Scanner;\n\npublic class Main {\n    static void move(int n, int start, int via, int end) {\n        if (n == 0) {\n            return;\n        }\n        move(n - 1, start, end, via);\n        System.out.println(start + \" \" + end);\n        move(n - 1, via, start, end);\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        System.out.println((1 << n) - 1);\n        move(n, 1, 2, 3);\n    }\n}\n",
"maze-bfs":"import java.util.ArrayDeque;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int r = sc.nextInt();\n        int c = sc.nextInt();\n        String[] grid = new String[r];\n        for (int i = 0; i < r; i++) {\n            grid[i] = sc.next();\n        }\n        int[][] dist = new int[r][c];\n        for (int i = 0; i < r; i++) {\n            for (int j = 0; j < c; j++) {\n                dist[i][j] = -1;\n            }\n        }\n        int[] dy = {1, -1, 0, 0};\n        int[] dx = {0, 0, 1, -1};\n        ArrayDeque<int[]> q = new ArrayDeque<>();\n        dist[0][0] = 0;\n        q.add(new int[]{0, 0});\n        while (!q.isEmpty()) {\n            int[] cur = q.poll();\n            int y = cur[0], x = cur[1];\n            for (int d = 0; d < 4; d++) {\n                int ny = y + dy[d], nx = x + dx[d];\n                if (ny >= 0 && ny < r && nx >= 0 && nx < c && grid[ny].charAt(nx) == '.' && dist[ny][nx] == -1) {\n                    dist[ny][nx] = dist[y][x] + 1;\n                    q.add(new int[]{ny, nx});\n                }\n            }\n        }\n        System.out.println(dist[r - 1][c - 1]);\n    }\n}\n",
"stairs":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] dp = new int[n + 1];\n        dp[0] = 1;\n        for (int i = 1; i <= n; i++) {\n            dp[i] = dp[i - 1];\n            if (i >= 2) {\n                dp[i] += dp[i - 2];\n            }\n        }\n        System.out.println(dp[n]);\n    }\n}\n",
'add-two':`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        System.out.println(a + b);
    }
}
`,
'bubble-sort':`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) {
            arr[i] = sc.nextInt();
        }

        for (int i = 0; i < n - 1; i++) {
            for (int j = 0; j < n - 1 - i; j++) {
                if (arr[j] > arr[j + 1]) {
                    int tmp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = tmp;
                }
            }
        }

        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            sb.append(arr[i]).append(' ');
        }
        System.out.println(sb.toString().trim());
    }
}
`};

/* ---------- 학습용 Java 해석기 (부분 집합) ----------
   javac 대신 브라우저에서 바로 실행하며, 줄마다 변수와 배열 읽기/쓰기를 기록한다. */
const PSOL = {};
P.push({
  id:'circle-out', stage:'3. 자료구조', title:'원탁에서 차례로 빠지기', tags:['원형 연결 리스트','시뮬레이션','큐'], time:'1초', mem:'128 MB', level:'보통',
  complexity:{time:'O(N·K)', space:'O(N)'},
  viz:'ring',
  statement:'1번부터 N번까지 번호가 붙은 사람 N명이 원탁에 시계 방향으로 둘러앉아 있다. 1번부터 세기 시작해 K번째 사람이 자리에서 빠지고, 빠진 사람의 다음 사람부터 다시 1부터 센다. 모두 빠질 때까지 반복할 때, 빠지는 순서를 구하라.',
  input:'첫째 줄에 N과 K가 공백으로 구분되어 주어진다. (1 ≤ K ≤ N ≤ 12)',
  output:'빠지는 사람의 번호를 순서대로 한 줄에 공백으로 구분해 출력한다.',
  ex:[['7 3','3 6 2 7 5 1 4'],['5 2','2 4 1 5 3']],
  hint:'마지막 사람의 다음이 다시 첫 사람이 되도록 이어 두면(원형 연결 리스트), "다음 사람으로 이동"만 반복하면 된다. 한 사람을 빼는 일은 바로 앞 사람의 화살표가 그 사람을 건너뛰게 바꾸는 것이다. 배열로 풀 때는 (현재 위치 + K - 1) % 남은 인원 이 다음에 빠질 자리다.',
  code:['class Node:','    def __init__(self, value):','        self.value = value','        self.next = None','',
    'n, k = map(int, input().split())','head = Node(1)','tail = head','for v in range(2, n + 1):','    tail.next = Node(v)','    tail = tail.next',
    'tail.next = head   # 마지막 노드를 처음과 이어 원을 만든다','','prev, cur = tail, head','order = []','while len(order) < n:',
    '    for _ in range(k - 1):','        prev, cur = cur, cur.next','    order.append(cur.value)','    prev.next = cur.next   # cur를 건너뛰도록 다시 잇기','    cur = cur.next','print(*order)'],
  view:{r:14, y:1},
  parse(t){
    const w = t.trim().split(/\s+/).map(Number);
    if (w.length !== 2 || !w.every(Number.isInteger)) return 'N과 K 두 정수를 공백으로 구분해 입력하세요.';
    const [n, k] = w;
    if (!(1 <= k && k <= n && n <= 12)) return '시각화를 위해 1 ≤ K ≤ N ≤ 12 범위로 입력하세요.';
    return {n, k};
  },
  steps({n, k}){
    const S = [], R = ringR(n), alive = Array.from({length:n}, (_, i) => i + 1), next = {}, order = [];
    for (let v = 1; v <= n; v++) next[v] = v % n + 1;
    const pos = v => { const i = v - 1, a = 2 * Math.PI * i / n; return {x:R * Math.sin(a), z:-R * Math.cos(a)}; };
    let prev = n, cur = 1, built = n;
    const snap = (line, msg, o = {}) => {
      const items = [];
      for (let v = 1; v <= n; v++) {
        const gone = order.indexOf(v);
        if (gone >= 0) { items.push({id:'N'+v, node:true, val:v, small:true, x:(gone - (n-1)/2) * 1.0, z:R + 2.1, color:C.done}); continue; }
        if (v > built) continue;
        const p = pos(v);
        items.push({id:'N'+v, node:true, val:v, x:p.x, z:p.z, color: v === o.hot ? C.swap : v === cur && o.showCur !== false ? C.cmp : C.base});
      }
      for (let v = 1; v <= built; v++) {
        if (order.includes(v) && !(o.keepArrow === v)) continue;
        const t = next[v]; if (t == null || t > built) continue;
        const a = pos(v), b = pos(t);
        items.push({id:'A'+v, arrow:true, from:[a.x, a.z], to:[b.x, b.z], color: o.relink === v ? C.swap : o.fade === v ? '#c9cfd4' : '#58646d'});
      }
      if (o.flags !== false && built === n) {
        const pc = pos(cur), pp = pos(prev);
        items.push({id:'Fcur', tag:'cur', flag:true, x:pc.x * 1.32, z:pc.z * 1.32 + (pc.z > 0 ? .4 : 0)});
        if (prev !== cur) items.push({id:'Fprev', tag:'prev', flag:true, x:pp.x * 1.32, z:pp.z * 1.32 + (pp.z > 0 ? .4 : 0)});
      }
      const fp = o.focus ? pos(o.focus) : null;
      S.push({line, msg, items, quiz:o.quiz, pick:o.pick, done:o.done, out:o.out,
        meta:{focus: fp ? {x:fp.x * .45, z:fp.z * .45} : null, act:o.act || (fp ? 'read' : 'idle')},
        vars:{n, k, cur: built === n ? `노드 ${cur}` : '–', prev: built === n ? `노드 ${prev}` : '–', order:'[' + order.join(', ') + ']'},
        stats:{'이동 횟수':moves, '남은 사람':n - order.length}});
    };
    let moves = 0;
    built = 1; snap(6, `노드 1을 만들었어요. 사람 한 명이 노드 하나예요.`, {flags:false, focus:1});
    built = n; snap(9, `2번부터 ${n}번까지 노드를 만들어 앞 노드의 next 화살표로 차례로 이었어요.`, {flags:false, keepArrow:0});
    snap(11, `마지막 노드 ${n}의 next를 노드 1로 이으면 원이 닫혀요. 이제 끝이 없는 원형 연결 리스트예요.`, {flags:false, relink:n, focus:n, act:'swap',
      quiz:{q:`마지막 노드 ${n}의 next는 어디를 가리켜야 원이 될까요?`, opts:['None (비워 둔다)', '노드 1', `노드 ${n-1 || 1}`], ans:1, why:'마지막 노드가 처음 노드를 가리켜야 계속 next를 따라가도 끝나지 않고 원을 돌아요.'}});
    snap(13, `cur는 노드 1, prev는 그 바로 앞인 노드 ${n}에서 출발해요. prev는 나중에 화살표를 바꿔 달 때 필요해요.`, {focus:1});
    let round = 0;
    while (order.length < n) {
      round++;
      let tgt = cur; for (let s = 0; s < k - 1; s++) tgt = next[tgt];
      const live = alive.filter(v => !order.includes(v));
      let pkOut = round <= 3 ? {ask:`${round}번째로 빠질 사람을 눌러 보세요. 지금 cur(노드 ${cur})가 1번째, 화살표를 따라 ${k}번째예요.`, ids:live.map(v => 'N'+v), ans:'N'+tgt,
          names:id => `${id.slice(1)}번`, why:`화살표를 따라 ${k-1}칸 가면 ${k}번째 사람인 ${tgt}번에 도착해요.`, miss:() => `cur를 1번째로 세고, 화살표 방향으로 ${k}번째를 찾아요.`} : null;
      for (let s = 0; s < k - 1; s++) {
        prev = cur; cur = next[cur]; moves++;
        snap(17, `한 칸 이동: prev = 노드 ${prev}, cur = 노드 ${cur} (${s + 2}번째로 센 사람)`, {focus:cur, pick:pkOut}); pkOut = null;
      }
      const out = cur, nx = next[cur];
      snap(18, `${k}번째 사람은 노드 ${out}. order에 ${out}을(를) 넣어요.`, {hot:out, focus:out, act:'read',
        pick:pkOut,
        quiz: round <= 2 ? {q:`${round}번째로 빠질 사람은 누구일까요?`, opts:[...new Set([out, nx, prev, next[nx]])].sort((a, b) => a - b).map(v => `노드 ${v}`), ans:null, ansV:out,
          why:`cur에서 ${k-1}칸 이동하면 ${k}번째 사람인 노드 ${out}에 도착해요.`} : null});
      order.push(out);
      next[prev] = nx;
      snap(19, `prev(노드 ${prev})의 next를 노드 ${nx}로 바꿔 노드 ${out}을(를) 건너뛰어요. 원에서 빠진 노드는 아래 결과 줄로 내려가요.`, {relink:prev, focus:prev, act:'swap',
        pick: round <= 2 ? {ask:`노드 ${out}을(를) 원에서 빼야 해요. prev(노드 ${prev})의 화살표가 이제 가리킬 노드를 눌러 보세요.`, ids:alive.filter(v => !order.includes(v) || v === out).map(v => 'N'+v), ans:'N'+nx,
          names:id => `노드 ${id.slice(1)}`, why:`빠질 노드의 다음인 노드 ${nx}를 가리키면 원을 돌 때 노드 ${out}을(를) 건너뛰어요.`, miss:() => '빠질 노드를 건너뛰어 그 다음 노드와 이어야 해요.'} : null,
        quiz: round === 1 ? {q:`노드 ${out}을(를) 빼려면 prev(노드 ${prev})의 next를 어디로 바꿔야 할까요?`, opts:[`노드 ${out}`, `노드 ${nx}`, `노드 ${prev}`], ans:1, why:`빠질 노드의 다음 노드(${nx})를 가리키게 하면 원을 따라갈 때 노드 ${out}을(를) 다시 만나지 않아요.`} : null});
      cur = nx;
      if (order.length < n) snap(20, `cur를 노드 ${cur}로 옮겨 다음 세기를 시작해요.`, {focus:cur});
    }
    snap(21, `모두 빠졌어요. 순서는 ${order.join(' ')}예요. 화살표를 ${moves}번 따라갔어요.`, {flags:false, out:order.join(' '), done:true});
    for (const s of S) if (s.quiz && s.quiz.ans === null) s.quiz.ans = s.quiz.opts.indexOf('노드 ' + s.quiz.ansV);
    return S;
  }
});
{ const ORD = ['add-two','bracket','ride-queue','circle-out','bubble-sort','updown','hanoi','maze-bfs','stairs']; P.sort((a, b) => ORD.indexOf(a.id) - ORD.indexOf(b.id)); }

/* ---------- 풀이 생각하기 자료: goal(무엇을 묻나), ask(접근법 고르기), hand(손으로 풀기 안내), hints(단계별 힌트) ---------- */
const THINK = {
'add-two':{
  goal:'입력 한 줄에서 수 두 개를 꺼내 더하는 문제예요. 핵심은 "글자"를 "수"로 바꾸는 것이에요.',
  ask:[{q:'입력 "3 4"를 읽으면 처음에 어떤 모양일까요?', opts:[
    {t:'정수 3과 4', ok:false, why:'input()은 언제나 문자열을 돌려줘요. 숫자처럼 보여도 아직 글자예요.'},
    {t:'문자열 "3 4" 한 줄', ok:true, why:'한 줄 전체가 문자열이에요. 공백으로 잘라(split) 두 조각을 만든 뒤 int로 바꿔요.'},
    {t:'리스트 [3, 4]', ok:false, why:'저절로 리스트가 되지는 않아요. split()을 해야 조각으로 나뉘어요.'}]}],
  hand:'블록으로 더하기를 직접 해 봐요. 글자를 수로 바꾸고, 두 묶음을 한 칸에 모아요.',
  hints:['input()으로 읽은 값은 문자열이에요.','split()으로 공백 기준으로 자르면 조각 두 개가 나와요.','map(int, ...)이나 int(...)로 각 조각을 정수로 바꾼 뒤 더해요.']},
'bubble-sort':{
  goal:'이웃한 두 명만 자리를 바꿀 수 있을 때 줄을 키 순서로 세우는 문제예요. 어떤 순서로 비교하고 바꾸는지가 핵심이에요.',
  ask:[{q:'"이웃한 두 명만 바꿀 수 있다"는 조건에 맞는 방법은?', opts:[
    {t:'앞에서부터 옆 사람과 비교해 큰 사람을 뒤로 보내기를 반복', ok:true, why:'버블 정렬이에요. 한 회차가 끝날 때마다 가장 큰 값이 맨 뒤에 자리 잡아요.'},
    {t:'가장 작은 사람을 찾아 맨 앞 사람과 바로 바꾸기', ok:false, why:'선택 정렬도 정렬은 되지만, 멀리 떨어진 두 명을 바꾸니 이 문제의 조건에 맞지 않아요.'},
    {t:'아무 두 명이나 골라 순서가 틀리면 바꾸기', ok:false, why:'언젠가는 정렬되겠지만 언제 끝나는지 보장이 없어요. 규칙이 있는 순서가 필요해요.'}]},
   {q:'N명을 정렬하려면 회차가 최대 몇 번 필요할까요?', opts:[
    {t:'1번', ok:false, why:'한 회차에는 가장 큰 값 하나만 확실히 자리를 잡아요.'},
    {t:'N - 1번', ok:true, why:'회차마다 하나씩 맨 뒤에 확정되니, N - 1개가 확정되면 남은 하나도 저절로 맞아요.'},
    {t:'N × N번', ok:false, why:'비교 횟수는 N²에 가깝지만, 회차 수는 N - 1번이에요.'}]}],
  hand:'예제 1의 학생들을 직접 정렬해 봐요. 비교할 두 명을 누르고, 바꿀지 정하고, 회차마다 맨 뒤로 갈 학생을 맞혀요.',
  hints:['한 회차 동안 앞에서부터 이웃한 두 명씩 비교해요.','왼쪽이 더 크면 두 명을 바꿔요. 그러면 큰 값이 계속 뒤로 밀려나요.','회차가 끝나면 맨 뒤는 확정이에요. 다음 회차는 그 앞까지만 보면 돼요(n - 1 - i).']},
'bracket':{
  goal:'괄호가 "가장 최근에 연 것부터" 올바르게 닫히는지 확인하는 문제예요.',
  ask:[{q:'닫는 괄호가 나왔을 때 짝을 확인할 괄호는 어느 것일까요?', opts:[
    {t:'가장 처음에 연 괄호', ok:false, why:'([)]처럼 처음 연 것과 비교하면 틀린 문자열도 통과해 버려요.'},
    {t:'가장 최근에 열고 아직 안 닫힌 괄호', ok:true, why:'괄호는 안쪽부터 닫혀요. 마지막에 넣은 것을 먼저 꺼내는 스택이 딱 맞아요.'},
    {t:'같은 종류의 괄호 아무거나', ok:false, why:'개수만 맞으면 통과하게 돼서 ([)] 같은 경우를 잡지 못해요.'}]},
   {q:'그렇다면 어떤 자료구조를 쓸까요?', opts:[
    {t:'스택 (마지막에 넣은 것을 먼저 꺼냄)', ok:true, why:'여는 괄호는 쌓고, 닫는 괄호가 오면 맨 위를 꺼내 비교해요.'},
    {t:'큐 (먼저 넣은 것을 먼저 꺼냄)', ok:false, why:'큐는 가장 처음에 연 괄호를 꺼내요. 괄호 짝 맞추기와 순서가 반대예요.'},
    {t:'정수 카운터 하나', ok:false, why:'괄호가 한 종류라면 카운터로도 되지만, ( 와 [ 두 종류가 섞이면 순서를 기억해야 해요.'}]}],
  hand:'예제 1의 괄호를 한 글자씩 처리해 봐요. 여는 괄호를 쌓고, 닫는 괄호가 오면 스택에서 꺼낼 블록을 직접 눌러요.',
  hints:['여는 괄호는 스택에 쌓아 둬요.','닫는 괄호가 오면 스택 맨 위를 꺼내 짝이 맞는지 봐요. 스택이 비어 있으면 그 자리에서 실패예요.','끝까지 읽은 뒤 스택에 괄호가 남아 있어도 실패예요.']},
'ride-queue':{
  goal:'줄 맨 앞에서 K명씩 태우고, 더 타고 싶은 사람은 줄 맨 뒤로 보내는 과정을 그대로 따라 하는 문제예요.',
  ask:[{q:'줄을 표현하기에 알맞은 자료구조는?', opts:[
    {t:'큐 (앞에서 꺼내고 뒤에 넣기)', ok:true, why:'먼저 선 사람이 먼저 타고, 다시 타려는 사람은 맨 뒤에 서요. 파이썬에서는 deque를 써요.'},
    {t:'스택 (위에서 넣고 위에서 꺼내기)', ok:false, why:'스택이면 가장 늦게 온 사람이 먼저 타게 돼요. 줄과 반대예요.'},
    {t:'정렬된 리스트', ok:false, why:'번호 순서가 아니라 줄 선 순서가 중요해요.'}]}],
  hand:'예제 1의 손님들을 직접 태워 봐요. 회차마다 탈 손님을 누르고, 다 타지 못한 손님이 어디로 갈지 골라요.',
  hints:['줄은 큐예요. 앞에서 꺼내고(popleft) 뒤에 넣어요(append).','한 회차에 min(K, 줄 길이)명을 꺼내 태우고 출력해요.','탄 사람은 남은 횟수를 1 줄이고, 아직 남았으면 줄 맨 뒤에 다시 넣어요.']},
'circle-out':{
  goal:'원을 따라 K번째 사람을 계속 빼내는 순서를 구하는 문제예요. "다음 사람"을 어떻게 표현하고, 한 명을 어떻게 빼는지가 핵심이에요.',
  ask:[{q:'원탁의 "다음 사람"을 표현하는 좋은 방법은?', opts:[
    {t:'마지막 사람의 next가 첫 사람을 가리키는 원형 연결 리스트', ok:true, why:'next만 따라가면 끝없이 원을 돌 수 있어요. 한 명을 빼는 것도 화살표 하나만 바꾸면 돼요.'},
    {t:'일반 리스트에서 인덱스를 1씩 늘리기만 하기', ok:false, why:'끝에 닿으면 처음으로 돌아가야 해요. % 연산으로 감싸야 원이 돼요.'},
    {t:'번호를 정렬해 두고 K칸씩 건너뛰기', ok:false, why:'사람이 빠질수록 간격이 달라져서 단순히 건너뛰면 안 돼요.'}]},
   {q:'연결 리스트에서 cur 노드를 빼려면?', opts:[
    {t:'바로 앞 노드(prev)의 next를 cur의 다음 노드로 바꾼다', ok:true, why:'앞 사람이 빠질 사람을 건너뛰고 그 다음 사람을 가리키면, 원에서 사라진 것과 같아요.'},
    {t:'cur의 next를 None으로 바꾼다', ok:false, why:'앞 사람은 여전히 cur를 가리키고 있어서 원에서 빠지지 않아요.'},
    {t:'cur의 값을 0으로 바꾼다', ok:false, why:'노드는 그대로 남아 있어서 다음에 셀 때 또 세게 돼요.'}]}],
  hand:'예제 1로 직접 해 봐요. 화살표를 따라 세어 빠질 사람을 누르고, 앞 사람의 화살표를 어디로 바꿀지 눌러요.',
  hints:['마지막 노드의 next를 첫 노드와 이어 원을 만들어요.','cur에서 next를 K - 1번 따라가면 K번째 사람이에요. 이때 prev도 함께 옮겨요.','prev.next = cur.next 로 cur를 건너뛰고, cur = cur.next 에서 다시 세요. 리스트로 풀면 idx = (idx + K - 1) % 남은 인원 이에요.']},
'updown':{
  goal:'숨은 수를 가장 적게 불러서 찾는 방법을 따라 하는 문제예요. 한 번 부를 때마다 후보를 얼마나 줄일 수 있는지가 핵심이에요.',
  ask:[{q:'1~15 중 숨은 수를 찾을 때 처음에 부르기 가장 좋은 수는?', opts:[
    {t:'1', ok:false, why:'"업"이라고 하면 후보가 1개밖에 안 줄어요.'},
    {t:'8 (가운데)', ok:true, why:'답이 업이든 다운이든 후보가 절반으로 줄어요. 이분 탐색이에요.'},
    {t:'15', ok:false, why:'"다운"이면 후보가 1개만 줄어요.'}]},
   {q:'"업"이라는 답을 들었을 때 범위는 어떻게 바꿀까요?', opts:[
    {t:'lo = mid', ok:false, why:'mid는 이미 아니라고 확인했어요. 범위에 남겨 두면 같은 수를 다시 부를 수 있어요.'},
    {t:'lo = mid + 1', ok:true, why:'mid와 그 아래는 모두 버려요.'},
    {t:'hi = mid - 1', ok:false, why:'그건 "다운"일 때예요.'}]}],
  hand:'예제 1의 숨은 수를 직접 찾아봐요. 부를 수를 막대에서 누르고, 대답에 따라 범위를 줄여요.',
  hints:['후보 범위를 lo, hi 두 변수로 기억해요.','가운데 mid = (lo + hi) // 2를 불러요. 파이썬에서 /는 소수가 되니 //를 써요.','업이면 lo = mid + 1, 다운이면 hi = mid - 1. lo > hi가 되거나 찾으면 멈춰요.']},
'hanoi':{
  goal:'원판 N개를 옮기는 문제를 "원판 N-1개를 옮기는 문제" 두 번과 원판 하나 옮기기로 나누는 문제예요.',
  ask:[{q:'가장 큰 원판을 1번에서 3번으로 옮기려면 그 직전에 나머지 원판은 어디 있어야 할까요?', opts:[
    {t:'1번 기둥 (그대로)', ok:false, why:'가장 큰 원판 위에 원판이 있으면 움직일 수 없어요.'},
    {t:'2번 기둥에 모두', ok:true, why:'남는 기둥에 모두 치워야 가장 큰 원판이 3번으로 갈 수 있어요. 그 치우기가 "N-1개 옮기기" 문제예요.'},
    {t:'3번 기둥에 모두', ok:false, why:'3번에 있으면 가장 큰 원판을 그 위에 올릴 수 없어요.'}]},
   {q:'그러면 어떤 방법으로 코드를 짤까요?', opts:[
    {t:'재귀: move(N) 안에서 move(N-1)을 두 번 부른다', ok:true, why:'N-1개 치우기, 큰 원판 옮기기, N-1개 다시 얹기. 작은 문제가 같은 모양이라 재귀가 딱 맞아요.'},
    {t:'모든 이동 순서를 다 만들어 보고 가장 짧은 것 고르기', ok:false, why:'답은 나오지만 경우의 수가 너무 많아요.'},
    {t:'작은 원판부터 차례로 3번에 옮기기', ok:false, why:'작은 원판 위에 큰 원판을 올릴 수 없어서 막혀요.'}]}],
  hand:'예제 1의 원판을 직접 옮겨 봐요. 옮길 원판과 도착할 기둥을 3D에서 눌러요. 왼쪽 호출 스택이 지금 무엇을 하는 중인지 알려 줘요.',
  hints:['move(n, start, via, end)는 "n개를 start에서 end로" 옮기는 함수라고 정해요.','위의 n-1개를 via로 치우고(move(n-1, start, end, via)), 맨 아래를 end로 옮겨요.','치워 둔 n-1개를 다시 end로(move(n-1, via, start, end)). n == 0이면 아무것도 안 하고 끝나요. 횟수는 2^n - 1이에요.']},
'maze-bfs':{
  goal:'출발 칸에서 도착 칸까지 가장 적게 움직이는 횟수를 구하는 문제예요. 가까운 칸부터 차례로 퍼져 나가는 것이 핵심이에요.',
  ask:[{q:'최소 이동 횟수를 찾기에 알맞은 방법은?', opts:[
    {t:'BFS: 거리 0, 1, 2… 순서로 가까운 칸부터 방문', ok:true, why:'처음 도착 칸에 닿은 순간의 거리가 곧 최단 거리예요.'},
    {t:'DFS: 한 방향으로 끝까지 가 보고 막히면 돌아오기', ok:false, why:'처음 찾은 길이 가장 짧다는 보장이 없어요. 모든 길을 다 봐야 해요.'},
    {t:'오른쪽과 아래로만 가기', ok:false, why:'벽을 돌아가려면 위나 왼쪽으로 가야 할 때도 있어요.'}]},
   {q:'BFS에서 다음에 볼 칸을 담는 자료구조는?', opts:[
    {t:'큐 (먼저 넣은 칸을 먼저 꺼냄)', ok:true, why:'먼저 넣은 칸이 더 가까운 칸이라, 큐가 거리 순서를 지켜 줘요.'},
    {t:'스택 (나중에 넣은 칸을 먼저 꺼냄)', ok:false, why:'스택을 쓰면 DFS처럼 한 방향으로 깊이 들어가요.'},
    {t:'아무 순서나 상관없다', ok:false, why:'순서가 섞이면 먼 칸이 먼저 처리돼 거리가 틀릴 수 있어요.'}]}],
  hand:'예제 1의 미로를 직접 퍼뜨려 봐요. 큐에서 꺼낼 칸을 누르고, 거기서 한 번에 갈 수 있는 새 칸들을 눌러요.',
  hints:['dist 표를 -1로 채우고, 출발 칸만 0으로 두고 큐에 넣어요.','큐 앞에서 칸을 꺼내 상하좌우를 봐요. 범위 안이고, 벽이 아니고, dist가 -1인 칸만 새로 가요.','새 칸의 거리는 꺼낸 칸 + 1. 큐 뒤에 넣어요. 큐가 비면 도착 칸의 dist를 출력해요.']},
'stairs':{
  goal:'N칸을 오르는 방법의 수를 작은 칸부터 차례로 구해 표에 적는 문제예요.',
  ask:[{q:'N칸까지 오르는 모든 방법을 하나하나 다 세면 어떤 문제가 있을까요?', opts:[
    {t:'N이 커지면 방법이 너무 많아 시간이 오래 걸린다', ok:true, why:'방법의 수는 빠르게 늘어나요(N=40이면 1억 넘게). 이미 센 결과를 다시 쓰는 방법이 필요해요.'},
    {t:'아무 문제 없다', ok:false, why:'작은 N에서는 되지만 N이 커지면 너무 느려요.'},
    {t:'답이 틀리게 나온다', ok:false, why:'답은 맞지만 너무 느려요.'}]},
   {q:'i번째 칸에 오는 방법의 수 dp[i]는 무엇으로 구할 수 있을까요?', opts:[
    {t:'dp[i-1] + dp[i-2]', ok:true, why:'마지막 한 걸음이 1칸이면 i-1칸에서, 2칸이면 i-2칸에서 왔어요. 두 경우를 더해요.'},
    {t:'dp[i-1] × 2', ok:false, why:'두 경우가 서로 다른 칸에서 출발하니 같은 값을 두 번 더하는 게 아니에요.'},
    {t:'i × 2', ok:false, why:'규칙을 짐작한 식이라 실제 값과 맞지 않아요. 3칸은 3가지예요.'}]}],
  hand:'표를 직접 채워 봐요. 각 칸에 오기 바로 전에 있었을 수 있는 칸을 눌러요.',
  hints:['dp[i]를 "i칸까지 오르는 방법의 수"라고 정해요.','마지막 걸음은 1칸 아니면 2칸이에요. 그래서 dp[i] = dp[i-1] + dp[i-2].','dp[0] = 1, dp[1] = 1에서 시작해 작은 칸부터 채우고 dp[N]을 출력해요.']}
};
for (const p of P) if (THINK[p.id] && !p.think) p.think = THINK[p.id];
/* 수도코드 모범 답안(pseudo)과 핵심 생각 체크리스트(keys) */
Object.assign(THINK['add-two'], {pseudo:'한 줄을 읽는다\n공백으로 잘라 두 조각을 만든다\n두 조각을 각각 정수로 바꿔 A, B에 넣는다\nA + B를 출력한다',
  keys:['입력은 문자열이라 정수로 바꿔야 한다','공백을 기준으로 두 값을 나눈다','더한 값을 출력한다']});
Object.assign(THINK['bubble-sort'], {pseudo:'N과 키 목록을 읽는다\n회차 i를 0부터 N-2까지 반복:\n    j를 0부터 N-2-i까지 반복:\n        j번 키 > j+1번 키이면 두 자리를 바꾼다\n목록을 공백으로 이어 출력한다',
  keys:['바로 옆 두 값(j, j+1)만 비교한다','왼쪽이 더 크면 자리를 바꾼다','회차가 끝날 때마다 맨 뒤 하나가 확정되어 비교 범위가 줄어든다','회차는 N-1번이면 충분하다']});
Object.assign(THINK['bracket'], {pseudo:'문자열을 읽고 빈 스택을 만든다\n글자를 하나씩 보면서:\n    여는 괄호면 스택에 넣는다\n    닫는 괄호면:\n        스택이 비었으면 NO\n        맨 위를 꺼내 짝이 다르면 NO\n끝까지 읽은 뒤 스택이 비어 있으면 YES, 아니면 NO',
  keys:['여는 괄호는 스택에 쌓는다','닫는 괄호는 스택 맨 위와 짝을 비교한다','닫을 때 스택이 비어 있으면 실패','끝났을 때 스택에 남아 있으면 실패']});
Object.assign(THINK['ride-queue'], {pseudo:'N, K와 타고 싶은 횟수를 읽는다\n1번부터 N번까지 큐에 넣는다\n큐가 빌 때까지:\n    앞에서 min(K, 큐 길이)명을 꺼내 이번 회차 탑승자로 한다\n    탑승자를 출력한다\n    탑승자마다 남은 횟수를 1 줄이고, 아직 남았으면 큐 뒤에 넣는다',
  keys:['줄은 큐: 앞에서 꺼내고 뒤에 넣는다','한 회차에 최대 K명, 남은 사람이 적으면 남은 사람 모두','탄 사람은 남은 횟수를 1 줄인다','더 탈 사람은 줄 맨 뒤로 간다']});
Object.assign(THINK['circle-out'], {pseudo:'N, K를 읽는다\n1~N 노드를 만들고 마지막 노드의 다음을 첫 노드로 잇는다\ncur = 첫 노드, prev = 마지막 노드\n모두 빠질 때까지:\n    K-1번: prev = cur, cur = cur의 다음\n    cur의 번호를 순서에 넣는다\n    prev의 다음을 cur의 다음으로 바꾼다\n    cur = cur의 다음\n순서를 출력한다',
  keys:['마지막 사람의 다음은 첫 사람(원)','현재 사람을 1번째로 세어 K-1칸 이동하면 K번째','빼는 것은 앞 사람(prev)의 연결을 건너뛰게 바꾸는 것','뺀 사람의 다음 사람부터 다시 센다']});
Object.assign(THINK['updown'], {pseudo:'N, X를 읽는다\nlo = 1, hi = N\nlo <= hi인 동안:\n    mid = (lo + hi) // 2를 부르고 기록한다\n    mid == X이면 멈춘다\n    mid < X(업)이면 lo = mid + 1\n    아니면(다운) hi = mid - 1\n부른 수들과 부른 횟수를 출력한다',
  keys:['후보 범위를 lo, hi로 기억한다','가운데(mid)를 불러 후보를 절반으로 줄인다','업이면 lo = mid + 1, 다운이면 hi = mid - 1 (mid는 버린다)','정수 나눗셈 //를 쓴다']});
Object.assign(THINK['hanoi'], {pseudo:'함수 move(n, 출발, 경유, 도착):\n    n이 0이면 끝\n    move(n-1, 출발, 도착, 경유)   # 위의 n-1개를 치운다\n    "출발 도착"을 출력한다          # 맨 아래 원판을 옮긴다\n    move(n-1, 경유, 출발, 도착)   # 치운 것을 다시 얹는다\nN을 읽고 2^N - 1을 출력한다\nmove(N, 1, 2, 3)',
  keys:['N개 옮기기 = N-1개 치우기 + 가장 큰 원판 옮기기 + N-1개 다시 얹기','같은 모양의 작은 문제라 함수가 자기 자신을 부른다(재귀)','n이 0이면 아무것도 하지 않는 종료 조건','횟수는 2^N - 1']});
Object.assign(THINK['maze-bfs'], {pseudo:'R, C와 미로를 읽는다\n거리표를 모두 -1로 채우고 출발 칸만 0으로 한다\n큐에 출발 칸을 넣는다\n큐가 빌 때까지:\n    앞에서 칸을 꺼낸다\n    상하좌우 이웃마다:\n        미로 안이고, 벽이 아니고, 거리가 -1이면\n            거리 = 꺼낸 칸 거리 + 1, 큐 뒤에 넣는다\n도착 칸의 거리를 출력한다',
  keys:['가까운 칸부터 퍼지는 BFS, 큐를 쓴다','처음 방문한 칸만 거리를 적고 큐에 넣는다(-1 확인)','이웃의 거리 = 꺼낸 칸 거리 + 1','벽과 미로 밖은 건너뛴다','도착 못 하면 -1이 그대로 남는다']});
Object.assign(THINK['stairs'], {pseudo:'N을 읽는다\ndp[0] = 1, dp[1] = 1\ni를 2부터 N까지:\n    dp[i] = dp[i-1] + dp[i-2]\ndp[N]을 출력한다',
  keys:['dp[i] = i칸까지 오르는 방법의 수로 정한다','마지막 걸음이 1칸이면 i-1칸, 2칸이면 i-2칸에서 왔다','dp[0] = 1로 시작해야 식이 맞는다','작은 칸부터 차례로 채운다']});
function ringR(n){ return Math.max(1.8, n * 1.25 / (2 * Math.PI)); }
STARTER['circle-out'] = `n, k = map(int, input().split())
people = list(range(1, n + 1))   # 원탁에 앉은 사람들
order = []
idx = 0                          # 지금 세기 시작하는 자리

while people:
    # idx에서 k번째 사람의 자리를 구해서
    # 그 사람을 people에서 빼고 order에 넣어 보세요.
    break

print(*order)
`;
JSTARTER['circle-out'] = `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int k = sc.nextInt();
        ArrayList<Integer> people = new ArrayList<>();
        for (int i = 1; i <= n; i++) {
            people.add(i);
        }
        ArrayList<Integer> order = new ArrayList<>();
        int idx = 0;

        while (!people.isEmpty()) {
            // idx에서 k번째 사람의 자리를 구해서
            // 그 사람을 people에서 빼고 order에 넣어 보세요.
            break;
        }

        StringBuilder sb = new StringBuilder();
        for (int x : order) {
            sb.append(x).append(' ');
        }
        System.out.println(sb.toString().trim());
    }
}
`;
PSOL['circle-out'] = `n, k = map(int, input().split())
people = list(range(1, n + 1))   # 원탁에 앉은 사람들
order = []
idx = 0                          # 지금 세기 시작하는 자리

while people:
    idx = (idx + k - 1) % len(people)
    order.append(people.pop(idx))

print(*order)
`;
JSOL['circle-out'] = `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int k = sc.nextInt();
        ArrayList<Integer> people = new ArrayList<>();
        for (int i = 1; i <= n; i++) {
            people.add(i);
        }
        ArrayList<Integer> order = new ArrayList<>();
        int idx = 0;

        while (!people.isEmpty()) {
            idx = (idx + k - 1) % people.size();
            order.add(people.remove(idx));
        }

        StringBuilder sb = new StringBuilder();
        for (int x : order) {
            sb.append(x).append(' ');
        }
        System.out.println(sb.toString().trim());
    }
}
`;

/* ---- 커리큘럼 b1 문제 묶음 ---- */
P.push(
{
  id:'apple-split', stage:'1. 워밍업', title:'사과 나눠 담기', tags:['사칙연산','몫과 나머지'], time:'1초', mem:'128 MB', level:'보통',
  complexity:{time:'O(1)', space:'O(1)'},
  statement:'사과 N개를 바구니 K개에 똑같은 개수씩 최대한 많이 나눠 담으려고 한다. 바구니 하나에 담기는 사과 수와, 담지 못하고 남는 사과 수를 구하라.',
  input:'한 줄에 N과 K가 공백으로 구분되어 주어진다. (1 ≤ N ≤ 20, 1 ≤ K ≤ 5)',
  output:'바구니 하나에 담긴 사과 수와 남은 사과 수를 공백으로 구분해 출력한다.',
  ex:[['10 3','3 1'],['7 2','3 1'],['12 4','3 0']],
  hint:'// 는 몫(나눗셈에서 소수점 아래를 버린 값), % 는 나머지를 구한다. 10 // 3 = 3, 10 % 3 = 1.',
  code:['n, k = map(int, input().split())','each = n // k','left = n % k','print(each, left)'],
  view:{r:13, y:2.5},
  parse(t){
    const w = t.trim().split(/\s+/).map(Number);
    if (w.length !== 2) return 'N과 K 두 수를 입력하세요.';
    const [n, k] = w;
    if (!Number.isInteger(n) || n < 1 || n > 20) return 'N은 1 이상 20 이하로 입력하세요.';
    if (!Number.isInteger(k) || k < 1 || k > 5) return 'K는 1 이상 5 이하로 입력하세요.';
    return {n, k};
  },
  steps({n, k}){
    const each = Math.floor(n / k), left = n % k, S = [];
    const BX = b => (b - (k - 1) / 2) * 1.7 - 1, LX = BX(k - 1) + 2.6;
    const cnt = Array(k).fill(0); let lf = 0, rest = n;
    const snap = (line, msg, extra = {}) => {
      const items = [];
      cnt.forEach((c, b) => { for (let i = 0; i < c; i++) items.push({id:`a${b}_${i}`, x:BX(b), y:.5 + i*1.05, color:'#e5484d'}); items.push({id:'bf'+b, tag:`바구니 ${b+1}`, x:BX(b), y:-.8}); if (c) items.push({id:'bt'+b, tag:`${c}개`, x:BX(b), y:2}); });
      for (let i = 0; i < lf; i++) items.push({id:'l'+i, x:LX, y:.5 + i*1.05, color:C.b});
      items.push({id:'lf', tag:'남는 사과', x:LX, y:-.8});
      if (rest) items.push({id:'rest', tag:`아직 나누지 않은 사과 ${rest}개`, x:BX(0) - 2.4, y:2.4});
      if (extra.out) items.push({id:'res', tag:extra.out, x:0, y:4, big:true});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out:extra.out, done:!!extra.out, vars:extra.vars || {n, k}});
    };
    snap(0, `사과 ${n}개와 바구니 ${k}개가 있습니다.`);
    const o1 = [...new Set([String(each), (n / k).toFixed(2).replace(/\.?0+$/, ''), String(each + 1)])];
    for (let r = 0; r < each; r++) {
      cnt.fill(r + 1); rest -= k;
      snap(1, `${r+1}바퀴째: 바구니마다 사과를 한 개씩 넣었습니다. 남은 사과 ${rest}개.`, {vars:{n, k, 'n // k':'계산 중'},
        pick: r === 0 && k > 1 ? {ask:`바구니마다 사과를 하나씩 넣는 한 바퀴에는 사과가 몇 개 쓰일까요?`, acts:[...new Set([`${k}개`, '1개', `${n}개`])], ans:`${k}개`, why:`바구니가 ${k}개라서 한 바퀴에 ${k}개씩 줄어요. 이렇게 몇 바퀴 도는지가 몫 n // k예요.`} : null,
        quiz: r === 0 ? {q:`사과 ${n}개를 바구니 ${k}개에 똑같이 나누면, 바구니 하나에 몇 개씩 담길까요? (n // k)`, opts:o1, ans:0,
          why:`한 바퀴에 ${k}개씩 들어가고, ${n}개로는 ${each}바퀴를 다 돌 수 있습니다. //는 소수점 아래를 버린 몫입니다.`} : null});
    }
    if (!each) snap(1, `사과가 바구니 수보다 적어서 한 바퀴도 돌 수 없습니다. n // k = 0.`, {vars:{n, k, each:0}});
    lf = left; rest = 0;
    const o2 = [...new Set([left, k - left, each])].sort((a, b) => a - b);
    snap(2, `더 이상 모든 바구니에 하나씩 넣을 수 없어 ${left}개가 남았습니다. 이것이 나머지 n % k입니다.`, {vars:{n, k, each, left},
      pick:{ask:`${each}바퀴를 돌고 나면 사과가 몇 개 남을까요?`, acts:[...new Set([left, k - left, each])].sort((a, b) => a - b).map(x => x + '개'), ans:left + '개', why:`${n} - ${k} × ${each} = ${left}. 이것이 나머지 n % k예요.`},
      quiz:{q:`남는 사과는 몇 개일까요? (n % k)`, opts:o2.map(String), ans:o2.indexOf(left), why:`${n} = ${k} × ${each} + ${left}. 나누고 남은 ${left}개가 나머지입니다.`}});
    snap(3, `"${each} ${left}"를 출력합니다.`, {out:`${each} ${left}`, vars:{n, k, each, left},
      pick: each !== left ? {ask:'무엇을 출력할까요?', acts:[`${each} ${left}`, `${left} ${each}`], ans:`${each} ${left}`, why:'바구니 하나에 담긴 개수(몫)를 먼저, 남는 개수(나머지)를 나중에 출력해요.'} : null});
    return S;
  }
},
{
  id:'even-odd-light', stage:'1. 워밍업', title:'홀짝 신호등', tags:['조건문','반복문','나머지'], time:'1초', mem:'128 MB', level:'쉬움',
  complexity:{time:'O(N)', space:'O(N)'},
  statement:'숫자 N개가 차례로 신호등을 지나간다. 짝수가 지나가면 초록불(G), 홀수가 지나가면 빨간불(R)이 켜진다. 켜진 불을 순서대로 이어 붙인 문자열을 출력하라.',
  input:'첫째 줄에 N이 주어진다. (1 ≤ N ≤ 10) 둘째 줄에 0 이상 20 이하의 정수 N개가 공백으로 구분되어 주어진다.',
  output:'G와 R로 이루어진 길이 N의 문자열을 출력한다.',
  ex:[['5\n3 8 0 7 12','RGGRG'],['4\n1 2 3 4','RGRG']],
  hint:'짝수는 2로 나눈 나머지가 0인 수이다. x % 2 == 0으로 확인한다. 0도 2로 나누어떨어지므로 짝수이다.',
  code:['n = int(input())','nums = list(map(int, input().split()))',"lights = ''",'for x in nums:','    if x % 2 == 0:',"        lights += 'G'",'    else:',"        lights += 'R'",'print(lights)'],
  view:{r:14, y:2.5},
  parse(t){
    const L = t.trim().split(/\n+/);
    if (L.length < 2) return '첫째 줄에 N, 둘째 줄에 수 N개를 입력하세요.';
    const n = Number(L[0]), v = L[1].trim().split(/\s+/).map(Number);
    if (!Number.isInteger(n) || n < 1 || n > 10) return 'N은 1 이상 10 이하로 입력하세요.';
    if (v.length !== n || !v.every(x => Number.isInteger(x) && x >= 0 && x <= 20)) return `0~20 사이 정수를 정확히 ${n}개 입력하세요.`;
    return {n, v};
  },
  steps({n, v}){
    const S = [], X = i => (i - (n - 1) / 2) * 1.3, RED = '#e5484d';
    let lights = '', ci = null;
    const snap = (line, msg, extra = {}) => {
      const items = v.map((x, i) => ({id:'n'+i, x:X(i), y:0, h:.4 + x*.22, w:1, bar:true, val:x,
        color: i < lights.length ? (lights[i] === 'G' ? C.done : RED) : i === ci ? C.cmp : C.base}));
      if (ci != null) items.push({id:'px', tag:'x', x:X(ci), y:-.8});
      items.push({id:'L', tag: lights ? `lights = "${lights}"` : 'lights = ""', x:0, y:6, big:true});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out:extra.out, done:!!extra.out,
        vars:{n, x: ci != null ? v[ci] : '–', 'x % 2': ci != null ? v[ci] % 2 : '–', lights:`"${lights}"`}});
    };
    snap(2, `숫자 ${n}개가 줄을 섰습니다. 막대 높이가 숫자 크기입니다.`);
    let asked = 0;
    for (let i = 0; i < n; i++) {
      ci = i; const x = v[i], even = x % 2 === 0;
      const quiz = (i === 0 || (x === 0 && asked < 2)) && asked < 2 ? (asked++, {q:`x = ${x}. 신호등은 어떤 색으로 켜질까요?`, opts:['초록 (G)','빨강 (R)'], ans: even ? 0 : 1,
        why: x === 0 ? '0 % 2 = 0이므로 0은 짝수입니다. 초록불이 켜집니다.' : `${x} % 2 = ${x % 2}이므로 ${even ? '짝수라 초록' : '홀수라 빨강'}불입니다.`}) : null;
      snap(4, `x = ${x}. ${x} % 2 = ${x % 2}${even ? ' → 짝수' : ' → 홀수'}.`, {quiz});
      lights += even ? 'G' : 'R';
      snap(even ? 5 : 7, `${even ? '초록' : '빨간'}불! lights 끝에 '${even ? 'G' : 'R'}'를 붙입니다.`,
        {pick: i < 4 ? {ask:`x = ${x}. ${x} % 2 = ${x % 2}예요. 어떤 불을 켤까요?`, acts:['초록 G','빨강 R'], ans: even ? '초록 G' : '빨강 R', why: even ? `2로 나눈 나머지가 0이면 짝수라 초록이에요.${x === 0 ? ' 0도 짝수예요.' : ''}` : '2로 나눈 나머지가 1이면 홀수라 빨강이에요.'} : null});
    }
    ci = null;
    snap(8, `"${lights}"를 출력합니다.`, {out:lights});
    return S;
  }
},
{
  id:'piggy-bank', stage:'1. 워밍업', title:'돼지 저금통', tags:['반복문','break','누적'], time:'1초', mem:'128 MB', level:'보통',
  legend:{'#2f6fed':'오늘 넣는 돈', '#cfe0ff':'이미 더한 날', '#f08a24':'지금까지 모은 합', '#00a862':'목표를 채운 합'},
  complexity:{time:'O(N)', space:'O(N)'},
  statement:'N일 동안 매일 저금한 금액이 주어진다. 첫날부터 차례로 모은 돈의 합계가 처음으로 목표 금액 이상이 되는 날이 며칠째인지 구하라. N일이 지나도 목표에 닿지 못하면 -1을 출력한다.',
  input:'첫째 줄에 N과 목표 금액 G가 주어진다. (1 ≤ N ≤ 10, 1 ≤ G ≤ 60) 둘째 줄에 날마다 저금한 금액 N개가 주어진다. 각 금액은 1 이상 10 이하이다.',
  output:'목표 금액에 처음 도달한 날(1부터 센다)을 출력한다. 도달하지 못하면 -1을 출력한다.',
  ex:[['6 20\n3 5 2 8 4 6','5'],['4 30\n5 5 5 5','-1']],
  hint:'목표에 도달하는 순간 답을 기록하고 break로 반복을 끝내야 한다. 끝내지 않으면 다음 날에도 조건이 참이라 답이 마지막 날로 덮어쓰인다.',
  code:['n, goal = map(int, input().split())','coins = list(map(int, input().split()))','total = 0','answer = -1','for day in range(n):','    total += coins[day]','    if total >= goal:','        answer = day + 1','        break','print(answer)'],
  view:{r:14, y:2.5},
  parse(t){
    const L = t.trim().split(/\n+/);
    if (L.length < 2) return '첫째 줄에 N G, 둘째 줄에 금액 N개를 입력하세요.';
    const [n, g] = L[0].trim().split(/\s+/).map(Number), v = L[1].trim().split(/\s+/).map(Number);
    if (!Number.isInteger(n) || n < 1 || n > 10) return 'N은 1 이상 10 이하로 입력하세요.';
    if (!Number.isInteger(g) || g < 1 || g > 60) return 'G는 1 이상 60 이하로 입력하세요.';
    if (v.length !== n || !v.every(x => Number.isInteger(x) && x >= 1 && x <= 10)) return `1~10 사이 금액을 정확히 ${n}개 입력하세요.`;
    return {n, g, v};
  },
  steps({n, g, v}){
    const S = [], X = d => (d - (n - 1) / 2) * 1.25 - 1.2, TX = X(n - 1) + 2.4;
    const sc = 5 / Math.max(g, v.reduce((a, b) => a + b, 0));
    let total = 0, ans = -1, cd = null;
    const snap = (line, msg, extra = {}) => {
      const items = v.map((x, d) => ({id:'d'+d, x:X(d), y:0, h:.3 + x*.35, w:1, bar:true, val:x, color: d === cd ? C.cmp : cd != null && d < cd ? '#cfe0ff' : C.base}));
      v.forEach((x, d) => items.push({id:'df'+d, tag:`${d+1}일`, x:X(d), y:-.8}));
      items.push({id:'tot', x:TX, y:0, h:.3 + total*sc, w:1, bar:true, val:`합 ${total}`, color: total >= g ? C.done : C.b});
      items.push({id:'goal', tag:`목표 ${g} →`, x:TX - 1.5, y:.3 + g*sc});
      if (cd != null) items.push({id:'pd', tag:'day', x:X(cd), y:-1.6});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out:extra.out, done:!!extra.out,
        vars:{n, goal:g, day: cd ?? '–', total, answer:ans}});
    };
    snap(3, `저금 기록 ${n}일치를 읽었습니다. 오른쪽 주황 기둥이 지금까지 모은 합계입니다.`);
    for (let d = 0; d < n; d++) {
      cd = d; total += v[d];
      snap(5, `${d+1}일째 ${v[d]}을 더해 합계 ${total}.`, {pick: d < 2 ? {ask:`${d+1}일째 저금 ${v[d]}을 넣으면 합계는 얼마가 될까요?`, acts:[...new Set([total, v[d], total + v[d]])].sort((a, b) => a - b).map(String), ans:String(total), why:`지금까지 합계 ${total - v[d]}에 ${v[d]}을 더해 ${total}이에요.`} : null});
      if (total >= g) {
        ans = d + 1;
        const o = [...new Set([d + 1, n, -1])];
        snap(7, `합계 ${total} ≥ 목표 ${g}! 답은 ${d+1}일째입니다.`, {quiz: d + 1 < n ? {q:`여기서 break가 없다면 반복이 계속됩니다. 그러면 최종 출력은 무엇이 될까요?`, opts:o.map(String), ans:o.indexOf(n),
          why:`다음 날에도 합계는 목표 이상이라 조건이 계속 참이 되고, answer가 마지막 날 ${n}로 덮어쓰입니다. 그래서 처음 도달한 순간 break가 필요합니다.`} : null});
        snap(8, 'break로 반복을 끝냅니다. 남은 날은 더 볼 필요가 없습니다.', {pick:{ask:`합계 ${total}이 목표 ${g} 이상이 됐어요. 이제 어떻게 할까요?`, acts:['반복을 멈춘다 (break)','남은 날도 계속 더한다'], ans:'반복을 멈춘다 (break)', why:'처음 목표에 닿은 날이 답이에요. 계속 돌면 답이 뒤의 날로 덮어쓰여요.'}});
        break;
      }
    }
    cd = null;
    snap(9, ans > 0 ? `${ans}을 출력합니다.` : `${n}일 동안 모아도 ${total}로 목표 ${g}에 닿지 못했습니다. -1을 출력합니다.`, {out:String(ans)});
    return S;
  }
},
{
  id:'tallest', stage:'2. 기초 도구', title:'가장 키 큰 학생', tags:['배열','최댓값'], time:'1초', mem:'128 MB', level:'쉬움',
  complexity:{time:'O(N)', space:'O(N)'},
  statement:'학생 N명이 한 줄로 서 있다. 가장 키가 큰 학생의 키와, 그 학생이 앞에서 몇 번째에 서 있는지 구하라. 가장 큰 키의 학생이 여러 명이면 가장 앞에 선 학생을 답한다.',
  input:'첫째 줄에 N이 주어진다. (1 ≤ N ≤ 10) 둘째 줄에 학생들의 키 N개가 주어진다. 키는 1 이상 20 이하의 정수이다.',
  output:'가장 큰 키와 그 학생의 위치(1부터 센다)를 공백으로 구분해 출력한다.',
  ex:[['5\n4 9 2 9 6','9 2'],['4\n7 3 5 1','7 1']],
  hint:'지금까지 본 가장 큰 값(best)과 그 위치를 기억하며 한 명씩 비교한다. 같은 키일 때 바꾸면 뒤에 선 학생으로 바뀌므로 > 를 써야 한다.',
  code:['n = int(input())','h = list(map(int, input().split()))','best = h[0]','best_i = 0','for i in range(1, n):','    if h[i] > best:','        best = h[i]','        best_i = i','print(best, best_i + 1)'],
  view:{r:14, y:2.5},
  parse(t){
    const L = t.trim().split(/\n+/);
    if (L.length < 2) return '첫째 줄에 N, 둘째 줄에 키 N개를 입력하세요.';
    const n = Number(L[0]), v = L[1].trim().split(/\s+/).map(Number);
    if (!Number.isInteger(n) || n < 1 || n > 10) return 'N은 1 이상 10 이하로 입력하세요.';
    if (v.length !== n || !v.every(x => Number.isInteger(x) && x >= 1 && x <= 20)) return `1~20 사이 키를 정확히 ${n}개 입력하세요.`;
    return {n, v};
  },
  steps({n, v}){
    const S = [], X = i => (i - (n - 1) / 2) * 1.35;
    let best = v[0], bi = 0, ci = null;
    const snap = (line, msg, extra = {}) => {
      const items = v.map((x, i) => ({id:'h'+i, x:X(i), y:0, h:.4 + x*.25, w:1, bar:true, val:x, color: i === bi ? C.done : i === ci ? C.cmp : C.base}));
      items.push({id:'crown', tag:'최고', x:X(bi), y:2});
      if (ci != null) items.push({id:'pi', tag:'i', x:X(ci), y:-.8});
      items.push({id:'pb', tag:'best_i', x:X(bi), y: ci === bi ? -1.6 : -.8});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out:extra.out, done:!!extra.out, vars:{n, i: ci ?? '–', 'h[i]': ci != null ? v[ci] : '–', best, best_i:bi}});
    };
    snap(3, `첫 학생(키 ${v[0]})을 일단 가장 큰 학생으로 정합니다. best = ${v[0]}, best_i = 0.`);
    let tieAsked = false;
    for (let i = 1; i < n; i++) {
      ci = i;
      const tie = v[i] === best;
      const quiz = tie && !tieAsked ? (tieAsked = true, {q:`h[${i}] = ${v[i]}, best = ${best}. 키가 같습니다. best_i를 ${i}로 바꿀까요?`, opts:['바꾼다','그대로 둔다'], ans:1,
        why:'문제는 가장 앞에 선 학생을 원합니다. h[i] > best일 때만 바꾸므로 같은 키에서는 그대로입니다. >=를 쓰면 뒤 학생으로 바뀌어 틀립니다.'})
        : i === 1 && !v.slice(1).includes(v[0]) && !v.some((x, j) => j > 0 && v.slice(0, j).includes(x)) ? {q:`h[1] = ${v[1]}, best = ${best}. best가 바뀔까요?`, opts:['바뀐다','그대로다'], ans: v[1] > best ? 0 : 1, why: v[1] > best ? `${v[1]} > ${best}이므로 새 최고입니다.` : `${v[1]} ≤ ${best}이므로 그대로입니다.`} : null;
      snap(5, `h[${i}] = ${v[i]}와 best = ${best}를 비교합니다.`, {quiz, pick: i <= 3 ? {ask:`다음 학생의 키는 ${v[i]}, 지금 best는 ${best}예요. best를 바꿔야 할까요?`, acts:['바꾼다','그대로 둔다'], ans: v[i] > best ? '바꾼다' : '그대로 둔다', why: v[i] > best ? `${v[i]} > ${best}라서 새 최고예요.` : v[i] === best ? '키가 같으면 앞에 선 학생이 답이라 그대로 둬요.' : `${v[i]} < ${best}라서 그대로예요.`} : null});
      if (v[i] > best) { best = v[i]; bi = i; snap(7, `${v[i]}이 더 큽니다. best = ${best}, best_i = ${i}.`); }
    }
    ci = null;
    snap(8, `가장 큰 키 ${best}, 위치는 ${bi + 1}번째. "${best} ${bi + 1}"을 출력합니다.`, {out:`${best} ${bi + 1}`,
      pick:{ask:'답이 되는 학생을 눌러 보세요.', ids:v.map((_, i) => 'h' + i), ans:'h' + bi, names:id => `${+id.slice(1) + 1}번째 (${v[+id.slice(1)]})`, why:`가장 큰 키 ${best} 중 가장 앞에 선 ${bi + 1}번째 학생이에요.`,
        miss:id => v[+id.slice(1)] === best ? '키는 같지만 더 앞에 선 학생이 있어요.' : '더 큰 학생이 있어요.'}});
    return S;
  }
},
{
  id:'reverse-train', stage:'2. 기초 도구', title:'기차 칸 뒤집기', tags:['배열','투 포인터','교환'], time:'1초', mem:'128 MB', level:'보통',
  complexity:{time:'O(N)', space:'O(N)'},
  statement:'기차의 칸 번호가 앞에서부터 차례로 주어진다. 맨 앞 칸과 맨 뒤 칸을 바꾸고, 그다음 칸끼리 바꾸는 식으로 가운데까지 바꿔서 기차의 순서를 뒤집은 결과를 출력하라.',
  input:'첫째 줄에 칸 수 N이 주어진다. (1 ≤ N ≤ 10) 둘째 줄에 칸 번호 N개가 주어진다. 번호는 1 이상 20 이하의 정수이다.',
  output:'뒤집은 칸 번호를 공백으로 구분해 출력한다.',
  ex:[['5\n1 2 3 4 5','5 4 3 2 1'],['4\n7 1 8 2','2 8 1 7']],
  hint:'left와 right가 만나기 전까지만 바꾼다. 끝까지 바꾸면 이미 바꾼 칸을 한 번 더 바꿔서 원래대로 돌아온다.',
  code:['n = int(input())','cars = list(map(int, input().split()))','left, right = 0, n - 1','while left < right:','    cars[left], cars[right] = cars[right], cars[left]','    left += 1','    right -= 1','print(*cars)'],
  view:{r:14, y:2.5},
  parse(t){
    const L = t.trim().split(/\n+/);
    if (L.length < 2) return '첫째 줄에 N, 둘째 줄에 칸 번호 N개를 입력하세요.';
    const n = Number(L[0]), v = L[1].trim().split(/\s+/).map(Number);
    if (!Number.isInteger(n) || n < 1 || n > 10) return 'N은 1 이상 10 이하로 입력하세요.';
    if (v.length !== n || !v.every(x => Number.isInteger(x) && x >= 1 && x <= 20)) return `1~20 사이 번호를 정확히 ${n}개 입력하세요.`;
    return {n, v};
  },
  steps({n, v}){
    const S = [], X = i => (i - (n - 1) / 2) * 1.35, arr = v.map((x, i) => ({x, id:'c'+i}));
    let l = 0, r = n - 1, sw = 0, hot = [];
    const snap = (line, msg, extra = {}) => {
      const items = arr.map((e, p) => ({id:e.id, x:X(p), y:0, h:.4 + e.x*.22, w:1, bar:true, val:e.x, color: hot.includes(p) ? (extra.swapped ? C.swap : C.cmp) : (p < l || p > r) ? C.done : C.base}));
      if (l < r || extra.end) { items.push({id:'pl', tag:'left', x:X(Math.min(l, n - 1)), y:-.8}); items.push({id:'pr', tag:'right', x:X(Math.max(r, 0)), y: l === r ? -1.6 : -.8}); }
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out:extra.out, done:!!extra.out, vars:{n, left:l, right:r, cars:'[' + arr.map(e => e.x).join(', ') + ']'}, stats:{'교환':sw}});
    };
    const half = Math.floor(n / 2), o = [...new Set([half, n, n - 1])].sort((a, b) => a - b);
    snap(2, `left는 맨 앞(0), right는 맨 뒤(${n - 1})에서 시작합니다.`, {quiz:{q:`칸이 ${n}개입니다. 교환은 모두 몇 번 일어날까요?`, opts:o.map(String), ans:o.indexOf(half),
      why:`양 끝에서 한 쌍씩 바꾸며 가운데로 오므로 ${n} // 2 = ${half}번입니다.${n % 2 ? ' 가운데 칸은 제자리입니다.' : ''}`}});
    while (l < r) {
      hot = [l, r];
      snap(4, `cars[${l}] = ${arr[l].x}와 cars[${r}] = ${arr[r].x}를 바꿉니다.`, {pick: sw < 2 ? {ask:'이번에 서로 바꿀 두 칸을 눌러 보세요.', ids:arr.map(e => e.id), ans:[arr[l].id, arr[r].id], all:true, why:`아직 안 바꾼 칸 중 맨 앞(${l})과 맨 뒤(${r})를 바꿔요.`}
        : null});
      [arr[l], arr[r]] = [arr[r], arr[l]]; sw++;
      snap(4, `바꿨습니다.`, {swapped:true});
      hot = []; l++; r--;
      snap(5, l < r ? `left = ${l}, right = ${r}로 한 칸씩 가운데로 다가갑니다.` : `left = ${l}, right = ${r}. left < right가 거짓이라 멈춥니다.`, {end:true});
    }
    snap(7, `"${arr.map(e => e.x).join(' ')}"을 출력합니다. 교환 ${sw}번.`, {out:arr.map(e => e.x).join(' ')});
    return S;
  }
},
{
  id:'palindrome', stage:'2. 기초 도구', title:'앞뒤가 같은 단어', tags:['문자열','투 포인터'], time:'1초', mem:'128 MB', level:'쉬움',
  complexity:{time:'O(N)', space:'O(N)'},
  statement:'영어 소문자로 된 단어가 주어진다. 앞에서부터 읽은 것과 뒤에서부터 읽은 것이 같으면 YES, 다르면 NO를 출력하라. 예를 들어 level은 YES, abca는 NO이다.',
  input:'한 줄에 단어가 주어진다. 길이는 1 이상 12 이하이며 영어 소문자로만 이루어진다.',
  output:'YES 또는 NO를 출력한다.',
  ex:[['level','YES'],['abca','NO'],['noon','YES']],
  hint:'i번째 글자와 뒤에서 i번째 글자 s[-1 - i]를 비교한다. 파이썬에서 s[-1]이 마지막 글자이다. 길이의 절반만 비교하면 충분하다.',
  code:['s = input().strip()','ok = True','for i in range(len(s) // 2):','    if s[i] != s[-1 - i]:','        ok = False','        break',"print('YES' if ok else 'NO')"],
  view:{r:13, y:2.5},
  parse(t){
    const s = t.trim();
    if (!/^[a-z]{1,12}$/.test(s)) return '영어 소문자 1~12글자로 입력하세요.';
    return {s};
  },
  steps({s}){
    const n = s.length, S = [], X = i => (i - (n - 1) / 2) * 1.2, RED = '#e5484d';
    let ok = true, ci = null; const good = new Set(); let bad = null;
    const snap = (line, msg, extra = {}) => {
      const items = [...s].map((c, i) => ({id:'c'+i, x:X(i), y:0, h:.7, w:1, bar:true, val:c,
        color: bad != null && (i === bad || i === n - 1 - bad) ? RED : good.has(i) ? C.done : ci != null && (i === ci || i === n - 1 - ci) ? C.cmp : C.base}));
      if (ci != null) { items.push({id:'pi', tag:'i', x:X(ci), y:-.8}); items.push({id:'pj', tag:'-1-i', x:X(n - 1 - ci), y:-.8}); }
      if (extra.out) items.push({id:'res', tag:extra.out, x:0, y:3.2, big:true});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out:extra.out, done:!!extra.out, vars:{s, i: ci ?? '–', 's[i]': ci != null ? s[ci] : '–', 's[-1 - i]': ci != null ? s[n - 1 - ci] : '–', ok:ok ? 'True' : 'False'}});
    };
    const h = Math.floor(n / 2);
    snap(1, `"${s}"는 ${n}글자입니다. 앞 절반 ${h}글자만 뒤쪽과 짝지어 비교합니다.`, {quiz: n % 2 ? {q:`가운데 글자 '${s[h]}'도 다른 글자와 비교해야 할까요?`, opts:['비교해야 한다','비교할 필요 없다'], ans:1,
      why:`글자 수가 홀수면 가운데 글자는 자기 자신과 짝입니다. 그래서 range(${n} // 2) = ${h}번만 비교합니다.`} : null});
    for (let i = 0; i < h; i++) {
      ci = i;
      const same = s[i] === s[n - 1 - i];
      snap(3, `s[${i}] = '${s[i]}'와 s[${-1 - i}] = '${s[n - 1 - i]}'를 비교합니다.`, {pick: i < 3 ? {ask:`${i + 1}번째 글자와 짝지어 비교할 글자를 눌러 보세요.`, ids:[...s].map((_, k) => 'c' + k), ans:'c' + (n - 1 - i), names:id => `${+id.slice(1) + 1}번째 '${s[+id.slice(1)]}'`, why:`앞에서 ${i + 1}번째는 뒤에서 ${i + 1}번째(s[${-1 - i}])와 짝이에요.`} : null, quiz: i === 0 ? {q:`'${s[i]}'와 '${s[n - 1 - i]}'는 같을까요?`, opts:['같다','다르다'], ans: same ? 0 : 1, why: same ? '같은 글자이므로 다음 쌍으로 넘어갑니다.' : '다르므로 바로 NO입니다.'} : null});
      if (!same) { ok = false; bad = i; snap(4, `'${s[i]}' ≠ '${s[n - 1 - i]}'. 앞뒤가 다릅니다. ok = False로 바꾸고 멈춥니다.`); break; }
      good.add(i); good.add(n - 1 - i);
      snap(3, `같습니다. 초록으로 표시하고 안쪽으로 한 칸 들어갑니다.`);
    }
    ci = null;
    snap(6, ok ? '모든 쌍이 같았습니다. YES를 출력합니다.' : 'NO를 출력합니다.', {out: ok ? 'YES' : 'NO', pick:{ask:'무엇을 출력할까요?', acts:['YES','NO'], ans: ok ? 'YES' : 'NO', why: ok ? '짝지은 글자가 모두 같았어요.' : '다른 글자 쌍이 하나라도 있으면 NO예요.'}});
    return S;
  }
},
{
  id:'plate-stack', stage:'3. 자료구조', title:'접시 쌓기', tags:['스택'], time:'1초', mem:'128 MB', level:'쉬움',
  complexity:{time:'O(Q)', space:'O(Q)'},
  statement:'식당에서 접시를 쌓고 꺼낸다. 명령 Q개가 차례로 주어진다. "push x"는 번호가 x인 접시를 맨 위에 올리고, "pop"은 맨 위 접시를 꺼내 그 번호를 출력한다. 꺼낼 접시가 없으면 EMPTY를 출력한다.',
  input:'첫째 줄에 명령 수 Q가 주어진다. (1 ≤ Q ≤ 10) 둘째 줄부터 Q줄에 명령이 하나씩 주어진다. 접시 번호는 1 이상 9 이하이다.',
  output:'pop 명령마다 꺼낸 접시 번호 또는 EMPTY를 한 줄에 출력한다.',
  ex:[['7\npush 1\npush 2\npush 3\npop\npush 4\npop\npop','3\n4\n2'],['4\npush 5\npop\npop\npush 6','5\nEMPTY']],
  hint:'스택은 마지막에 넣은 것을 먼저 꺼낸다. 파이썬 리스트는 append로 넣고 pop()으로 맨 끝을 꺼낸다. pop(0)은 맨 앞(가장 먼저 넣은 것)을 꺼내므로 스택이 아니다.',
  code:['q = int(input())','stack = []','for _ in range(q):','    cmd = input().split()',"    if cmd[0] == 'push':",'        stack.append(int(cmd[1]))','    elif stack:','        print(stack.pop())','    else:',"        print('EMPTY')"],
  view:{r:12, y:2.5},
  parse(t){
    const L = t.trim().split(/\n+/).map(l => l.trim());
    const q = Number(L[0]);
    if (!Number.isInteger(q) || q < 1 || q > 10) return 'Q는 1 이상 10 이하로 입력하세요.';
    const cmds = L.slice(1, q + 1);
    if (cmds.length !== q) return `명령을 정확히 ${q}줄 입력하세요.`;
    for (const c of cmds) if (!/^(push [1-9]|pop)$/.test(c)) return '명령은 "push x"(x는 1~9) 또는 "pop"만 쓸 수 있어요.';
    return {cmds};
  },
  steps({cmds}){
    const S = [], PC = ['#7fb8ff','#ffb37f','#b79cff','#ff93b8','#6fd3c8','#ffd66b','#9be07c','#ff8f8f','#a0b4ff'];
    const st = []; let out = '', popped = null, cur = '', uid = 0;
    const snap = (line, msg, extra = {}) => {
      const items = st.map((p, k) => ({id:p.id, x:0, y:.5 + k*1.05, color:PC[p.v - 1]}));
      items.push({id:'top', tag: st.length ? `맨 위: ${st[st.length - 1].v}` : '비어 있음', x:0, y:1.5});
      if (popped) { items.push({id:popped.id, x:2.6, y:.5, color:PC[popped.v - 1]}); items.push({id:'pt', tag:`꺼냄 ${popped.v}`, x:2.6, y:1.5}); }
      if (cur) items.push({id:'cmd', tag:`명령: ${cur}`, x:-3.2, y:2.6});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus: popped ? 2.6 : 0, act: popped ? 'swap' : cur.startsWith('push') ? 'read' : 'idle'},
        vars:{cmd: cur || '–', stack:'[' + st.map(p => p.v).join(', ') + ']'}});
    };
    snap(1, '빈 접시 더미에서 시작합니다.');
    let asked = false;
    for (const c of cmds) {
      cur = c; popped = null;
      if (c.startsWith('push')) { const v = +c.split(' ')[1]; st.push({v, id:'p' + (uid++)}); snap(5, `접시 ${v}을 맨 위에 올립니다.`); continue; }
      if (!st.length) { out += 'EMPTY\n'; snap(9, '꺼낼 접시가 없습니다. EMPTY를 출력합니다.', {pick:{ask:'pop 명령인데 접시가 하나도 없어요. 어떻게 할까요?', acts:['EMPTY를 출력한다','0을 출력한다','그냥 넘어간다'], ans:'EMPTY를 출력한다', why:'문제에서 빈 더미에 pop하면 EMPTY를 출력하라고 했어요.'}}); continue; }
      const top = st[st.length - 1], bottom = st[0];
      const quiz = !asked && st.length >= 2 ? (asked = true, {q:`접시가 아래부터 ${st.map(p => p.v).join(', ')} 순서로 쌓여 있습니다. pop하면 몇 번 접시가 나올까요?`, opts:[String(bottom.v), String(top.v)], ans:1,
        why:'스택은 마지막에 넣은 접시, 즉 맨 위 접시를 먼저 꺼냅니다. 아래 접시를 꺼내려면 위를 다 치워야 하죠.'}) : null;
      popped = st.pop(); out += popped.v + '\n';
      const pIds = st.map(p => p.id).concat(popped.id);
      snap(7, `맨 위 접시 ${popped.v}을 꺼내 출력합니다.`, {quiz, pick: pIds.length >= 2 ? {ask:'pop! 꺼낼 접시를 눌러 보세요.', ids:pIds, ans:popped.id, why:'스택은 맨 위, 즉 가장 나중에 올린 접시만 꺼낼 수 있어요.', miss:() => '그 접시 위에 다른 접시가 있어요. 맨 위부터 꺼내요.'} : null});
    }
    cur = ''; popped = null;
    snap(2, `명령을 모두 처리했습니다.${st.length ? ` 접시 ${st.length}개가 남아 있습니다.` : ''}`, {done:true});
    return S;
  }
},
{
  id:'insertion-cards', stage:'4. 정렬·탐색', title:'손에 든 카드 정리', tags:['정렬','삽입 정렬'], time:'1초', mem:'128 MB', level:'보통',
  legend:{'#2f6fed':'지금 끼워 넣을 카드', '#f08a24':'지금 옮긴 카드', '#9fd8b4':'정렬된 카드'},
  complexity:{time:'O(N²)', space:'O(N)'},
  statement:'카드 N장을 왼쪽부터 한 장씩 보면서, 이미 정리된 왼쪽 카드들 사이의 알맞은 자리에 끼워 넣는다(삽입 정렬). 자리를 만들기 위해 카드를 오른쪽으로 한 칸 밀 때마다 1번 이동한 것으로 센다. 정렬된 결과와 총 이동 횟수를 출력하라.',
  input:'첫째 줄에 N이 주어진다. (2 ≤ N ≤ 8) 둘째 줄에 카드 숫자 N개가 주어진다. 숫자는 1 이상 15 이하이다.',
  output:'첫째 줄에 오름차순으로 정리한 카드를, 둘째 줄에 이동 횟수를 출력한다.',
  ex:[['5\n5 2 4 6 1','1 2 4 5 6\n6'],['4\n1 2 3 4','1 2 3 4\n0']],
  hint:'key = arr[i]를 따로 들고, 왼쪽에서 key보다 큰 카드를 한 칸씩 오른쪽으로 민다. 멈춘 위치 j의 바로 오른쪽 arr[j + 1]이 key의 자리이다.',
  code:['n = int(input())','arr = list(map(int, input().split()))','moves = 0','for i in range(1, n):','    key = arr[i]','    j = i - 1','    while j >= 0 and arr[j] > key:','        arr[j + 1] = arr[j]','        j -= 1','        moves += 1','    arr[j + 1] = key','print(*arr)','print(moves)'],
  view:{r:14, y:2.5},
  parse(t){
    const L = t.trim().split(/\n+/);
    if (L.length < 2) return '첫째 줄에 N, 둘째 줄에 카드 N장을 입력하세요.';
    const n = Number(L[0]), v = L[1].trim().split(/\s+/).map(Number);
    if (!Number.isInteger(n) || n < 2 || n > 8) return 'N은 2 이상 8 이하로 입력하세요.';
    if (v.length !== n || !v.every(x => Number.isInteger(x) && x >= 1 && x <= 15)) return `1~15 사이 숫자를 정확히 ${n}개 입력하세요.`;
    return {n, v};
  },
  steps({n, v}){
    const S = [], X = p => (p - (n - 1) / 2) * 1.35;
    const slot = v.map((x, i) => ({x, id:'k'+i}));
    let key = null, gap = null, moves = 0, sortedTo = 0, hot = null;
    const snap = (line, msg, extra = {}) => {
      const items = [];
      slot.forEach((e, p) => { if (e) items.push({id:e.id, x:X(p), y:0, h:.4 + e.x*.28, w:1, bar:true, val:e.x, color: p === hot ? C.swap : p <= sortedTo ? '#9fd8b4' : C.base}); });
      if (key) items.push({id:key.id, x:X(gap), y:0, z:1.7, h:.4 + key.x*.28, w:1, bar:true, val:key.x, color:C.cmp});
      if (gap != null) items.push({id:'gp', tag:'빈자리', x:X(gap), y:-1.6});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out:extra.out, done:extra.done, meta:{focus: gap != null ? X(gap) : null, act: hot != null ? 'swap' : key ? 'read' : 'idle'},
        vars:{n, i:extra.i ?? '–', key: key ? key.x : '–', j: extra.j ?? '–', arr:'[' + slot.map(e => e ? e.x : '_').join(', ') + ']', moves}, stats:{'이동':moves}});
    };
    snap(2, '첫 카드 한 장은 혼자라서 이미 정리된 상태로 봅니다. (연한 초록)');
    let asked = false;
    for (let i = 1; i < n; i++) {
      key = slot[i]; slot[i] = null; gap = i;
      let j = i - 1;
      let need = 0; while (j - need >= 0 && slot[j - need].x > key.x) need++;
      const o = [...new Set([need, i, 0])].sort((a, b) => a - b);
      snap(4, `key = ${key.x}을 앞으로 빼 듭니다. 왼쪽 정리된 카드 중 ${key.x}보다 큰 카드를 오른쪽으로 밀어 자리를 만듭니다.`, {i, j,
        quiz: !asked && o.length > 1 ? (asked = true, {q:`key = ${key.x}. 왼쪽 카드 [${slot.slice(0, i).map(e => e.x).join(', ')}] 중 몇 장을 밀어야 할까요?`, opts:o.map(String), ans:o.indexOf(need),
          why:`${key.x}보다 큰 카드만 한 칸씩 오른쪽으로 밉니다. 바로 왼쪽부터 보다가 ${key.x} 이하인 카드를 만나면 멈춥니다.`}) : null});
      while (j >= 0 && slot[j].x > key.x) {
        const pkS = i <= 3 && j === i - 1 ? {ask:`key ${key.x}보다 큰 카드를 오른쪽으로 밀어 자리를 만들어요. 먼저 밀 카드를 눌러 보세요.`, ids:slot.filter(Boolean).map(e => e.id), ans:slot[j].id, why:'빈자리 바로 왼쪽 카드부터 비교해요. key보다 크면 빈자리로 한 칸 밀어요.'} : null;
        slot[j + 1] = slot[j]; slot[j] = null; hot = j + 1; gap = j; moves++;
        snap(7, `${slot[j + 1].x} > ${key.x}이므로 ${slot[j + 1].x}을 오른쪽으로 한 칸 밀었습니다. (이동 ${moves})`, {i, j, pick:pkS});
        hot = null; j--;
      }
      const pkI = i <= 3 && j + 1 !== i ? {ask:`${j >= 0 ? `왼쪽 카드 ${slot[j].x}은 key ${key.x}보다 크지 않아요` : '더 왼쪽 카드가 없어요'}. 이제 어떻게 할까요?`, acts:['빈자리에 key를 넣는다','계속 밀어 본다'], ans:'빈자리에 key를 넣는다', why:'key 이하인 카드를 만나면 그 바로 오른쪽 빈자리가 key의 자리예요.'} : null;
      slot[j + 1] = key; key = null; gap = null; sortedTo = i;
      snap(10, `빈자리 ${j + 1}번에 key를 끼워 넣었습니다. 앞 ${i + 1}장이 정리되었습니다.`, {i, j, pick:pkI});
    }
    const res = slot.map(e => e.x).join(' ');
    snap(11, `정리 끝! "${res}"과 이동 횟수 ${moves}을 출력합니다.`, {out:`${res}\n${moves}\n`, done:true});
    return S;
  }
}
);
Object.assign(STARTER, {
"apple-split":"n, k = map(int, input().split())\neach = n // k\n# 남는 사과 수를 구해 보세요.\nleft = n - each\nprint(each, left)\n",
"even-odd-light":"n = int(input())\nnums = list(map(int, input().split()))\nlights = ''\nfor x in nums:\n    if x // 2 == 0:\n        lights += 'G'\n    else:\n        lights += 'R'\nprint(lights)\n",
"piggy-bank":"n, goal = map(int, input().split())\ncoins = list(map(int, input().split()))\ntotal = 0\nanswer = -1\nfor day in range(n):\n    total += coins[day]\n    if total >= goal:\n        answer = day + 1\nprint(answer)\n",
"tallest":"n = int(input())\nh = list(map(int, input().split()))\nbest = h[0]\nbest_i = 0\nfor i in range(1, n):\n    if h[i] >= best:\n        best = h[i]\n        best_i = i\nprint(best, best_i + 1)\n",
"reverse-train":"n = int(input())\ncars = list(map(int, input().split()))\n# 맨 앞과 맨 뒤를 바꾸면서 가운데로 다가가요. 어디서 멈춰야 할까요?\nfor i in range(n):\n    cars[i], cars[n - 1 - i] = cars[n - 1 - i], cars[i]\nprint(*cars)\n",
"palindrome":"s = input().strip()\nok = True\nfor i in range(len(s) // 2):\n    if s[i] != s[-i]:\n        ok = False\n        break\nprint('YES' if ok else 'NO')\n",
"plate-stack":"q = int(input())\nstack = []\nfor _ in range(q):\n    cmd = input().split()\n    if cmd[0] == 'push':\n        stack.append(int(cmd[1]))\n    elif stack:\n        print(stack.pop(0))\n    else:\n        print('EMPTY')\n",
"insertion-cards":"n = int(input())\narr = list(map(int, input().split()))\nmoves = 0\nfor i in range(1, n):\n    key = arr[i]\n    j = i - 1\n    while j >= 0 and arr[j] > key:\n        arr[j + 1] = arr[j]\n        j -= 1\n        moves += 1\n    arr[j] = key\nprint(*arr)\nprint(moves)\n",
});
Object.assign(JSTARTER, {
"apple-split":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int k = sc.nextInt();\n        int each = n / k;\n        // 남는 사과 수를 구해 보세요.\n        int left = n - each;\n        System.out.println(each + \" \" + left);\n    }\n}\n",
"even-odd-light":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        StringBuilder lights = new StringBuilder();\n        for (int i = 0; i < n; i++) {\n            int x = sc.nextInt();\n            if (x / 2 == 0) {\n                lights.append('G');\n            } else {\n                lights.append('R');\n            }\n        }\n        System.out.println(lights.toString());\n    }\n}\n",
"piggy-bank":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int goal = sc.nextInt();\n        int[] coins = new int[n];\n        for (int i = 0; i < n; i++) {\n            coins[i] = sc.nextInt();\n        }\n        int total = 0;\n        int answer = -1;\n        for (int day = 0; day < n; day++) {\n            total += coins[day];\n            if (total >= goal) {\n                answer = day + 1;\n            }\n        }\n        System.out.println(answer);\n    }\n}\n",
"tallest":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] h = new int[n];\n        for (int i = 0; i < n; i++) {\n            h[i] = sc.nextInt();\n        }\n        int best = h[0];\n        int bestI = 0;\n        for (int i = 1; i < n; i++) {\n            if (h[i] >= best) {\n                best = h[i];\n                bestI = i;\n            }\n        }\n        System.out.println(best + \" \" + (bestI + 1));\n    }\n}\n",
"reverse-train":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] cars = new int[n];\n        for (int i = 0; i < n; i++) {\n            cars[i] = sc.nextInt();\n        }\n        // 맨 앞과 맨 뒤를 바꾸면서 가운데로 다가가요. 어디서 멈춰야 할까요?\n        for (int i = 0; i < n; i++) {\n            int tmp = cars[i];\n            cars[i] = cars[n - 1 - i];\n            cars[n - 1 - i] = tmp;\n        }\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i++) {\n            sb.append(cars[i]).append(' ');\n        }\n        System.out.println(sb.toString().trim());\n    }\n}\n",
"palindrome":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n        int n = s.length();\n        boolean ok = true;\n        for (int i = 0; i < n / 2; i++) {\n            if (s.charAt(i) != s.charAt(n - i)) {\n                ok = false;\n                break;\n            }\n        }\n        System.out.println(ok ? \"YES\" : \"NO\");\n    }\n}\n",
"plate-stack":"import java.util.Scanner;\nimport java.util.Stack;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int q = sc.nextInt();\n        Stack<Integer> stack = new Stack<>();\n        for (int t = 0; t < q; t++) {\n            String cmd = sc.next();\n            if (cmd.equals(\"push\")) {\n                stack.push(sc.nextInt());\n            } else if (!stack.isEmpty()) {\n                // 맨 위 접시를 꺼내 번호를 출력해야 해요.\n                System.out.println(stack.peek());\n            } else {\n                System.out.println(\"EMPTY\");\n            }\n        }\n    }\n}\n",
"insertion-cards":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) {\n            arr[i] = sc.nextInt();\n        }\n        int moves = 0;\n        for (int i = 1; i < n; i++) {\n            int key = arr[i];\n            int j = i - 1;\n            while (j >= 0 && arr[j] > key) {\n                arr[j + 1] = arr[j];\n                j--;\n                moves++;\n            }\n            arr[j] = key;\n        }\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i++) {\n            sb.append(arr[i]).append(' ');\n        }\n        System.out.println(sb.toString().trim());\n        System.out.println(moves);\n    }\n}\n",
});
Object.assign(JSOL, {
"apple-split":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int k = sc.nextInt();\n        int each = n / k;\n        int left = n % k;\n        System.out.println(each + \" \" + left);\n    }\n}\n",
"even-odd-light":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        StringBuilder lights = new StringBuilder();\n        for (int i = 0; i < n; i++) {\n            int x = sc.nextInt();\n            if (x % 2 == 0) {\n                lights.append('G');\n            } else {\n                lights.append('R');\n            }\n        }\n        System.out.println(lights.toString());\n    }\n}\n",
"piggy-bank":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int goal = sc.nextInt();\n        int[] coins = new int[n];\n        for (int i = 0; i < n; i++) {\n            coins[i] = sc.nextInt();\n        }\n        int total = 0;\n        int answer = -1;\n        for (int day = 0; day < n; day++) {\n            total += coins[day];\n            if (total >= goal) {\n                answer = day + 1;\n                break;\n            }\n        }\n        System.out.println(answer);\n    }\n}\n",
"tallest":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] h = new int[n];\n        for (int i = 0; i < n; i++) {\n            h[i] = sc.nextInt();\n        }\n        int best = h[0];\n        int bestI = 0;\n        for (int i = 1; i < n; i++) {\n            if (h[i] > best) {\n                best = h[i];\n                bestI = i;\n            }\n        }\n        System.out.println(best + \" \" + (bestI + 1));\n    }\n}\n",
"reverse-train":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] cars = new int[n];\n        for (int i = 0; i < n; i++) {\n            cars[i] = sc.nextInt();\n        }\n        int left = 0, right = n - 1;\n        while (left < right) {\n            int tmp = cars[left];\n            cars[left] = cars[right];\n            cars[right] = tmp;\n            left++;\n            right--;\n        }\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i++) {\n            sb.append(cars[i]).append(' ');\n        }\n        System.out.println(sb.toString().trim());\n    }\n}\n",
"palindrome":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n        int n = s.length();\n        boolean ok = true;\n        for (int i = 0; i < n / 2; i++) {\n            if (s.charAt(i) != s.charAt(n - 1 - i)) {\n                ok = false;\n                break;\n            }\n        }\n        System.out.println(ok ? \"YES\" : \"NO\");\n    }\n}\n",
"plate-stack":"import java.util.Scanner;\nimport java.util.Stack;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int q = sc.nextInt();\n        Stack<Integer> stack = new Stack<>();\n        for (int t = 0; t < q; t++) {\n            String cmd = sc.next();\n            if (cmd.equals(\"push\")) {\n                stack.push(sc.nextInt());\n            } else if (!stack.isEmpty()) {\n                System.out.println(stack.pop());\n            } else {\n                System.out.println(\"EMPTY\");\n            }\n        }\n    }\n}\n",
"insertion-cards":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) {\n            arr[i] = sc.nextInt();\n        }\n        int moves = 0;\n        for (int i = 1; i < n; i++) {\n            int key = arr[i];\n            int j = i - 1;\n            while (j >= 0 && arr[j] > key) {\n                arr[j + 1] = arr[j];\n                j--;\n                moves++;\n            }\n            arr[j + 1] = key;\n        }\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i++) {\n            sb.append(arr[i]).append(' ');\n        }\n        System.out.println(sb.toString().trim());\n        System.out.println(moves);\n    }\n}\n",
});
let HG_ORDER = ["add-two", "apple-split", "receipt", "even-odd-light", "piggy-bank", "block-pyramid", "handshake", "sum-race", "pass-check", "tallest", "reverse-train", "seat-rotate", "palindrome", "caesar", "compress", "robot-cmd", "snail", "block-drop", "plate-stack", "bracket", "warmer-day", "ride-queue", "circle-out", "sushi-rail", "hot-potato", "attendance", "fruit-stock", "anagram", "bubble-sort", "insertion-cards", "report-sort", "updown", "locker-search", "lamp-radius", "two-boxes", "visit-window", "shortest-sum", "rain-sum", "fast-queries", "farm-sum", "matryoshka", "hanoi", "folder-size", "outfit", "lock-code", "queens", "coin-change", "booth-select", "biggest-number", "maze-bfs", "island-count", "fire-maze", "button-bfs", "er-heap", "org-depth", "running-median", "subway-dijkstra", "delivery-town", "wall-break", "friend-groups", "same-group", "bridge-cost", "stairs", "grid-paths", "snack-bag", "park-day", "truck-capacity", "power-restore"];
P.sort((a, b) => a.stage.localeCompare(b.stage) || ((HG_ORDER.indexOf(a.id) + 1 || 999) - (HG_ORDER.indexOf(b.id) + 1 || 999)));

/* ---- 커리큘럼 b2 문제 묶음 ---- */
P.push(
{
  id:'receipt', stage:'1. 워밍업', title:'영수증 정리', tags:['입출력','형 변환','누적'], time:'1초', mem:'128 MB', level:'도전',
  complexity:{time:'O(N)', space:'O(1)'},
  statement:'장바구니에 담은 물건 N개의 이름, 가격, 수량이 한 줄씩 주어진다. 물건마다 "이름 금액"(금액 = 가격 × 수량)을 한 줄씩 출력하고, 마지막 줄에 "TOTAL 총액"을 출력하라.',
  input:'첫째 줄에 N이 주어진다. (1 ≤ N ≤ 5) 둘째 줄부터 N줄에 걸쳐 이름(영어 소문자), 가격(100 이상 9000 이하), 수량(1 이상 5 이하)이 공백으로 구분되어 주어진다.',
  output:'물건마다 이름과 금액을 한 줄에 출력하고, 마지막 줄에 TOTAL과 총액을 출력한다.',
  ex:[['3\napple 1200 3\nmilk 2500 1\nbread 3000 2','apple 3600\nmilk 2500\nbread 6000\nTOTAL 12100'],['2\npen 500 4\nnote 1500 2','pen 2000\nnote 3000\nTOTAL 5000']],
  hint:'input().split()으로 나눈 값은 모두 문자열이다. 가격과 수량은 int()로 바꿔야 곱셈이 된다. 문자열 "1200"에 3을 곱하면 "120012001200"처럼 반복된다.',
  code:['n = int(input())','total = 0','for _ in range(n):','    name, price, qty = input().split()','    cost = int(price) * int(qty)','    total += cost','    print(name, cost)',"print('TOTAL', total)"],
  view:{r:14, y:2.5},
  parse(t){
    const L = t.trim().split(/\n+/).map(l => l.trim());
    const n = Number(L[0]);
    if (!Number.isInteger(n) || n < 1 || n > 5) return 'N은 1 이상 5 이하로 입력하세요.';
    const it = L.slice(1, n + 1).map(l => l.split(/\s+/));
    if (it.length !== n || !it.every(w => w.length === 3 && /^[a-z]{1,8}$/.test(w[0]) && +w[1] >= 100 && +w[1] <= 9000 && Number.isInteger(+w[1]) && Number.isInteger(+w[2]) && +w[2] >= 1 && +w[2] <= 5)) return '각 줄에 "이름 가격 수량"을 입력하세요. (가격 100~9000, 수량 1~5)';
    return {items:it.map(w => ({name:w[0], price:+w[1], qty:+w[2]}))};
  },
  steps({items}){
    const S = [], n = items.length, X = i => (i - (n - 1) / 2) * 1.8 - 1.2, TX = X(n - 1) + 2.8;
    const sum = items.reduce((a, b) => a + b.price * b.qty, 0), sc = 5 / sum;
    let total = 0, done = 0, out = '', ci = null;
    const snap = (line, msg, extra = {}) => {
      const its = [];
      items.forEach((b, i) => { if (i < done || i === ci) its.push({id:'b'+i, x:X(i), y:0, h:.3 + (i < done ? b.price * b.qty : b.price) * sc, w:1, bar:true, val: i < done ? `${b.name} ${b.price * b.qty}` : `${b.name} ${b.price}원`, color: i === ci ? C.cmp : C.base}); });
      its.push({id:'tot', x:TX, y:0, h:.3 + total * sc, w:1, bar:true, val:`TOTAL ${total}`, color:C.b});
      S.push({line, msg, items:its, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, vars:extra.vars || {n, total}});
    };
    snap(1, `물건 ${n}개. 총액 total을 0으로 시작합니다. 오른쪽 주황 기둥이 총액입니다.`);
    items.forEach((b, i) => {
      ci = i;
      snap(3, `"${b.name} ${b.price} ${b.qty}"를 읽어 세 문자열로 나눴습니다.`, {vars:{name:`"${b.name}"`, price:`"${b.price}"`, qty:`"${b.qty}"`, total},
        quiz: i === 0 ? {q:`price는 문자열 "${b.price}"입니다. int()로 바꾸지 않고 price * ${b.qty}를 하면 어떻게 될까요?`, opts:[String(b.price * b.qty), `"${String(b.price).repeat(b.qty)}"`, '오류가 난다'], ans:1,
          why:`문자열에 정수를 곱하면 그 문자열을 반복합니다. "${b.price}" * ${b.qty} = "${String(b.price).repeat(b.qty)}". 그래서 int(price)로 바꿔야 합니다.`} : null});
      const cost = b.price * b.qty;
      done = i + 1; ci = null; total += cost; out += `${b.name} ${cost}\n`;
      snap(6, `${b.price} × ${b.qty} = ${cost}. 총액에 더해 ${total}. "${b.name} ${cost}"를 출력합니다.`, {vars:{name:`"${b.name}"`, cost, total},
        pick: i === 0 ? {ask:`price "${b.price}"와 qty "${b.qty}"는 아직 문자열이에요. 금액을 구하려면?`, acts:['int()로 바꾼 뒤 곱한다','그대로 곱한다'], ans:'int()로 바꾼 뒤 곱한다', why:'문자열끼리는 곱할 수 없고, 문자열 × 정수는 글자를 반복해요. 먼저 정수로 바꿔요.'}
          : i === 1 ? {ask:`${b.name}의 금액은 얼마일까요?`, acts:[...new Set([cost, b.price + b.qty, b.price])].sort((x, y) => x - y).map(String), ans:String(cost), why:`가격 × 수량 = ${b.price} × ${b.qty} = ${cost}이에요.`} : null});
    });
    out += `TOTAL ${total}\n`;
    snap(7, `마지막 줄에 "TOTAL ${total}"을 출력합니다.`, {done:true, vars:{total}, pick:{ask:'마지막 줄에 출력할 총액은?', acts:[...new Set([total, total - items[items.length - 1].price * items[items.length - 1].qty, items.reduce((a, b) => a + b.price, 0)])].sort((x, y) => x - y).map(x => `TOTAL ${x}`), ans:`TOTAL ${total}`, why:'모든 물건의 금액(가격 × 수량)을 더한 값이에요.'}});
    return S;
  }
},
{
  id:'block-pyramid', stage:'1. 워밍업', title:'블록 피라미드 쌓기', tags:['반복문','문자열 곱하기','패턴'], time:'1초', mem:'128 MB', level:'도전',
  complexity:{time:'O(N²)', space:'O(N)'},
  statement:'높이가 N인 피라미드를 * 문자로 출력하라. 위에서 i번째 줄에는 공백 N - i개 다음에 * 2i - 1개가 온다.',
  input:'첫째 줄에 N이 주어진다. (1 ≤ N ≤ 6)',
  output:'N줄에 걸쳐 피라미드를 출력한다.',
  ex:[['3','  *\n ***\n*****'],['1','*'],['4','   *\n  ***\n *****\n*******']],
  hint:'줄마다 별 개수는 1, 3, 5, …로 2개씩 늘어난다. i번째 줄은 2 * i - 1개이다. 문자열 곱하기 \' \' * k, \'*\' * k를 쓰면 반복문 없이 만들 수 있다.',
  code:['n = int(input())','for i in range(1, n + 1):',"    print(' ' * (n - i) + '*' * (2 * i - 1))"],
  view:{r:14, y:2.5},
  parse(t){
    const n = Number(t.trim());
    if (!Number.isInteger(n) || n < 1 || n > 6) return 'N은 1 이상 6 이하로 입력하세요.';
    return {n};
  },
  steps({n}){
    const S = [], CL = ['#7fb8ff','#ffb37f','#b79cff','#ff93b8','#6fd3c8','#ffd66b'];
    let rows = 0, out = '';
    const snap = (line, msg, extra = {}) => {
      const items = [];
      for (let i = 1; i <= rows; i++) for (let k = 0; k < 2 * i - 1; k++) items.push({id:`p${i}_${k}`, x:(k - (i - 1)) * 1.0, y:.5 + (n - i) * 1.05, color:CL[(i - 1) % CL.length]});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, vars:{n, i: rows || '–', '공백 수': rows ? n - rows : '–', '별 수': rows ? 2 * rows - 1 : '–'}});
    };
    const b = 2 * n - 1, o = [...new Set([b, n, 2 * n])].sort((x, y) => x - y);
    snap(0, `높이 ${n}인 피라미드를 위에서부터 한 줄씩 만듭니다.`, {quiz: n > 1 ? {q:`맨 아래 ${n}번째 줄에는 별이 몇 개일까요?`, opts:o.map(String), ans:o.indexOf(b), why:`i번째 줄은 2 × i - 1개이므로 2 × ${n} - 1 = ${b}개입니다.`} : null});
    for (let i = 1; i <= n; i++) {
      rows = i; out += ' '.repeat(n - i) + '*'.repeat(2 * i - 1) + '\n';
      snap(2, `${i}번째 줄: 공백 ${n - i}개 + 별 ${2 * i - 1}개. 가운데를 맞춰 블록 ${2 * i - 1}개를 놓았습니다.`, {pick: i >= 2 && i <= 4 ? {ask:`${i}번째 줄에는 별이 몇 개 들어갈까요?`, acts:[...new Set([2 * i - 1, i, 2 * i])].sort((x, y) => x - y).map(x => x + '개'), ans:(2 * i - 1) + '개', why:`줄마다 2개씩 늘어나 1, 3, 5, …개예요. ${i}번째 줄은 2 × ${i} - 1 = ${2 * i - 1}개예요.`} : null});
    }
    snap(1, `피라미드 완성! 블록은 모두 ${n * n}개입니다. (1 + 3 + … + ${b} = ${n}²)`, {done:true});
    return S;
  }
},
{
  id:'handshake', stage:'2. 기초 도구', title:'악수 몇 번?', tags:['시간 복잡도','이중 반복문'], time:'1초', mem:'128 MB', level:'쉬움',
  legend:{'#2f6fed':'지금 인사하는 사람', '#f08a24':'방금 한 악수와 횟수'},
  complexity:{time:'O(N²)', space:'O(1)'},
  statement:'N명이 모였다. 모든 사람이 다른 모든 사람과 딱 한 번씩 악수한다. 악수는 모두 몇 번 일어나는지 이중 반복문으로 세어 출력하라.',
  input:'첫째 줄에 N이 주어진다. (1 ≤ N ≤ 7)',
  output:'악수 횟수를 출력한다.',
  ex:[['4','6'],['5','10']],
  hint:'i번 사람은 자기보다 뒤 번호(i+1번부터)인 사람과만 악수하면 한 쌍을 두 번 세지 않는다. 안쪽 반복을 range(n)으로 하면 자기 자신과도, 같은 쌍을 두 번도 세게 된다.',
  code:['n = int(input())','count = 0','for i in range(n):','    for j in range(i + 1, n):','        count += 1','print(count)'],
  view:{r:13, y:2},
  parse(t){
    const n = Number(t.trim());
    if (!Number.isInteger(n) || n < 1 || n > 7) return 'N은 1 이상 7 이하로 입력하세요.';
    return {n};
  },
  steps({n}){
    const S = [], R = 2.6, P = i => ({x:R * Math.sin(2 * Math.PI * i / n) - 1.2, z:R * Math.cos(2 * Math.PI * i / n)});
    const pairs = []; let ci = null, cj = null;
    const snap = (line, msg, extra = {}) => {
      const items = [];
      for (let i = 0; i < n; i++) { const p = P(i); items.push({id:'m'+i, node:true, x:p.x, z:p.z, val:`${i}번`, color: i === ci ? C.cmp : i === cj ? C.swap : '#9aa5ae'}); }
      pairs.forEach(([a, b], k) => { const A = P(a), B = P(b); items.push({id:`h${a}_${b}`, arrow:true, x:0, from:[A.x, A.z], to:[B.x, B.z], color: k === pairs.length - 1 && extra.fresh ? C.swap : '#58646d'}); });
      items.push({id:'cnt', x:R + 1.6, y:0, h:.3 + pairs.length * .28, w:1, bar:true, val:`count ${pairs.length}`, color:C.b});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out:extra.out, done:!!extra.out, meta:{focus: ci != null ? P(ci).x : null, act: extra.fresh ? 'swap' : 'read'},
        vars:{n, i: ci ?? '–', j: cj ?? '–', count:pairs.length}, stats:{'악수':pairs.length}});
    };
    const tot = n * (n - 1) / 2, o = [...new Set([tot, n * n, n * (n - 1)])].sort((a, b) => a - b);
    snap(1, `${n}명이 원 모양으로 섰습니다. 악수 한 번을 화살표 하나로 그립니다.`, {quiz:{q:`${n}명이 서로 한 번씩 악수하면 모두 몇 번일까요?`, opts:o.map(String), ans:o.indexOf(tot),
      why:`첫 사람은 ${n - 1}명, 다음은 ${n - 2}명, … 마지막은 0명과 새로 악수합니다. 합은 ${n} × ${n - 1} / 2 = ${tot}입니다.`}});
    for (let i = 0; i < n; i++) {
      ci = i; cj = null;
      if (i < n - 1) snap(2, `${i}번 사람 차례. 자기보다 뒤 번호인 ${i + 1}번부터 ${n - 1}번까지와 악수합니다.`, {pick: i === 1 && n > 2 ? {ask:'1번 사람 차례예요. 1번은 누구와 새로 악수해야 할까요?', acts:['0번부터 모든 사람','2번부터 뒤 번호 사람만'], ans:'2번부터 뒤 번호 사람만', why:'0번과는 0번 차례에 이미 악수했어요. 뒤 번호하고만 악수해야 같은 쌍을 두 번 세지 않아요.'} : null});
      for (let j = i + 1; j < n; j++) { cj = j; pairs.push([i, j]); snap(4, `${i}번과 ${j}번이 악수! count = ${pairs.length}.`, {fresh:true,
        pick: i === 0 && j === 1 ? {ask:'0번 사람이 처음 악수할 사람을 눌러 보세요.', ids:Array.from({length:n}, (_, k) => 'm' + k), ans:'m1', names:id => id.slice(1) + '번', why:'자기 다음 번호인 1번부터 차례로 악수해요.', miss:id => id === 'm0' ? '자기 자신과는 악수하지 않아요.' : '순서대로 바로 다음 번호부터 해요.'} : null}); }
    }
    ci = cj = null;
    const n2 = 2 * n, t2 = n2 * (n2 - 1) / 2, o2 = [...new Set([t2, 2 * tot, tot + n])].sort((a, b) => a - b);
    snap(5, `악수 ${tot}번. 사람이 늘면 악수는 사람 수의 제곱에 가깝게 늘어납니다. 이것이 O(N²)입니다.`, {out:String(tot),
      quiz: n > 1 ? {q:`사람이 ${n2}명(2배)이면 악수는 몇 번일까요?`, opts:o2.map(String), ans:o2.indexOf(t2), why:`${n2} × ${n2 - 1} / 2 = ${t2}. 사람이 2배면 악수는 약 4배가 됩니다.`} : null});
    return S;
  }
},
{
  id:'sum-race', stage:'2. 기초 도구', title:'1부터 n까지 더하기 경주', tags:['시간 복잡도','수학'], time:'1초', mem:'128 MB', level:'보통',
  complexity:{time:'O(1)', space:'O(1)'},
  statement:'1부터 N까지의 합을 출력하라. N은 최대 10억이라서 하나씩 더하면 시간 안에 끝나지 않는다. 덧셈을 N번 하지 않고 답을 구하는 방법을 찾아라.',
  input:'첫째 줄에 N이 주어진다. (1 ≤ N ≤ 1,000,000,000)',
  output:'1 + 2 + … + N의 값을 출력한다.',
  ex:[['10','55'],['100000','5000050000']],
  hint:'1 + N, 2 + (N - 1), …처럼 앞뒤를 짝지으면 합이 모두 N + 1이고, 이런 짝이 N / 2개 있다. 그래서 합은 N × (N + 1) / 2이다. 이 사이트는 실행 단계가 4000을 넘으면 멈추므로 반복문 풀이는 두 번째 예제에서 멈춘다.',
  code:['n = int(input())','print(n * (n + 1) // 2)'],
  view:{r:13, y:2.5},
  parse(t){
    const n = Number(t.trim());
    if (!Number.isInteger(n) || n < 1 || n > 1e9) return 'N은 1 이상 1,000,000,000 이하로 입력하세요.';
    return {n};
  },
  steps({n}){
    const S = [], ans = BigInt(n) * BigInt(n + 1) / 2n;
    let loopOps = 0, loopSum = 0;
    const H = v => .3 + Math.min(5.5, Math.log10(v + 1) * .9);
    const snap = (line, msg, extra = {}) => {
      const items = [
        {id:'loop', x:-2, y:0, h:H(loopOps), w:1, bar:true, val:`반복문 덧셈 ${loopOps.toLocaleString()}번`, color:C.b},
        {id:'form', x:2, y:0, h:H(extra.f ? 1 : 0), w:1, bar:true, val:`공식 계산 ${extra.f ? 1 : 0}번`, color:C.done},
        {id:'lf', tag:'반복문', x:-2, y:-.8}, {id:'ff', tag:'공식', x:2, y:-.8}];
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out:extra.out, done:!!extra.out, vars:{n, '반복문 합': loopSum.toLocaleString(), '공식 결과': extra.f ? ans.toString() : '–'}, stats:{'반복 덧셈':loopOps}});
    };
    const o = [...new Set([1, n, n * 2])].sort((a, b) => a - b);
    snap(0, `N = ${n.toLocaleString()}. 두 방법이 덧셈을 몇 번 하는지 경주합니다. 기둥 높이는 횟수(로그 눈금)입니다.`,
      {quiz:{q:`반복문으로 1부터 ${n.toLocaleString()}까지 더하면 덧셈을 몇 번 할까요?`, opts:o.map(v => v.toLocaleString()), ans:o.indexOf(n), why:`수 하나마다 한 번씩, 모두 ${n.toLocaleString()}번 더합니다. N에 비례해서 늘어나니 O(N)입니다.`}});
    snap(1, `공식 ${n} × ${n + 1} // 2 = ${ans}. 곱셈과 나눗셈 몇 번으로 끝났습니다. N이 커져도 횟수가 그대로라 O(1)입니다.`, {f:true,
      pick:{ask:'1 + 2 + … + N을 덧셈 N번 없이 구하는 식은?', acts:['n * (n + 1) // 2','n * n // 2','(n + 1) // 2'], ans:'n * (n + 1) // 2', why:'앞과 뒤를 짝지으면(1과 N, 2와 N-1, …) 합이 모두 N + 1이고, 그런 짝이 N / 2개예요.'}});
    const marks = n <= 12 ? Array.from({length:n}, (_, i) => i + 1) : [1, 2, 3, 10, 100, 1000, 10000, 100000, 1e6, 1e7, 1e8, 1e9].filter(v => v < n).concat([n]);
    for (const m of marks) {
      loopOps = m; loopSum = m * (m + 1) / 2;
      snap(1, n <= 12 ? `반복문: ${m}을 더해 합 ${loopSum}. 덧셈 ${m}번째.` : `반복문은 아직 ${m.toLocaleString()}번째 덧셈 중입니다. (합 ${loopSum.toLocaleString()})`, {f:true});
    }
    snap(1, `둘 다 ${ans}에 도착했습니다. 하지만 반복문은 덧셈을 ${n.toLocaleString()}번, 공식은 한 번 했습니다.`, {f:true, out:ans.toString()});
    return S;
  }
},
{
  id:'caesar', stage:'2. 기초 도구', title:'한 칸 미는 암호', tags:['문자열','아스키 코드','나머지'], time:'1초', mem:'128 MB', level:'보통',
  complexity:{time:'O(N)', space:'O(N)'},
  statement:'영어 소문자 단어의 글자마다 알파벳 순서로 K칸 뒤의 글자로 바꿔 암호를 만든다. z 다음은 다시 a로 돌아간다. 예를 들어 K = 3이면 x는 a, y는 b, z는 c가 된다. 만든 암호를 출력하라.',
  input:'첫째 줄에 영어 소문자 단어가 주어진다. (길이 1 이상 10 이하) 둘째 줄에 K가 주어진다. (0 ≤ K ≤ 25)',
  output:'암호로 바꾼 단어를 출력한다.',
  ex:[['abc\n1','bcd'],['xyz\n3','abc'],['hello\n13','uryyb']],
  hint:"ord(ch) - ord('a')로 글자를 0~25 번호로 바꾸고, K를 더한 뒤 % 26으로 26을 넘으면 0부터 다시 돈다. 그 번호에 ord('a')를 더해 chr()로 글자로 되돌린다.",
  code:['s = input().strip()','k = int(input())',"result = ''",'for ch in s:',"    result += chr((ord(ch) - ord('a') + k) % 26 + ord('a'))",'print(result)'],
  view:{r:13, y:2},
  parse(t){
    const L = t.trim().split(/\n+/).map(l => l.trim());
    if (!/^[a-z]{1,10}$/.test(L[0] || '')) return '첫째 줄에 영어 소문자 1~10글자를 입력하세요.';
    const k = Number(L[1]);
    if (!Number.isInteger(k) || k < 0 || k > 25) return '둘째 줄에 0 이상 25 이하의 K를 입력하세요.';
    return {s:L[0], k};
  },
  steps({s, k}){
    const S = [], R = 3.4, A = 'abcdefghijklmnopqrstuvwxyz', P = i => ({x:R * Math.sin(2 * Math.PI * i / 26), z:-R * Math.cos(2 * Math.PI * i / 26)});
    let result = '', src = null, dst = null, ci = null;
    const snap = (line, msg, extra = {}) => {
      const items = [];
      for (let i = 0; i < 26; i++) { const p = P(i); items.push({id:'L'+i, node:true, small:true, x:p.x, z:p.z, val:A[i], color: i === dst ? C.done : i === src ? C.cmp : '#9aa5ae'}); }
      if (src != null && dst != null && src !== dst) { const a = P(src), b = P(dst); items.push({id:'mv', arrow:true, x:0, from:[a.x, a.z], to:[b.x, b.z], color:C.swap}); }
      items.push({id:'res', tag:`결과: "${result}"`, x:0, y:4.6, big:true});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out:extra.out, done:!!extra.out, meta:{focus: dst != null ? P(dst).x : null, act: dst != null ? 'swap' : 'idle'},
        vars:{s, k, ch: ci != null ? s[ci] : '–', '번호': src ?? '–', '(번호 + k) % 26': dst ?? '–', result:`"${result}"`}});
    };
    snap(2, `알파벳 26글자를 원판에 둘렀습니다. 글자마다 시계 방향으로 ${k}칸 이동합니다.`);
    let asked = false;
    for (let i = 0; i < s.length; i++) {
      ci = i; src = A.indexOf(s[i]); dst = null;
      const wrap = src + k >= 26;
      const t = A[(src + k) % 26];
      const quiz = (wrap && !asked) || (i === s.length - 1 && !asked) ? (asked = true, {q:`'${s[i]}'(번호 ${src})를 ${k}칸 밀면 어떤 글자가 될까요?`, opts:[...new Set([t, wrap ? String.fromCharCode(97 + src + k) : A[(src + k + 1) % 26], A[Math.max(0, src - k)]])],
        ans:0, why: wrap ? `${src} + ${k} = ${src + k}는 26 이상이라 % 26으로 ${(src + k) % 26}이 됩니다. z 다음은 a로 돌아오니 '${t}'입니다. % 26 없이 더하면 '${String.fromCharCode(97 + src + k)}' 같은 알파벳이 아닌 문자가 나옵니다.` : `${src} + ${k} = ${src + k}번 글자 '${t}'입니다.`}) : null;
      if (quiz) { const opts = quiz.opts; const shuffled = [...opts].sort(); quiz.ans = shuffled.indexOf(t); quiz.opts = shuffled; }
      snap(4, `'${s[i]}'는 ${src}번 글자입니다.`, {quiz});
      dst = (src + k) % 26; result += t;
      snap(4, `(${src} + ${k}) % 26 = ${dst} → '${t}'. 결과에 붙입니다.`, {pick: i < 3 || (wrap && !S.some(x => x.pick && x.pick.wrapAsk)) ? {wrapAsk:wrap, ask:`'${s[i]}'(번호 ${src})를 ${k}칸 밀면 어느 글자일까요? 원판에서 눌러 보세요.`, ids:[...A].map((_, q) => 'L' + q), ans:'L' + dst, names:id => A[+id.slice(1)],
        why: wrap ? `${src} + ${k} = ${src + k}는 26 이상이라 % 26으로 ${dst}번 '${t}'예요. z 다음은 a로 돌아와요.` : `${src} + ${k} = ${dst}번 글자 '${t}'예요.`} : null});
    }
    src = dst = ci = null;
    snap(5, `"${result}"를 출력합니다.`, {out:result});
    return S;
  }
},
{
  id:'compress', stage:'2. 기초 도구', title:'글자 압축', tags:['문자열','구현'], time:'1초', mem:'128 MB', level:'도전',
  legend:{'#2f6fed':'지금 견주는 글자', '#ffd9b0':'세고 있는 글자', '#7fb8ff':'첫째 묶음', '#ffb37f':'둘째 묶음', '#b79cff':'셋째 묶음'},
  complexity:{time:'O(N)', space:'O(N)'},
  statement:'같은 글자가 연속으로 나오면 "글자 + 개수"로 줄여 쓴다. 예를 들어 aaabbc는 a3b2c1, abcd는 a1b1c1d1이 된다. 주어진 단어를 압축한 결과를 출력하라.',
  input:'한 줄에 영어 소문자 단어가 주어진다. (길이 1 이상 12 이하)',
  output:'압축한 문자열을 출력한다.',
  ex:[['aaabbc','a3b2c1'],['abcd','a1b1c1d1'],['zzzz','z4']],
  hint:'앞 글자와 같으면 count를 늘리고, 다르면 앞 덩어리를 결과에 붙인 뒤 count를 1로 되돌린다. 반복이 끝나도 마지막 덩어리는 아직 붙지 않았으므로 한 번 더 붙여야 한다.',
  code:['s = input().strip()',"result = ''",'count = 1','for i in range(1, len(s)):','    if s[i] == s[i - 1]:','        count += 1','    else:','        result += s[i - 1] + str(count)','        count = 1','result += s[-1] + str(count)','print(result)'],
  view:{r:13, y:2.5},
  parse(t){
    const s = t.trim();
    if (!/^[a-z]{1,12}$/.test(s)) return '영어 소문자 1~12글자로 입력하세요.';
    return {s};
  },
  steps({s}){
    const n = s.length, S = [], X = i => (i - (n - 1) / 2) * 1.2, GC = ['#7fb8ff','#ffb37f','#b79cff','#ff93b8','#6fd3c8','#ffd66b'];
    const grp = Array(n).fill(-1); let g = 0, result = '', count = 1, ci = null, start = 0;
    const snap = (line, msg, extra = {}) => {
      const items = [...s].map((c, i) => ({id:'c'+i, x:X(i), y:0, h: grp[i] >= 0 ? 1.2 : .7, w:1, bar:true, val:c, color: grp[i] >= 0 ? GC[grp[i] % GC.length] : i === ci || i === ci - 1 ? C.cmp : i >= start && i < (ci ?? 0) ? '#ffd9b0' : C.base}));
      if (ci != null) items.push({id:'pi', tag:'i', x:X(ci), y:-.8});
      items.push({id:'res', tag:`result = "${result}"`, x:0, y:4.4, big:true});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out:extra.out, done:!!extra.out, vars:{s, i: ci ?? '–', count, result:`"${result}"`}});
    };
    snap(2, `"${s}"를 앞에서부터 봅니다. 첫 글자 '${s[0]}'로 덩어리를 시작하고 count = 1.`);
    for (let i = 1; i < n; i++) {
      ci = i;
      if (s[i] === s[i - 1]) { count++; snap(5, `s[${i}] = '${s[i]}'가 앞 글자와 같습니다. count = ${count}.`, {pick: i <= 4 ? {ask:`s[${i}] = '${s[i]}'는 앞 글자 '${s[i - 1]}'와 같아요. 어떻게 할까요?`, acts:['count를 1 늘린다','덩어리를 결과에 붙인다'], ans:'count를 1 늘린다', why:'같은 글자가 이어지는 동안에는 개수만 세요.'} : null}); }
      else {
        for (let p = start; p < i; p++) grp[p] = g; g++;
        result += s[i - 1] + count;
        snap(7, `'${s[i]}'는 앞 글자 '${s[i - 1]}'와 다릅니다. 앞 덩어리 "${s[i - 1]}${count}"를 결과에 붙입니다.`, {pick: g <= 2 ? {ask:`s[${i}] = '${s[i]}'는 앞 글자 '${s[i - 1]}'와 달라요. 결과에 무엇을 붙일까요?`, acts:[...new Set([`${s[i - 1]}${count}`, `${s[i]}1`, `${s[i - 1]}${count + 1}`])], ans:`${s[i - 1]}${count}`, why:`끝난 덩어리 '${s[i - 1]}' × ${count}를 "글자 + 개수"로 붙여요.`} : null});
        count = 1; start = i;
        snap(8, `새 덩어리 '${s[i]}'를 시작합니다. count = 1.`);
      }
    }
    ci = null;
    snap(3, `반복문이 끝났습니다. 마지막 덩어리 '${s[n - 1]}' × ${count}는 아직 결과에 없습니다.`, {quiz:{q:'반복문이 끝났습니다. 지금 바로 result를 출력하면 정답일까요?', opts:['정답이다','마지막 덩어리가 빠진다'], ans:1,
      why:'덩어리는 "다른 글자를 만났을 때" 붙입니다. 마지막 덩어리 뒤에는 다른 글자가 없으니 반복이 끝난 뒤 따로 붙여야 합니다.'}});
    for (let p = start; p < n; p++) grp[p] = g;
    result += s[n - 1] + count;
    snap(9, `마지막 덩어리 "${s[n - 1]}${count}"를 붙였습니다.`, {pick:{ask:'반복문이 끝났어요. 이제 무엇을 할까요?', acts:['마지막 덩어리를 붙인다','바로 출력한다'], ans:'마지막 덩어리를 붙인다', why:'마지막 덩어리 뒤에는 다른 글자가 없어서 반복 안에서 붙지 않았어요.'}});
    snap(10, `"${result}"를 출력합니다.`, {out:result});
    return S;
  }
},
{
  id:'robot-cmd', stage:'2. 기초 도구', title:'로봇 명령 따라가기', tags:['구현','시뮬레이션','격자'], time:'1초', mem:'128 MB', level:'쉬움',
  legend:{'#2f6fed':'지금 있는 칸', '#f08a24':'로봇', '#cfe0ff':'지나온 칸'},
  complexity:{time:'O(L)', space:'O(1)'},
  statement:'N×N 격자의 맨 왼쪽 위 칸 (1, 1)에 로봇이 있다. U(위), D(아래), L(왼쪽), R(오른쪽) 명령을 차례로 따라 한 칸씩 움직인다. 격자 밖으로 나가게 하는 명령은 무시한다. 모든 명령을 따른 뒤 로봇의 위치(행, 열)를 출력하라.',
  input:'첫째 줄에 N이 주어진다. (2 ≤ N ≤ 6) 둘째 줄에 U, D, L, R로 이루어진 명령 문자열이 주어진다. (길이 1 이상 12 이하)',
  output:'로봇의 마지막 위치 행과 열을 공백으로 구분해 출력한다.',
  ex:[['4\nRRDDLU','2 2'],['3\nUULRRRD','2 3']],
  hint:'움직이기 전에 새 위치 (nr, nc)를 먼저 계산하고, 1 이상 N 이하일 때만 실제로 옮긴다. 시뮬레이션 문제는 설명대로 한 단계씩 정확히 따라 하는 것이 핵심이다.',
  code:['n = int(input())','cmds = input().strip()','r, c = 1, 1',"move = {'U': (-1, 0), 'D': (1, 0), 'L': (0, -1), 'R': (0, 1)}",'for ch in cmds:','    dr, dc = move[ch]','    nr, nc = r + dr, c + dc','    if 1 <= nr <= n and 1 <= nc <= n:','        r, c = nr, nc','print(r, c)'],
  view:{r:14, y:2},
  parse(t){
    const L = t.trim().split(/\n+/).map(l => l.trim());
    const n = Number(L[0]);
    if (!Number.isInteger(n) || n < 2 || n > 6) return 'N은 2 이상 6 이하로 입력하세요.';
    if (!/^[UDLR]{1,12}$/.test(L[1] || '')) return '명령은 U, D, L, R로 1~12글자 입력하세요.';
    return {n, cmds:L[1]};
  },
  steps({n, cmds}){
    const S = [], X = c => (c - 1 - (n - 1) / 2) * 1.2, Z = r => (r - 1 - (n - 1) / 2) * 1.2;
    const M = {U:[-1, 0], D:[1, 0], L:[0, -1], R:[0, 1]}, NM = {U:'위', D:'아래', L:'왼쪽', R:'오른쪽'};
    let r = 1, c = 1, ci = null; const seen = new Set(['1,1']); let blocked = null;
    const snap = (line, msg, extra = {}) => {
      const items = [];
      for (let y = 1; y <= n; y++) for (let x = 1; x <= n; x++) items.push({id:`g${y}_${x}`, free:true, x:X(x), y:.5, z:Z(y), sx:1.1, sy:.28, sz:1.1, notile:true, color: y === r && x === c ? C.cmp : seen.has(`${y},${x}`) ? '#cfe0ff' : '#fff7e6'});
      items.push({id:'bot', free:true, x:X(c), y:.75, z:Z(r), sx:.6, sy:.6, sz:.6, color:C.b, notile:true});
      if (blocked) items.push({id:'blk', free:true, tag:'막힘!', x:X(c) + blocked[1] * .9, y:1.4, z:Z(r) + blocked[0] * .9});
      items.push({id:'cmds', free:true, tag:'명령: ' + [...cmds].map((ch, i) => i === ci ? `[${ch}]` : ch).join(''), x:0, y:3.4, z:Z(1) - 1});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out:extra.out, done:!!extra.out, meta:{focus:X(c), act: blocked ? 'err' : 'read'},
        vars:{n, ch: ci != null ? cmds[ci] : '–', '(r, c)':`(${r}, ${c})`}});
    };
    snap(2, `${n}×${n} 격자의 (1, 1)에서 출발합니다. 주황 블록이 로봇 위치입니다.`);
    let asked = false;
    for (let i = 0; i < cmds.length; i++) {
      ci = i; blocked = null;
      const [dr, dc] = M[cmds[i]], nr = r + dr, nc = c + dc, ok = nr >= 1 && nr <= n && nc >= 1 && nc <= n;
      const quiz = !ok && !asked ? (asked = true, {q:`지금 (${r}, ${c})에서 '${cmds[i]}'(${NM[cmds[i]]}) 명령입니다. 명령 후 위치는?`, opts:[`(${r}, ${c})`, `(${nr}, ${nc})`], ans:0,
        why:`(${nr}, ${nc})는 격자 밖이라 이 명령은 무시합니다. 위치를 바꾸기 전에 범위를 먼저 확인해야 합니다.`}) : null;
      const pk = i < 3 || (!ok && !S.some(x => x.pick && x.pick.wall)) ? {wall:!ok, ask:`명령 '${cmds[i]}'(${NM[cmds[i]]}). 명령을 따른 뒤 로봇이 있을 칸을 눌러 보세요.`, ids:Array.from({length:n * n}, (_, q) => `g${Math.floor(q / n) + 1}_${q % n + 1}`), ans: ok ? `g${nr}_${nc}` : `g${r}_${c}`, names:id => '(' + id.slice(1).replace('_', ', ') + ')',
        why: ok ? `${NM[cmds[i]]}로 한 칸 가면 (${nr}, ${nc})예요.` : `(${nr}, ${nc})는 격자 밖이라 명령을 무시하고 제자리에 있어요.`} : null;
      if (ok) { r = nr; c = nc; seen.add(`${r},${c}`); snap(8, `'${cmds[i]}' → ${NM[cmds[i]]}로 한 칸. 이제 (${r}, ${c}).`, {quiz, pick:pk}); }
      else { blocked = [dr, dc]; snap(7, `'${cmds[i]}' → (${nr}, ${nc})는 격자 밖입니다. 이 명령은 무시합니다.`, {quiz, pick:pk}); }
    }
    ci = null; blocked = null;
    snap(9, `명령을 모두 따랐습니다. "${r} ${c}"를 출력합니다.`, {out:`${r} ${c}`});
    return S;
  }
},
{
  id:'snail', stage:'2. 기초 도구', title:'달팽이 숫자판', tags:['구현','2차원 배열','방향 전환'], time:'1초', mem:'128 MB', level:'보통',
  legend:{'#2f6fed':'지금 채우는 칸', '#f08a24':'방향을 바꾼 칸', '#9fd8b4':'이미 채운 칸'},
  complexity:{time:'O(N²)', space:'O(N²)'},
  statement:'N×N 판의 맨 왼쪽 위에서 시작해 오른쪽으로 1, 2, 3, …을 채운다. 판 끝이나 이미 채운 칸을 만나면 시계 방향으로 방향을 바꿔(오른쪽 → 아래 → 왼쪽 → 위) 계속 채운다. N²까지 채운 판을 출력하라.',
  input:'첫째 줄에 N이 주어진다. (1 ≤ N ≤ 5)',
  output:'N줄에 걸쳐 판의 각 행을 공백으로 구분해 출력한다.',
  ex:[['3','1 2 3\n8 9 4\n7 6 5'],['4','1 2 3 4\n12 13 14 5\n11 16 15 6\n10 9 8 7']],
  hint:'방향을 dr, dc 배열로 두고 d를 0~3으로 돌린다. 다음 칸이 판 밖이거나 이미 0이 아니면(채운 칸이면) d = (d + 1) % 4로 방향을 바꾼다. 벽만 확인하면 안쪽 바퀴에서 채운 칸을 덮어쓴다.',
  code:['n = int(input())','board = [[0] * n for _ in range(n)]','dr = [0, 1, 0, -1]','dc = [1, 0, -1, 0]','r, c, d = 0, 0, 0','for num in range(1, n * n + 1):','    board[r][c] = num','    nr, nc = r + dr[d], c + dc[d]','    if not (0 <= nr < n and 0 <= nc < n) or board[nr][nc] != 0:','        d = (d + 1) % 4','        nr, nc = r + dr[d], c + dc[d]','    r, c = nr, nc','for row in board:','    print(*row)'],
  view:{r:14, y:2},
  parse(t){
    const n = Number(t.trim());
    if (!Number.isInteger(n) || n < 1 || n > 5) return 'N은 1 이상 5 이하로 입력하세요.';
    return {n};
  },
  steps({n}){
    const S = [], X = c => (c - (n - 1) / 2) * 1.2, Z = r => (r - (n - 1) / 2) * 1.2, DN = ['→ 오른쪽', '↓ 아래', '← 왼쪽', '↑ 위'];
    const b = Array.from({length:n}, () => Array(n).fill(0)), dr = [0, 1, 0, -1], dc = [1, 0, -1, 0];
    let r = 0, c = 0, d = 0, cur = null, turn = false;
    const snap = (line, msg, extra = {}) => {
      const items = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const v = b[y][x];
        items.push({id:`s${y}_${x}`, free:true, x:X(x), y:.5, z:Z(y), sx:1.1, sy: v ? .28 + v / (n * n) * 1.2 : .2, sz:1.1, notile:true, color: cur && cur[0] === y && cur[1] === x ? (turn ? C.swap : C.cmp) : v ? '#9fd8b4' : '#fff7e6'});
        if (v) items.push({id:`t${y}_${x}`, free:true, tag:String(v), x:X(x), y:1.1 + v / (n * n) * 1.2, z:Z(y)});
      }
      items.push({id:'dir', free:true, tag:`방향 ${DN[d]}`, x:X(n - 1) + 2, y:2.4, z:Z(0)});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out:extra.out, done:!!extra.out, meta:{focus: cur ? X(cur[1]) : null, act: turn ? 'swap' : 'read'},
        vars:{n, num:extra.num ?? '–', '(r, c)':`(${r}, ${c})`, d}});
    };
    snap(4, `빈 ${n}×${n} 판입니다. (0, 0)에서 오른쪽을 보고 시작합니다.`);
    let asked = false;
    for (let num = 1; num <= n * n; num++) {
      b[r][c] = num; cur = [r, c]; turn = false;
      let nr = r + dr[d], nc = c + dc[d];
      const wall = !(nr >= 0 && nr < n && nc >= 0 && nc < n), filled = !wall && b[nr][nc] !== 0;
      if (num < n * n && (wall || filled)) {
        const quiz = filled && !asked ? (asked = true, {q:`(${r}, ${c})에 ${num}을 쓴 뒤, ${DN[d]} 칸 (${nr}, ${nc})는 판 안에 있지만 이미 ${b[nr][nc]}이 있습니다. 어떻게 할까요?`, opts:['그 칸에 덮어쓴다','방향을 바꾼다'], ans:1,
          why:'이미 채운 칸도 벽처럼 봐야 안쪽으로 감겨 들어갑니다. 판 밖만 확인하면 바깥 바퀴 숫자를 덮어씁니다.'}) : null;
        const pkT = !S.some(x => x.pick && x.pick.snail === (filled ? 'f' : 'w')) ? {snail: filled ? 'f' : 'w', ask:`(${r}, ${c})에 ${num}을 쓰면, ${DN[d]} 다음 칸은 ${wall ? '판 밖' : `이미 ${b[nr][nc]}이 있는 칸`}이에요. 어느 쪽으로 갈까요?`, acts:DN.slice(), ans:DN[(d + 1) % 4], why:`막히면 시계 방향으로 한 번 돌아요. ${DN[d]} 다음은 ${DN[(d + 1) % 4]}이에요.`} : null;
        d = (d + 1) % 4; turn = true;
        snap(9, `${num}을 썼습니다. 다음 칸이 ${wall ? '판 밖' : '이미 채운 칸'}이라 방향을 ${DN[d]}으로 바꿉니다.`, {num, quiz, pick:pkT});
        nr = r + dr[d]; nc = c + dc[d];
      } else snap(6, `(${r}, ${c})에 ${num}을 씁니다.`, {num});
      r = nr; c = nc;
    }
    cur = null; turn = false;
    snap(13, '판을 다 채웠습니다. 한 줄씩 출력합니다.', {out:b.map(row => row.join(' ')).join('\n')});
    return S;
  }
}
);
Object.assign(STARTER, {
"receipt":"n = int(input())\ntotal = 0\nfor _ in range(n):\n    name, price, qty = input().split()\n    cost = price * int(qty)\n    total += cost\n    print(name, cost)\nprint('TOTAL', total)\n",
"block-pyramid":"n = int(input())\nfor i in range(1, n + 1):\n    print(' ' * (n - i) + '*' * i)\n",
"handshake":"n = int(input())\ncount = 0\nfor i in range(n):\n    for j in range(n):\n        count += 1\nprint(count)\n",
"sum-race":"n = int(input())\n# 1부터 n까지 하나씩 더해요. n이 아주 크면 어떻게 될까요?\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)\n",
"caesar":"s = input().strip()\nk = int(input())\nresult = ''\nfor ch in s:\n    result += chr(ord(ch) + k)\nprint(result)\n",
"compress":"s = input().strip()\nresult = ''\ncount = 1\nfor i in range(1, len(s)):\n    if s[i] == s[i - 1]:\n        count += 1\n    else:\n        result += s[i - 1] + str(count)\n        count = 1\nprint(result)\n",
"robot-cmd":"n = int(input())\ncmds = input().strip()\nr, c = 1, 1\nmove = {'U': (-1, 0), 'D': (1, 0), 'L': (0, -1), 'R': (0, 1)}\nfor ch in cmds:\n    dr, dc = move[ch]\n    nr, nc = r + dr, c + dc\n    # 격자 밖으로 나가는 명령은 무시해야 해요.\n    r, c = nr, nc\nprint(r, c)\n",
"snail":"n = int(input())\nboard = [[0] * n for _ in range(n)]\ndr = [0, 1, 0, -1]\ndc = [1, 0, -1, 0]\nr, c, d = 0, 0, 0\nfor num in range(1, n * n + 1):\n    board[r][c] = num\n    nr, nc = r + dr[d], c + dc[d]\n    if not (0 <= nr < n and 0 <= nc < n):\n        d = (d + 1) % 4\n        nr, nc = r + dr[d], c + dc[d]\n    r, c = nr, nc\nfor row in board:\n    print(*row)\n",
});
Object.assign(JSTARTER, {
"receipt":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int total = 0;\n        for (int t = 0; t < n; t++) {\n            String name = sc.next();\n            int price = sc.nextInt();\n            int qty = sc.nextInt();\n            int cost = price * qty;\n            total = cost;\n            System.out.println(name + \" \" + cost);\n        }\n        System.out.println(\"TOTAL \" + total);\n    }\n}\n",
"block-pyramid":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 1; i <= n; i++) {\n            StringBuilder sb = new StringBuilder();\n            for (int s = 0; s < n - i; s++) {\n                sb.append(' ');\n            }\n            for (int s = 0; s < i; s++) {\n                sb.append('*');\n            }\n            System.out.println(sb.toString());\n        }\n    }\n}\n",
"handshake":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int count = 0;\n        for (int i = 0; i < n; i++) {\n            for (int j = 0; j < n; j++) {\n                count++;\n            }\n        }\n        System.out.println(count);\n    }\n}\n",
"sum-race":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long n = sc.nextLong();\n        // 1부터 n까지 하나씩 더해요. n이 아주 크면 어떻게 될까요?\n        long total = 0;\n        for (long i = 1; i <= n; i++) {\n            total += i;\n        }\n        System.out.println(total);\n    }\n}\n",
"caesar":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n        int k = sc.nextInt();\n        StringBuilder result = new StringBuilder();\n        for (int i = 0; i < s.length(); i++) {\n            char ch = s.charAt(i);\n            result.append((char) (ch + k));\n        }\n        System.out.println(result.toString());\n    }\n}\n",
"compress":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n        StringBuilder result = new StringBuilder();\n        int count = 1;\n        for (int i = 1; i < s.length(); i++) {\n            if (s.charAt(i) == s.charAt(i - 1)) {\n                count++;\n            } else {\n                result.append(s.charAt(i - 1)).append(count);\n                count = 1;\n            }\n        }\n        System.out.println(result.toString());\n    }\n}\n",
"robot-cmd":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        String cmds = sc.next();\n        int[] dr = {-1, 1, 0, 0};\n        int[] dc = {0, 0, -1, 1};\n        int r = 1, c = 1;\n        for (int i = 0; i < cmds.length(); i++) {\n            int d = \"UDLR\".indexOf(cmds.charAt(i));\n            int nr = r + dr[d], nc = c + dc[d];\n            // 격자 밖으로 나가는 명령은 무시해야 해요.\n            r = nr;\n            c = nc;\n        }\n        System.out.println(r + \" \" + c);\n    }\n}\n",
"snail":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[][] board = new int[n][n];\n        int[] dr = {0, 1, 0, -1};\n        int[] dc = {1, 0, -1, 0};\n        int r = 0, c = 0, d = 0;\n        for (int num = 1; num <= n * n; num++) {\n            board[r][c] = num;\n            int nr = r + dr[d], nc = c + dc[d];\n            if (nr < 0 || nr >= n || nc < 0 || nc >= n) {\n                d = (d + 1) % 4;\n                nr = r + dr[d];\n                nc = c + dc[d];\n            }\n            r = nr;\n            c = nc;\n        }\n        for (int i = 0; i < n; i++) {\n            StringBuilder sb = new StringBuilder();\n            for (int j = 0; j < n; j++) {\n                sb.append(board[i][j]).append(' ');\n            }\n            System.out.println(sb.toString().trim());\n        }\n    }\n}\n",
});
Object.assign(JSOL, {
"receipt":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int total = 0;\n        for (int t = 0; t < n; t++) {\n            String name = sc.next();\n            int price = sc.nextInt();\n            int qty = sc.nextInt();\n            int cost = price * qty;\n            total += cost;\n            System.out.println(name + \" \" + cost);\n        }\n        System.out.println(\"TOTAL \" + total);\n    }\n}\n",
"block-pyramid":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        for (int i = 1; i <= n; i++) {\n            StringBuilder sb = new StringBuilder();\n            for (int s = 0; s < n - i; s++) {\n                sb.append(' ');\n            }\n            for (int s = 0; s < 2 * i - 1; s++) {\n                sb.append('*');\n            }\n            System.out.println(sb.toString());\n        }\n    }\n}\n",
"handshake":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int count = 0;\n        for (int i = 0; i < n; i++) {\n            for (int j = i + 1; j < n; j++) {\n                count++;\n            }\n        }\n        System.out.println(count);\n    }\n}\n",
"sum-race":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long n = sc.nextLong();\n        System.out.println(n * (n + 1) / 2);\n    }\n}\n",
"caesar":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n        int k = sc.nextInt();\n        StringBuilder result = new StringBuilder();\n        for (int i = 0; i < s.length(); i++) {\n            char ch = s.charAt(i);\n            result.append((char) ((ch - 'a' + k) % 26 + 'a'));\n        }\n        System.out.println(result.toString());\n    }\n}\n",
"compress":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n        StringBuilder result = new StringBuilder();\n        int count = 1;\n        for (int i = 1; i < s.length(); i++) {\n            if (s.charAt(i) == s.charAt(i - 1)) {\n                count++;\n            } else {\n                result.append(s.charAt(i - 1)).append(count);\n                count = 1;\n            }\n        }\n        result.append(s.charAt(s.length() - 1)).append(count);\n        System.out.println(result.toString());\n    }\n}\n",
"robot-cmd":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        String cmds = sc.next();\n        int[] dr = {-1, 1, 0, 0};\n        int[] dc = {0, 0, -1, 1};\n        int r = 1, c = 1;\n        for (int i = 0; i < cmds.length(); i++) {\n            int d = \"UDLR\".indexOf(cmds.charAt(i));\n            int nr = r + dr[d], nc = c + dc[d];\n            if (nr >= 1 && nr <= n && nc >= 1 && nc <= n) {\n                r = nr;\n                c = nc;\n            }\n        }\n        System.out.println(r + \" \" + c);\n    }\n}\n",
"snail":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[][] board = new int[n][n];\n        int[] dr = {0, 1, 0, -1};\n        int[] dc = {1, 0, -1, 0};\n        int r = 0, c = 0, d = 0;\n        for (int num = 1; num <= n * n; num++) {\n            board[r][c] = num;\n            int nr = r + dr[d], nc = c + dc[d];\n            if (nr < 0 || nr >= n || nc < 0 || nc >= n || board[nr][nc] != 0) {\n                d = (d + 1) % 4;\n                nr = r + dr[d];\n                nc = c + dc[d];\n            }\n            r = nr;\n            c = nc;\n        }\n        for (int i = 0; i < n; i++) {\n            StringBuilder sb = new StringBuilder();\n            for (int j = 0; j < n; j++) {\n                sb.append(board[i][j]).append(' ');\n            }\n            System.out.println(sb.toString().trim());\n        }\n    }\n}\n",
});
HG_ORDER = ["add-two", "apple-split", "receipt", "even-odd-light", "piggy-bank", "block-pyramid", "handshake", "sum-race", "pass-check", "tallest", "reverse-train", "seat-rotate", "palindrome", "caesar", "compress", "robot-cmd", "snail", "block-drop", "plate-stack", "bracket", "warmer-day", "ride-queue", "circle-out", "sushi-rail", "hot-potato", "attendance", "fruit-stock", "anagram", "bubble-sort", "insertion-cards", "report-sort", "updown", "locker-search", "lamp-radius", "two-boxes", "visit-window", "shortest-sum", "rain-sum", "fast-queries", "farm-sum", "matryoshka", "hanoi", "folder-size", "outfit", "lock-code", "queens", "coin-change", "booth-select", "biggest-number", "maze-bfs", "island-count", "fire-maze", "button-bfs", "er-heap", "org-depth", "running-median", "subway-dijkstra", "delivery-town", "wall-break", "friend-groups", "same-group", "bridge-cost", "stairs", "grid-paths", "snack-bag", "park-day", "truck-capacity", "power-restore"];
P.sort((a, b) => a.stage.localeCompare(b.stage) || ((HG_ORDER.indexOf(a.id) + 1 || 999) - (HG_ORDER.indexOf(b.id) + 1 || 999)));

/* ---- 커리큘럼 b3 문제 묶음 ---- */
P.push(
{
  id:'sushi-rail', stage:'3. 자료구조', title:'회전 초밥 레일', tags:['덱','회전','원형'], time:'1초', mem:'128 MB', level:'보통',
  complexity:{time:'O(N)', space:'O(N)'},
  statement:'원형 레일에 초밥 접시 N개가 놓여 있다. 맨 앞 접시부터 차례로 번호가 주어진다. 레일은 왼쪽(L)으로 한 칸 돌리면 맨 앞 접시가 맨 뒤로 가고, 오른쪽(R)으로 한 칸 돌리면 맨 뒤 접시가 맨 앞으로 온다. 원하는 접시 T를 맨 앞으로 가져오는 가장 적은 회전 방향과 횟수를 출력하고, 돌린 뒤 레일의 접시를 맨 앞부터 출력하라. 두 방향의 횟수가 같으면 왼쪽으로 돌린다.',
  input:'첫째 줄에 N과 T가 주어진다. (2 ≤ N ≤ 10) 둘째 줄에 맨 앞부터 접시 번호 N개가 주어진다. 번호는 1 이상 99 이하이고 서로 다르며, T는 그중 하나이다.',
  output:'첫째 줄에 방향(L 또는 R)과 회전 횟수를 출력한다. 둘째 줄에 돌린 뒤 레일의 접시 번호를 맨 앞부터 공백으로 구분해 출력한다.',
  ex:[['6 5\n3 8 1 5 9 2','L 3\n5 9 2 3 8 1'],['7 4\n6 2 7 1 3 5 4','R 1\n4 6 2 7 1 3 5'],['5 7\n2 7 4 1 6','L 1\n7 4 1 6 2']],
  hint:'T가 맨 앞에서 i칸 떨어져 있으면 왼쪽으로 i번, 오른쪽으로 N - i번 돌리면 된다. 둘 중 작은 쪽을 고른다. 파이썬 deque는 rotate(-i)가 왼쪽, rotate(k)가 오른쪽 회전이다. 자바 ArrayDeque는 pollFirst()와 addLast()를 반복하면 왼쪽으로 돈다.',
  code:['from collections import deque','n, t = map(int, input().split())','rail = deque(map(int, input().split()))','i = rail.index(t)','if i <= n - i:','    rail.rotate(-i)',"    print('L', i)",'else:','    rail.rotate(n - i)',"    print('R', n - i)",'print(*rail)'],
  view:{r:13, y:2},
  parse(t){
    const L = t.trim().split(/\n+/);
    if (L.length < 2) return '첫째 줄에 N과 T, 둘째 줄에 접시 번호 N개를 입력하세요.';
    const [n, tt] = L[0].trim().split(/\s+/).map(Number), v = L[1].trim().split(/\s+/).map(Number);
    if (!Number.isInteger(n) || n < 2 || n > 10) return 'N은 2 이상 10 이하로 입력하세요.';
    if (v.length !== n || !v.every(x => Number.isInteger(x) && x >= 1 && x <= 99) || new Set(v).size !== n) return `서로 다른 1~99 번호를 정확히 ${n}개 입력하세요.`;
    if (!v.includes(tt)) return 'T는 레일 위에 있는 접시 번호여야 합니다.';
    return {n, t:tt, v};
  },
  steps({n, t, v}){
    const S = [], R = Math.max(2.3, n * .42), P = k => ({x:R * Math.sin(2 * Math.PI * k / n), z:R * Math.cos(2 * Math.PI * k / n)});
    let rail = v.slice(), out = '', rot = 0, dir = null;
    const i0 = v.indexOf(t), left = i0 <= n - i0;
    const snap = (line, msg, extra = {}) => {
      const items = rail.map((x, k) => ({id:'d'+x, node:true, ...P(k), val:x, color: x === t ? C.b : k === 0 ? C.cmp : C.base}));
      const f = P(0); items.push({id:'front', flag:true, tag:'맨 앞', x:f.x, z:f.z + 1.1});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus:{x:f.x, z:f.z}, act:extra.act || 'read'},
        vars:{n, t, i: extra.noi ? '–' : i0, '방향': dir || '–', '회전 수':rot, rail:'[' + rail.join(', ') + ']'}});
    };
    snap(2, `레일에 접시 ${n}개를 맨 앞부터 놓았습니다. 파란 접시가 맨 앞, 주황 접시가 원하는 ${t}번입니다.`, {noi:true});
    snap(3, `${t}번 접시는 맨 앞에서 ${i0}칸 떨어져 있습니다. 왼쪽으로는 ${i0}번, 오른쪽으로는 ${n - i0}번 돌리면 됩니다.`,
      {quiz:{q:`${t}번 접시를 맨 앞으로 가져오려면 어느 쪽으로 돌리는 게 빠를까요?`, opts:['왼쪽(L)','오른쪽(R)'], ans: left ? 0 : 1,
        why: left ? `왼쪽 ${i0}번 ≤ 오른쪽 ${n - i0}번이므로 왼쪽입니다.` + (i0 === n - i0 ? ' 같을 때는 왼쪽으로 정했습니다.' : '') : `오른쪽 ${n - i0}번 < 왼쪽 ${i0}번이므로 오른쪽입니다.`}});
    dir = left ? 'L' : 'R';
    const k = left ? i0 : n - i0;
    snap(4, left ? `${i0} ≤ ${n - i0}이므로 왼쪽으로 돌립니다.` : `${i0} > ${n - i0}이므로 오른쪽으로 돌립니다.`, {pick:{ask:`${t}번 접시는 맨 앞에서 ${i0}칸 떨어져 있어요. 어느 쪽으로 돌릴까요?`, acts:['왼쪽(L)','오른쪽(R)'], ans: left ? '왼쪽(L)' : '오른쪽(R)', why:`왼쪽은 ${i0}번, 오른쪽은 ${n - i0}번이에요. ${i0 === n - i0 ? '같으면 왼쪽으로 정했어요.' : '적은 쪽을 골라요.'}`}});
    for (let s = 0; s < k; s++) {
      const nf = left ? rail[1] : rail[n - 1];
      const pk = s === 0 ? {ask:`${left ? '왼쪽' : '오른쪽'}으로 한 칸 돌리면 맨 앞에 올 접시를 눌러 보세요.`, ids:rail.map(x => 'd' + x), ans:'d' + nf, names:id => id.slice(1) + '번', why: left ? '왼쪽으로 돌리면 맨 앞 접시가 맨 뒤로 가고, 두 번째 접시가 맨 앞이 돼요.' : '오른쪽으로 돌리면 맨 뒤 접시가 맨 앞으로 와요.'} : null;
      if (left) rail.push(rail.shift()); else rail.unshift(rail.pop());
      rot++;
      snap(left ? 5 : 8, left ? `왼쪽으로 한 칸. 맨 앞 접시가 맨 뒤로 갔습니다. (${rot}번째 회전)` : `오른쪽으로 한 칸. 맨 뒤 접시가 맨 앞으로 왔습니다. (${rot}번째 회전)`, {act:'swap', pick:pk});
    }
    out += `${dir} ${k}\n`;
    snap(left ? 6 : 9, `"${dir} ${k}"를 출력합니다. ${t}번 접시가 맨 앞에 왔습니다.`);
    out += rail.join(' ') + '\n';
    snap(10, `돌린 뒤 레일: ${rail.join(' ')}.`, {done:true, act:'print'});
    return S;
  }
},
{
  id:'rain-sum', stage:'4. 정렬·탐색', title:'구간 강수량 합', tags:['누적 합'], time:'1초', mem:'128 MB', level:'쉬움',
  complexity:{time:'O(N + Q)', space:'O(N)'},
  statement:'N일 동안의 날짜별 강수량이 주어진다. 이어서 질문 Q개가 주어진다. 각 질문은 a일부터 b일까지(양 끝 포함) 내린 비의 합을 묻는다. 누적 합 배열을 한 번 만들어 두고 질문마다 뺄셈 한 번으로 답하라.',
  input:'첫째 줄에 N이 주어진다. (1 ≤ N ≤ 8) 둘째 줄에 1일부터 N일까지의 강수량이 주어진다. (0 이상 9 이하) 셋째 줄에 Q가 주어진다. (1 ≤ Q ≤ 4) 다음 Q줄에 a와 b가 주어진다. (1 ≤ a ≤ b ≤ N)',
  output:'질문마다 a일부터 b일까지의 강수량 합을 한 줄에 하나씩 출력한다.',
  ex:[['5\n3 0 4 2 6\n2\n2 4\n1 5','6\n15'],['4\n1 2 3 4\n3\n1 1\n3 4\n2 3','1\n7\n5']],
  hint:'P[k]를 1일부터 k일까지의 합으로 정하고 P[0] = 0으로 둔다. 그러면 a일부터 b일까지의 합은 P[b]에서 1일부터 a - 1일까지의 합 P[a - 1]을 뺀 값이다. P[a]를 빼면 a일 비까지 빠진다.',
  code:['n = int(input())','rain = list(map(int, input().split()))','P = [0] * (n + 1)','for i in range(n):','    P[i + 1] = P[i] + rain[i]','q = int(input())','for _ in range(q):','    a, b = map(int, input().split())','    print(P[b] - P[a - 1])'],
  view:{r:14, y:2.5},
  parse(t){
    const L = t.trim().split(/\n+/).map(l => l.trim());
    const n = Number(L[0]);
    if (!Number.isInteger(n) || n < 1 || n > 8) return 'N은 1 이상 8 이하로 입력하세요.';
    const r = (L[1] || '').split(/\s+/).map(Number);
    if (r.length !== n || !r.every(x => Number.isInteger(x) && x >= 0 && x <= 9)) return `0~9 사이 강수량을 정확히 ${n}개 입력하세요.`;
    const q = Number(L[2]);
    if (!Number.isInteger(q) || q < 1 || q > 4) return 'Q는 1 이상 4 이하로 입력하세요.';
    const Q = L.slice(3, 3 + q).map(l => l.split(/\s+/).map(Number));
    if (Q.length !== q || !Q.every(w => w.length === 2 && Number.isInteger(w[0]) && Number.isInteger(w[1]) && w[0] >= 1 && w[0] <= w[1] && w[1] <= n)) return `질문 ${q}줄에 1 ≤ a ≤ b ≤ ${n}인 a b를 입력하세요.`;
    return {n, r, Q};
  },
  steps({n, r, Q}){
    const S = [], X = k => (k - n / 2) * 1.3, P = [0];
    r.forEach(x => P.push(P[P.length - 1] + x));
    const sc = 4.6 / Math.max(1, P[n]);
    let built = 0, out = '', hiB = null, hiA = null, cur = null;
    const snap = (line, msg, extra = {}) => {
      const items = [];
      for (let k = 0; k <= n; k++) {
        const on = k <= built;
        items.push({id:'P'+k, x:X(k), y:0, h:.25 + (on ? P[k] : 0) * sc, w:1, bar:true, val: on ? `P[${k}]=${P[k]}` : `P[${k}]=?`,
          color: k === hiB ? C.done : k === hiA ? C.swap : k === cur ? C.cmp : C.base});
        items.push({id:'f'+k, tag: k ? `${k}일 ${r[k - 1]}` : '시작 0', x:X(k), y:-.8});
      }
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus: cur != null ? X(cur) : hiB != null ? X(hiB) : null, act:extra.act || 'read'}, vars:extra.vars || {n, i: cur != null ? cur - 1 : '–', P:'[' + P.slice(0, built + 1).join(', ') + (built < n ? ', …' : '') + ']'}});
    };
    snap(2, `P는 "1일부터 k일까지 내린 비의 합"을 담을 기둥입니다. P[0] = 0에서 시작합니다.`);
    for (let k = 1; k <= n; k++) {
      cur = k; built = k;
      snap(4, `P[${k}] = P[${k - 1}] + ${k}일 비 ${r[k - 1]} = ${P[k]}. 기둥이 계단처럼 자랍니다.`, {act:'swap',
        pick: k >= 2 && k <= 4 ? {ask:`P[${k - 1}] = ${P[k - 1]}, ${k}일 비는 ${r[k - 1]}이에요. P[${k}]는?`, acts:[...new Set([P[k], r[k - 1], P[k - 1] * 2])].sort((a, b) => a - b).map(String), ans:String(P[k]), why:`P[${k}] = P[${k - 1}] + ${k}일 비 = ${P[k - 1]} + ${r[k - 1]} = ${P[k]}이에요.`} : null,
        quiz: k === 2 ? {q:`P[1] = ${P[1]}이고 2일 비가 ${r[1]}입니다. P[2]는?`, opts:[...new Set([P[2], r[1], P[1]])].sort((a, b) => a - b).map(String), ans:[...new Set([P[2], r[1], P[1]])].sort((a, b) => a - b).indexOf(P[2]), why:`P[2] = P[1] + 2일 비 = ${P[1]} + ${r[1]} = ${P[2]}입니다.`} : null});
    }
    cur = null;
    Q.forEach(([a, b], qi) => {
      hiB = b; hiA = a - 1;
      const o = [`P[${a - 1}]`, `P[${a}]`, `P[${b - 1}]`].filter((x, i, A) => A.indexOf(x) === i);
      snap(7, `질문 ${qi + 1}: ${a}일부터 ${b}일까지. 초록 P[${b}]는 1~${b}일 합, 주황 P[${a - 1}]은 1~${a - 1}일 합입니다.`, {vars:{a, b, [`P[${b}]`]:P[b], [`P[${a - 1}]`]:P[a - 1]},
        quiz: qi === 0 ? {q:`${a}일부터 ${b}일까지의 합 = P[${b}] - ?`, opts:o, ans:0, why:`P[${b}]에서 ${a}일 앞까지의 합, 즉 1~${a - 1}일 합 P[${a - 1}]을 빼야 ${a}일부터 남습니다. P[${a}]를 빼면 ${a}일 비까지 빠집니다.`} : null});
      out += (P[b] - P[a - 1]) + '\n';
      snap(8, `P[${b}] - P[${a - 1}] = ${P[b]} - ${P[a - 1]} = ${P[b] - P[a - 1]}. 뺄셈 한 번으로 답했습니다.`, {act:'print', done: qi === Q.length - 1, vars:{a, b, '답':P[b] - P[a - 1]},
        pick: qi < 2 ? {ask:`${a}일부터 ${b}일까지의 합 = P[${b}] - ?. 빼야 할 기둥을 눌러 보세요.`, ids:P.map((_, k) => 'P' + k), ans:'P' + (a - 1), names:id => id.replace(/^P(\d+)$/, 'P[$1]'), why:`P[${b}]에서 ${a}일 앞까지의 합 P[${a - 1}]을 빼야 ${a}일부터 남아요.`, miss:id => id === 'P' + a ? `P[${a}]를 빼면 ${a}일 비까지 빠져요.` : null} : null});
    });
    return S;
  }
},
{
  id:'fast-queries', stage:'4. 정렬·탐색', title:'질문 Q개 빠르게 답하기', tags:['누적 합','시간 복잡도'], time:'1초', mem:'128 MB', level:'보통',
  complexity:{time:'O(N + Q)', space:'O(N)'},
  statement:'수 N개가 한 줄로 주어지고, 구간 합 질문 Q개가 이어진다. 각 질문 a b에 대해 a번째 수부터 b번째 수까지의 합을 출력하라. 수 목록은 질문을 처리하는 동안 바뀌지 않는다.',
  input:'첫째 줄에 N과 Q가 주어진다. (1 ≤ N ≤ 100, 1 ≤ Q ≤ 100) 둘째 줄에 1 이상 9 이하의 수 N개가 주어진다. 다음 Q줄에 a와 b가 주어진다. (1 ≤ a ≤ b ≤ N)',
  output:'질문마다 구간 합을 한 줄에 하나씩 출력한다.',
  ex:[['5 3\n4 1 3 5 2\n1 3\n2 5\n4 4','8\n11\n5'],["60 45\n6 3 7 1 2 9 2 6 1 9 4 1 2 7 7 2 4 2 9 7 1 2 4 1 7 1 4 1 9 3 5 7 3 9 2 5 9 3 2 4 6 2 9 2 1 4 8 9 7 6 8 8 6 5 4 3 4 2 5 9\n8 57\n8 56\n2 53\n7 54\n6 54\n8 58\n1 53\n6 57\n6 59\n8 53\n2 56\n8 53\n1 56\n8 56\n7 57\n1 59\n6 54\n2 59\n1 55\n5 54\n4 58\n7 59\n2 54\n8 58\n5 54\n7 60\n5 58\n6 58\n4 54\n2 54\n3 55\n4 52\n8 54\n5 56\n1 54\n7 60\n6 57\n3 60\n1 59\n7 58\n7 58\n2 59\n7 52\n4 53\n4 59", "235\n231\n243\n226\n235\n237\n249\n246\n253\n219\n255\n219\n261\n231\n237\n272\n235\n266\n258\n237\n251\n244\n248\n237\n237\n253\n250\n248\n238\n248\n249\n227\n224\n244\n254\n253\n246\n272\n272\n239\n239\n266\n215\n233\n256"]],
  hint:'질문마다 a부터 b까지 더하면 질문 하나에 최대 N번, 모두 N × Q번 더한다. 누적 합 P를 한 번(N번) 만들면 질문 하나는 P[b] - P[a - 1] 뺄셈 한 번이다. 전체 N + Q번이면 끝난다.',
  code:['n, q = map(int, input().split())','arr = list(map(int, input().split()))','P = [0] * (n + 1)','for i in range(n):','    P[i + 1] = P[i] + arr[i]','for _ in range(q):','    a, b = map(int, input().split())','    print(P[b] - P[a - 1])'],
  view:{r:13, y:2.5},
  parse(t){
    const L = t.trim().split(/\n+/).map(l => l.trim());
    const [n, q] = (L[0] || '').split(/\s+/).map(Number);
    if (!Number.isInteger(n) || n < 1 || n > 100 || !Number.isInteger(q) || q < 1 || q > 100) return '첫째 줄에 N(1~100)과 Q(1~100)를 입력하세요.';
    const v = (L[1] || '').split(/\s+/).map(Number);
    if (v.length !== n || !v.every(x => Number.isInteger(x) && x >= 1 && x <= 9)) return `1~9 사이 수를 정확히 ${n}개 입력하세요.`;
    const Q = L.slice(2, 2 + q).map(l => l.split(/\s+/).map(Number));
    if (Q.length !== q || !Q.every(w => w.length === 2 && Number.isInteger(w[0]) && Number.isInteger(w[1]) && w[0] >= 1 && w[0] <= w[1] && w[1] <= n)) return `질문 ${q}줄에 1 ≤ a ≤ b ≤ ${n}인 a b를 입력하세요.`;
    return {n, v, Q};
  },
  steps({n, v, Q}){
    const S = [], P = [0];
    v.forEach(x => P.push(P[P.length - 1] + x));
    const H = c => .3 + Math.min(5, Math.sqrt(c) * .09);
    let naive = 0, pref = 0, out = '', qi = -1;
    const snap = (line, msg, extra = {}) => {
      const items = [
        {id:'nv', x:-2, y:0, h:H(naive), w:1, bar:true, val:`매번 더하기 ${naive}번`, color:C.b},
        {id:'pf', x:2, y:0, h:H(pref), w:1, bar:true, val:`누적 합 ${pref}번`, color:C.done},
        {id:'fn', tag:'질문마다 다시 더하기', x:-2, y:-.8}, {id:'fp', tag:'누적 합 + 뺄셈', x:2, y:-.8}
      ];
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus:null, act:extra.act || 'read'}, vars:extra.vars || {n, q:Q.length, '질문': qi >= 0 ? qi + 1 : '–'}, stats:{'매번 더하기':naive, '누적 합':pref}});
    };
    const tot = Q.reduce((s, [a, b]) => s + b - a + 1, 0);
    snap(1, `수 ${n}개, 질문 ${Q.length}개. 왼쪽은 질문마다 다시 더하는 방법, 오른쪽은 누적 합의 연산 수입니다.`, {quiz:{q:'누적 합 P를 만들어 두면, 질문 하나에 답하는 데 연산이 몇 번 필요할까요?', opts:['1번 (뺄셈)', `구간 길이만큼`, `${n}번`], ans:0, why:'P[b] - P[a - 1] 뺄셈 한 번이면 됩니다. 덧셈은 P를 만들 때 N번만 합니다.'}});
    pref += n;
    snap(4, `P를 만드는 데 덧셈 ${n}번. 한 번만 만들면 끝입니다.`, {act:'swap', pick:{ask:`수 ${n}개로 누적 합 P를 만들어요. 덧셈은 몇 번 필요할까요?`, acts:[...new Set([n, n * Q.length, 1])].sort((a, b) => a - b).map(x => x + '번'), ans:n + '번', why:'P[i + 1] = P[i] + arr[i]를 수마다 한 번씩, 모두 N번이에요. 질문 수와 상관없어요.'}, vars:{n, P:'[' + P.slice(0, 8).join(', ') + (n > 7 ? ', …' : '') + ']'}});
    const show = Math.min(Q.length, 3);
    for (qi = 0; qi < show; qi++) {
      const [a, b] = Q[qi], len = b - a + 1;
      naive += len; pref += 1; out += (P[b] - P[a - 1]) + '\n';
      snap(7, `질문 ${qi + 1}: ${a}~${b}. 다시 더하면 ${len}번, 누적 합은 P[${b}] - P[${a - 1}] = ${P[b]} - ${P[a - 1]} = ${P[b] - P[a - 1]}, 1번.`, {act:'print', vars:{a, b, '답':P[b] - P[a - 1]},
        pick: qi === 0 ? {ask:`질문 ${a} ${b}. 누적 합으로 답하려면 어떤 계산을 할까요?`, acts:[`P[${b}] - P[${a - 1}]`, `P[${b}] - P[${a}]`, `arr[${a - 1}]부터 arr[${b - 1}]까지 더하기`], ans:`P[${b}] - P[${a - 1}]`, why:`1~${b}번째 합에서 1~${a - 1}번째 합을 빼면 ${a}~${b}번째 합이 남아요. 뺄셈 한 번이에요.`} : null});
    }
    if (Q.length > show) {
      for (; qi < Q.length; qi++) { const [a, b] = Q[qi]; naive += b - a + 1; pref += 1; out += (P[b] - P[a - 1]) + '\n'; }
      qi = Q.length - 1;
      snap(7, `나머지 질문 ${Q.length - show}개도 같은 방식으로 답했습니다.`, {act:'print'});
    }
    snap(7, `모든 질문 끝. 다시 더하기는 ${tot}번, 누적 합은 ${n} + ${Q.length} = ${pref}번입니다.`, {done:true});
    return S;
  }
},
{
  id:'farm-sum', stage:'4. 정렬·탐색', title:'농장 구역 수확량', tags:['누적 합','2차원 배열'], time:'1초', mem:'128 MB', level:'도전',
  legend:{'#2f6fed':'지금 칸 · 다시 더하는 칸', '#00a862':'더하는 칸', '#f08a24':'빼는 칸', '#9fd8b4':'합을 구할 구역', '#cfe0ff':'계산한 누적 합', '#3b4c5c':'아직 계산하지 않은 칸'},
  complexity:{time:'O(RC + Q)', space:'O(RC)'},
  statement:'R행 C열 밭의 칸마다 수확량이 적혀 있다. 질문 Q개가 주어진다. 각 질문은 (r1, c1)칸부터 (r2, c2)칸까지 직사각형 구역의 수확량 합을 묻는다. 2차원 누적 합을 만들어 질문마다 빠르게 답하라.',
  input:'첫째 줄에 R과 C가 주어진다. (1 ≤ R, C ≤ 4) 다음 R줄에 각 칸의 수확량 C개가 주어진다. (0 이상 9 이하) 다음 줄에 Q가 주어진다. (1 ≤ Q ≤ 3) 다음 Q줄에 r1 c1 r2 c2가 주어진다. (1 ≤ r1 ≤ r2 ≤ R, 1 ≤ c1 ≤ c2 ≤ C)',
  output:'질문마다 구역의 수확량 합을 한 줄에 하나씩 출력한다.',
  ex:[['3 4\n1 2 0 3\n4 1 5 2\n0 3 2 1\n2\n2 2 3 3\n1 1 3 4','11\n24'],['2 2\n5 1\n2 7\n3\n1 1 1 1\n2 2 2 2\n1 2 2 2','5\n7\n8']],
  hint:'P[i][j]는 (1,1)부터 (i,j)까지 직사각형의 합이다. 구역 합 = P[r2][c2] - P[r1-1][c2] - P[r2][c1-1] + P[r1-1][c1-1]. 위쪽 띠와 왼쪽 띠를 빼면 두 띠가 겹치는 왼쪽 위 칸들이 두 번 빠지므로 한 번 다시 더한다.',
  code:['r, c = map(int, input().split())','g = [list(map(int, input().split())) for _ in range(r)]','P = [[0] * (c + 1) for _ in range(r + 1)]','for i in range(1, r + 1):','    for j in range(1, c + 1):','        P[i][j] = g[i-1][j-1] + P[i-1][j] + P[i][j-1] - P[i-1][j-1]','q = int(input())','for _ in range(q):','    r1, c1, r2, c2 = map(int, input().split())','    print(P[r2][c2] - P[r1-1][c2] - P[r2][c1-1] + P[r1-1][c1-1])'],
  view:{r:15, y:2},
  parse(t){
    const L = t.trim().split(/\n+/).map(l => l.trim());
    const [R, Cc] = (L[0] || '').split(/\s+/).map(Number);
    if (!Number.isInteger(R) || R < 1 || R > 4 || !Number.isInteger(Cc) || Cc < 1 || Cc > 4) return 'R과 C는 1 이상 4 이하로 입력하세요.';
    const g = L.slice(1, 1 + R).map(l => l.split(/\s+/).map(Number));
    if (g.length !== R || !g.every(w => w.length === Cc && w.every(x => Number.isInteger(x) && x >= 0 && x <= 9))) return `${R}줄에 0~9 사이 수를 ${Cc}개씩 입력하세요.`;
    const q = Number(L[1 + R]);
    if (!Number.isInteger(q) || q < 1 || q > 3) return 'Q는 1 이상 3 이하로 입력하세요.';
    const Q = L.slice(2 + R, 2 + R + q).map(l => l.split(/\s+/).map(Number));
    if (Q.length !== q || !Q.every(w => w.length === 4 && w.every(Number.isInteger) && w[0] >= 1 && w[0] <= w[2] && w[2] <= R && w[1] >= 1 && w[1] <= w[3] && w[3] <= Cc)) return `질문 ${q}줄에 r1 c1 r2 c2를 범위 안에서 입력하세요.`;
    return {R, Cc, g, Q};
  },
  steps({R, Cc, g, Q}){
    const S = [], P = Array.from({length:R + 1}, () => Array(Cc + 1).fill(0));
    for (let i = 1; i <= R; i++) for (let j = 1; j <= Cc; j++) P[i][j] = g[i-1][j-1] + P[i-1][j] + P[i][j-1] - P[i-1][j-1];
    const GX = j => -.7 - (Cc + 1 - j) * 1.0, PX = j => .7 + j * 1.0, Z = i => (i - R / 2) * 1.0;
    let filled = 0, out = '', cur = null, rect = null, four = null;
    const snap = (line, msg, extra = {}) => {
      const items = [];
      for (let i = 1; i <= R; i++) for (let j = 1; j <= Cc; j++) {
        const inR = rect && i >= rect[0] && i <= rect[2] && j >= rect[1] && j <= rect[3];
        const isCur = cur && cur[0] === i && cur[1] === j;
        items.push({id:`g${i}_${j}`, free:true, notile:true, x:GX(j), y:.5, z:Z(i), sx:.92, sy:.3 + g[i-1][j-1] * .07, sz:.92, color: inR ? '#9fd8b4' : isCur ? C.cmp : '#fff7e6'});
        items.push({id:`gt${i}_${j}`, free:true, tag:String(g[i-1][j-1]), x:GX(j), y:1.25, z:Z(i)});
      }
      for (let i = 0; i <= R; i++) for (let j = 0; j <= Cc; j++) {
        const k = i * (Cc + 1) + j, on = i === 0 || j === 0 || k <= filled;
        const f = four && four.find(w => w[0] === i && w[1] === j);
        items.push({id:`p${i}_${j}`, free:true, notile:true, x:PX(j), y:.5, z:Z(i), sx:.92, sy:.3, sz:.92, color: f ? f[2] : cur && cur[0] === i && cur[1] === j ? C.cmp : on ? '#cfe0ff' : '#3b4c5c'});
        if (on) items.push({id:`pt${i}_${j}`, free:true, tag:String(P[i][j]), x:PX(j), y:1.1, z:Z(i)});
      }
      items.push({id:'lg', free:true, tag:'밭 g', x:GX((Cc + 1) / 2), y:2.2, z:Z(0) - .6});
      items.push({id:'lp', free:true, tag:'누적 합 P', x:PX(Cc / 2), y:2.2, z:Z(0) - .6});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus:null, act:extra.act || 'read'}, vars:extra.vars || {R, C:Cc, 'i, j': cur ? `${cur[0]}, ${cur[1]}` : '–'}});
    };
    snap(2, `왼쪽은 밭, 오른쪽은 누적 합 판 P입니다. 0번 행과 0번 열은 모두 0입니다.`);
    for (let i = 1; i <= R; i++) for (let j = 1; j <= Cc; j++) {
      cur = [i, j]; filled = i * (Cc + 1) + j;
      four = [[i - 1, j, C.done], [i, j - 1, C.done], [i - 1, j - 1, C.swap]];
      const first = i === 2 && j === 2;
      snap(5, `P[${i}][${j}] = 밭 ${g[i-1][j-1]} + 위 ${P[i-1][j]} + 왼쪽 ${P[i][j-1]} - 왼쪽 위 ${P[i-1][j-1]} = ${P[i][j]}.`, {act:'swap',
        pick: (i === 2 && j === 2) || (i === 2 && j === 3) ? {ask:`P[${i}][${j}]를 채워요. 위 칸과 왼쪽 칸을 더하면 두 번 들어가는 칸이 있어요. 그 칸(한 번 뺄 칸)을 오른쪽 판에서 눌러 보세요.`, ids:Array.from({length:(R + 1) * (Cc + 1)}, (_, q) => `p${Math.floor(q / (Cc + 1))}_${q % (Cc + 1)}`), ans:`p${i - 1}_${j - 1}`, names:id => 'P[' + id.slice(1).replace('_', '][') + ']', why:`위 칸 P[${i - 1}][${j}]와 왼쪽 칸 P[${i}][${j - 1}] 모두 왼쪽 위 P[${i - 1}][${j - 1}] 영역을 품고 있어요.`} : null,
        quiz: first ? {q:'위 칸과 왼쪽 칸을 더하면, 왼쪽 위 칸 P[i-1][j-1]의 영역은 몇 번 들어갈까요?', opts:['1번','2번','0번'], ans:1, why:'위 칸도 왼쪽 칸도 그 영역을 포함하므로 두 번 들어갑니다. 그래서 한 번 빼 줍니다.'} : null});
    }
    cur = null; four = null;
    Q.forEach(([r1, c1, r2, c2], qi) => {
      rect = [r1, c1, r2, c2];
      four = [[r2, c2, C.done], [r1 - 1, c2, C.swap], [r2, c1 - 1, C.swap], [r1 - 1, c1 - 1, C.cmp]];
      const ans = P[r2][c2] - P[r1-1][c2] - P[r2][c1-1] + P[r1-1][c1-1];
      snap(8, `질문 ${qi + 1}: (${r1},${c1})부터 (${r2},${c2})까지. 초록 칸에서 주황 두 칸을 빼고, 파란 칸을 더합니다.`, {vars:{r1, c1, r2, c2},
        quiz: qi === 0 && r1 > 1 && c1 > 1 ? {q:`P[${r1-1}][${c2}]와 P[${r2}][${c1-1}]을 빼면 파란 칸 P[${r1-1}][${c1-1}]의 영역은 어떻게 될까요?`, opts:['한 번 빠진다','두 번 빠진다','빠지지 않는다'], ans:1, why:'두 띠가 모두 그 영역을 포함하므로 두 번 빠집니다. 그래서 한 번 다시 더합니다.'} : null});
      out += ans + '\n';
      snap(9, `${P[r2][c2]} - ${P[r1-1][c2]} - ${P[r2][c1-1]} + ${P[r1-1][c1-1]} = ${ans}.`, {act:'print', done: qi === Q.length - 1, vars:{r1, c1, r2, c2, '답':ans},
        pick: qi === 0 ? {ask:`초록 P[${r2}][${c2}]에서 주황 두 칸을 뺐어요. 파란 칸 P[${r1 - 1}][${c1 - 1}]은 어떻게 할까요?`, acts:['한 번 더한다','한 번 더 뺀다','그대로 둔다'], ans:'한 번 더한다', why:'주황 두 칸이 모두 파란 칸 영역을 품고 있어서 두 번 빠졌어요. 한 번 다시 더해요.'} : null});
    });
    return S;
  }
},
{
  id:'locker-search', stage:'4. 정렬·탐색', title:'사물함 번호 찾기', tags:['이분 탐색','lower bound'], time:'1초', mem:'128 MB', level:'보통',
  legend:{'#2f6fed':'지금 보는 칸 (mid)', '#4a5866':'찾는 범위 밖'},
  complexity:{time:'O(log N)', space:'O(N)'},
  statement:'사물함 번호 N개가 오름차순으로 주어진다. 번호가 X 이상인 사물함 중 가장 앞에 있는 사물함의 위치를 이분 탐색으로 구하라. 위치는 0부터 센다. X 이상인 사물함이 없으면 N을 출력한다.',
  input:'첫째 줄에 N과 X가 주어진다. (1 ≤ N ≤ 12, 1 ≤ X ≤ 99) 둘째 줄에 오름차순인 사물함 번호 N개가 주어진다. (1 이상 99 이하, 같은 번호가 있을 수 있다)',
  output:'X 이상인 첫 사물함의 위치를 출력한다.',
  ex:[['7 15\n2 5 9 15 15 20 31','3'],['6 30\n3 8 15 15 22 27','6'],['5 1\n4 6 7 9 12','0']],
  hint:'답이 될 수 있는 위치는 0부터 N까지(N은 "없음")이다. 그래서 hi를 n - 1이 아니라 n으로 시작한다. a[mid] < X이면 mid와 그 왼쪽은 답이 아니므로 lo = mid + 1, 아니면 mid가 답일 수 있으므로 hi = mid.',
  code:['n, x = map(int, input().split())','a = list(map(int, input().split()))','lo, hi = 0, n','while lo < hi:','    mid = (lo + hi) // 2','    if a[mid] < x:','        lo = mid + 1','    else:','        hi = mid','print(lo)'],
  view:{r:15, y:2},
  parse(t){
    const L = t.trim().split(/\n+/);
    if (L.length < 2) return '첫째 줄에 N과 X, 둘째 줄에 사물함 번호 N개를 입력하세요.';
    const [n, x] = L[0].trim().split(/\s+/).map(Number), a = L[1].trim().split(/\s+/).map(Number);
    if (!Number.isInteger(n) || n < 1 || n > 12) return 'N은 1 이상 12 이하로 입력하세요.';
    if (!Number.isInteger(x) || x < 1 || x > 99) return 'X는 1 이상 99 이하로 입력하세요.';
    if (a.length !== n || !a.every(v => Number.isInteger(v) && v >= 1 && v <= 99)) return `1~99 사이 번호를 정확히 ${n}개 입력하세요.`;
    if (a.some((v, i) => i && a[i - 1] > v)) return '사물함 번호는 오름차순이어야 합니다.';
    return {n, x, a};
  },
  steps({n, x, a}){
    const S = [], X = i => (i - n / 2) * 1.15;
    let lo = 0, hi = n, mid = null, out = '';
    const snap = (line, msg, extra = {}) => {
      const items = a.map((v, i) => ({id:'L'+i, x:X(i), y:0, h:1.3, w:1, bar:true, val:v, color: i === mid ? C.cmp : i < lo || i >= hi ? '#4a5866' : C.base}));
      items.push({id:'end', x:X(n), y:0, h:.3, w:1, bar:true, val:'끝', color: lo === n ? C.done : '#4a5866'});
      items.push({id:'flo', tag:'lo', x:X(lo), y:-.8});
      if (hi !== lo) items.push({id:'fhi', tag:'hi', x:X(hi), y:-1.6});
      if (mid != null) items.push({id:'fmid', tag:'mid', x:X(mid), y: mid === lo ? -2.4 : -1.6 + (mid === hi ? -.8 : 0)});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus:X(mid ?? lo), act:extra.act || 'read'}, vars:{x, lo, hi, mid: mid ?? '–', 'a[mid]': mid != null ? a[mid] : '–'}});
    };
    snap(2, `답이 될 수 있는 자리는 0부터 ${n}(끝)까지입니다. lo = 0, hi = ${n}.`, {quiz:{q:`X가 모든 번호보다 크면 답은 무엇일까요?`, opts:['-1', `${n} (끝)`, `${n - 1} (마지막 위치)`], ans:1, why:`문제에서 없으면 N(= ${n})을 출력하라고 했습니다. 그래서 hi를 ${n}으로 시작해 "끝" 자리도 후보로 남깁니다.`}});
    let first = true;
    while (lo < hi) {
      mid = (lo + hi) >> 1;
      snap(4, `mid = (${lo} + ${hi}) // 2 = ${mid}. 사물함 번호 a[${mid}] = ${a[mid]}.`, {pick: first || hi - lo >= 3 ? {ask:`후보는 ${lo}번부터 ${hi - 1}번(과 끝)이에요. 가운데 mid = (${lo} + ${hi}) // 2 사물함을 눌러 보세요.`, ids:a.map((_, i) => 'L' + i), ans:'L' + mid, names:id => `${id.slice(1)}번 (${a[+id.slice(1)]})`, why:`(${lo} + ${hi}) // 2 = ${mid}번이에요.`} : null, quiz: first ? {q:`a[${mid}] = ${a[mid]}, X = ${x}. 다음에 움직이는 쪽은?`, opts:['lo를 mid + 1로','hi를 mid로'], ans: a[mid] < x ? 0 : 1, why: a[mid] < x ? `${a[mid]} < ${x}이므로 mid와 그 왼쪽은 답이 아닙니다.` : `${a[mid]} ≥ ${x}이므로 mid가 답일 수 있습니다. mid를 남기고 오른쪽을 버립니다.`} : null});
      first = false;
      const pkM = {ask:`a[${mid}] = ${a[mid]}, X = ${x}. 범위를 어떻게 줄일까요?`, acts:[`lo = ${mid + 1} (mid + 1)`, `hi = ${mid} (mid)`], ans: a[mid] < x ? `lo = ${mid + 1} (mid + 1)` : `hi = ${mid} (mid)`, why: a[mid] < x ? `${a[mid]} < ${x}이므로 mid와 그 왼쪽은 답이 아니에요.` : `${a[mid]} ≥ ${x}이므로 mid가 답일 수 있어요. mid는 남겨요.`};
      if (a[mid] < x) { lo = mid + 1; mid = null; snap(6, `${a[lo - 1]} < ${x}. 왼쪽 절반을 버리고 lo = ${lo}.`, {act:'swap', pick:pkM}); }
      else { hi = mid; mid = null; snap(8, `${a[hi]} ≥ ${x}. 오른쪽을 버리고 hi = ${hi}.`, {act:'swap', pick:pkM}); }
    }
    out = lo + '\n';
    snap(9, lo < n ? `lo = hi = ${lo}. 번호 ${a[lo]}인 ${lo}번 자리가 ${x} 이상인 첫 사물함입니다.` : `lo = hi = ${n}. ${x} 이상인 사물함이 없어 ${n}을 출력합니다.`, {done:true, act:'print'});
    return S;
  }
},
{
  id:'two-boxes', stage:'4. 정렬·탐색', title:'합이 딱 맞는 두 상자', tags:['투 포인터'], time:'1초', mem:'128 MB', level:'쉬움',
  legend:{'#2f6fed':'왼쪽 후보 (l)', '#f08a24':'오른쪽 후보 (r)', '#4a5866':'후보에서 빠진 상자', '#00a862':'답인 두 상자'},
  complexity:{time:'O(N)', space:'O(N)'},
  statement:'상자 N개의 무게가 오름차순으로 주어진다. 서로 다른 두 상자의 무게 합이 정확히 W가 되는 쌍을 두 손가락(투 포인터)으로 찾아라. 그런 쌍이 여러 개면 가벼운 상자가 가장 가벼운 쌍을 출력한다.',
  input:'첫째 줄에 N과 W가 주어진다. (2 ≤ N ≤ 10, 1 ≤ W ≤ 99) 둘째 줄에 오름차순인 무게 N개가 주어진다. (1 이상 50 이하)',
  output:'두 상자의 무게를 가벼운 것부터 출력한다. 그런 쌍이 없으면 -1을 출력한다.',
  ex:[['6 13\n2 4 5 7 9 12','4 9'],['5 20\n1 3 6 8 10','-1'],['7 11\n1 2 3 4 6 7 9','2 9']],
  hint:'왼쪽 손가락 l은 맨 앞, 오른쪽 손가락 r은 맨 뒤에서 시작한다. 합이 W보다 작으면 합을 키워야 하므로 l을 오른쪽으로, 크면 r을 왼쪽으로 옮긴다. 두 손가락이 만나면 쌍이 없다.',
  code:['n, w = map(int, input().split())','a = list(map(int, input().split()))','l, r = 0, n - 1','found = False','while l < r:','    s = a[l] + a[r]','    if s == w:','        found = True','        break','    elif s < w:','        l += 1','    else:','        r -= 1','if found:','    print(a[l], a[r])','else:','    print(-1)'],
  view:{r:14, y:2.5},
  parse(t){
    const L = t.trim().split(/\n+/);
    if (L.length < 2) return '첫째 줄에 N과 W, 둘째 줄에 무게 N개를 입력하세요.';
    const [n, w] = L[0].trim().split(/\s+/).map(Number), a = L[1].trim().split(/\s+/).map(Number);
    if (!Number.isInteger(n) || n < 2 || n > 10) return 'N은 2 이상 10 이하로 입력하세요.';
    if (!Number.isInteger(w) || w < 1 || w > 99) return 'W는 1 이상 99 이하로 입력하세요.';
    if (a.length !== n || !a.every(v => Number.isInteger(v) && v >= 1 && v <= 50)) return `1~50 사이 무게를 정확히 ${n}개 입력하세요.`;
    if (a.some((v, i) => i && a[i - 1] > v)) return '무게는 오름차순이어야 합니다.';
    return {n, w, a};
  },
  steps({n, w, a}){
    const S = [], X = i => (i - (n - 1) / 2) * 1.25, mx = Math.max(...a);
    let l = 0, r = n - 1, out = '', found = false;
    const snap = (line, msg, extra = {}) => {
      const items = a.map((v, i) => ({id:'b'+i, x:X(i), y:0, h:.35 + v / mx * 3, w:1, bar:true, val:v, color: found && (i === l || i === r) ? C.done : i === l ? C.cmp : i === r ? C.swap : i < l || i > r ? '#4a5866' : C.base}));
      if (l < n) items.push({id:'fl', tag:'l', x:X(l), y:-.8});
      if (r >= 0 && r !== l) items.push({id:'fr', tag:'r', x:X(r), y:-.8});
      if (extra.s != null) items.push({id:'sum', free:true, tag:`${a[l]} + ${a[r]} = ${extra.s}` + (extra.s === w ? ' = W' : extra.s < w ? ' < W' : ' > W'), x:0, y:4.6, z:0});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus:null, act:extra.act || 'read'}, vars:{w, l, r, 'a[l]': a[l] ?? '–', 'a[r]': a[r] ?? '–', s: extra.s ?? '–'}});
    };
    snap(2, `왼쪽 손가락 l은 가장 가벼운 상자, 오른쪽 손가락 r은 가장 무거운 상자에서 시작합니다. 목표 W = ${w}.`);
    let asked = false;
    while (l < r) {
      const s = a[l] + a[r];
      const quiz = !asked && s < w ? (asked = true, {q:`${a[l]} + ${a[r]} = ${s} < ${w}. 합을 키우려면 어느 손가락을 옮길까요?`, opts:['왼쪽 l을 오른쪽으로','오른쪽 r을 왼쪽으로'], ans:0, why:'무게가 오름차순이라 l을 오른쪽으로 옮기면 더 무거운 상자가 되어 합이 커집니다. r을 옮기면 합이 작아집니다.'}) : null;
      snap(5, `a[${l}] + a[${r}] = ${a[l]} + ${a[r]} = ${s}.`, {s, quiz});
      const pk = {ask:`${a[l]} + ${a[r]} = ${s}, W = ${w}. 다음에 할 일은?`, acts:['l을 오른쪽으로','r을 왼쪽으로','쌍을 찾았다'], ans: s === w ? '쌍을 찾았다' : s < w ? 'l을 오른쪽으로' : 'r을 왼쪽으로', why: s === w ? '합이 딱 W예요.' : s < w ? '합이 작으니 더 무거운 상자로 바꿔야 해요. l을 오른쪽으로 옮기면 커져요.' : '합이 크니 더 가벼운 상자로 바꿔야 해요. r을 왼쪽으로 옮기면 작아져요.'};
      if (s === w) { found = true; snap(8, `딱 ${w}! 쌍을 찾았습니다.`, {s, act:'swap', pick:pk}); break; }
      if (s < w) { l++; snap(10, `${s} < ${w}. 합을 키우려고 l을 오른쪽으로 옮깁니다.`, {act:'swap', pick:pk}); }
      else { r--; snap(12, `${s} > ${w}. 합을 줄이려고 r을 왼쪽으로 옮깁니다.`, {act:'swap', pick:pk}); }
    }
    if (found) { out = `${a[l]} ${a[r]}\n`; snap(14, `"${a[l]} ${a[r]}"를 출력합니다.`, {done:true, act:'print'}); }
    else { out = '-1\n'; snap(16, `두 손가락이 만났습니다. 합이 ${w}인 쌍이 없어 -1을 출력합니다.`, {done:true, act:'print'}); }
    return S;
  }
},
{
  id:'visit-window', stage:'4. 정렬·탐색', title:'연속 K일 최다 방문', tags:['슬라이딩 윈도우','투 포인터'], time:'1초', mem:'128 MB', level:'보통',
  complexity:{time:'O(N)', space:'O(N)'},
  statement:'N일 동안의 날짜별 방문자 수가 주어진다. 연속한 K일 동안의 방문자 수 합 중 가장 큰 값을 구하라. 창을 한 칸씩 밀 때 K개를 다시 더하지 말고, 새로 들어온 날을 더하고 빠진 날을 빼서 구하라.',
  input:'첫째 줄에 N과 K가 주어진다. (1 ≤ K ≤ N ≤ 12) 둘째 줄에 방문자 수 N개가 주어진다. (0 이상 20 이하)',
  output:'연속 K일 방문자 수 합의 최댓값을 출력한다.',
  ex:[['7 3\n2 5 1 0 4 6 3','13'],['5 2\n9 1 1 1 2','10'],['6 2\n1 3 2 2 1 5','6']],
  hint:'처음 K일의 합으로 창을 만든다. 창을 오른쪽으로 한 칸 밀면 i일이 들어오고 i - K일이 빠진다. window += v[i] - v[i - k]. 마지막 창은 i = n - 1일 때이므로 range(k, n)이어야 끝까지 본다.',
  code:['n, k = map(int, input().split())','v = list(map(int, input().split()))','window = sum(v[:k])','best = window','for i in range(k, n):','    window += v[i] - v[i - k]','    best = max(best, window)','print(best)'],
  view:{r:15, y:2.5},
  parse(t){
    const L = t.trim().split(/\n+/);
    if (L.length < 2) return '첫째 줄에 N과 K, 둘째 줄에 방문자 수 N개를 입력하세요.';
    const [n, k] = L[0].trim().split(/\s+/).map(Number), v = L[1].trim().split(/\s+/).map(Number);
    if (!Number.isInteger(n) || n < 1 || n > 12 || !Number.isInteger(k) || k < 1 || k > n) return '1 ≤ K ≤ N ≤ 12가 되도록 입력하세요.';
    if (v.length !== n || !v.every(x => Number.isInteger(x) && x >= 0 && x <= 20)) return `0~20 사이 방문자 수를 정확히 ${n}개 입력하세요.`;
    return {n, k, v};
  },
  steps({n, k, v}){
    const S = [], X = i => (i - n / 2) * 1.15;
    let s0 = 0, win = 0, best = 0, out = '', ins = null, outI = null;
    const snap = (line, msg, extra = {}) => {
      const items = v.map((x, i) => ({id:'d'+i, x:X(i), y:0, h:.3 + x * .2, w:1, bar:true, val:x, color: i === ins ? C.cmp : i === outI ? C.swap : i >= s0 && i < s0 + k ? C.done : C.base}));
      items.push({id:'fw', tag:`창 ${s0 + 1}~${s0 + k}일`, x:X(s0), y:-.8});
      items.push({id:'wsum', x:X(n) + .6, y:0, h:.3 + win * .08, w:1, bar:true, val:`window ${win}`, color:C.b});
      items.push({id:'bsum', x:X(n) + 2.5, y:0, h:.3 + best * .08, w:1, bar:true, val:`best ${best}`, color:C.done});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus:X(s0 + (k - 1) / 2), act:extra.act || 'read'}, vars:{n, k, i: extra.i ?? '–', window:win, best}});
    };
    win = v.slice(0, k).reduce((a, b) => a + b, 0);
    snap(2, `처음 ${k}일(1~${k}일)의 합으로 창을 만듭니다. window = ${win}.`, {quiz: n > k ? {q:'창을 한 칸 밀 때마다 다시 계산하려면 연산이 몇 번 필요할까요?', opts:[`${k}번 (다시 다 더하기)`, '2번 (더하고 빼기)', '1번'], ans:1, why:'새로 들어온 날 하나를 더하고, 빠진 날 하나를 빼면 됩니다. 나머지 날은 그대로입니다.'} : null});
    best = win;
    snap(3, `지금까지 가장 큰 합 best = ${best}.`);
    for (let i = k; i < n; i++) {
      const pk = i - k < 2 && k > 1 ? {ask:'창을 오른쪽으로 한 칸 밀어요. 새로 들어오는 날과 빠지는 날을 둘 다 눌러 보세요.', ids:v.map((_, q) => 'd' + q), ans:['d' + i, 'd' + (i - k)], all:true, names:id => `${+id.slice(1) + 1}일`, why:`${i + 1}일이 들어오고 ${i - k + 1}일이 빠져요. 나머지 날은 그대로라 다시 더할 필요가 없어요.`} : null;
      ins = i; outI = i - k; s0 = i - k + 1;
      win += v[i] - v[i - k];
      snap(5, `창을 한 칸 밀었습니다. ${i + 1}일(${v[i]}) 들어오고 ${i - k + 1}일(${v[i - k]}) 빠짐. window = ${win}.`, {i, act:'swap', pick:pk});
      ins = outI = null;
      const pb = best, nb = Math.max(best, win), up = nb > best; best = nb;
      snap(6, up ? `${win}이 더 커서 best = ${best}.` : `best는 그대로 ${best}.`, {i, pick: i - k < 3 ? {ask:`window = ${win}, 지금 best = ${pb}. best를 바꿀까요?`, acts:['바꾼다','그대로 둔다'], ans: up ? '바꾼다' : '그대로 둔다', why: up ? '새 창의 합이 더 커요.' : '새 창의 합이 더 크지 않아요.'} : null});
    }
    out = best + '\n';
    snap(7, `모든 창을 다 봤습니다. 가장 큰 합 ${best}를 출력합니다.`, {done:true, act:'print'});
    return S;
  }
},
{
  id:'shortest-sum', stage:'4. 정렬·탐색', title:'합이 S 이상인 가장 짧은 구간', tags:['투 포인터','슬라이딩 윈도우'], time:'1초', mem:'128 MB', level:'도전',
  legend:{'#2f6fed':'지금 구간 (합이 모자람)', '#00a862':'합이 S 이상인 구간', '#f08a24':'지금 구간의 합', '#2f5b46':'지금까지 가장 짧은 구간', '#4a5866':'목표 S'},
  complexity:{time:'O(N)', space:'O(N)'},
  statement:'양의 정수 N개로 된 수열이 주어진다. 연속한 구간 중 합이 S 이상인 구간의 가장 짧은 길이를 구하라. 그런 구간이 없으면 0을 출력한다.',
  input:'첫째 줄에 N과 S가 주어진다. (1 ≤ N ≤ 12, 1 ≤ S ≤ 200) 둘째 줄에 수 N개가 주어진다. (1 이상 20 이하)',
  output:'합이 S 이상인 가장 짧은 구간의 길이를 출력한다. 없으면 0을 출력한다.',
  ex:[['8 15\n5 1 3 5 10 7 4 9','2'],['5 11\n1 2 3 4 5','3'],['4 100\n1 2 3 4','0']],
  hint:'오른쪽 손가락 r로 구간을 늘리며 합을 더한다. 합이 S 이상이 되는 동안에는(한 번이 아니라 계속) 길이를 기록하고 왼쪽 손가락 l을 당겨 구간을 줄인다. 모든 수가 양수라서 줄이면 합이 반드시 작아지므로 이 방법이 통한다.',
  code:['n, s = map(int, input().split())','a = list(map(int, input().split()))','best = n + 1','total = 0','l = 0','for r in range(n):','    total += a[r]','    while total >= s:','        best = min(best, r - l + 1)','        total -= a[l]','        l += 1','print(best if best <= n else 0)'],
  view:{r:15, y:2.5},
  parse(t){
    const L = t.trim().split(/\n+/);
    if (L.length < 2) return '첫째 줄에 N과 S, 둘째 줄에 수 N개를 입력하세요.';
    const [n, s] = L[0].trim().split(/\s+/).map(Number), a = L[1].trim().split(/\s+/).map(Number);
    if (!Number.isInteger(n) || n < 1 || n > 12) return 'N은 1 이상 12 이하로 입력하세요.';
    if (!Number.isInteger(s) || s < 1 || s > 200) return 'S는 1 이상 200 이하로 입력하세요.';
    if (a.length !== n || !a.every(x => Number.isInteger(x) && x >= 1 && x <= 20)) return `1~20 사이 수를 정확히 ${n}개 입력하세요.`;
    return {n, s, a};
  },
  steps({n, s, a}){
    const S = [], X = i => (i - n / 2) * 1.15;
    let l = 0, r = -1, total = 0, best = n + 1, out = '', bl = null, br = null;
    const snap = (line, msg, extra = {}) => {
      const items = a.map((x, i) => ({id:'a'+i, x:X(i), y:0, h:.3 + x * .17, w:1, bar:true, val:x, color: i >= l && i <= r ? (total >= s ? C.done : C.cmp) : bl != null && i >= bl && i <= br ? '#2f5b46' : C.base}));
      items.push({id:'fl', tag:'l', x:X(Math.min(l, n)), y:-.8});
      if (r >= 0) items.push({id:'fr', tag:'r', x:X(r), y: r === l ? -1.6 : -.8});
      items.push({id:'tot', x:X(n) + .6, y:0, h:.3 + Math.min(total, 2 * s) / s * 2, w:1, bar:true, val:`total ${total}`, color: total >= s ? C.done : C.b});
      items.push({id:'goal', x:X(n) + 1.9, y:0, h:2.3, w:1, bar:true, val:`S ${s}`, color:'#4a5866'});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus:X(Math.max(r, 0)), act:extra.act || 'read'}, vars:{s, l, r: r >= 0 ? r : '–', total, best: best <= n ? best : `${n + 1} (아직 없음)`}});
    };
    snap(4, `l = 0, total = 0. best는 불가능한 길이 ${n + 1}로 시작합니다.`);
    let asked = false;
    for (r = 0; r < n; r++) {
      total += a[r];
      snap(6, `r = ${r}: ${a[r]}을 더해 total = ${total}.`, {act:'swap', pick: r > 0 && total - a[r] < s && S.filter(x => x.pick && x.pick.gr).length < 2 ? {gr:true, ask:`total = ${total - a[r]} < S = ${s}. 다음에 할 일은?`, acts:['길이를 기록하고 왼쪽을 줄인다','오른쪽을 늘린다'], ans:'오른쪽을 늘린다', why:'합이 아직 S보다 작아요. 오른쪽 수를 더해 구간을 늘려요.'} : null});
      let shrinks = 0;
      while (total >= s) {
        const len = r - l + 1;
        if (len < best) { best = len; bl = l; br = r; }
        const quiz = !asked && shrinks === 0 && total - a[l] >= s ? (asked = true, {q:`total = ${total} ≥ ${s}. 왼쪽 ${a[l]}을 빼도 ${total - a[l]} ≥ ${s}입니다. 한 번 줄인 뒤 멈출까요, 더 줄일까요?`, opts:['한 번만 줄이고 멈춘다','합이 S보다 작아질 때까지 계속 줄인다'], ans:1, why:'더 줄여도 조건을 지키면 더 짧은 구간이 됩니다. 그래서 if가 아니라 while로 계속 줄입니다.'}) : null;
        snap(8, `total ${total} ≥ ${s}. 길이 ${len}인 구간 [${l}..${r}]. best = ${best}.`, {quiz, pick: S.filter(x => x.pick && x.pick.sh).length < 3 ? {sh:true, ask:`total = ${total}, S = ${s}. 다음에 할 일은?`, acts:['길이를 기록하고 왼쪽을 줄인다','오른쪽을 늘린다'], ans:'길이를 기록하고 왼쪽을 줄인다', why:`total이 S 이상인 동안은 지금 길이 ${len}을 기록하고, 왼쪽을 줄여 더 짧은 구간을 찾아요.`} : null});
        total -= a[l]; l++; shrinks++;
        snap(10, `왼쪽 ${a[l - 1]}을 빼고 l = ${l}. total = ${total}.`, {act:'swap'});
      }
    }
    r = n - 1;
    out = (best <= n ? best : 0) + '\n';
    snap(11, best <= n ? `가장 짧은 길이는 ${best}. 어두운 초록이 그 구간입니다.` : `합이 ${s} 이상인 구간이 없어 0을 출력합니다.`, {done:true, act:'print'});
    return S;
  }
},
{
  id:'lamp-radius', stage:'4. 정렬·탐색', title:'가로등 최소 밝기', tags:['이분 탐색','매개 변수 탐색'], time:'1초', mem:'128 MB', level:'도전',
  legend:{'#ffd66b':'등과 불빛이 닿는 길', '#e5484d':'어두운 길', '#3b4c5c':'아직 확인하지 않은 길'},
  complexity:{time:'O(N log L)', space:'O(N)'},
  statement:'길이 L인 길(0부터 L까지)에 가로등 N개가 서 있다. 모든 가로등의 밝기 반경을 같은 정수 r로 정하면, 위치 p의 가로등은 p - r부터 p + r까지 비춘다. 길 전체(0부터 L까지)가 빠짐없이 밝아지는 가장 작은 r을 구하라. r을 0부터 하나씩 늘려 보지 말고, "r이면 되는가?"를 확인하며 r을 이분 탐색하라.',
  input:'첫째 줄에 L과 N이 주어진다. (1 ≤ L ≤ 20, 1 ≤ N ≤ 6) 둘째 줄에 가로등 위치 N개가 오름차순으로 주어진다. (0 이상 L 이하, 서로 다르다)',
  output:'길 전체를 비추는 가장 작은 정수 반경 r을 출력한다.',
  ex:[['10 3\n2 5 9','2'],['20 2\n5 15','5'],['7 1\n3','4']],
  hint:'반경 r로 길 전체가 밝으면 r + 1로도 밝다. 그래서 "되는 r" 중 가장 작은 값을 이분 탐색으로 찾을 수 있다. 확인하는 법: 첫 가로등이 0까지, 마지막 가로등이 L까지 닿아야 하고, 이웃한 두 가로등 사이 거리는 두 빛이 만나야 하므로 2r 이하여야 한다.',
  code:['L, n = map(int, input().split())','p = list(map(int, input().split()))','def ok(r):','    if p[0] - r > 0 or p[-1] + r < L:','        return False','    for i in range(n - 1):','        if p[i + 1] - p[i] > 2 * r:','            return False','    return True','lo, hi = 0, L','while lo < hi:','    mid = (lo + hi) // 2','    if ok(mid):','        hi = mid','    else:','        lo = mid + 1','print(lo)'],
  view:{r:15, y:2},
  parse(t){
    const T = t.trim().split(/\n+/);
    if (T.length < 2) return '첫째 줄에 L과 N, 둘째 줄에 가로등 위치 N개를 입력하세요.';
    const [L, n] = T[0].trim().split(/\s+/).map(Number), p = T[1].trim().split(/\s+/).map(Number);
    if (!Number.isInteger(L) || L < 1 || L > 20) return 'L은 1 이상 20 이하로 입력하세요.';
    if (!Number.isInteger(n) || n < 1 || n > 6) return 'N은 1 이상 6 이하로 입력하세요.';
    if (p.length !== n || !p.every(x => Number.isInteger(x) && x >= 0 && x <= L)) return `0~${L} 사이 위치를 정확히 ${n}개 입력하세요.`;
    if (p.some((x, i) => i && p[i - 1] >= x)) return '위치는 서로 다르고 오름차순이어야 합니다.';
    return {L, n, p};
  },
  steps({L, n, p}){
    const S = [], W = Math.min(.6, 11 / (L + 1)), X = q => (q - L / 2) * W;
    const lit = r => { const m = Array(L + 1).fill(false); for (let q = 0; q <= L; q++) m[q] = p.some(x => Math.abs(x - q) <= r); return m; };
    const gapsOk = r => p[0] - r <= 0 && p[n - 1] + r >= L && p.every((x, i) => i === n - 1 || p[i + 1] - x <= 2 * r);
    let lo = 0, hi = L, mid = null, out = '';
    const snap = (line, msg, extra = {}) => {
      const items = [], m = mid != null ? lit(mid) : null;
      for (let q = 0; q <= L; q++) items.push({id:'q'+q, free:true, notile:true, x:X(q), y:.5, z:1.3, sx:W * .95, sy:.25, sz:.9, color: !m ? '#3b4c5c' : m[q] ? '#ffd66b' : '#e5484d'});
      p.forEach((x, i) => items.push({id:'lp'+i, x:X(x), y:0, h:1.8, w:1, bar:true, val:`등 ${x}`, color: mid != null ? '#ffd66b' : C.base}));
      items.push({id:'f0', free:true, tag:'0', x:X(0), y:1.1, z:2.2}); items.push({id:'fL', free:true, tag:String(L), x:X(L), y:1.1, z:2.2});
      items.push({id:'rng', free:true, tag:`lo ${lo} · hi ${hi}` + (mid != null ? ` · 반경 후보 ${mid}` : ''), x:0, y:3.8, z:0});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus:null, act:extra.act || 'read'}, vars:{L, lo, hi, mid: mid ?? '–', 'ok(mid)': extra.ok ?? '–'}});
    };
    snap(9, `반경 후보는 0부터 ${L}까지. 반경 ${L}이면 가로등 하나로도 길 전체가 밝으므로 hi = ${L}에서 시작합니다.`, {quiz:{q:'반경 r로 길 전체가 밝다면, 반경 r + 1로는 어떨까요?', opts:['역시 밝다','어두운 곳이 생길 수 있다'], ans:0, why:'반경이 커지면 비추는 범위가 넓어지기만 합니다. 그래서 "되는 r"은 어느 값부터 끝까지 이어지고, 그 경계를 이분 탐색으로 찾을 수 있습니다.'}});
    let asked = false;
    while (lo < hi) {
      mid = (lo + hi) >> 1;
      const good = gapsOk(mid);
      const gi = p.findIndex((x, i) => i < n - 1 && p[i + 1] - x > mid && p[i + 1] - x <= 2 * mid);
      const quiz = !asked && gi >= 0 ? (asked = true, {q:`반경 ${mid}일 때 가로등 ${p[gi]}과 ${p[gi + 1]} 사이(거리 ${p[gi + 1] - p[gi]})는 밝을까요?`, opts:['밝다','어둡다'], ans:0, why:`두 가로등이 양쪽에서 ${mid}씩 비추므로 거리 ${2 * mid}까지 이어집니다. ${p[gi + 1] - p[gi]} ≤ ${2 * mid}이라 밝습니다.`}) : null;
      snap(12, `mid = (${lo} + ${hi}) // 2 = ${mid}. 반경 ${mid}로 켜 봅니다. ` + (good ? '빨간 칸이 없습니다.' : '빨간 칸이 어두운 곳입니다.'), {ok: good ? 'True' : 'False', quiz,
        pick:{ask:`가로등 위치 ${p.join(', ')}, 길 0~${L}. 반경 ${mid}이면 길 전체가 밝을까요?`, acts:['전체가 밝다','어두운 곳이 있다'], ans: good ? '전체가 밝다' : '어두운 곳이 있다', why: good ? `양 끝까지 닿고, 이웃한 가로등 사이 거리가 모두 ${2 * mid} 이하예요.` : p[0] - mid > 0 ? `첫 가로등 ${p[0]}에서 ${mid}만큼 비추면 0까지 닿지 않아요.` : p[n - 1] + mid < L ? `마지막 가로등 ${p[n - 1]}에서 ${mid}만큼 비추면 ${L}까지 닿지 않아요.` : `사이 거리가 ${2 * mid}보다 큰 가로등 쌍이 있어요.`}});
      const pk = {ask: good ? `반경 ${mid}이면 돼요. 범위를 어떻게 줄일까요?` : `반경 ${mid}로는 안 돼요. 범위를 어떻게 줄일까요?`, acts:[`hi = ${mid}`, `lo = ${mid + 1}`], ans: good ? `hi = ${mid}` : `lo = ${mid + 1}`, why: good ? `${mid}이 되니 답은 ${mid} 이하예요. ${mid}은 후보로 남겨요.` : `${mid}이 안 되면 더 작은 반경도 안 돼요. 답은 ${mid + 1} 이상이에요.`};
      if (good) { hi = mid; snap(13, `반경 ${mid}이면 됩니다. 더 작은 반경도 될지 hi = ${mid}.`, {ok:'True', act:'swap', pick:pk}); }
      else { lo = mid + 1; snap(15, `반경 ${mid}로는 안 됩니다. lo = ${lo}.`, {ok:'False', act:'swap', pick:pk}); }
    }
    mid = lo; out = lo + '\n';
    snap(16, `lo = hi = ${lo}. 길 전체를 비추는 가장 작은 반경은 ${lo}입니다.`, {done:true, act:'print'});
    return S;
  }
}
);
Object.assign(STARTER, {
"sushi-rail":"from collections import deque\nn, t = map(int, input().split())\nrail = deque(map(int, input().split()))\ni = rail.index(t)\n# 지금은 늘 왼쪽으로만 돌려요. 오른쪽이 더 가까울 때도 있을까요?\nrail.rotate(-i)\nprint('L', i)\nprint(*rail)\n",
"rain-sum":"n = int(input())\nrain = list(map(int, input().split()))\nP = [0] * (n + 1)\nfor i in range(n):\n    P[i + 1] = P[i] + rain[i]\nq = int(input())\nfor _ in range(q):\n    a, b = map(int, input().split())\n    # a일부터 b일까지의 합이 맞을까요? P[a]에는 a일 강수량도 들어 있어요.\n    print(P[b] - P[a])\n",
"fast-queries":"n, q = map(int, input().split())\narr = list(map(int, input().split()))\nfor _ in range(q):\n    a, b = map(int, input().split())\n    # 질문마다 처음부터 다시 더해요. 질문이 아주 많으면 어떻게 될까요?\n    s = 0\n    for i in range(a - 1, b):\n        s += arr[i]\n    print(s)\n",
"farm-sum":"r, c = map(int, input().split())\ng = [list(map(int, input().split())) for _ in range(r)]\nP = [[0] * (c + 1) for _ in range(r + 1)]\nfor i in range(1, r + 1):\n    for j in range(1, c + 1):\n        P[i][j] = g[i-1][j-1] + P[i-1][j] + P[i][j-1] - P[i-1][j-1]\nq = int(input())\nfor _ in range(q):\n    r1, c1, r2, c2 = map(int, input().split())\n    # 위쪽 띠와 왼쪽 띠를 뺐어요. 두 띠가 겹치는 칸은 몇 번 빠졌을까요?\n    print(P[r2][c2] - P[r1-1][c2] - P[r2][c1-1])\n",
"locker-search":"n, x = map(int, input().split())\na = list(map(int, input().split()))\n# 찾는 범위를 0번부터 n-1번까지로 잡았어요. X 이상인 사물함이 하나도 없으면 답은 몇일까요?\nlo, hi = 0, n - 1\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if a[mid] < x:\n        lo = mid + 1\n    else:\n        hi = mid\nprint(lo)\n",
"two-boxes":"n, w = map(int, input().split())\na = list(map(int, input().split()))\nl, r = 0, n - 1\nfound = False\nwhile l < r:\n    s = a[l] + a[r]\n    if s == w:\n        found = True\n        break\n    # 합이 W보다 작으면 합을 키워야 해요. 어느 손가락을 옮겨야 합이 커질까요?\n    elif s < w:\n        r -= 1\n    else:\n        l += 1\nif found:\n    print(a[l], a[r])\nelse:\n    print(-1)\n",
"visit-window":"n, k = map(int, input().split())\nv = list(map(int, input().split()))\nwindow = sum(v[:k])\nbest = window\n# 창을 한 칸씩 밀어요. 마지막 창까지 확인할까요?\nfor i in range(k, n - 1):\n    window += v[i] - v[i - k]\n    best = max(best, window)\nprint(best)\n",
"shortest-sum":"n, s = map(int, input().split())\na = list(map(int, input().split()))\nbest = n + 1\ntotal = 0\nl = 0\nfor r in range(n):\n    total += a[r]\n    # 합이 S 이상이면 왼쪽을 한 번만 줄여요. 더 줄일 수 있다면?\n    if total >= s:\n        best = min(best, r - l + 1)\n        total -= a[l]\n        l += 1\nprint(best if best <= n else 0)\n",
"lamp-radius":"L, n = map(int, input().split())\np = list(map(int, input().split()))\ndef ok(r):\n    if p[0] - r > 0 or p[-1] + r < L:\n        return False\n    for i in range(n - 1):\n        # 이웃한 두 가로등 사이 틈이 r보다 크면 어둡다고 했어요. 두 가로등이 함께 비추면?\n        if p[i + 1] - p[i] > r:\n            return False\n    return True\nlo, hi = 0, L\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if ok(mid):\n        hi = mid\n    else:\n        lo = mid + 1\nprint(lo)\n",
});
Object.assign(JSTARTER, {
"sushi-rail":"import java.util.ArrayDeque;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int t = sc.nextInt();\n        ArrayDeque<Integer> rail = new ArrayDeque<>();\n        int idx = 0;\n        for (int i = 0; i < n; i++) {\n            int x = sc.nextInt();\n            if (x == t) idx = i;\n            rail.addLast(x);\n        }\n        // 지금은 늘 왼쪽으로만 돌려요. 오른쪽이 더 가까울 때도 있을까요?\n        for (int k = 0; k < idx; k++) rail.addLast(rail.pollFirst());\n        System.out.println(\"L \" + idx);\n        StringBuilder sb = new StringBuilder();\n        for (int x : rail) sb.append(x).append(' ');\n        System.out.println(sb.toString().trim());\n    }\n}\n",
"rain-sum":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] P = new int[n + 1];\n        for (int i = 0; i < n; i++) {\n            P[i + 1] = P[i] + sc.nextInt();\n        }\n        int q = sc.nextInt();\n        for (int k = 0; k < q; k++) {\n            int a = sc.nextInt();\n            int b = sc.nextInt();\n            // a일부터 b일까지의 합이 맞을까요? P[a]에는 a일 강수량도 들어 있어요.\n            System.out.println(P[b] - P[a]);\n        }\n    }\n}\n",
"fast-queries":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int q = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) {\n            arr[i] = sc.nextInt();\n        }\n        StringBuilder sb = new StringBuilder();\n        for (int k = 0; k < q; k++) {\n            int a = sc.nextInt();\n            int b = sc.nextInt();\n            // 질문마다 처음부터 다시 더해요. 질문이 아주 많으면 어떻게 될까요?\n            long s = 0;\n            for (int i = a - 1; i < b; i++) {\n                s += arr[i];\n            }\n            sb.append(s).append('\\n');\n        }\n        System.out.print(sb);\n    }\n}\n",
"farm-sum":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int r = sc.nextInt();\n        int c = sc.nextInt();\n        int[][] P = new int[r + 1][c + 1];\n        for (int i = 1; i <= r; i++) {\n            for (int j = 1; j <= c; j++) {\n                P[i][j] = sc.nextInt() + P[i - 1][j] + P[i][j - 1] - P[i - 1][j - 1];\n            }\n        }\n        int q = sc.nextInt();\n        for (int k = 0; k < q; k++) {\n            int r1 = sc.nextInt(), c1 = sc.nextInt(), r2 = sc.nextInt(), c2 = sc.nextInt();\n            // 위쪽 띠와 왼쪽 띠를 뺐어요. 두 띠가 겹치는 칸은 몇 번 빠졌을까요?\n            System.out.println(P[r2][c2] - P[r1 - 1][c2] - P[r2][c1 - 1]);\n        }\n    }\n}\n",
"locker-search":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int x = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        // 찾는 범위를 0번부터 n-1번까지로 잡았어요. X 이상인 사물함이 하나도 없으면 답은 몇일까요?\n        int lo = 0, hi = n - 1;\n        while (lo < hi) {\n            int mid = (lo + hi) / 2;\n            if (a[mid] < x) lo = mid + 1;\n            else hi = mid;\n        }\n        System.out.println(lo);\n    }\n}\n",
"two-boxes":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int w = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        int l = 0, r = n - 1;\n        boolean found = false;\n        while (l < r) {\n            int s = a[l] + a[r];\n            if (s == w) {\n                found = true;\n                break;\n            } else if (s < w) {\n                // 합이 W보다 작으면 합을 키워야 해요. 어느 손가락을 옮겨야 합이 커질까요?\n                r--;\n            } else {\n                l++;\n            }\n        }\n        if (found) System.out.println(a[l] + \" \" + a[r]);\n        else System.out.println(-1);\n    }\n}\n",
"visit-window":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int k = sc.nextInt();\n        int[] v = new int[n];\n        for (int i = 0; i < n; i++) v[i] = sc.nextInt();\n        int window = 0;\n        for (int i = 0; i < k; i++) window += v[i];\n        int best = window;\n        // 창을 한 칸씩 밀어요. 마지막 창까지 확인할까요?\n        for (int i = k; i < n - 1; i++) {\n            window += v[i] - v[i - k];\n            best = Math.max(best, window);\n        }\n        System.out.println(best);\n    }\n}\n",
"shortest-sum":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int s = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        int best = n + 1, total = 0, l = 0;\n        for (int r = 0; r < n; r++) {\n            total += a[r];\n            // 합이 S 이상이면 왼쪽을 한 번만 줄여요. 더 줄일 수 있다면?\n            if (total >= s) {\n                best = Math.min(best, r - l + 1);\n                total -= a[l];\n                l++;\n            }\n        }\n        System.out.println(best <= n ? best : 0);\n    }\n}\n",
"lamp-radius":"import java.util.Scanner;\n\npublic class Main {\n    static int L, n;\n    static int[] p;\n\n    static boolean ok(int r) {\n        if (p[0] - r > 0 || p[n - 1] + r < L) return false;\n        for (int i = 0; i < n - 1; i++) {\n            // 이웃한 두 가로등 사이 틈이 r보다 크면 어둡다고 했어요. 두 가로등이 함께 비추면?\n            if (p[i + 1] - p[i] > r) return false;\n        }\n        return true;\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        L = sc.nextInt();\n        n = sc.nextInt();\n        p = new int[n];\n        for (int i = 0; i < n; i++) p[i] = sc.nextInt();\n        int lo = 0, hi = L;\n        while (lo < hi) {\n            int mid = (lo + hi) / 2;\n            if (ok(mid)) hi = mid;\n            else lo = mid + 1;\n        }\n        System.out.println(lo);\n    }\n}\n",
});
Object.assign(JSOL, {
"sushi-rail":"import java.util.ArrayDeque;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int t = sc.nextInt();\n        ArrayDeque<Integer> rail = new ArrayDeque<>();\n        int idx = 0;\n        for (int i = 0; i < n; i++) {\n            int x = sc.nextInt();\n            if (x == t) idx = i;\n            rail.addLast(x);\n        }\n        if (idx <= n - idx) {\n            for (int k = 0; k < idx; k++) rail.addLast(rail.pollFirst());\n            System.out.println(\"L \" + idx);\n        } else {\n            for (int k = 0; k < n - idx; k++) rail.addFirst(rail.pollLast());\n            System.out.println(\"R \" + (n - idx));\n        }\n        StringBuilder sb = new StringBuilder();\n        for (int x : rail) sb.append(x).append(' ');\n        System.out.println(sb.toString().trim());\n    }\n}\n",
"rain-sum":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] P = new int[n + 1];\n        for (int i = 0; i < n; i++) {\n            P[i + 1] = P[i] + sc.nextInt();\n        }\n        int q = sc.nextInt();\n        for (int k = 0; k < q; k++) {\n            int a = sc.nextInt();\n            int b = sc.nextInt();\n            System.out.println(P[b] - P[a - 1]);\n        }\n    }\n}\n",
"fast-queries":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int q = sc.nextInt();\n        long[] P = new long[n + 1];\n        for (int i = 0; i < n; i++) {\n            P[i + 1] = P[i] + sc.nextInt();\n        }\n        StringBuilder sb = new StringBuilder();\n        for (int k = 0; k < q; k++) {\n            int a = sc.nextInt();\n            int b = sc.nextInt();\n            sb.append(P[b] - P[a - 1]).append('\\n');\n        }\n        System.out.print(sb);\n    }\n}\n",
"farm-sum":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int r = sc.nextInt();\n        int c = sc.nextInt();\n        int[][] P = new int[r + 1][c + 1];\n        for (int i = 1; i <= r; i++) {\n            for (int j = 1; j <= c; j++) {\n                P[i][j] = sc.nextInt() + P[i - 1][j] + P[i][j - 1] - P[i - 1][j - 1];\n            }\n        }\n        int q = sc.nextInt();\n        for (int k = 0; k < q; k++) {\n            int r1 = sc.nextInt(), c1 = sc.nextInt(), r2 = sc.nextInt(), c2 = sc.nextInt();\n            System.out.println(P[r2][c2] - P[r1 - 1][c2] - P[r2][c1 - 1] + P[r1 - 1][c1 - 1]);\n        }\n    }\n}\n",
"locker-search":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int x = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        int lo = 0, hi = n;\n        while (lo < hi) {\n            int mid = (lo + hi) / 2;\n            if (a[mid] < x) lo = mid + 1;\n            else hi = mid;\n        }\n        System.out.println(lo);\n    }\n}\n",
"two-boxes":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int w = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        int l = 0, r = n - 1;\n        boolean found = false;\n        while (l < r) {\n            int s = a[l] + a[r];\n            if (s == w) {\n                found = true;\n                break;\n            } else if (s < w) {\n                l++;\n            } else {\n                r--;\n            }\n        }\n        if (found) System.out.println(a[l] + \" \" + a[r]);\n        else System.out.println(-1);\n    }\n}\n",
"visit-window":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int k = sc.nextInt();\n        int[] v = new int[n];\n        for (int i = 0; i < n; i++) v[i] = sc.nextInt();\n        int window = 0;\n        for (int i = 0; i < k; i++) window += v[i];\n        int best = window;\n        for (int i = k; i < n; i++) {\n            window += v[i] - v[i - k];\n            best = Math.max(best, window);\n        }\n        System.out.println(best);\n    }\n}\n",
"shortest-sum":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int s = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        int best = n + 1, total = 0, l = 0;\n        for (int r = 0; r < n; r++) {\n            total += a[r];\n            while (total >= s) {\n                best = Math.min(best, r - l + 1);\n                total -= a[l];\n                l++;\n            }\n        }\n        System.out.println(best <= n ? best : 0);\n    }\n}\n",
"lamp-radius":"import java.util.Scanner;\n\npublic class Main {\n    static int L, n;\n    static int[] p;\n\n    static boolean ok(int r) {\n        if (p[0] - r > 0 || p[n - 1] + r < L) return false;\n        for (int i = 0; i < n - 1; i++) {\n            if (p[i + 1] - p[i] > 2 * r) return false;\n        }\n        return true;\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        L = sc.nextInt();\n        n = sc.nextInt();\n        p = new int[n];\n        for (int i = 0; i < n; i++) p[i] = sc.nextInt();\n        int lo = 0, hi = L;\n        while (lo < hi) {\n            int mid = (lo + hi) / 2;\n            if (ok(mid)) hi = mid;\n            else lo = mid + 1;\n        }\n        System.out.println(lo);\n    }\n}\n",
});
HG_ORDER = ["add-two", "apple-split", "receipt", "even-odd-light", "piggy-bank", "block-pyramid", "handshake", "sum-race", "pass-check", "tallest", "reverse-train", "seat-rotate", "palindrome", "caesar", "compress", "robot-cmd", "snail", "block-drop", "plate-stack", "bracket", "warmer-day", "ride-queue", "circle-out", "sushi-rail", "hot-potato", "attendance", "fruit-stock", "anagram", "bubble-sort", "insertion-cards", "report-sort", "updown", "locker-search", "lamp-radius", "two-boxes", "visit-window", "shortest-sum", "rain-sum", "fast-queries", "farm-sum", "matryoshka", "hanoi", "folder-size", "outfit", "lock-code", "queens", "coin-change", "booth-select", "biggest-number", "maze-bfs", "island-count", "fire-maze", "button-bfs", "er-heap", "org-depth", "running-median", "subway-dijkstra", "delivery-town", "wall-break", "friend-groups", "same-group", "bridge-cost", "stairs", "grid-paths", "snack-bag", "park-day", "truck-capacity", "power-restore"];
P.sort((a, b) => a.stage.localeCompare(b.stage) || ((HG_ORDER.indexOf(a.id) + 1 || 999) - (HG_ORDER.indexOf(b.id) + 1 || 999)));

/* ---- 커리큘럼 풀이 생각하기 데이터 ---- */
var THINK_B = {
'apple-split':{
  goal:'사과를 바구니에 똑같이 나눌 때, 한 바구니에 몇 개씩 담기고 몇 개가 남는지 구하는 문제예요.',
  ask:[{q:'"똑같이 나누고 남는 것"을 구하는 데 알맞은 연산은?', opts:[
    {t:'n / k 한 번', ok:false, why:'/는 소수까지 계산해요. 2.33처럼 나오면 사과 개수로 쓸 수 없어요.'},
    {t:'몫 n // k와 나머지 n % k', ok:true, why:'몫은 한 바구니의 개수, 나머지는 남는 사과예요.'},
    {t:'n - k를 한 번', ok:false, why:'한 바퀴만 나눈 결과예요. 여러 바퀴를 돌 수 있어요.'}]}],
  hand:'사과를 바구니에 한 바퀴씩 넣어 보며 몫과 나머지가 어떻게 생기는지 확인해요.',
  hints:['바구니마다 하나씩 넣는 한 바퀴에 사과가 k개 쓰여요.','몇 바퀴를 다 돌 수 있는지가 몫 n // k예요.','다 돌고 남은 사과가 나머지 n % k예요. 둘을 공백으로 출력해요.']},
'even-odd-light':{
  goal:'숫자마다 짝수면 G, 홀수면 R을 이어 붙여 신호등 문자열을 만드는 문제예요.',
  ask:[{q:'짝수인지 어떻게 알 수 있을까요?', opts:[
    {t:'x % 2 == 0', ok:true, why:'2로 나눈 나머지가 0이면 짝수예요. 0도 짝수예요.'},
    {t:'x / 2 == 0', ok:false, why:'x / 2는 몫(소수)이에요. 0이 되는 건 x가 0일 때뿐이에요.'},
    {t:'x > 0', ok:false, why:'양수인지 보는 조건이에요. 짝홀과는 관계없어요.'}]}],
  hand:'숫자를 하나씩 보며 신호등 색을 직접 골라요.',
  hints:['빈 문자열 lights에서 시작해요.','x % 2 == 0이면 G, 아니면 R을 붙여요.','반복이 끝난 뒤 lights를 출력해요.']},
'piggy-bank':{
  goal:'저금을 날마다 더하다가 목표 금액에 처음 닿는 날을 찾는 문제예요.',
  ask:[{q:'목표에 처음 닿은 날을 찾았어요. 그다음은?', opts:[
    {t:'반복을 끝낸다 (break)', ok:true, why:'처음 닿은 날이 답이에요. 더 돌면 답이 뒤의 날로 바뀌어요.'},
    {t:'끝까지 계속 더한다', ok:false, why:'다음 날도 합계가 목표 이상이라 답이 덮어쓰여요.'},
    {t:'합계를 0으로 되돌린다', ok:false, why:'문제에서 그런 규칙은 없어요.'}]}],
  hand:'하루씩 저금을 더하며 합계가 목표에 닿는 순간을 잡아요.',
  hints:['합계 total을 0으로 두고 하루씩 더해요.','total >= 목표가 되면 그날(번호)을 기억하고 break해요.','끝까지 못 닿으면 -1을 출력해요. 처음 답을 -1로 두면 편해요.']},
'tallest':{
  goal:'줄 선 학생 중 가장 큰 키와 그 학생의 위치를 찾는 문제예요. 같은 키면 앞 학생이에요.',
  ask:[{q:'지금까지 가장 큰 키와 같은 키가 나오면?', opts:[
    {t:'위치를 새 학생으로 바꾼다', ok:false, why:'그러면 뒤에 선 학생이 답이 돼요. 문제는 앞 학생을 원해요.'},
    {t:'그대로 둔다 (> 로 비교)', ok:true, why:'더 클 때만 바꾸면 같은 키에서는 앞 학생이 남아요.'},
    {t:'둘 다 출력한다', ok:false, why:'답은 한 명이에요.'}]}],
  hand:'학생을 한 명씩 보며 최고 기록을 바꿀지 정해요. 마지막엔 답이 되는 학생을 눌러요.',
  hints:['첫 학생을 best로 두고 시작해요.','다음 학생이 best보다 클 때만 best와 위치를 바꿔요.','위치는 0부터 세었으면 출력할 때 1을 더해요.']},
'reverse-train':{
  goal:'기차 칸 순서를 새 배열 없이 제자리에서 뒤집는 문제예요.',
  ask:[{q:'제자리에서 뒤집는 방법은?', opts:[
    {t:'양 끝 두 칸을 바꾸고 한 칸씩 가운데로', ok:true, why:'left와 right가 만날 때까지 바꾸면 전체가 뒤집혀요.'},
    {t:'앞에서부터 바로 옆 칸과 바꾸기', ok:false, why:'첫 칸만 맨 뒤로 가고 나머지 순서는 그대로예요.'},
    {t:'모든 칸을 서로 한 번씩 바꾸기', ok:false, why:'너무 많이 바꿔서 원래대로 돌아오기도 해요.'}]}],
  hand:'바꿀 두 칸을 직접 눌러 기차를 뒤집어 봐요.',
  hints:['left = 0, right = n - 1에서 시작해요.','cars[left]와 cars[right]를 바꾸고 left는 +1, right는 -1.','left < right인 동안만 반복해요. 교환은 n // 2번이에요.']},
'palindrome':{
  goal:'단어를 앞에서 읽어도 뒤에서 읽어도 같은지 판별하는 문제예요.',
  ask:[{q:'어떤 글자끼리 비교할까요?', opts:[
    {t:'앞에서 i번째와 뒤에서 i번째', ok:true, why:'s[i]와 s[-1 - i]가 모두 같으면 앞뒤가 같아요.'},
    {t:'바로 옆 글자끼리', ok:false, why:'"aab"처럼 옆끼리 같아도 앞뒤가 다를 수 있어요.'},
    {t:'첫 글자와 마지막 글자만', ok:false, why:'"abca"처럼 양 끝만 같고 안쪽이 다를 수 있어요.'}]}],
  hand:'짝지을 글자를 눌러 보고, 같은지 확인해요.',
  hints:['앞 절반만 보면 돼요. range(len(s) // 2).','s[i]와 s[-1 - i]가 하나라도 다르면 NO예요.','모두 같으면 YES예요. 가운데 글자는 비교하지 않아도 돼요.']},
'plate-stack':{
  goal:'접시를 쌓고(push) 꺼내는(pop) 명령을 처리하며 꺼낸 접시를 출력하는 문제예요.',
  ask:[{q:'pop하면 어떤 접시가 나올까요?', opts:[
    {t:'맨 아래 접시', ok:false, why:'맨 아래를 꺼내려면 위의 접시를 다 치워야 해요.'},
    {t:'가장 나중에 올린 맨 위 접시', ok:true, why:'스택은 나중에 넣은 것을 먼저 꺼내요.'},
    {t:'번호가 가장 큰 접시', ok:false, why:'번호가 아니라 쌓인 순서로 정해져요.'}]}],
  hand:'pop 명령마다 꺼낼 접시를 직접 눌러요.',
  hints:['리스트를 스택으로 써요. 올리기는 append, 꺼내기는 pop()이에요.','빈 스택에 pop하면 EMPTY를 출력해요.','pop(0)은 맨 아래를 꺼내니 쓰면 안 돼요.']},
'insertion-cards':{
  goal:'손에 든 카드를 한 장씩 왼쪽의 정리된 카드 사이에 끼워 넣어 정렬하는 문제예요. 밀어낸 횟수도 세요.',
  ask:[{q:'새 카드(key)를 끼울 자리는 어떻게 찾을까요?', opts:[
    {t:'바로 왼쪽부터 key보다 큰 카드를 오른쪽으로 밀며 내려간다', ok:true, why:'key 이하인 카드를 만나면 그 오른쪽 빈자리가 key의 자리예요.'},
    {t:'맨 앞에 넣는다', ok:false, why:'key가 작을 때만 맞아요.'},
    {t:'가장 큰 카드와 바꾼다', ok:false, why:'선택 정렬과 비슷한 생각이에요. 삽입 정렬은 밀어서 자리를 만들어요.'}]}],
  hand:'key를 빼 들고, 밀 카드를 누르고, 언제 넣을지 정해요.',
  hints:['i = 1부터 시작해 key = arr[i]를 빼 들어요.','j = i - 1부터 arr[j] > key인 동안 arr[j + 1] = arr[j]로 밀고 j -= 1.','멈추면 arr[j + 1] = key. 미는 횟수를 세면 이동 횟수예요.']},
'receipt':{
  goal:'물건마다 가격 × 수량을 출력하고 마지막에 총액을 출력하는 문제예요.',
  ask:[{q:'split()으로 나눈 "1200"과 "3"을 곱하면?', opts:[
    {t:'3600', ok:false, why:'아직 문자열이라 수처럼 곱해지지 않아요.'},
    {t:'오류가 나거나 엉뚱한 값이 된다', ok:true, why:'문자열끼리는 곱할 수 없고, 문자열 × 정수는 반복이에요. int()로 바꿔야 해요.'},
    {t:'"1200 3"', ok:false, why:'곱셈은 이어 붙이기가 아니에요.'}]}],
  hand:'물건을 한 줄씩 읽어 금액과 총액을 직접 계산해요.',
  hints:['name, price, qty = input().split()으로 나눠요.','int(price) * int(qty)로 금액을 구해 출력하고 total에 더해요.','반복이 끝나면 TOTAL과 total을 출력해요.']},
'block-pyramid':{
  goal:'높이 N인 피라미드를 공백과 *로 출력하는 문제예요.',
  ask:[{q:'위에서 i번째 줄(1부터)의 별 개수는?', opts:[
    {t:'i개', ok:false, why:'1, 2, 3…이면 오른쪽 삼각형이 돼요.'},
    {t:'2 × i - 1개', ok:true, why:'1, 3, 5…로 2개씩 늘어 가운데가 맞아요.'},
    {t:'2 × i개', ok:false, why:'짝수 개라 가운데가 맞지 않아요.'}]},
   {q:'i번째 줄 앞의 공백은?', opts:[
    {t:'N - i개', ok:true, why:'맨 아래 줄은 공백 0개, 위로 갈수록 하나씩 늘어요.'},
    {t:'i개', ok:false, why:'위로 갈수록 공백이 줄어 거꾸로 된 모양이 돼요.'},
    {t:'N개', ok:false, why:'모든 줄이 같은 만큼 밀려 가운데가 맞지 않아요.'}]}],
  hand:'줄마다 별이 몇 개 들어가는지 맞혀 보며 피라미드를 쌓아요.',
  hints:['for i in range(1, n + 1)로 줄을 돌아요.','공백 \' \' * (n - i), 별 \'*\' * (2 * i - 1)이에요.','두 문자열을 이어 붙여 한 줄에 출력해요.']},
'handshake':{
  goal:'N명이 서로 한 번씩 악수할 때 악수 횟수를 이중 반복문으로 세는 문제예요.',
  ask:[{q:'같은 쌍을 두 번 세지 않으려면?', opts:[
    {t:'안쪽 반복을 i + 1부터 시작', ok:true, why:'i번은 자기보다 뒤 번호하고만 악수하니 쌍마다 한 번씩만 세요.'},
    {t:'안쪽 반복을 0부터 시작', ok:false, why:'(0,1)과 (1,0)을 둘 다 세고, 자기 자신과도 세요.'},
    {t:'바깥 반복을 한 번만', ok:false, why:'0번의 악수만 세게 돼요.'}]}],
  hand:'사람마다 누구와 악수할지 정하며 화살표를 이어요.',
  hints:['count = 0에서 시작해요.','for i in range(n): for j in range(i + 1, n): count += 1','결과는 n × (n - 1) / 2와 같아요. 사람이 2배면 악수는 약 4배예요.']},
'sum-race':{
  goal:'1부터 N까지의 합을 구하는데, N이 10억까지라 하나씩 더하면 너무 느린 문제예요.',
  ask:[{q:'N이 10억일 때 반복문으로 더하면?', opts:[
    {t:'금방 끝난다', ok:false, why:'덧셈 10억 번은 1초 안에 끝나기 어려워요.'},
    {t:'너무 오래 걸린다', ok:true, why:'N에 비례하는 O(N) 방법이에요. 공식을 쓰면 O(1)이에요.'},
    {t:'답이 틀린다', ok:false, why:'답은 맞지만 시간이 문제예요.'}]}],
  hand:'두 방법이 덧셈을 몇 번 하는지 경주를 봐요.',
  hints:['1과 N, 2와 N - 1처럼 앞뒤를 짝지어 보세요.','짝마다 합이 N + 1이고, 짝은 N / 2개예요.','n * (n + 1) // 2를 출력해요. 자바는 long을 써요.']},
'caesar':{
  goal:'소문자 단어의 글자마다 알파벳에서 K칸 뒤 글자로 바꾸는 문제예요. z 다음은 a예요.',
  ask:[{q:'\'y\'를 3칸 밀면?', opts:[
    {t:'\'b\'', ok:true, why:'y→z→a→b. 26으로 나눈 나머지를 쓰면 a로 돌아와요.'},
    {t:'\'|\' 같은 기호', ok:false, why:'% 26 없이 아스키 코드만 더하면 알파벳 밖으로 나가요.'},
    {t:'\'v\'', ok:false, why:'뒤로 민 결과예요. 문제는 앞으로(뒤 글자로) 밀어요.'}]}],
  hand:'원판에서 글자를 K칸 돌린 자리를 직접 눌러요.',
  hints:['ord(ch) - ord(\'a\')로 글자를 0~25 번호로 바꿔요.','(번호 + k) % 26으로 민 번호를 구해요.','chr(새 번호 + ord(\'a\'))로 다시 글자로 바꿔 이어 붙여요.']},
'compress':{
  goal:'같은 글자가 이어진 덩어리를 "글자 + 개수"로 줄이는 문제예요.',
  ask:[{q:'덩어리를 결과에 붙이는 때는?', opts:[
    {t:'다른 글자를 만났을 때, 그리고 반복이 끝난 뒤 한 번 더', ok:true, why:'마지막 덩어리는 뒤에 다른 글자가 없어 반복 밖에서 붙여야 해요.'},
    {t:'글자를 볼 때마다', ok:false, why:'개수를 다 세기 전에 붙이게 돼요.'},
    {t:'다른 글자를 만났을 때만', ok:false, why:'마지막 덩어리가 빠져요.'}]}],
  hand:'글자를 하나씩 보며 셀지, 붙일지 정해요.',
  hints:['count = 1로 첫 글자에서 시작해요.','앞 글자와 같으면 count += 1, 다르면 앞 글자 + str(count)를 붙이고 count = 1.','반복이 끝나면 마지막 덩어리를 붙여요.']},
'robot-cmd':{
  goal:'격자 위 로봇이 명령대로 움직이되, 밖으로 나가는 명령은 무시하는 문제예요.',
  ask:[{q:'격자 밖으로 나가는 명령이 오면?', opts:[
    {t:'먼저 옮긴 뒤 밖이면 되돌린다', ok:false, why:'되돌리는 걸 잊기 쉬워요. 옮기기 전에 확인하는 편이 안전해요.'},
    {t:'다음 칸을 계산해 안쪽일 때만 옮긴다', ok:true, why:'nr, nc를 먼저 구해 범위를 확인하고 통과할 때만 r, c를 바꿔요.'},
    {t:'반복을 멈춘다', ok:false, why:'문제는 그 명령만 무시하고 계속하라고 했어요.'}]}],
  hand:'명령마다 로봇이 갈 칸을 눌러요.',
  hints:['방향 글자마다 (dr, dc)를 정해 두면 편해요.','nr, nc = r + dr, c + dc를 계산해요.','1 ≤ nr ≤ n, 1 ≤ nc ≤ n일 때만 r, c = nr, nc.']},
'snail':{
  goal:'N×N 판에 1부터 N²까지를 바깥부터 시계 방향으로 감아 채우는 문제예요.',
  ask:[{q:'방향을 바꿔야 하는 때는?', opts:[
    {t:'다음 칸이 판 밖일 때만', ok:false, why:'안쪽 바퀴에서 이미 채운 칸을 덮어써요.'},
    {t:'다음 칸이 판 밖이거나 이미 채운 칸일 때', ok:true, why:'채운 칸도 벽처럼 보면 안쪽으로 감겨 들어가요.'},
    {t:'N칸마다', ok:false, why:'바퀴가 안으로 갈수록 한 변이 짧아져요.'}]}],
  hand:'막힐 때마다 어느 방향으로 돌지 골라요.',
  hints:['방향을 dr = [0, 1, 0, -1], dc = [1, 0, -1, 0]으로 두고 d로 고르세요.','숫자를 쓰고 다음 칸을 계산해요. 막히면 d = (d + 1) % 4.','방향을 바꾼 뒤 다음 칸을 다시 계산하고 이동해요.']},
'sushi-rail':{
  goal:'원형 레일을 왼쪽이나 오른쪽으로 돌려 원하는 접시를 맨 앞으로 가져오는 가장 짧은 방법을 찾는 문제예요.',
  ask:[{q:'접시가 맨 앞에서 i칸 떨어져 있어요. 오른쪽으로는 몇 번 돌려야 할까요?', opts:[
    {t:'i번', ok:false, why:'i번은 왼쪽으로 돌릴 때예요.'},
    {t:'N - i번', ok:true, why:'원형이라 반대쪽으로 돌면 N - i번이면 와요.'},
    {t:'N번', ok:false, why:'N번 돌리면 제자리로 돌아와요.'}]},
   {q:'레일을 돌리기 좋은 자료구조는?', opts:[
    {t:'덱(deque)', ok:true, why:'앞에서 빼서 뒤에 넣기, 뒤에서 빼서 앞에 넣기가 모두 빨라요. 파이썬은 rotate도 있어요.'},
    {t:'스택', ok:false, why:'한쪽 끝만 쓸 수 있어 돌리기 어려워요.'},
    {t:'정렬된 리스트', ok:false, why:'정렬하면 레일 순서가 깨져요.'}]}],
  hand:'방향을 고르고, 한 칸 돌리면 맨 앞에 올 접시를 눌러요.',
  hints:['i = rail.index(t)로 떨어진 칸 수를 구해요.','i ≤ n - i면 왼쪽(rotate(-i)), 아니면 오른쪽(rotate(n - i)).','방향과 횟수를 출력하고 돌린 레일을 출력해요.']},
'rain-sum':{
  goal:'날짜별 강수량에서 a일부터 b일까지의 합을 여러 번 묻는 문제예요.',
  ask:[{q:'P[k]를 "1일부터 k일까지의 합"이라 하면 a일부터 b일까지의 합은?', opts:[
    {t:'P[b] - P[a]', ok:false, why:'P[a]에는 a일 비도 들어 있어서 a일이 빠져요.'},
    {t:'P[b] - P[a - 1]', ok:true, why:'1~b일 합에서 1~(a-1)일 합을 빼면 a~b일이 남아요.'},
    {t:'P[b] + P[a]', ok:false, why:'빼야 할 부분을 더했어요.'}]}],
  hand:'누적 합 기둥을 직접 쌓고, 질문마다 빼야 할 기둥을 눌러요.',
  hints:['P = [0] * (n + 1)로 P[0] = 0을 둬요.','P[i + 1] = P[i] + rain[i]로 한 칸씩 채워요.','질문마다 P[b] - P[a - 1]을 출력해요.']},
'fast-queries':{
  goal:'구간 합 질문이 아주 많을 때 질문마다 빠르게 답하는 문제예요.',
  ask:[{q:'질문마다 a부터 b까지 다시 더하면 전체 연산은 대략?', opts:[
    {t:'N + Q번', ok:false, why:'누적 합을 쓸 때의 횟수예요.'},
    {t:'N × Q번', ok:true, why:'질문 하나에 최대 N번, 질문이 Q개면 N × Q번이에요.'},
    {t:'Q번', ok:false, why:'질문 하나를 한 번에 답하려면 미리 준비가 필요해요.'}]}],
  hand:'두 방법의 연산 수 기둥이 어떻게 벌어지는지 보며 계산을 골라요.',
  hints:['누적 합 P를 한 번만 만들어요(N번).','질문마다 P[b] - P[a - 1] 뺄셈 한 번이에요.','출력이 많으면 자바는 StringBuilder에 모아 한 번에 출력해요.']},
'farm-sum':{
  goal:'2차원 밭에서 직사각형 구역의 합을 여러 번 묻는 문제예요.',
  ask:[{q:'P[i][j](왼쪽 위부터 (i, j)까지의 합)를 만들 때 왜 P[i-1][j-1]을 뺄까요?', opts:[
    {t:'위 칸과 왼쪽 칸에 모두 들어 있어 두 번 더해졌으니까', ok:true, why:'겹친 영역을 한 번 빼야 정확히 한 번씩 세요.'},
    {t:'그 칸은 필요 없으니까', ok:false, why:'필요한 영역이지만 두 번 들어갔어요.'},
    {t:'빼지 않아도 된다', ok:false, why:'겹친 영역이 두 번 세어져 값이 커져요.'}]},
   {q:'구역 합에서 P[r1-1][c1-1]은?', opts:[
    {t:'더한다', ok:true, why:'위쪽 띠와 왼쪽 띠를 빼면서 두 번 빠졌으니 한 번 더해요.'},
    {t:'뺀다', ok:false, why:'이미 두 번 빠졌어요. 또 빼면 세 번이에요.'},
    {t:'쓰지 않는다', ok:false, why:'두 번 빠진 채로 남아 값이 작아져요.'}]}],
  hand:'누적 합 판을 채우며 겹친 칸을 찾고, 질문마다 네 칸을 더하고 빼요.',
  hints:['P를 (R + 1) × (C + 1) 크기 0으로 만들어 0번 행·열을 비워 둬요.','P[i][j] = g[i-1][j-1] + P[i-1][j] + P[i][j-1] - P[i-1][j-1]','답 = P[r2][c2] - P[r1-1][c2] - P[r2][c1-1] + P[r1-1][c1-1]']},
'locker-search':{
  goal:'정렬된 사물함 번호에서 X 이상인 첫 위치를 이분 탐색으로 찾는 문제예요(lower bound).',
  ask:[{q:'답이 될 수 있는 위치의 범위는?', opts:[
    {t:'0부터 N - 1까지', ok:false, why:'X 이상인 사물함이 없을 때의 답 N이 빠져요.'},
    {t:'0부터 N까지', ok:true, why:'N은 "없음"을 뜻하는 자리예요. 그래서 hi = n으로 시작해요.'},
    {t:'1부터 N까지', ok:false, why:'위치는 0부터 세요.'}]},
   {q:'a[mid] ≥ X이면?', opts:[
    {t:'hi = mid', ok:true, why:'mid가 답일 수 있으니 남기고 오른쪽만 버려요.'},
    {t:'hi = mid - 1', ok:false, why:'mid가 답일 때 놓쳐요.'},
    {t:'lo = mid + 1', ok:false, why:'답이 있는 쪽을 버리게 돼요.'}]}],
  hand:'가운데 사물함을 누르고 범위를 어떻게 줄일지 골라요.',
  hints:['lo, hi = 0, n. while lo < hi로 돌아요.','mid = (lo + hi) // 2. a[mid] < x면 lo = mid + 1, 아니면 hi = mid.','끝나면 lo가 답이에요.']},
'two-boxes':{
  goal:'정렬된 무게에서 합이 W인 두 상자를 양 끝 두 손가락으로 찾는 문제예요.',
  ask:[{q:'합이 W보다 작으면?', opts:[
    {t:'왼쪽 손가락을 오른쪽으로', ok:true, why:'더 무거운 상자로 바뀌어 합이 커져요.'},
    {t:'오른쪽 손가락을 왼쪽으로', ok:false, why:'더 가벼운 상자로 바뀌어 합이 작아져요.'},
    {t:'둘 다 움직인다', ok:false, why:'답이 되는 쌍을 건너뛸 수 있어요.'}]}],
  hand:'합을 보고 어느 손가락을 옮길지 골라요.',
  hints:['l = 0, r = n - 1에서 시작해요.','s = a[l] + a[r]. 같으면 찾음, 작으면 l += 1, 크면 r -= 1.','l < r인 동안 못 찾으면 -1을 출력해요.']},
'visit-window':{
  goal:'연속 K일 방문자 수 합 중 가장 큰 값을 창을 밀며 구하는 문제예요.',
  ask:[{q:'창을 한 칸 밀 때 새 합을 구하는 가장 빠른 방법은?', opts:[
    {t:'K일을 다시 다 더한다', ok:false, why:'창마다 K번이라 N × K번이 돼요.'},
    {t:'들어온 날을 더하고 빠진 날을 뺀다', ok:true, why:'창 하나에 2번이면 돼요. 전체 O(N)이에요.'},
    {t:'가장 큰 날만 본다', ok:false, why:'합이 아니라 최댓값 하나만 보게 돼요.'}]}],
  hand:'창을 밀 때 바뀌는 두 날을 누르고, 최고 기록을 바꿀지 정해요.',
  hints:['처음 K일의 합으로 window와 best를 정해요.','for i in range(k, n): window += v[i] - v[i - k]','매번 best = max(best, window). 마지막 창(i = n - 1)까지 봐야 해요.']},
'shortest-sum':{
  goal:'양수 수열에서 합이 S 이상인 가장 짧은 연속 구간의 길이를 구하는 문제예요.',
  ask:[{q:'합이 S 이상이 되면 어떻게 할까요?', opts:[
    {t:'길이를 기록하고 왼쪽을 한 번만 줄인다', ok:false, why:'더 줄여도 S 이상일 수 있어요. 그러면 더 짧은 답을 놓쳐요.'},
    {t:'S보다 작아질 때까지 기록하며 왼쪽을 계속 줄인다', ok:true, why:'while로 줄여야 가장 짧은 구간까지 확인해요.'},
    {t:'처음부터 다시 시작한다', ok:false, why:'이미 더한 값을 버리면 O(N²)이 돼요.'}]},
   {q:'수열에 음수가 섞이면 이 방법이 통할까요?', opts:[
    {t:'통한다', ok:false, why:'음수가 있으면 줄였는데 합이 커질 수도 있어 규칙이 깨져요.'},
    {t:'통하지 않는다', ok:true, why:'모두 양수라서 늘리면 커지고 줄이면 작아진다는 성질을 쓰는 방법이에요.'},
    {t:'더 빨라진다', ok:false, why:'속도가 아니라 정답 여부가 문제예요.'}]}],
  hand:'오른쪽을 늘릴지, 왼쪽을 줄일지 매번 골라요.',
  hints:['best = n + 1, total = 0, l = 0에서 시작해요.','r을 늘리며 total += a[r]. total >= s인 동안 best를 갱신하고 total -= a[l], l += 1.','best가 n + 1 그대로면 0을 출력해요.']},
'lamp-radius':{
  goal:'길 전체를 비추는 가로등의 가장 작은 반경을 "이 반경이면 되는가?"를 물으며 이분 탐색하는 문제예요.',
  ask:[{q:'반경 r이 되면 r + 1은?', opts:[
    {t:'항상 된다', ok:true, why:'반경이 커지면 비추는 범위가 넓어지기만 해요. 그래서 답을 이분 탐색할 수 있어요.'},
    {t:'안 될 수도 있다', ok:false, why:'더 넓게 비추면 어두운 곳이 새로 생기지 않아요.'},
    {t:'알 수 없다', ok:false, why:'"되는 반경"은 어느 값부터 끝까지 이어져요.'}]},
   {q:'이웃한 두 가로등 사이 거리가 d일 때 사이가 모두 밝으려면?', opts:[
    {t:'d ≤ r', ok:false, why:'두 가로등이 양쪽에서 함께 비춰요.'},
    {t:'d ≤ 2r', ok:true, why:'각자 r만큼 비추니 사이 2r까지 이어져요.'},
    {t:'d ≤ r / 2', ok:false, why:'너무 엄격해서 답이 커져요.'}]}],
  hand:'반경 후보마다 길이 다 밝을지 예측하고, 범위를 줄여요.',
  hints:['ok(r): 첫 가로등이 0까지, 마지막이 L까지 닿고, 이웃 거리가 모두 2r 이하인지 확인해요.','lo, hi = 0, L에서 mid가 되면 hi = mid, 안 되면 lo = mid + 1.','lo == hi가 되면 그 값이 가장 작은 반경이에요.']}
};
for (const p of P) if (THINK_B[p.id] && !p.think) p.think = THINK_B[p.id];

/* ---- 커리큘럼 b4 문제 묶음 ---- */
P.push(
{
  id:'attendance', stage:'3. 자료구조', title:'출석부 중복 찾기', tags:['해시','집합'], time:'1초', mem:'128 MB', level:'쉬움',
  legend:{'#2f6fed':'지금 확인하는 이름', '#4a5866':'확인을 마친 이름', '#e5484d':'중복된 이름', '#00a862':'집합에 넣은 이름'},
  complexity:{time:'O(N)', space:'O(N)'},
  statement:'출석부에 이름 N개가 적힌 순서대로 주어진다. 두 번 이상 적힌 이름을, 두 번째로 적힌 순서대로 한 번씩만 출력하라. 그런 이름이 없으면 NONE을 출력한다.',
  input:'첫째 줄에 N이 주어진다. (1 ≤ N ≤ 8) 다음 N줄에 이름이 하나씩 주어진다. 이름은 영어 소문자 1~8글자이다.',
  output:'중복된 이름을 한 줄에 하나씩 출력한다. 없으면 NONE을 출력한다.',
  ex:[['6\nmina\njun\nsora\njun\nmina\ntae','jun\nmina'],['5\nbo\nbo\nkai\nbo\nkai','bo\nkai'],['3\nlee\nkim\npark','NONE']],
  hint:'이미 본 이름을 집합(set)에 넣어 두면 "본 적 있나?"를 바로 확인할 수 있다. 리스트에서 찾으면 이름이 많을수록 느려진다. 세 번 적힌 이름이 두 번 출력되지 않게 조심한다.',
  code:['n = int(input())','seen = set()','dup = []','for _ in range(n):','    name = input()','    if name in seen:','        if name not in dup:','            dup.append(name)','    else:','        seen.add(name)','if dup:','    for name in dup:','        print(name)','else:',"    print('NONE')"],
  view:{r:14, y:2},
  parse(t){
    const L = t.trim().split(/\n+/).map(l => l.trim());
    const n = Number(L[0]);
    if (!Number.isInteger(n) || n < 1 || n > 8) return 'N은 1 이상 8 이하로 입력하세요.';
    const v = L.slice(1, 1 + n);
    if (v.length !== n || !v.every(w => /^[a-z]{1,8}$/.test(w))) return `이름(영어 소문자 1~8글자)을 ${n}줄에 하나씩 입력하세요.`;
    return {n, v};
  },
  steps({n, v}){
    const S = [], X = i => (i - (n - 1) / 2) * 1.25, seen = [], dup = [];
    let ci = null, out = '', hot = null;
    const SX = k => (k - 3) * 1.25;
    const snap = (line, msg, extra = {}) => {
      const items = v.map((w, i) => ({id:'r' + i, x:X(i), y:0, h:.55, w:1, bar:true, val:w, color: i === ci ? (hot === 'dup' ? '#e5484d' : C.cmp) : i < (ci ?? (extra.end ? n : 0)) ? '#4a5866' : C.base}));
      seen.forEach((w, k) => items.push({id:'s_' + w, node:true, x:SX(k % 7), z:-2.4 - Math.floor(k / 7) * 1.3, val:w, color: hot && v[ci] === w ? (hot === 'dup' ? '#e5484d' : C.done) : C.base}));
      items.push({id:'fs', flag:true, tag:'seen (집합)', x:SX(-1.4), z:-2.4});
      items.push({id:'dl', free:true, tag: dup.length ? `dup = [${dup.join(', ')}]` : 'dup = []', x:0, y:3.6, z:0});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus: ci != null ? {x:X(ci), z:1.6} : {x:0, z:1.6}, act:extra.act || 'read'},
        vars:{name: ci != null ? v[ci] : '–', seen:'{' + seen.join(', ') + '}', dup:'[' + dup.join(', ') + ']'}});
    };
    snap(2, `출석부에 이름 ${n}개가 있습니다. 뒤쪽 원판들이 이미 본 이름을 넣는 집합 seen입니다.`);
    let askedSeen = false, askedTriple = false;
    for (let i = 0; i < n; i++) {
      ci = i; hot = null; const w = v[i], has = seen.includes(w);
      const pk = i < 3 || has ? {ask:`이름 "${w}"를 읽었어요. seen에 이미 있을까요?`, acts:['있다 (중복)','없다 (처음)'], ans: has ? '있다 (중복)' : '없다 (처음)', why: has ? `앞에서 "${w}"를 seen에 넣었어요.` : `seen에 "${w}"가 아직 없어요.`} : null;
      snap(4, `${i + 1}번째 이름 "${w}"를 읽었습니다.`, {pick:pk,
        quiz: !askedSeen && i === 2 ? (askedSeen = true, {q:'이름이 10만 개라면 "본 적 있나?"를 리스트와 집합 중 어디서 찾는 게 빠를까요?', opts:['리스트','집합(set)'], ans:1, why:'리스트는 처음부터 하나씩 비교해야 하지만, 집합은 해시로 바로 찾습니다.'}) : null});
      if (has) {
        hot = 'dup';
        if (dup.includes(w)) {
          snap(6, `"${w}"는 이미 dup에 있어서 다시 넣지 않습니다.`, {pick: !askedTriple ? (askedTriple = true, {ask:`"${w}"가 세 번째로 나왔어요. dup에 또 넣을까요?`, acts:['또 넣는다','넣지 않는다'], ans:'넣지 않는다', why:'이름마다 한 번씩만 출력해야 해요.'}) : null});
        } else { dup.push(w); snap(7, `"${w}"는 seen에 있습니다. 중복! dup에 넣습니다.`, {act:'swap'}); }
      } else { seen.push(w); hot = 'new'; snap(9, `"${w}"는 처음 봅니다. seen에 넣습니다.`, {act:'swap'}); }
    }
    ci = null; hot = null;
    if (dup.length) { out = dup.join('\n') + '\n'; snap(12, `중복된 이름 ${dup.join(', ')}을(를) 차례로 출력합니다.`, {done:true, end:true, act:'print', pick:{ask:'무엇을 출력할까요?', acts:[dup.join(', '), 'NONE'], ans:dup.join(', '), why:'dup에 모은 이름을 순서대로 출력해요.'}}); }
    else { out = 'NONE\n'; snap(14, '중복된 이름이 없어 NONE을 출력합니다.', {done:true, end:true, act:'print', pick:{ask:'dup이 비어 있어요. 무엇을 출력할까요?', acts:['NONE','아무것도 출력하지 않는다'], ans:'NONE', why:'문제에서 중복이 없으면 NONE이라고 했어요.'}}); }
    return S;
  }
},
{
  id:'fruit-stock', stage:'3. 자료구조', title:'과일 가게 재고', tags:['해시','딕셔너리'], time:'1초', mem:'128 MB', level:'보통',
  complexity:{time:'O(N log N)', space:'O(N)'},
  statement:'과일 가게의 입고·판매 기록 N개가 주어진다. "in 과일 개수"는 그 과일이 개수만큼 들어왔다는 뜻이고, "out 과일 개수"는 그만큼 팔렸다는 뜻이다. 기록을 모두 처리한 뒤 과일 이름의 사전 순으로 "이름 남은 개수"를 출력하라. 판매는 언제나 남은 개수 이하로만 주어진다.',
  input:'첫째 줄에 N이 주어진다. (1 ≤ N ≤ 8) 다음 N줄에 in 또는 out, 과일 이름(영어 소문자), 개수(1 이상 20 이하)가 주어진다. out 기록의 과일은 앞에서 들어온 적이 있다.',
  output:'과일 이름의 사전 순으로 한 줄에 하나씩 이름과 남은 개수를 출력한다. 남은 개수가 0이어도 출력한다.',
  ex:[['5\nin apple 5\nin pear 3\nout apple 2\nin apple 4\nout pear 3','apple 7\npear 0'],['3\nin melon 2\nin grape 7\nout grape 1','grape 6\nmelon 2']],
  hint:'딕셔너리에 없는 키에 stock[fruit] += cnt를 하면 KeyError가 난다. stock.get(fruit, 0)처럼 없으면 0으로 보고 더한다. 자바는 getOrDefault(fruit, 0)을 쓰고, TreeMap을 쓰면 키가 사전 순으로 정렬된다.',
  code:['n = int(input())','stock = {}','for _ in range(n):','    kind, fruit, cnt = input().split()','    cnt = int(cnt)',"    if kind == 'in':",'        stock[fruit] = stock.get(fruit, 0) + cnt','    else:','        stock[fruit] -= cnt','for fruit in sorted(stock):','    print(fruit, stock[fruit])'],
  view:{r:14, y:2.5},
  parse(t){
    const L = t.trim().split(/\n+/).map(l => l.trim());
    const n = Number(L[0]);
    if (!Number.isInteger(n) || n < 1 || n > 8) return 'N은 1 이상 8 이하로 입력하세요.';
    const R = L.slice(1, 1 + n).map(l => l.split(/\s+/));
    if (R.length !== n || !R.every(w => w.length === 3 && (w[0] === 'in' || w[0] === 'out') && /^[a-z]{1,8}$/.test(w[1]) && Number.isInteger(+w[2]) && +w[2] >= 1 && +w[2] <= 20)) return `${n}줄에 "in 과일 개수" 또는 "out 과일 개수"를 입력하세요. (개수 1~20)`;
    const st = {};
    for (const [k, f, c] of R) { if (k === 'in') st[f] = (st[f] || 0) + +c; else { if (!(f in st) || st[f] < +c) return `"${f}"는 남은 개수보다 많이 팔 수 없어요.`; st[f] -= +c; } }
    return {R:R.map(([k, f, c]) => ({k, f, c:+c}))};
  },
  steps({R}){
    const S = [], st = {}, order = [];
    let ci = null, out = '', sorted = false;
    const snap = (line, msg, extra = {}) => {
      const keys = sorted ? [...order].sort() : order, m = keys.length;
      const items = keys.map((f, k) => ({id:'f_' + f, x:(k - (m - 1) / 2) * 1.5, y:0, h:.3 + st[f] * .2, w:1, bar:true, val:`${f} ${st[f]}`, color: ci != null && R[ci].f === f ? (R[ci].k === 'in' ? C.done : C.b) : C.base}));
      if (ci != null) items.push({id:'rec', free:true, tag:`기록: ${R[ci].k} ${R[ci].f} ${R[ci].c}`, x:0, y:4.4, z:0});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus:null, act:extra.act || 'read'},
        vars:{kind: ci != null ? R[ci].k : '–', fruit: ci != null ? R[ci].f : '–', cnt: ci != null ? R[ci].c : '–', stock:'{' + order.map(f => `${f}: ${st[f]}`).join(', ') + '}'}});
    };
    snap(1, '빈 딕셔너리 stock에서 시작합니다. 과일마다 상자 하나가 생기고 높이가 남은 개수입니다.');
    let askedKey = false;
    R.forEach(({k, f, c}, i) => {
      ci = i;
      const isNew = !(f in st);
      if (k === 'in') {
        const quiz = isNew && !askedKey ? (askedKey = true, {q:`stock에 "${f}"가 아직 없습니다. stock["${f}"] += ${c}를 하면?`, opts:[`${c}이 된다`, 'KeyError가 난다'], ans:1, why:'없는 키의 값을 읽으려 하니 KeyError입니다. 그래서 stock.get(fruit, 0)으로 "없으면 0"을 씁니다.'}) : null;
        const before = st[f] || 0;
        if (isNew) order.push(f);
        st[f] = before + c;
        snap(6, isNew ? `"${f}"는 처음입니다. get으로 0을 받아 ${c}을 더해 ${st[f]}.` : `"${f}" ${before}에 ${c}을 더해 ${st[f]}.`, {act:'swap', quiz,
          pick: i < 4 ? {ask:`기록 "in ${f} ${c}". 지금 ${f}는 ${isNew ? '상자가 없어요' : before + '개예요'}. 처리하면 몇 개가 될까요?`, acts:[...new Set([before + c, c, before])].sort((a, b) => a - b).map(x => x + '개').concat(isNew ? ['KeyError'] : []), ans:(before + c) + '개', why: isNew ? `없는 과일은 0개로 보고 ${c}을 더해요. get(fruit, 0)이 이 일을 해요.` : `${before} + ${c} = ${before + c}이에요.`} : null});
      } else {
        const before = st[f]; st[f] -= c;
        snap(8, `"${f}" ${before}에서 ${c}을 빼서 ${st[f]}.`, {act:'swap', pick: i < 5 ? {ask:`기록 "out ${f} ${c}". ${f}는 지금 ${before}개예요. 몇 개가 남을까요?`, acts:[...new Set([before - c, before + c, c])].sort((a, b) => a - b).map(x => x + '개'), ans:(before - c) + '개', why:`${before} - ${c} = ${before - c}이에요.`} : null});
      }
    });
    ci = null; sorted = true;
    const ks = [...order].sort();
    snap(9, `키를 사전 순으로 정렬해 줄을 세웠습니다: ${ks.join(', ')}.`, {pick: order.join() !== ks.join() ? {ask:'출력 순서는 어떻게 될까요?', acts:[ks.join(', '), order.join(', ')], ans:ks.join(', '), why:'sorted(stock)은 키를 사전 순으로 정렬해요. 들어온 순서가 아니에요.'} : null});
    out = ks.map(f => `${f} ${st[f]}`).join('\n') + '\n';
    snap(10, `과일마다 "이름 개수"를 출력했습니다.`, {done:true, act:'print'});
    return S;
  }
},
{
  id:'anagram', stage:'3. 자료구조', title:'철자 바꾼 단어 묶기', tags:['해시','정렬','문자열'], time:'1초', mem:'128 MB', level:'도전',
  complexity:{time:'O(N · L log L)', space:'O(N · L)'},
  statement:'단어 N개가 주어진다. "listen"과 "silent"처럼 글자 구성이 같은(철자 순서만 다른) 단어끼리 묶어라. 묶음은 그 묶음의 첫 단어가 처음 나온 순서대로, 묶음 안의 단어는 입력 순서대로 출력한다.',
  input:'첫째 줄에 N이 주어진다. (1 ≤ N ≤ 8) 다음 N줄에 단어가 하나씩 주어진다. 단어는 영어 소문자 1~8글자이다.',
  output:'묶음마다 한 줄에 단어를 공백으로 구분해 출력한다.',
  ex:[['6\nlisten\nstone\nsilent\nnotes\ngoogle\nenlist','listen silent enlist\nstone notes\ngoogle'],['4\nabc\ncab\nxyz\nbca','abc cab bca\nxyz'],['3\ntea\neat\ntan','tea eat\ntan']],
  hint:'글자 구성이 같은 단어는 글자를 정렬하면 똑같아진다. "silent" → "eilnst". 정렬한 문자열을 딕셔너리의 키로 쓰고, 값으로 단어 리스트를 둔다. 글자 수만 같은 단어는 다른 묶음일 수 있다.',
  code:['n = int(input())','groups = {}','for _ in range(n):','    w = input()',"    key = ''.join(sorted(w))",'    if key not in groups:','        groups[key] = []','    groups[key].append(w)','for g in groups.values():','    print(*g)'],
  view:{r:15, y:3},
  parse(t){
    const L = t.trim().split(/\n+/).map(l => l.trim());
    const n = Number(L[0]);
    if (!Number.isInteger(n) || n < 1 || n > 8) return 'N은 1 이상 8 이하로 입력하세요.';
    const v = L.slice(1, 1 + n);
    if (v.length !== n || !v.every(w => /^[a-z]{1,8}$/.test(w))) return `단어(영어 소문자 1~8글자)를 ${n}줄에 하나씩 입력하세요.`;
    return {n, v};
  },
  steps({n, v}){
    const S = [], keys = [], G = {};
    let ci = null, out = '', key = null;
    const KX = k => (k - (Math.max(keys.length, 1) - 1) / 2) * 3.0;
    const snap = (line, msg, extra = {}) => {
      const items = [];
      keys.forEach((k, gi) => {
        items.push({id:'k_' + k, node:true, x:KX(gi), z:0, val:k, color: k === key ? C.cmp : C.base});
        G[k].forEach((w, j) => items.push({id:'w' + w.i, free:true, tag:w.w, x:KX(gi), y:1.6 + j * .75, z:0}));
      });
      v.forEach((w, i) => { if (i > (ci ?? -1) || (i === ci && extra.lift)) items.push({id:'w' + i, free:true, tag:w, x:(i - (n - 1) / 2) * 1.75, y:.6, z:2.6}); });
      if (ci != null && key != null) items.push({id:'kk', free:true, tag:`"${v[ci]}" → 정렬 "${key}"`, x:0, y:4.6, z:0});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus: key != null && keys.includes(key) ? {x:KX(keys.indexOf(key)), z:1.4} : {x:0, z:3.6}, act:extra.act || 'read'},
        vars:{w: ci != null ? v[ci] : '–', key: key ?? '–', groups:'{' + keys.map(k => `${k}: [${G[k].map(x => x.w).join(', ')}]`).join(', ') + '}'}});
    };
    snap(1, `단어 ${n}개가 앞쪽에 줄 서 있습니다. 묶음마다 이름표(원판)를 세우고 단어를 그 위에 쌓습니다.`);
    let askedKey = false;
    v.forEach((w, i) => {
      ci = i; const k = [...w].sort().join(''); key = null;
      const sameLen = keys.find(x => x.length === w.length && x !== k);
      snap(4, `"${w}"의 글자를 정렬하면 "${k}"입니다. 이것이 묶음의 열쇠입니다.`, {lift:true, quiz: !askedKey && i === 1 ? (askedKey = true, {q:'같은 묶음인지 가르는 열쇠(key)로 무엇을 쓸까요?', opts:['단어의 글자 수','글자를 정렬한 문자열','단어의 첫 글자'], ans:1, why:'철자 순서만 다른 단어는 글자를 정렬하면 똑같아집니다. 글자 수나 첫 글자는 다른 단어끼리도 같을 수 있습니다.'}) : null,
        pick: i < 4 ? {ask:`"${w}"의 글자를 알파벳 순으로 정렬하면?`, acts:[...new Set([k, [...w].reverse().join(''), w])].sort(), ans:k, why:`${[...w].join(', ')}를 a부터 z 순으로 늘어놓으면 "${k}"예요.`} : null});
      key = k;
      if (!G[k]) { keys.push(k); G[k] = []; snap(6, `"${k}" 묶음은 처음입니다. 새 이름표를 세웁니다.`, {lift:true, act:'swap',
        pick: keys.length > 1 ? {ask:`열쇠 "${k}"인 묶음이 이미 있을까요?`, acts:['있다','없다 (새로 만든다)'], ans:'없다 (새로 만든다)', why: sameLen ? `"${sameLen}" 묶음은 글자 수는 같지만 글자 구성이 달라요.` : `지금 있는 열쇠는 ${keys.slice(0, -1).map(x => `"${x}"`).join(', ')}뿐이에요.`} : null}); }
      G[k].push({w, i});
      snap(7, `"${w}"를 "${k}" 묶음에 넣었습니다.`, {act:'swap', pick: G[k].length > 1 && i < 6 ? {ask:`"${w}"(열쇠 "${k}")를 넣을 묶음의 이름표를 눌러 보세요.`, ids:keys.map(x => 'k_' + x), ans:'k_' + k, names:id => id.slice(2), why:`열쇠가 같은 "${k}" 묶음이에요.`} : null});
    });
    ci = null; key = null;
    out = keys.map(k => G[k].map(x => x.w).join(' ')).join('\n') + '\n';
    snap(9, `묶음 ${keys.length}개를 만든 순서대로 출력합니다.`, {done:true, act:'print'});
    return S;
  }
},
{
  id:'warmer-day', stage:'3. 자료구조', title:'더 따뜻한 날 기다리기', tags:['스택','단조 스택'], time:'1초', mem:'128 MB', level:'도전',
  legend:{'#f08a24':'오늘', '#2f6fed':'스택 맨 위', '#cfe0ff':'아직 답을 못 찾은 날', '#7fb8ff':'스택에 든 날', '#00a862':'답을 찾은 날'},
  complexity:{time:'O(N)', space:'O(N)'},
  statement:'N일 동안의 기온이 주어진다. 날마다 "더 따뜻한 날(기온이 더 높은 날)이 오려면 며칠을 기다려야 하는지" 구하라. 더 따뜻한 날이 오지 않으면 0이다. 날마다 뒤를 모두 살펴보지 말고, 아직 답을 못 찾은 날을 스택에 쌓아 두고 풀어라.',
  input:'첫째 줄에 N이 주어진다. (1 ≤ N ≤ 10) 둘째 줄에 기온 N개가 주어진다. (-20 이상 40 이하)',
  output:'날마다 기다리는 날 수를 공백으로 구분해 한 줄에 출력한다.',
  ex:[['6\n3 1 2 5 4 6','3 1 1 2 1 0'],['5\n9 8 7 6 5','0 0 0 0 0'],['4\n4 4 5 1','2 1 0 0']],
  hint:'스택에는 아직 더 따뜻한 날을 못 만난 날의 번호를 쌓는다. 오늘이 스택 맨 위 날보다 따뜻하면 그날의 답은 오늘 - 그날이다. 한 번만이 아니라, 맨 위가 오늘보다 따뜻하지 않을 때까지 계속 꺼낸다(while).',
  code:['n = int(input())','t = list(map(int, input().split()))','ans = [0] * n','stack = []','for i in range(n):','    while stack and t[stack[-1]] < t[i]:','        j = stack.pop()','        ans[j] = i - j','    stack.append(i)','print(*ans)'],
  view:{r:15, y:2.5},
  parse(t){
    const L = t.trim().split(/\n+/);
    const n = Number(L[0]);
    if (!Number.isInteger(n) || n < 1 || n > 10) return 'N은 1 이상 10 이하로 입력하세요.';
    const v = (L[1] || '').trim().split(/\s+/).map(Number);
    if (v.length !== n || !v.every(x => Number.isInteger(x) && x >= -20 && x <= 40)) return `-20~40 사이 기온을 정확히 ${n}개 입력하세요.`;
    return {n, t:v};
  },
  steps({n, t}){
    const S = [], X = i => (i - (n - 1) / 2) * 1.2 - 1.2, lo = Math.min(...t), SX = X(n - 1) + 2.4;
    const ans = Array(n).fill(null), st = [];
    let ci = null, out = '', top = null;
    const snap = (line, msg, extra = {}) => {
      const items = t.map((x, i) => ({id:'d' + i, x:X(i), y:0, h:.4 + (x - lo) * .12, w:1, bar:true, val:`${x}°`, color: i === ci ? C.b : i === top ? C.cmp : st.includes(i) ? '#cfe0ff' : ans[i] != null ? C.done : C.base}));
      t.forEach((_, i) => { if (ans[i] != null) items.push({id:'a' + i, tag:`${ans[i]}일`, x:X(i), y:-.8}); });
      st.forEach((d, k) => items.push({id:'s' + d, free:true, notile:true, x:SX, y:.5 + k * .62, z:0, sx:1.3, sy:.5, sz:1, color: d === top ? C.cmp : '#7fb8ff'}));
      st.forEach((d, k) => items.push({id:'st' + d, free:true, tag:`${d}일째 ${t[d]}°`, x:SX + 1.6, y:.55 + k * .62, z:0}));
      items.push({id:'sl', free:true, tag:'stack', x:SX, y:.5 + st.length * .62 + .5, z:0});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus:X(ci ?? 0), act:extra.act || 'read'},
        vars:{i: ci ?? '–', 't[i]': ci != null ? t[ci] : '–', stack:'[' + st.join(', ') + ']', ans:'[' + ans.map(x => x ?? 0).join(', ') + ']'}});
    };
    snap(3, '아직 더 따뜻한 날을 못 만난 날을 오른쪽 스택에 쌓습니다. 위에 있을수록 최근 날입니다.');
    let askedWhile = false, askedPush = false;
    for (let i = 0; i < n; i++) {
      ci = i; top = st.length ? st[st.length - 1] : null;
      const pops = []; for (let k = st.length - 1; k >= 0 && t[st[k]] < t[i]; k--) pops.push(st[k]);
      const quiz = !askedWhile && pops.length >= 2 ? (askedWhile = true, {q:`오늘 ${t[i]}°. 스택 위에서부터 ${st.slice().reverse().map(d => t[d] + '°').join(', ')}. 이번에 몇 개를 꺼낼까요?`, opts:['1개', `${pops.length}개`, `${st.length}개`].filter((x, k, A) => A.indexOf(x) === k), ans:1,
        why:`맨 위부터 오늘보다 추운 날을 계속 꺼냅니다. ${pops.map(d => t[d] + '°').join(', ')}가 꺼내지고, 오늘보다 따뜻하거나 같은 날을 만나면 멈춥니다.`}) : null;
      snap(5, `${i}일째 ${t[i]}°. 스택 맨 위 날과 비교합니다.`, {quiz, pick: st.length && i < 6 ? {ask:`오늘 ${t[i]}°, 스택 맨 위는 ${top}일째 ${t[top]}°예요. 어떻게 할까요?`, acts:['맨 위 날을 꺼내 답을 적는다','오늘을 스택에 쌓는다'], ans: t[top] < t[i] ? '맨 위 날을 꺼내 답을 적는다' : '오늘을 스택에 쌓는다', why: t[top] < t[i] ? `${t[top]}° < ${t[i]}°라서 ${top}일째는 오늘 드디어 더 따뜻한 날을 만났어요.` : `${t[top]}° ≥ ${t[i]}°라서 꺼낼 날이 없어요.`} : null});
      for (const j of pops) {
        st.pop(); ans[j] = i - j; top = st.length ? st[st.length - 1] : null;
        snap(7, `${j}일째(${t[j]}°)보다 따뜻한 날이 왔습니다. ans[${j}] = ${i} - ${j} = ${i - j}.`, {act:'swap',
          pick: st.length && t[st[st.length - 1]] < t[i] && i < 8 ? {ask:`꺼낸 뒤 새 맨 위는 ${top}일째 ${t[top]}°예요. 오늘 ${t[i]}°와 비교하면?`, acts:['또 꺼낸다','멈추고 오늘을 쌓는다'], ans:'또 꺼낸다', why:`${t[top]}° < ${t[i]}°라서 이 날도 오늘이 답이에요. 그래서 if가 아니라 while이에요.`} : null});
      }
      st.push(i); top = null;
      snap(8, `${i}일째를 스택에 쌓습니다.`, {act:'swap', quiz: !askedPush && st.length >= 3 && pops.length === 0 ? (askedPush = true, {q:'기온이 계속 내려가면 스택은 어떻게 될까요?', opts:['계속 쌓인다','바로 비워진다'], ans:0, why:'더 따뜻한 날을 아직 못 만났으니 꺼낼 수 없습니다.'}) : null});
    }
    ci = null;
    t.forEach((_, i) => { if (ans[i] == null) ans[i] = 0; });
    out = ans.join(' ') + '\n';
    snap(9, `스택에 남은 날은 끝까지 더 따뜻한 날이 없어 0입니다. "${ans.join(' ')}"를 출력합니다.`, {done:true, act:'print', pick: st.length ? {ask:`반복이 끝났는데 스택에 ${st.join(', ')}일째가 남았어요. 이 날들의 답은?`, acts:['0','n - i','-1'], ans:'0', why:'끝까지 더 따뜻한 날이 없으면 0이에요. ans를 0으로 채워 두었으니 그대로 두면 돼요.'} : null});
    return S;
  }
},
{
  id:'report-sort', stage:'4. 정렬·탐색', title:'여러 기준 성적표', tags:['정렬','다중 기준'], time:'1초', mem:'128 MB', level:'도전',
  complexity:{time:'O(N log N)', space:'O(N)'},
  statement:'학생 N명의 이름과 점수가 주어진다. 점수가 높은 순서로 정렬하고, 점수가 같으면 이름의 사전 순(알파벳 순)으로 정렬해 출력하라.',
  input:'첫째 줄에 N이 주어진다. (1 ≤ N ≤ 8) 다음 N줄에 이름(영어 소문자 1~8글자)과 점수(0 이상 100 이하)가 주어진다. 이름은 서로 다르다.',
  output:'정렬한 순서대로 한 줄에 하나씩 이름과 점수를 출력한다.',
  ex:[['5\nmina 90\njun 85\nsora 90\ntae 70\nbin 85','mina 90\nsora 90\nbin 85\njun 85\ntae 70'],['3\nkim 50\nlee 80\npark 65','lee 80\npark 65\nkim 50'],['4\ndan 77\nami 77\ncho 77\neve 100','eve 100\nami 77\ncho 77\ndan 77']],
  hint:'파이썬은 key=lambda x: (-x[1], x[0])처럼 기준을 튜플로 준다. 점수에만 -를 붙여 내림차순으로 만들고, 이름은 그대로 오름차순이다. reverse=True를 쓰면 이름까지 거꾸로 정렬된다. 자바 해석기는 람다를 지원하지 않으므로 비교 조건을 직접 쓴 삽입 정렬로 정렬한다.',
  code:['n = int(input())','st = []','for _ in range(n):','    name, score = input().split()','    st.append((name, int(score)))','st.sort(key=lambda x: (-x[1], x[0]))','for name, score in st:','    print(name, score)'],
  view:{r:14, y:2.5},
  parse(t){
    const L = t.trim().split(/\n+/).map(l => l.trim());
    const n = Number(L[0]);
    if (!Number.isInteger(n) || n < 1 || n > 8) return 'N은 1 이상 8 이하로 입력하세요.';
    const R = L.slice(1, 1 + n).map(l => l.split(/\s+/));
    if (R.length !== n || !R.every(w => w.length === 2 && /^[a-z]{1,8}$/.test(w[0]) && Number.isInteger(+w[1]) && +w[1] >= 0 && +w[1] <= 100)) return `${n}줄에 "이름 점수"를 입력하세요. (점수 0~100)`;
    if (new Set(R.map(w => w[0])).size !== n) return '이름은 서로 달라야 합니다.';
    return {R:R.map(([nm, s], i) => ({nm, s:+s, i}))};
  },
  steps({R}){
    const S = [], n = R.length, X = k => (k - (n - 1) / 2) * 1.35;
    let arr = R.slice(), out = '', hot = [];
    const snap = (line, msg, extra = {}) => {
      const items = arr.map((r, k) => ({id:'p' + r.i, x:X(k), y:0, h:.3 + r.s * .04, w:1, bar:true, val:`${r.nm} ${r.s}`, color: hot.includes(r.i) ? C.b : C.base}));
      if (extra.layer) { const seen = new Set(); arr.forEach((r, k) => { if (!seen.has(r.s)) { seen.add(r.s); items.push({id:'l' + r.s, tag:`${r.s}점`, x:X(k), y:-.8}); } }); }
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus:null, act:extra.act || 'read'}, vars:{st:'[' + arr.map(r => `(${r.nm}, ${r.s})`).join(', ') + ']'}});
    };
    snap(4, `학생 ${n}명을 입력 순서대로 세웠습니다.`);
    const byScore = R.slice().sort((a, b) => b.s - a.s);
    const final = R.slice().sort((a, b) => b.s - a.s || (a.nm < b.nm ? -1 : 1));
    const ties = final.filter((r, k) => final.some((q, j) => j !== k && q.s === r.s));
    const top = final[0];
    arr = byScore;
    snap(5, '1단계: 첫째 기준인 점수(-x[1])로 높은 점수부터 줄 세웁니다.', {act:'swap', layer:true,
      pick:{ask:'정렬한 뒤 맨 앞에 설 학생을 눌러 보세요.', ids:R.map(r => 'p' + r.i), ans:'p' + top.i, names:id => R[+id.slice(1)].nm, why:`점수가 가장 높고${R.filter(r => r.s === top.s).length > 1 ? ', 같은 점수 중 이름이 사전 순으로 가장 앞인' : ''} ${top.nm}이에요.`,
        miss:id => { const r = R[+id.slice(1)]; return r.s === top.s ? '점수는 같아요. 이름의 사전 순을 봐요.' : '더 높은 점수가 있어요.'; }},
      quiz:{q:'key=(-score, name)에서 점수 앞의 -를 빼면 어떻게 될까요?', opts:['점수 높은 순','점수 낮은 순'], ans:1, why:'파이썬 정렬은 작은 것부터입니다. -를 붙이면 큰 점수가 작은 값이 되어 앞으로 옵니다.'}});
    hot = ties.map(r => r.i);
    arr = final;
    snap(5, ties.length ? `2단계: 같은 점수끼리는 둘째 기준인 이름의 사전 순으로 다시 줄 섭니다. (주황색)` : '같은 점수가 없어 이름 기준은 쓰이지 않았습니다.', {act:'swap', layer:true,
      pick: ties.length ? {ask:`점수가 같은 ${ties.filter(r => r.s === ties[0].s).map(r => r.nm).join(', ')}의 순서는?`, acts:[ties.filter(r => r.s === ties[0].s).map(r => r.nm).join(', '), ties.filter(r => r.s === ties[0].s).map(r => r.nm).reverse().join(', ')], ans:ties.filter(r => r.s === ties[0].s).map(r => r.nm).join(', '), why:'이름은 그대로(오름차순) 정렬해요. reverse=True를 쓰면 이름까지 거꾸로 돼요.'} : null,
      quiz: ties.length ? {q:'key=(x[1], x[0])에 reverse=True를 쓰면 같은 점수인 학생들은?', opts:['이름 사전 순','이름 사전 역순'], ans:1, why:'reverse는 튜플 전체를 거꾸로 하므로 이름도 역순이 됩니다. 그래서 점수에만 -를 붙입니다.'} : null});
    hot = [];
    out = final.map(r => `${r.nm} ${r.s}`).join('\n') + '\n';
    snap(7, '정렬한 순서대로 출력합니다.', {done:true, act:'print'});
    return S;
  }
},
{
  id:'pass-check', stage:'2. 기초 도구', title:'이 코드는 통과할까?', tags:['시간 복잡도'], time:'1초', mem:'128 MB', level:'도전',
  complexity:{time:'O(K)', space:'O(1)'},
  statement:'입력 크기 N과 코드 K개의 시간 복잡도가 주어진다. 복잡도는 N, NlogN, N^2, N^3 중 하나이다. 1초에 연산을 약 1억(100,000,000) 번 할 수 있다고 할 때, 각 코드의 연산 수(N, N × log₂N, N², N³)가 1억 이하이면 PASS, 넘으면 FAIL을 출력하라.',
  input:'첫째 줄에 N이 주어진다. (1 ≤ N ≤ 1,000,000) 둘째 줄에 K가 주어진다. (1 ≤ K ≤ 4) 다음 K줄에 복잡도가 하나씩 주어진다.',
  output:'코드마다 PASS 또는 FAIL을 한 줄에 하나씩 출력한다.',
  ex:[['100000\n3\nN\nNlogN\nN^2','PASS\nPASS\nFAIL'],['1000\n2\nN^2\nN^3','PASS\nFAIL'],['300\n1\nN^3','PASS']],
  hint:'N^2는 N × 2가 아니라 N × N이다. N = 100,000이면 N²은 100억이라 1억을 크게 넘는다. log₂N은 파이썬 math.log2(n), 자바 Math.log(n) / Math.log(2)로 구한다.',
  code:['import math','n = int(input())','k = int(input())','LIMIT = 100000000','for _ in range(k):','    c = input()',"    if c == 'N':",'        ops = n',"    elif c == 'NlogN':",'        ops = n * math.log2(n)',"    elif c == 'N^2':",'        ops = n * n','    else:','        ops = n * n * n',"    print('PASS' if ops <= LIMIT else 'FAIL')"],
  view:{r:13, y:2.5},
  parse(t){
    const L = t.trim().split(/\n+/).map(l => l.trim());
    const n = Number(L[0]), k = Number(L[1]);
    if (!Number.isInteger(n) || n < 1 || n > 1e6) return 'N은 1 이상 1,000,000 이하로 입력하세요.';
    if (!Number.isInteger(k) || k < 1 || k > 4) return 'K는 1 이상 4 이하로 입력하세요.';
    const cs = L.slice(2, 2 + k);
    if (cs.length !== k || !cs.every(c => ['N','NlogN','N^2','N^3'].includes(c))) return `복잡도 ${k}개를 N, NlogN, N^2, N^3 중에서 한 줄에 하나씩 입력하세요.`;
    return {n, cs};
  },
  steps({n, cs}){
    const S = [], LIM = 1e8, k = cs.length, X = i => (i - (k - 1) / 2) * 2;
    const OPS = c => c === 'N' ? n : c === 'NlogN' ? n * Math.log2(n) : c === 'N^2' ? n * n : n * n * n;
    const H = v => .3 + Math.min(6.2, Math.log10(v + 1) * .6), LY = H(LIM);
    const fmt = v => v >= 1e4 ? `약 10^${Math.log10(v).toFixed(1).replace(/\.0$/, '')}` : String(Math.round(v));
    const done = []; let ci = null, out = '';
    const snap = (line, msg, extra = {}) => {
      const items = cs.map((c, i) => ({id:'c' + i, x:X(i), y:0, h: done.includes(i) || i === ci ? H(OPS(c)) : .3, w:1, bar:true, val: done.includes(i) || i === ci ? `${c}: ${fmt(OPS(c))}` : c, color: done.includes(i) ? (OPS(c) <= LIM ? C.done : '#e5484d') : i === ci ? C.cmp : C.base}));
      items.push({id:'line', free:true, notile:true, x:0, y:LY - .1, z:0, sx:Math.max(4, k * 2 + 1.5), sy:.06, sz:1.4, color:'#e5484d'});
      items.push({id:'ll', free:true, tag:'1초 선 (1억)', x:X(k - 1) + 1.9, y:LY + .2, z:0});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus: ci != null ? X(ci) : null, act:extra.act || 'read'}, vars:{n, c: ci != null ? cs[ci] : '–', ops: ci != null ? fmt(OPS(cs[ci])) : '–', LIMIT:'100000000'}});
    };
    snap(3, `N = ${n.toLocaleString()}. 빨간 판이 1초에 할 수 있는 연산 1억 번입니다. 막대 높이는 연산 수(로그 눈금)입니다.`);
    cs.forEach((c, i) => {
      ci = i; const ops = OPS(c), ok = ops <= LIM;
      const line = c === 'N' ? 7 : c === 'NlogN' ? 9 : c === 'N^2' ? 11 : 13;
      const quiz = c === 'N^2' && !S.some(s => s.quiz && s.quiz.sq) ? {sq:true, q:`N = ${n.toLocaleString()}이면 N^2은 대략 몇 번일까요?`, opts:[fmt(n * 2), fmt(n * n), fmt(n)].filter((x, j, A) => A.indexOf(x) === j), ans:1, why:`N^2은 N × N = ${fmt(n * n)}번입니다. N × 2가 아닙니다.`} : null;
      if (quiz) { quiz.ans = quiz.opts.indexOf(fmt(n * n)); }
      snap(line, `${c}: 연산 ${fmt(ops)}번.`, {quiz, act:'swap', pick:{ask:`N = ${n.toLocaleString()}, 복잡도 ${c}. 연산은 대략 몇 번일까요?`, acts:[...new Set([fmt(n), fmt(n * Math.log2(Math.max(n, 2))), fmt(n * n), fmt(n * n * n)])], ans:fmt(ops), why:`${c === 'N' ? 'N' : c === 'NlogN' ? `N × log₂N ≈ ${n.toLocaleString()} × ${Math.log2(n).toFixed(1)}` : c === 'N^2' ? 'N × N' : 'N × N × N'} = ${fmt(ops)}번이에요.`}});
      done.push(i); out += (ok ? 'PASS' : 'FAIL') + '\n';
      snap(14, ok ? `1억 이하라서 PASS.` : `1억을 넘어서 FAIL.`, {act:'print', pick:{ask:`연산 ${fmt(ops)}번. 1초(1억 번) 안에 끝날까요?`, acts:['PASS','FAIL'], ans: ok ? 'PASS' : 'FAIL', why: ok ? '1억 이하예요.' : '1억을 넘어요.'}});
    });
    ci = null;
    snap(14, '모든 코드를 판정했습니다.', {done:true});
    return S;
  }
},
{
  id:'seat-rotate', stage:'2. 기초 도구', title:'교실 좌석 돌리기', tags:['2차원 배열','회전'], time:'1초', mem:'128 MB', level:'도전',
  legend:{'#f08a24':'지금 옮기는 줄', '#7fb8ff':'원래 첫째 줄', '#3b4c5c':'빈 자리'},
  complexity:{time:'O(N²)', space:'O(N²)'},
  statement:'N×N 교실 좌석표에 학생 번호가 적혀 있다. 좌석표를 시계 방향으로 90도 돌린 결과를 출력하라.',
  input:'첫째 줄에 N이 주어진다. (1 ≤ N ≤ 4) 다음 N줄에 좌석표가 한 줄씩 주어진다. 번호는 1 이상 99 이하이다.',
  output:'돌린 좌석표를 N줄에 걸쳐 출력한다.',
  ex:[['3\n1 2 3\n4 5 6\n7 8 9','7 4 1\n8 5 2\n9 6 3'],['2\n1 2\n3 4','3 1\n4 2'],['1\n7','7']],
  hint:'시계 방향으로 돌리면 r행은 오른쪽에서 r번째 열이 된다. 맨 위 행은 맨 오른쪽 열로 간다. 그래서 a[r][c]는 b[c][n - 1 - r]로 간다. b[c][r]로 옮기면 대각선을 기준으로 뒤집기만 한다(전치).',
  code:['n = int(input())','a = [list(map(int, input().split())) for _ in range(n)]','b = [[0] * n for _ in range(n)]','for r in range(n):','    for c in range(n):','        b[c][n - 1 - r] = a[r][c]','for row in b:','    print(*row)'],
  view:{r:13, y:1.5},
  parse(t){
    const L = t.trim().split(/\n+/).map(l => l.trim());
    const n = Number(L[0]);
    if (!Number.isInteger(n) || n < 1 || n > 4) return 'N은 1 이상 4 이하로 입력하세요.';
    const a = L.slice(1, 1 + n).map(l => l.split(/\s+/).map(Number));
    if (a.length !== n || !a.every(r => r.length === n && r.every(x => Number.isInteger(x) && x >= 1 && x <= 99))) return `${n}줄에 1~99 번호를 ${n}개씩 입력하세요.`;
    return {n, a};
  },
  steps({n, a}){
    const S = [], AX = c => -1.1 * n + c * 1.1 - .2, BX = c => .9 + c * 1.1, Z = r => (r - (n - 1) / 2) * 1.1;
    const pos = a.map(row => row.map(() => null));
    let cr = null, out = '';
    const snap = (line, msg, extra = {}) => {
      const items = [];
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        items.push({id:`ta${r}_${c}`, free:true, notile:true, x:AX(c), y:.5, z:Z(r), sx:.95, sy:.18, sz:.95, color:'#3b4c5c'});
        items.push({id:`tb${r}_${c}`, free:true, notile:true, x:BX(c), y:.5, z:Z(r), sx:.95, sy:.18, sz:.95, color:'#3b4c5c'});
        const p = pos[r][c], x = p ? BX(p[1]) : AX(c), z = p ? Z(p[0]) : Z(r);
        items.push({id:`s${r}_${c}`, free:true, notile:true, x, y:.7, z, sx:.8, sy:.45, sz:.8, color: r === cr ? C.b : r === 0 ? '#7fb8ff' : '#fff7e6'});
        items.push({id:`n${r}_${c}`, free:true, tag:String(a[r][c]), x, y:1.35, z});
      }
      items.push({id:'la', free:true, tag:'원래 a', x:AX((n - 1) / 2), y:2.3, z:Z(0) - 1});
      items.push({id:'lb', free:true, tag:'돌린 b', x:BX((n - 1) / 2), y:2.3, z:Z(0) - 1});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus:null, act:extra.act || 'read'}, vars:{n, r: cr ?? '–', b:'[' + pos.length + '×' + n + ']'}});
    };
    snap(2, '왼쪽이 원래 좌석표 a, 오른쪽이 돌린 좌석표 b입니다. 맨 위 행(파란색)이 어디로 가는지 보세요.',
      {quiz: n > 1 ? {q:'시계 방향으로 90도 돌리면 맨 위 행은 어디로 갈까요?', opts:['맨 왼쪽 열','맨 오른쪽 열','맨 아래 행'], ans:1, why:'종이를 시계 방향으로 돌리면 위쪽 변이 오른쪽 변이 됩니다.'} : null});
    for (let r = 0; r < n; r++) {
      cr = r;
      for (let c = 0; c < n; c++) pos[r][c] = [c, n - 1 - r];
      snap(5, `${r}행 ${a[r].join(' ')}을 b의 ${n - 1 - r}열(오른쪽에서 ${r + 1}번째 열)에 위에서부터 놓았습니다.`, {act:'swap',
        pick: r < 2 && n > 1 ? {ask:`a의 ${r}행 (${a[r].join(' ')})은 b의 몇 번 열로 갈까요?`, acts:[...Array(n).keys()].map(c => `${c}열`), ans:`${n - 1 - r}열`, why:`r행은 n - 1 - r = ${n - 1 - r}열로 가요. 그래서 b[c][n - 1 - r] = a[r][c]예요.`} : null});
    }
    cr = null;
    const b = Array.from({length:n}, (_, i) => Array.from({length:n}, (_, j) => a[n - 1 - j][i]));
    out = b.map(r => r.join(' ')).join('\n') + '\n';
    snap(7, '돌린 좌석표 b를 한 줄씩 출력합니다.', {done:true, act:'print', pick: n > 1 ? {ask:'돌린 좌석표의 첫 줄은?', acts:[...new Set([b[0].join(' '), a.map(r => r[0]).join(' '), a[0].slice().reverse().join(' ')])], ans:b[0].join(' '), why:'원래 맨 왼쪽 열을 아래에서 위로 읽은 것이 첫 줄이 돼요.'} : null});
    return S;
  }
},
{
  id:'block-drop', stage:'2. 기초 도구', title:'블록 떨어뜨리기', tags:['구현','시뮬레이션','2차원 배열'], time:'1초', mem:'128 MB', level:'도전',
  legend:{'#f08a24':'지금 떨어지는 블록', '#cfe0ff':'떨어뜨릴 열', '#7fb8ff':'그 열에 쌓인 블록', '#b79cff':'다른 열의 블록', '#3b4c5c':'열 바닥'},
  complexity:{time:'O(RC)', space:'O(RC)'},
  statement:'R행 C열 격자에 블록(#)과 빈칸(.)이 있다. 중력이 작용해 모든 블록이 아래로 떨어져, 열마다 블록이 바닥부터 빈틈없이 쌓인다. 떨어진 뒤의 격자를 출력하라.',
  input:'첫째 줄에 R과 C가 주어진다. (1 ≤ R, C ≤ 5) 다음 R줄에 #과 .으로 된 길이 C의 문자열이 주어진다.',
  output:'블록이 떨어진 뒤의 격자를 R줄에 출력한다.',
  ex:[['4 4\n#..#\n.#..\n#...\n..#.','....\n....\n#...\n####'],['3 2\n#.\n.#\n#.','..\n#.\n##'],['2 3\n...\n###','...\n###']],
  hint:'열마다 바닥(아래)부터 위로 올라가며 블록을 찾는다. 블록을 만나면 "다음에 채울 빈자리(empty)"로 옮기고 empty를 한 칸 올린다. 위에서부터 처리하면 아직 안 본 아래 블록 자리에 덮어써서 블록이 사라질 수 있다.',
  code:['r, c = map(int, input().split())','g = [list(input()) for _ in range(r)]','for col in range(c):','    empty = r - 1','    for row in range(r - 1, -1, -1):',"        if g[row][col] == '#':","            g[row][col] = '.'","            g[empty][col] = '#'",'            empty -= 1','for line in g:',"    print(''.join(line))"],
  view:{r:13, y:2},
  parse(t){
    const L = t.trim().split(/\n+/).map(l => l.trim());
    const [R, Cc] = (L[0] || '').split(/\s+/).map(Number);
    if (!Number.isInteger(R) || R < 1 || R > 5 || !Number.isInteger(Cc) || Cc < 1 || Cc > 5) return 'R과 C는 1 이상 5 이하로 입력하세요.';
    const g = L.slice(1, 1 + R);
    if (g.length !== R || !g.every(l => l.length === Cc && /^[#.]+$/.test(l))) return `${R}줄에 #과 .으로 된 길이 ${Cc}의 문자열을 입력하세요.`;
    return {R, Cc, g};
  },
  steps({R, Cc, g}){
    const S = [], X = c => (c - (Cc - 1) / 2) * 1.05, Y = r => .5 + (R - 1 - r) * 1.0;
    const B = []; let uid = 0;
    g.forEach((l, r) => [...l].forEach((ch, c) => { if (ch === '#') B.push({id:'b' + (uid++), r, c}); }));
    let cc = null, empty = null, cur = null, out = '';
    const snap = (line, msg, extra = {}) => {
      const items = [];
      for (let c = 0; c < Cc; c++) items.push({id:'col' + c, free:true, notile:true, x:X(c), y:.08, z:0, sx:1, sy:.1, sz:1, color: c === cc ? '#cfe0ff' : '#3b4c5c'});
      B.forEach(b => items.push({id:b.id, free:true, notile:true, x:X(b.c), y:Y(b.r), z:0, sx:.92, sy:.92, sz:.92, color: b === cur ? C.b : b.c === cc ? '#7fb8ff' : '#b79cff'}));
      if (cc != null && empty != null && empty >= 0) items.push({id:'emp', free:true, tag:'empty', x:X(cc) + .9, y:Y(empty), z:.6});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus: cc != null ? X(cc) : null, act:extra.act || 'read'}, vars:{col: cc ?? '–', row: extra.row ?? '–', empty: empty ?? '–'}});
    };
    snap(1, `${R}×${Cc} 격자입니다. 보라색이 블록입니다. 열마다 블록을 바닥으로 떨어뜨립니다.`, {quiz:{q:'한 열에서 블록을 옮길 때 어느 쪽부터 살펴야 할까요?', opts:['위에서 아래로','아래에서 위로'], ans:1, why:'아래부터 보면 블록을 옮길 빈자리(empty)가 언제나 이미 살펴본 칸이라 덮어쓸 걱정이 없습니다.'}});
    for (let c = 0; c < Cc; c++) {
      cc = c; empty = R - 1;
      const col = B.filter(b => b.c === c).sort((p, q) => q.r - p.r);
      if (!col.length) continue;
      snap(3, `${c}열. 다음에 채울 빈자리 empty는 맨 아래 ${R - 1}행입니다.`);
      for (const b of col) {
        cur = b; const from = b.r;
        const pk = col.indexOf(b) < 2 && S.filter(s => s.pick).length < 5 ? {ask:`${c}열 ${from}행의 블록을 떨어뜨려요. 이 블록이 갈 행은?`, acts:[...Array(R).keys()].map(r => `${r}행`), ans:`${empty}행`, why:`아래부터 채우는 중이라 지금 빈자리 empty = ${empty}행으로 가요.`} : null;
        b.r = empty;
        snap(7, from === empty ? `${from}행 블록은 이미 빈자리 ${empty}행에 있습니다. 그대로 둡니다.` : `${from}행 블록을 ${empty}행으로 떨어뜨렸습니다.`, {row:from, act:'swap', pick:pk});
        empty--; cur = null;
        snap(8, `empty를 한 칸 올려 ${empty}행.`, {row:from});
      }
    }
    cc = null; empty = null;
    const G = Array.from({length:R}, () => Array(Cc).fill('.')); B.forEach(b => { G[b.r][b.c] = '#'; });
    out = G.map(r => r.join('')).join('\n') + '\n';
    snap(10, '모든 열을 처리했습니다. 격자를 출력합니다.', {done:true, act:'print'});
    return S;
  }
}
);
Object.assign(STARTER, {
"attendance":"n = int(input())\nseen = set()\ndup = []\nfor _ in range(n):\n    name = input()\n    if name in seen:\n        # 세 번 적힌 이름은 어떻게 될까요?\n        dup.append(name)\n    else:\n        seen.add(name)\nif dup:\n    for name in dup:\n        print(name)\nelse:\n    print('NONE')\n",
"fruit-stock":"n = int(input())\nstock = {}\nfor _ in range(n):\n    kind, fruit, cnt = input().split()\n    cnt = int(cnt)\n    if kind == 'in':\n        # 처음 들어온 과일이면 stock[fruit]가 아직 없어요. 괜찮을까요?\n        stock[fruit] += cnt\n    else:\n        stock[fruit] -= cnt\nfor fruit in sorted(stock):\n    print(fruit, stock[fruit])\n",
"anagram":"n = int(input())\ngroups = {}\nfor _ in range(n):\n    w = input()\n    # 글자 수가 같으면 같은 묶음일까요?\n    key = len(w)\n    if key not in groups:\n        groups[key] = []\n    groups[key].append(w)\nfor g in groups.values():\n    print(*g)\n",
"warmer-day":"n = int(input())\nt = list(map(int, input().split()))\nans = [0] * n\nstack = []\nfor i in range(n):\n    # 오늘보다 추운 날이 스택에 여러 개 있으면?\n    if stack and t[stack[-1]] < t[i]:\n        j = stack.pop()\n        ans[j] = i - j\n    stack.append(i)\nprint(*ans)\n",
"report-sort":"n = int(input())\nst = []\nfor _ in range(n):\n    name, score = input().split()\n    st.append((name, int(score)))\n# 점수 내림차순은 맞아요. 점수가 같은 학생의 이름 순서는?\nst.sort(key=lambda x: (x[1], x[0]), reverse=True)\nfor name, score in st:\n    print(name, score)\n",
"pass-check":"import math\nn = int(input())\nk = int(input())\nLIMIT = 100000000\nfor _ in range(k):\n    c = input()\n    if c == 'N':\n        ops = n\n    elif c == 'NlogN':\n        ops = n * math.log2(n)\n    elif c == 'N^2':\n        # N^2는 N의 제곱이에요. 지금 식이 맞을까요?\n        ops = n * 2\n    else:\n        ops = n * n * n\n    print('PASS' if ops <= LIMIT else 'FAIL')\n",
"seat-rotate":"n = int(input())\na = [list(map(int, input().split())) for _ in range(n)]\nb = [[0] * n for _ in range(n)]\nfor r in range(n):\n    for c in range(n):\n        # 행과 열만 바꾸면 90도 회전일까요?\n        b[c][r] = a[r][c]\nfor row in b:\n    print(*row)\n",
"block-drop":"r, c = map(int, input().split())\ng = [list(input()) for _ in range(r)]\nfor col in range(c):\n    empty = r - 1\n    # 위에서부터 내려가며 블록을 옮겨요. 괜찮을까요?\n    for row in range(r):\n        if g[row][col] == '#':\n            g[row][col] = '.'\n            g[empty][col] = '#'\n            empty -= 1\nfor line in g:\n    print(''.join(line))\n",
});
Object.assign(JSTARTER, {
"attendance":"import java.util.ArrayList;\nimport java.util.HashSet;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        HashSet<String> seen = new HashSet<>();\n        ArrayList<String> dup = new ArrayList<>();\n        for (int i = 0; i < n; i++) {\n            String name = sc.next();\n            if (seen.contains(name)) {\n                // 세 번 적힌 이름은 어떻게 될까요?\n                dup.add(name);\n            } else {\n                seen.add(name);\n            }\n        }\n        if (dup.isEmpty()) {\n            System.out.println(\"NONE\");\n        } else {\n            for (String name : dup) System.out.println(name);\n        }\n    }\n}\n",
"fruit-stock":"import java.util.Scanner;\nimport java.util.TreeMap;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        TreeMap<String, Integer> stock = new TreeMap<>();\n        for (int i = 0; i < n; i++) {\n            String kind = sc.next();\n            String fruit = sc.next();\n            int cnt = sc.nextInt();\n            if (kind.equals(\"in\")) {\n                // 처음 들어온 과일이면 stock.get(fruit)는 무엇일까요?\n                stock.put(fruit, stock.get(fruit) + cnt);\n            } else {\n                stock.put(fruit, stock.get(fruit) - cnt);\n            }\n        }\n        for (String fruit : stock.keySet()) {\n            System.out.println(fruit + \" \" + stock.get(fruit));\n        }\n    }\n}\n",
"anagram":"import java.util.ArrayList;\nimport java.util.LinkedHashMap;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        LinkedHashMap<String, ArrayList<String>> groups = new LinkedHashMap<>();\n        for (int i = 0; i < n; i++) {\n            String w = sc.next();\n            // 글자 수가 같으면 같은 묶음일까요?\n            String key = \"\" + w.length();\n            if (!groups.containsKey(key)) {\n                groups.put(key, new ArrayList<>());\n            }\n            groups.get(key).add(w);\n        }\n        for (ArrayList<String> g : groups.values()) {\n            System.out.println(String.join(\" \", g));\n        }\n    }\n}\n",
"warmer-day":"import java.util.ArrayDeque;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] t = new int[n];\n        for (int i = 0; i < n; i++) t[i] = sc.nextInt();\n        int[] ans = new int[n];\n        ArrayDeque<Integer> stack = new ArrayDeque<>();\n        for (int i = 0; i < n; i++) {\n            // 오늘보다 추운 날이 스택에 여러 개 있으면?\n            if (!stack.isEmpty() && t[stack.peek()] < t[i]) {\n                int j = stack.pop();\n                ans[j] = i - j;\n            }\n            stack.push(i);\n        }\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i++) sb.append(ans[i]).append(i < n - 1 ? \" \" : \"\");\n        System.out.println(sb);\n    }\n}\n",
"report-sort":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        String[] name = new String[n];\n        int[] score = new int[n];\n        for (int i = 0; i < n; i++) {\n            name[i] = sc.next();\n            score[i] = sc.nextInt();\n        }\n        for (int i = 1; i < n; i++) {\n            String kn = name[i];\n            int ks = score[i];\n            int j = i - 1;\n            // 점수 내림차순은 맞아요. 점수가 같은 학생의 이름 순서는?\n            while (j >= 0 && (score[j] < ks || (score[j] == ks && name[j].compareTo(kn) < 0))) {\n                name[j + 1] = name[j];\n                score[j + 1] = score[j];\n                j--;\n            }\n            name[j + 1] = kn;\n            score[j + 1] = ks;\n        }\n        for (int i = 0; i < n; i++) System.out.println(name[i] + \" \" + score[i]);\n    }\n}\n",
"pass-check":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long n = sc.nextLong();\n        int k = sc.nextInt();\n        double limit = 100000000;\n        for (int i = 0; i < k; i++) {\n            String c = sc.next();\n            double ops;\n            if (c.equals(\"N\")) ops = n;\n            else if (c.equals(\"NlogN\")) ops = n * (Math.log(n) / Math.log(2));\n            // N^2는 N의 제곱이에요. 지금 식이 맞을까요?\n            else if (c.equals(\"N^2\")) ops = n * 2;\n            else ops = (double) n * n * n;\n            System.out.println(ops <= limit ? \"PASS\" : \"FAIL\");\n        }\n    }\n}\n",
"seat-rotate":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[][] a = new int[n][n];\n        for (int r = 0; r < n; r++)\n            for (int c = 0; c < n; c++) a[r][c] = sc.nextInt();\n        int[][] b = new int[n][n];\n        for (int r = 0; r < n; r++) {\n            for (int c = 0; c < n; c++) {\n                // 행과 열만 바꾸면 90도 회전일까요?\n                b[c][r] = a[r][c];\n            }\n        }\n        for (int r = 0; r < n; r++) {\n            StringBuilder sb = new StringBuilder();\n            for (int c = 0; c < n; c++) sb.append(b[r][c]).append(c < n - 1 ? \" \" : \"\");\n            System.out.println(sb);\n        }\n    }\n}\n",
"block-drop":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int r = sc.nextInt();\n        int c = sc.nextInt();\n        char[][] g = new char[r][];\n        for (int i = 0; i < r; i++) g[i] = sc.next().toCharArray();\n        for (int col = 0; col < c; col++) {\n            int empty = r - 1;\n            // 위에서부터 내려가며 블록을 옮겨요. 괜찮을까요?\n            for (int row = 0; row < r; row++) {\n                if (g[row][col] == '#') {\n                    g[row][col] = '.';\n                    g[empty][col] = '#';\n                    empty--;\n                }\n            }\n        }\n        for (int i = 0; i < r; i++) System.out.println(new String(g[i]));\n    }\n}\n",
});
Object.assign(JSOL, {
"attendance":"import java.util.ArrayList;\nimport java.util.HashSet;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        HashSet<String> seen = new HashSet<>();\n        ArrayList<String> dup = new ArrayList<>();\n        for (int i = 0; i < n; i++) {\n            String name = sc.next();\n            if (seen.contains(name)) {\n                if (!dup.contains(name)) dup.add(name);\n            } else {\n                seen.add(name);\n            }\n        }\n        if (dup.isEmpty()) {\n            System.out.println(\"NONE\");\n        } else {\n            for (String name : dup) System.out.println(name);\n        }\n    }\n}\n",
"fruit-stock":"import java.util.Scanner;\nimport java.util.TreeMap;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        TreeMap<String, Integer> stock = new TreeMap<>();\n        for (int i = 0; i < n; i++) {\n            String kind = sc.next();\n            String fruit = sc.next();\n            int cnt = sc.nextInt();\n            if (kind.equals(\"in\")) {\n                stock.put(fruit, stock.getOrDefault(fruit, 0) + cnt);\n            } else {\n                stock.put(fruit, stock.get(fruit) - cnt);\n            }\n        }\n        for (String fruit : stock.keySet()) {\n            System.out.println(fruit + \" \" + stock.get(fruit));\n        }\n    }\n}\n",
"anagram":"import java.util.ArrayList;\nimport java.util.Arrays;\nimport java.util.LinkedHashMap;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        LinkedHashMap<String, ArrayList<String>> groups = new LinkedHashMap<>();\n        for (int i = 0; i < n; i++) {\n            String w = sc.next();\n            char[] cs = w.toCharArray();\n            Arrays.sort(cs);\n            String key = new String(cs);\n            if (!groups.containsKey(key)) {\n                groups.put(key, new ArrayList<>());\n            }\n            groups.get(key).add(w);\n        }\n        for (ArrayList<String> g : groups.values()) {\n            System.out.println(String.join(\" \", g));\n        }\n    }\n}\n",
"warmer-day":"import java.util.ArrayDeque;\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] t = new int[n];\n        for (int i = 0; i < n; i++) t[i] = sc.nextInt();\n        int[] ans = new int[n];\n        ArrayDeque<Integer> stack = new ArrayDeque<>();\n        for (int i = 0; i < n; i++) {\n            while (!stack.isEmpty() && t[stack.peek()] < t[i]) {\n                int j = stack.pop();\n                ans[j] = i - j;\n            }\n            stack.push(i);\n        }\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i++) sb.append(ans[i]).append(i < n - 1 ? \" \" : \"\");\n        System.out.println(sb);\n    }\n}\n",
"report-sort":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        String[] name = new String[n];\n        int[] score = new int[n];\n        for (int i = 0; i < n; i++) {\n            name[i] = sc.next();\n            score[i] = sc.nextInt();\n        }\n        for (int i = 1; i < n; i++) {\n            String kn = name[i];\n            int ks = score[i];\n            int j = i - 1;\n            while (j >= 0 && (score[j] < ks || (score[j] == ks && name[j].compareTo(kn) > 0))) {\n                name[j + 1] = name[j];\n                score[j + 1] = score[j];\n                j--;\n            }\n            name[j + 1] = kn;\n            score[j + 1] = ks;\n        }\n        for (int i = 0; i < n; i++) System.out.println(name[i] + \" \" + score[i]);\n    }\n}\n",
"pass-check":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long n = sc.nextLong();\n        int k = sc.nextInt();\n        double limit = 100000000;\n        for (int i = 0; i < k; i++) {\n            String c = sc.next();\n            double ops;\n            if (c.equals(\"N\")) ops = n;\n            else if (c.equals(\"NlogN\")) ops = n * (Math.log(n) / Math.log(2));\n            else if (c.equals(\"N^2\")) ops = (double) n * n;\n            else ops = (double) n * n * n;\n            System.out.println(ops <= limit ? \"PASS\" : \"FAIL\");\n        }\n    }\n}\n",
"seat-rotate":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[][] a = new int[n][n];\n        for (int r = 0; r < n; r++)\n            for (int c = 0; c < n; c++) a[r][c] = sc.nextInt();\n        int[][] b = new int[n][n];\n        for (int r = 0; r < n; r++) {\n            for (int c = 0; c < n; c++) {\n                b[c][n - 1 - r] = a[r][c];\n            }\n        }\n        for (int r = 0; r < n; r++) {\n            StringBuilder sb = new StringBuilder();\n            for (int c = 0; c < n; c++) sb.append(b[r][c]).append(c < n - 1 ? \" \" : \"\");\n            System.out.println(sb);\n        }\n    }\n}\n",
"block-drop":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int r = sc.nextInt();\n        int c = sc.nextInt();\n        char[][] g = new char[r][];\n        for (int i = 0; i < r; i++) g[i] = sc.next().toCharArray();\n        for (int col = 0; col < c; col++) {\n            int empty = r - 1;\n            for (int row = r - 1; row >= 0; row--) {\n                if (g[row][col] == '#') {\n                    g[row][col] = '.';\n                    g[empty][col] = '#';\n                    empty--;\n                }\n            }\n        }\n        for (int i = 0; i < r; i++) System.out.println(new String(g[i]));\n    }\n}\n",
});
HG_ORDER = ["add-two", "apple-split", "receipt", "even-odd-light", "piggy-bank", "block-pyramid", "handshake", "sum-race", "pass-check", "tallest", "reverse-train", "seat-rotate", "palindrome", "caesar", "compress", "robot-cmd", "snail", "block-drop", "plate-stack", "bracket", "warmer-day", "ride-queue", "circle-out", "sushi-rail", "hot-potato", "attendance", "fruit-stock", "anagram", "bubble-sort", "insertion-cards", "report-sort", "updown", "locker-search", "lamp-radius", "two-boxes", "visit-window", "shortest-sum", "rain-sum", "fast-queries", "farm-sum", "matryoshka", "hanoi", "folder-size", "outfit", "lock-code", "queens", "coin-change", "booth-select", "biggest-number", "maze-bfs", "island-count", "fire-maze", "button-bfs", "er-heap", "org-depth", "running-median", "subway-dijkstra", "delivery-town", "wall-break", "friend-groups", "same-group", "bridge-cost", "stairs", "grid-paths", "snack-bag", "park-day", "truck-capacity", "power-restore"];
P.sort((a, b) => a.stage.localeCompare(b.stage) || ((HG_ORDER.indexOf(a.id) + 1 || 999) - (HG_ORDER.indexOf(b.id) + 1 || 999)));

/* ---- 커리큘럼 b4 풀이 생각하기 데이터 ---- */
var THINK_C = {
'attendance':{
  goal:'이름이 적힌 순서대로 보면서 두 번 이상 나온 이름을 찾는 문제예요. "이미 본 이름인가?"를 빨리 확인하는 게 핵심이에요.',
  ask:[{q:'"이미 본 이름인가?"를 가장 빠르게 확인하는 방법은?', opts:[
    {t:'지금까지 본 이름을 집합(set)에 넣어 두고 찾는다', ok:true, why:'집합은 해시로 한 번에 찾아서 이름이 많아도 빨라요.'},
    {t:'리스트에 넣고 처음부터 하나씩 비교한다', ok:false, why:'이름이 많아지면 비교 횟수가 N²처럼 늘어 느려져요.'},
    {t:'이름을 정렬해 둔다', ok:false, why:'정렬하면 입력 순서가 깨져서 "두 번째로 적힌 순서"를 알 수 없어요.'}]}],
  hand:'이름을 하나씩 읽고 중복인지 맞혀 보세요. 세 번 나온 이름이 두 번 출력되지 않게 해요.',
  hints:['seen = set()에서 시작해요.','이름이 seen에 있으면 중복이고, 없으면 seen에 넣어요.','중복 이름은 dup 리스트에 한 번만 넣고, 비었으면 NONE을 출력해요.']},
'fruit-stock':{
  goal:'입고·판매 기록으로 과일별 남은 개수를 세어 이름 순으로 출력하는 문제예요.',
  ask:[{q:'처음 들어온 과일에 stock[fruit] += 5를 하면?', opts:[
    {t:'5가 된다', ok:false, why:'없는 키는 읽을 수 없어서 += 도 먼저 값을 읽다가 실패해요.'},
    {t:'KeyError가 난다', ok:true, why:'그래서 stock.get(fruit, 0) + cnt처럼 "없으면 0"으로 계산해요.'},
    {t:'0이 된다', ok:false, why:'자동으로 0이 만들어지지 않아요.'}]}],
  hand:'기록마다 그 과일의 남은 개수가 몇 개가 되는지 맞혀 보세요.',
  hints:['딕셔너리 stock에 과일 이름 → 개수를 담아요.','in이면 stock.get(fruit, 0) + cnt, out이면 stock[fruit] -= cnt.','sorted(stock)으로 이름 순서대로 출력해요. 자바는 TreeMap이 알아서 정렬해 줘요.']},
'anagram':{
  goal:'글자 구성이 같은 단어끼리 묶는 문제예요. 같은 묶음인지 알려 주는 "열쇠"를 정하는 게 핵심이에요.',
  ask:[{q:'"listen"과 "silent"가 같은 묶음인지 알려 주는 열쇠는?', opts:[
    {t:'글자 수', ok:false, why:'"stone"과 "apple"도 글자 수가 같지만 다른 묶음이에요.'},
    {t:'글자를 정렬한 문자열', ok:true, why:'두 단어 모두 "eilnst"가 돼요. 철자 순서만 다르면 정렬하면 같아져요.'},
    {t:'첫 글자', ok:false, why:'"listen"과 "lemon"의 첫 글자는 같지만 다른 묶음이에요.'}]},
   {q:'열쇠별로 단어 목록을 모아 두려면?', opts:[
    {t:'리스트 하나', ok:false, why:'열쇠마다 따로 모아야 해서 열쇠를 찾는 길이 필요해요.'},
    {t:'딕셔너리(열쇠 → 단어 리스트)', ok:true, why:'열쇠로 묶음을 바로 찾고 단어를 추가할 수 있어요.'},
    {t:'집합', ok:false, why:'집합은 열쇠만 기억하고 단어 목록은 담지 못해요.'}]}],
  hand:'단어마다 정렬한 열쇠를 맞히고, 어느 묶음에 넣을지 골라요.',
  hints:['key = \'\'.join(sorted(w))로 열쇠를 만들어요.','groups가 딕셔너리면 열쇠가 없을 때 빈 리스트를 만들어 둬요.','groups.values()를 순서대로 출력해요. 파이썬 딕셔너리는 넣은 순서를 지켜요.']},
'warmer-day':{
  goal:'날마다 더 따뜻한 날까지 며칠 기다리는지 구하는 문제예요. 뒤를 매번 다 보지 않고 스택으로 풀어요.',
  ask:[{q:'스택에 쌓아 두는 것은?', opts:[
    {t:'아직 더 따뜻한 날을 못 만난 날의 번호', ok:true, why:'오늘이 그 날보다 따뜻하면 그 날의 답이 정해져서 꺼내요.'},
    {t:'기온이 가장 높은 날', ok:false, why:'최댓값 하나가 아니라 아직 기다리는 여러 날이 필요해요.'},
    {t:'이미 답을 구한 날', ok:false, why:'답을 구한 날은 더 볼 필요가 없어요.'}]},
   {q:'오늘 기온이 스택 맨 위 날보다 높을 때 몇 번 꺼낼까요?', opts:[
    {t:'한 번만', ok:false, why:'그 아래에도 오늘보다 추운 날이 있을 수 있어요.'},
    {t:'맨 위가 오늘보다 따뜻해질 때까지 계속', ok:true, why:'while로 꺼내면 오늘이 답인 날을 모두 처리해요.'},
    {t:'스택 전부', ok:false, why:'오늘보다 따뜻한 날은 계속 기다려야 해요.'}]}],
  hand:'날마다 맨 위를 꺼낼지 쌓을지 골라요. 꺼낸 뒤에도 또 비교해야 하는지 생각해요.',
  hints:['stack에는 날 번호를 넣고, ans는 0으로 채워 둬요.','while stack and t[stack[-1]] < t[i]: 꺼내서 ans[j] = i - j.','반복이 끝나도 스택에 남은 날은 0 그대로예요.']},
'report-sort':{
  goal:'점수 높은 순으로, 같으면 이름 사전 순으로 정렬하는 문제예요. 기준이 두 개일 때 정렬 키를 만드는 방법이 핵심이에요.',
  ask:[{q:'점수는 내림차순, 이름은 오름차순으로 정렬하는 키는?', opts:[
    {t:'(x[1], x[0]) 에 reverse=True', ok:false, why:'reverse는 이름까지 거꾸로 만들어요.'},
    {t:'(-x[1], x[0])', ok:true, why:'점수에만 -를 붙이면 큰 점수가 앞으로 오고, 이름은 그대로 오름차순이에요.'},
    {t:'(x[0], x[1])', ok:false, why:'이름이 첫 기준이 되어 점수가 무시돼요.'}]}],
  hand:'1단계로 점수 순서를 맞히고, 2단계로 같은 점수끼리의 순서를 맞혀요.',
  hints:['정렬 기준은 (점수 내림차순, 이름 오름차순) 순서로 비교돼요.','파이썬은 key=lambda x: (-x[1], x[0]).','자바는 람다 대신 삽입 정렬 안에서 점수와 이름을 직접 비교해요.']},
'pass-check':{
  goal:'N과 복잡도가 주어질 때 1초(약 1억 번) 안에 끝나는지 판정하는 문제예요.',
  ask:[{q:'N = 100,000일 때 N²은 대략?', opts:[
    {t:'20만', ok:false, why:'N × 2예요. N²은 N을 N번 곱한 거예요.'},
    {t:'100억', ok:true, why:'100,000 × 100,000 = 10^10이에요. 1억의 100배라 1초를 훌쩍 넘어요.'},
    {t:'1,000만', ok:false, why:'10^7이에요. N²은 10^10이에요.'}]}],
  hand:'복잡도마다 연산 수를 어림해 보고, 1억 선을 넘는지 판단해요.',
  hints:['연산 수를 N, N × log₂N, N × N, N × N × N으로 계산해요.','1초에 약 1억(10^8) 번이 기준선이에요.','N이 커지면 N²과 N³은 금방 기준선을 넘어요.']},
'seat-rotate':{
  goal:'N×N 표를 시계 방향으로 90도 돌린 결과를 만드는 문제예요. 원래 칸이 어디로 가는지 규칙을 찾는 게 핵심이에요.',
  ask:[{q:'a[r][c]는 돌린 표에서 어디로 갈까요?', opts:[
    {t:'b[c][r]', ok:false, why:'그건 대각선을 기준으로 뒤집기(전치)예요.'},
    {t:'b[c][n - 1 - r]', ok:true, why:'r행은 오른쪽에서 r번째 열이 되고, c열은 위에서 c번째 행이 돼요.'},
    {t:'b[n - 1 - c][r]', ok:false, why:'시계 반대 방향으로 돌린 결과예요.'}]}],
  hand:'행마다 돌린 표의 어느 열로 가는지 골라 보세요.',
  hints:['돌린 표는 새 N×N 배열 b에 만들어요.','맨 위 행은 맨 오른쪽 열이 돼요.','b[c][n - 1 - r] = a[r][c]를 모든 r, c에 해요.']},
'block-drop':{
  goal:'격자의 블록을 중력으로 아래로 떨어뜨려 열마다 바닥부터 쌓는 문제예요.',
  ask:[{q:'한 열에서 블록을 옮길 때 어느 쪽부터 살펴야 할까요?', opts:[
    {t:'위에서 아래로', ok:false, why:'아직 안 본 아래 블록 자리에 덮어써서 블록이 사라질 수 있어요.'},
    {t:'아래에서 위로', ok:true, why:'빈자리(empty)가 항상 이미 본 칸이라 안전하게 옮겨요.'},
    {t:'아무 쪽이나', ok:false, why:'순서가 결과를 바꿔요.'}]}],
  hand:'블록마다 갈 행을 맞혀 보세요. 아래부터 채워서 빈자리 empty가 한 칸씩 올라가요.',
  hints:['열마다 따로 처리해요. empty = 맨 아래 행에서 시작해요.','아래에서 위로 가며 #을 만나면 empty 자리로 옮기고 원래 자리는 .로 바꿔요.','옮긴 뒤 empty를 한 칸 올려요.']}
};
for (const p of P) if (THINK_C[p.id] && !p.think) p.think = THINK_C[p.id];

/* ---- 커리큘럼 의사코드 데이터 ---- */
const PSEUDO_X = {"apple-split": {"pseudo": "사과 수 n과 바구니 수 k를 읽는다\n한 바구니에 담을 수 = n을 k로 나눈 몫\n남는 수 = n을 k로 나눈 나머지\n두 수를 공백으로 출력한다", "keys": ["몫은 한 바구니의 개수, 나머지는 남는 사과", "나눗셈은 소수가 아니라 정수 몫을 쓴다", "출력 순서는 몫, 나머지"]}, "even-odd-light": {"pseudo": "N과 숫자 목록을 읽는다\n빈 문자열 lights를 만든다\n숫자마다:\n    2로 나눈 나머지가 0이면 lights 뒤에 G\n    아니면 lights 뒤에 R\nlights를 출력한다", "keys": ["짝수 판별은 2로 나눈 나머지가 0인지", "0도 짝수", "결과 문자열을 하나씩 이어 붙인다"]}, "piggy-bank": {"pseudo": "N과 목표 금액과 날짜별 저금을 읽는다\n합계 = 0, 답 = -1\n날짜 d를 1일부터:\n    합계에 그날 저금을 더한다\n    합계가 목표 이상이면 답 = d를 기록하고 반복을 멈춘다\n답을 출력한다", "keys": ["날마다 합계에 더한다", "처음 목표에 닿은 날에서 멈춘다 (break)", "끝까지 못 닿으면 -1"]}, "tallest": {"pseudo": "N과 키 목록을 읽는다\nbest = 첫 키, 위치 = 0\n두 번째 학생부터:\n    그 키가 best보다 크면 best와 위치를 바꾼다\n가장 큰 키와 (위치 + 1)을 출력한다", "keys": ["첫 학생으로 시작한다", "더 클 때만 바꾼다 (같으면 앞 학생 유지)", "위치는 0부터 세었으니 출력할 때 +1"]}, "reverse-train": {"pseudo": "N과 칸 목록을 읽는다\nleft = 0, right = N-1\nleft < right인 동안:\n    left번과 right번 칸을 바꾼다\n    left를 1 늘리고 right를 1 줄인다\n목록을 출력한다", "keys": ["양 끝에서 안쪽으로 다가간다", "한 번에 두 칸을 바꾼다", "left가 right를 만나면 끝"]}, "palindrome": {"pseudo": "단어를 읽는다\n앞 절반의 위치 i마다:\n    i번째 글자와 뒤에서 i번째 글자가 다르면 NO를 출력하고 끝낸다\n끝까지 같았으면 YES를 출력한다", "keys": ["앞에서 i번째와 뒤에서 i번째를 짝짓는다", "하나라도 다르면 바로 NO", "가운데 글자는 비교하지 않아도 된다"]}, "plate-stack": {"pseudo": "명령 개수와 명령들을 읽는다\n빈 스택을 만든다\n명령마다:\n    push x이면 스택 맨 위에 x를 올린다\n    pop이면:\n        스택이 비었으면 EMPTY를 출력\n        아니면 맨 위를 꺼내 출력", "keys": ["스택은 맨 위로만 넣고 뺀다", "pop은 가장 나중에 넣은 것", "비었을 때 pop은 EMPTY"]}, "insertion-cards": {"pseudo": "N과 카드 목록을 읽는다, 이동 횟수 = 0\ni를 1부터 N-1까지:\n    key = i번 카드를 빼 든다\n    j = i-1부터 왼쪽으로, 카드가 key보다 크면:\n        그 카드를 오른쪽으로 한 칸 민다, 이동 횟수 +1\n    멈춘 자리 바로 오른쪽에 key를 넣는다\n정렬된 목록과 이동 횟수를 출력한다", "keys": ["왼쪽은 이미 정렬된 카드", "key보다 큰 카드만 오른쪽으로 민다", "key 이하를 만나면 그 오른쪽 빈자리에 넣는다", "민 횟수를 센다"]}, "receipt": {"pseudo": "N을 읽고 총액 = 0\n물건 N개를 한 줄씩 읽어:\n    이름, 가격, 수량으로 나눈다\n    금액 = 가격 × 수량 (정수로 바꿔 계산)\n    \"이름 금액\"을 출력하고 총액에 더한다\n\"TOTAL 총액\"을 출력한다", "keys": ["입력은 문자열이라 정수로 바꿔 곱한다", "물건마다 금액을 출력한다", "총액은 금액을 모두 더한 값"]}, "block-pyramid": {"pseudo": "N을 읽는다\ni를 1부터 N까지:\n    공백 N-i개와 별 2i-1개를 이어 한 줄로 출력한다", "keys": ["줄마다 별은 1, 3, 5, … 개 (2i-1)", "공백은 아래 줄로 갈수록 줄어든다 (N-i)", "문자열을 곱해 반복할 수 있다"]}, "handshake": {"pseudo": "N을 읽고 횟수 = 0\ni를 0부터 N-1까지:\n    j를 i+1부터 N-1까지:\n        횟수를 1 늘린다\n횟수를 출력한다", "keys": ["한 쌍은 한 번만 센다", "안쪽 반복은 i+1부터 시작", "결과는 N(N-1)/2"]}, "sum-race": {"pseudo": "N을 읽는다\nN × (N+1) ÷ 2를 계산해 출력한다 (정수 나눗셈)", "keys": ["앞뒤를 짝지으면 합이 모두 N+1", "짝이 N/2개", "하나씩 더하면 너무 느리다 (O(N))"]}, "caesar": {"pseudo": "K와 단어를 읽는다\n결과 = 빈 문자열\n글자마다:\n    번호 = 글자 - 'a' (0~25)\n    새 번호 = (번호 + K) % 26\n    새 번호에 'a'를 더해 글자로 바꿔 결과에 붙인다\n결과를 출력한다", "keys": ["글자를 0~25 번호로 바꾼다", "% 26으로 z 다음을 a로 돌린다", "다시 글자로 바꿔 이어 붙인다"]}, "compress": {"pseudo": "단어를 읽고 결과 = 빈 문자열, 개수 = 1\n둘째 글자부터:\n    앞 글자와 같으면 개수 +1\n    다르면 앞 글자와 개수를 결과에 붙이고 개수 = 1\n반복이 끝난 뒤 마지막 글자와 개수를 결과에 붙인다\n결과를 출력한다", "keys": ["같은 글자가 이어지는 동안 개수를 센다", "다른 글자를 만나면 덩어리를 결과에 붙인다", "마지막 덩어리는 반복이 끝난 뒤 따로 붙인다"]}, "robot-cmd": {"pseudo": "N과 명령 문자열을 읽는다\n로봇 위치를 (1, 1)로 둔다\n명령마다:\n    이동할 다음 칸을 계산한다\n    다음 칸이 격자 안이면 위치를 바꾼다\n    밖이면 무시한다\n마지막 위치를 출력한다", "keys": ["방향마다 행·열 변화량을 정해 둔다", "옮기기 전에 다음 칸이 안인지 확인", "밖이면 제자리"]}, "snail": {"pseudo": "N을 읽고 N×N 판을 0으로 만든다\n위치 (0,0), 방향 = 오른쪽\n숫자 1부터 N²까지:\n    현재 칸에 숫자를 쓴다\n    다음 칸이 판 밖이거나 이미 채워졌으면 방향을 시계 방향으로 돌린다\n    다음 칸으로 이동한다\n판을 한 줄씩 출력한다", "keys": ["방향은 오른쪽→아래→왼쪽→위 순서로 돈다", "판 밖뿐 아니라 이미 채운 칸도 막힌 것", "막히면 돌린 뒤 다음 칸을 다시 계산"]}, "sushi-rail": {"pseudo": "N, T와 접시 목록을 읽는다\ni = T가 있는 위치\ni <= N-i이면 왼쪽으로 i번, 아니면 오른쪽으로 N-i번 돌린다\n돌릴 때마다 맨 앞(뒤)을 꺼내 반대쪽에 넣는다\n방향과 횟수, 돌린 레일을 출력한다", "keys": ["원형이라 반대쪽으로도 돌 수 있다", "왼쪽 i번과 오른쪽 N-i번 중 적은 쪽", "같으면 왼쪽", "양쪽 끝에서 넣고 빼기 좋은 덱을 쓴다"]}, "rain-sum": {"pseudo": "N과 강수량 목록을 읽는다\nP[0] = 0\ni를 0부터 N-1까지: P[i+1] = P[i] + i번째 강수량\n질문 수 Q를 읽는다\n질문 a, b마다 P[b] - P[a-1]을 출력한다", "keys": ["P[k]는 1~k일 합", "구간 합 = P[b] - P[a-1]", "P[0] = 0으로 둔다"]}, "fast-queries": {"pseudo": "N, Q와 수 목록을 읽는다\n누적 합 P를 한 번 만든다\n질문 a, b마다 P[b] - P[a-1]을 출력한다", "keys": ["질문마다 다시 더하면 N×Q번", "누적 합은 한 번(N번)만 만든다", "질문마다 뺄셈 한 번"]}, "farm-sum": {"pseudo": "R, C와 밭을 읽는다\n누적 합 P[i][j] = 밭[i][j] + 위 + 왼쪽 - 왼쪽 위\n질문 r1 c1 r2 c2마다:\n    P[r2][c2] - P[r1-1][c2] - P[r2][c1-1] + P[r1-1][c1-1]을 출력한다", "keys": ["위와 왼쪽을 더하면 왼쪽 위가 두 번 들어가니 한 번 뺀다", "구역 합은 큰 직사각형에서 위 띠와 왼쪽 띠를 뺀다", "두 번 빠진 왼쪽 위는 한 번 더한다"]}, "locker-search": {"pseudo": "N, X와 오름차순 번호를 읽는다\nlo = 0, hi = N\nlo < hi인 동안:\n    mid = (lo + hi) // 2\n    mid번 번호가 X보다 작으면 lo = mid + 1\n    아니면 hi = mid\nlo를 출력한다", "keys": ["답 범위는 0부터 N(없음)까지", "a[mid] < X이면 mid와 왼쪽은 답이 아니다", "a[mid] >= X이면 mid는 답일 수 있어 남긴다", "lo == hi에서 끝"]}, "two-boxes": {"pseudo": "N, W와 오름차순 무게를 읽는다\nl = 0, r = N-1\nl < r인 동안:\n    합 = l번 + r번\n    합 == W이면 두 무게를 출력하고 끝낸다\n    합 < W이면 l을 오른쪽으로\n    합 > W이면 r을 왼쪽으로\n끝까지 못 찾으면 -1을 출력한다", "keys": ["정렬돼 있으니 양 끝에서 시작", "합이 작으면 l을 키운다, 크면 r을 줄인다", "l과 r이 만나면 없음"]}, "visit-window": {"pseudo": "N, K와 방문자 수를 읽는다\nwindow = 처음 K일 합, best = window\ni를 K부터 N-1까지:\n    window에 i일을 더하고 i-K일을 뺀다\n    best = max(best, window)\nbest를 출력한다", "keys": ["창은 연속 K일", "밀 때 들어온 날을 더하고 빠진 날을 뺀다", "마지막 창까지 본다"]}, "shortest-sum": {"pseudo": "N, S와 수열을 읽는다\nbest = N+1, 합 = 0, l = 0\nr을 0부터 N-1까지:\n    합에 r번 수를 더한다\n    합 >= S인 동안:\n        best = min(best, r - l + 1)\n        합에서 l번 수를 빼고 l을 1 늘린다\nbest가 N+1이면 0, 아니면 best를 출력한다", "keys": ["r로 늘리고 l로 줄이는 창", "합이 S 이상인 동안은 계속 줄이며 기록한다 (while)", "모두 양수라서 통한다", "못 찾으면 0"]}, "lamp-radius": {"pseudo": "L, N과 가로등 위치를 읽는다\nok(r): 첫 가로등이 0까지, 마지막이 L까지 닿고 이웃 거리가 모두 2r 이하이면 참\nlo = 0, hi = L\nlo < hi인 동안:\n    mid = (lo + hi) // 2\n    ok(mid)이면 hi = mid, 아니면 lo = mid + 1\nlo를 출력한다", "keys": ["반경이 커지면 항상 더 잘 비춘다 (이분 탐색 가능)", "이웃 사이 거리는 2r 이하여야 이어진다", "양 끝도 닿아야 한다", "되면 hi = mid, 안 되면 lo = mid + 1"]}, "attendance": {"pseudo": "N을 읽고 빈 집합 seen, 빈 목록 dup을 만든다\n이름마다:\n    seen에 있으면 dup에 없을 때만 dup에 넣는다\n    없으면 seen에 넣는다\ndup이 비었으면 NONE, 아니면 dup의 이름을 차례로 출력한다", "keys": ["본 이름은 집합에 넣어 빠르게 찾는다", "중복 이름은 한 번만 dup에 넣는다", "dup이 비면 NONE"]}, "fruit-stock": {"pseudo": "N을 읽고 빈 딕셔너리 stock을 만든다\n기록마다:\n    in이면 stock[과일] = (없으면 0) + 개수\n    out이면 stock[과일] = stock[과일] - 개수\n과일 이름을 사전 순으로 정렬해 \"이름 남은 개수\"를 출력한다", "keys": ["없는 키는 0으로 보고 더한다", "in은 더하고 out은 뺀다", "출력은 이름 사전 순"]}, "anagram": {"pseudo": "N을 읽고 빈 딕셔너리 groups를 만든다\n단어마다:\n    열쇠 = 단어의 글자를 정렬한 문자열\n    groups[열쇠]가 없으면 빈 목록을 만든다\n    groups[열쇠]에 단어를 넣는다\ngroups의 묶음을 만든 순서대로 한 줄씩 출력한다", "keys": ["글자 구성이 같으면 정렬하면 같다 (열쇠)", "열쇠별로 단어 목록을 모은다", "입력 순서를 지켜 출력"]}, "warmer-day": {"pseudo": "N과 기온을 읽는다\nans를 모두 0으로, 빈 스택 stack\ni를 0부터 N-1까지:\n    stack이 비지 않았고 맨 위 날의 기온 < 오늘 기온인 동안:\n        j = 맨 위를 꺼낸다, ans[j] = i - j\n    i를 stack에 넣는다\nans를 출력한다", "keys": ["스택에는 아직 더 따뜻한 날을 못 만난 날 번호", "오늘이 더 따뜻하면 맨 위부터 계속 꺼낸다 (while)", "꺼낸 날의 답은 오늘 번호 - 그 날 번호", "남은 날은 0"]}, "report-sort": {"pseudo": "N과 (이름, 점수) 목록을 읽는다\n점수가 큰 순서로 정렬하고, 점수가 같으면 이름의 사전 순으로 정렬한다\n차례로 \"이름 점수\"를 출력한다", "keys": ["첫째 기준: 점수 높은 순", "둘째 기준: 같은 점수는 이름 사전 순", "기준 순서대로 비교한다"]}, "pass-check": {"pseudo": "N, K와 복잡도 K개를 읽는다\n복잡도마다 연산 수를 계산한다\n    N이면 N, NlogN이면 N × log2(N), N^2이면 N × N, N^3이면 N × N × N\n연산 수가 1억 이하이면 PASS, 아니면 FAIL을 출력한다", "keys": ["1초에 약 1억 번이 기준", "N^2는 N × N", "각 복잡도의 연산 수를 먼저 계산한다"]}, "seat-rotate": {"pseudo": "N과 좌석표 a를 읽는다\n새 표 b를 N×N으로 만든다\n모든 r, c에 대해:\n    b[c][N-1-r] = a[r][c]\nb를 한 줄씩 출력한다", "keys": ["시계 방향 90도: 위쪽 행이 오른쪽 열이 된다", "a[r][c]는 b[c][N-1-r]로 간다", "새 표에 옮겨 담는다"]}, "block-drop": {"pseudo": "R, C와 격자를 읽는다\n열마다:\n    빈자리 = 맨 아래 행\n    행을 아래에서 위로 보며:\n        블록이면 원래 자리를 빈칸으로 만들고 빈자리에 블록을 놓은 뒤 빈자리를 한 칸 올린다\n격자를 출력한다", "keys": ["열마다 따로 처리한다", "아래에서 위로 살펴야 덮어쓰지 않는다", "빈자리는 블록을 놓을 때마다 한 칸 올라간다"]}};
for (const k in PSEUDO_X) { const p = P.find(q => q.id === k); if (p && p.think) Object.assign(p.think, PSEUDO_X[k]); }

/* ---- 커리큘럼 b5 문제 묶음 ---- */
P.push(
{
  id:'matryoshka', stage:'5. 재귀·완전탐색', title:'마트료시카 열기', tags:['재귀','호출 스택'], time:'1초', mem:'128 MB', level:'쉬움',
  complexity:{time:'O(K^D)', space:'O(D)'},
  statement:'가장 큰 마트료시카 안에는 한 단계 작은 마트료시카가 K개 들어 있고, 그 인형 안에도 또 한 단계 작은 인형이 K개씩 들어 있다. 이렇게 D단계까지 들어 있고 가장 작은 인형은 속이 비어 있다. 인형은 모두 몇 개일까? 재귀 함수로 세어 보자.',
  input:'첫째 줄에 K와 D가 주어진다. (1 ≤ K ≤ 3, 1 ≤ D ≤ 4)',
  output:'인형의 개수를 출력한다.',
  ex:[['2 2','3'],['3 3','13'],['1 4','4']],
  hint:'count(d)를 "d단계 인형 하나를 열었을 때 나오는 인형 수(자기 자신 포함)"로 정한다. d가 0이면 인형이 없으므로 0이다(종료 조건). 아니면 자기 자신 1개에, 안에 든 K개의 count(d - 1)을 더한다.',
  code:['k, depth = map(int, input().split())','def count(d):','    if d == 0:','        return 0','    total = 1','    for _ in range(k):','        total += count(d - 1)','    return total','print(count(depth))'],
  view:{r:14, y:3},
  parse(t){
    const [k, d] = t.trim().split(/\s+/).map(Number);
    if (![k, d].every(Number.isInteger) || k < 1 || k > 3 || d < 1 || d > 4) return 'K는 1 이상 3 이하, D는 1 이상 4 이하로 입력하세요.';
    return {k, d};
  },
  steps({k, d}){
    const S = [], st = [], PC = ['#ff93b8','#ffb37f','#ffd66b','#9be07c'];
    let dolls = 0, out = '';
    const snap = (line, msg, extra = {}) => {
      const items = [];
      st.forEach((f, i) => {
        const sc = .35 + f.d * .27, x = -3.6 + i * 1.9;
        items.push({id:'m' + i, doll:true, x, z:0, s:sc, color:PC[f.d % PC.length], open: f.d > 0 && f.total > 0});
        items.push({id:'mt' + i, free:true, tag: f.d === 0 ? 'count(0)' : `count(${f.d}) ${f.idx}/${k}`, x, y:2.6 * sc + .4, z:0});
      });
      items.push({id:'dl', x:5.2, y:0, h:.3 + Math.min(dolls, 40) * .12, w:1, bar:true, val:`인형 ${dolls}개`, color:C.b});
      if (out) items.push({id:'res', tag:out.trim(), x:-3, y:3, big:true});
      const f = st.length ? st[st.length - 1] : null;
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus:0, act:extra.act || 'read'},
        vars:{d: f ? f.d : '–', total: f ? f.total : '–', '호출 깊이':st.length, 'dolls':dolls}, stats:{'열린 인형':dolls}});
    };
    let askedBase = false, askedAdd = false, askedFirst = false, askedOpen = false;
    const rec = dd => {
      const fr = {d:dd, total:0, idx:0}; st.push(fr);
      if (dd === 0) {
        snap(2, `count(0): 속이 빈 가장 작은 인형입니다. 더 열 인형이 없어 0을 돌려줍니다.`, {act:'read',
          pick: !askedBase ? (askedBase = true, {ask:'가장 작은 인형(d = 0)을 만났어요. 어떻게 할까요?', acts:['0을 돌려주고 끝낸다','한 단계 더 아래로 호출한다'], ans:'0을 돌려주고 끝낸다', why:'더 부를 인형이 없어요. 이 종료 조건이 없으면 무한히 호출해요.'}) : null,
          quiz: !askedFirst ? (askedFirst = true, {q:'종료 조건(d == 0)이 없으면 어떻게 될까요?', opts:['0이 출력된다','계속 호출하다 오류(RecursionError)가 난다'], ans:1, why:'count(0)이 count(-1)을 부르고 계속 이어져 호출 스택이 끝없이 쌓입니다.'}) : null});
        st.pop(); return 0;
      }
      let openPick;
      if (st.length > 1 && !askedOpen) {
        askedOpen = true;
        const child = st.length - 1, parent = child - 1;
        const ids = [parent, child].map(i => "m" + i);
        snap(5, "큰 인형이 열렸어요. 이제 안쪽 인형을 하나 살펴봅니다.");
        openPick = {
          ask:'이미 열린 큰 인형 안에서, 지금 열 차례인 인형을 골라 보세요.',
          ids, ans:ids[1], focusScene:true,
          extra:[parent, child].map(i => 'mt' + i), map:id => id.replace(/^mt/, 'm'),
          names:{[ids[0]]:"이미 열린 큰 인형", [ids[1]]:"아직 닫힌 안쪽 인형"},
          why:"작은 인형을 열면 count(d - 1) 호출에서 먼저 그 인형 하나를 셉니다.",
        };
      }
      dolls++; fr.total = 1;
      snap(4, `count(${dd}): 인형 하나를 열었습니다. 자기 자신 1개로 total = 1. (안쪽 인형 ${k}개를 차례로 엽니다)`, {act:'swap', pick:openPick});
      for (let i = 0; i < k; i++) {
        const r = rec(dd - 1);
        fr.total += r; fr.idx = i + 1;
        snap(6, `안쪽 인형에서 ${r}개를 받아 total = ${fr.total}. (${i + 1}/${k}번째)`, {act:'swap',
          pick: !askedAdd && dd === 1 ? (askedAdd = true, {ask:`count(0)은 0을 돌려줬어요. total은 1에서 몇이 될까요?`, acts:[...new Set([String(1 + r), '0', String(k)])], ans:String(1 + r), why:`total += count(0)이므로 1 + 0 = ${1 + r}이에요. 안쪽 인형이 비어 있으니 늘지 않아요.`}) : null});
      }
      snap(7, `count(${dd})가 ${fr.total}을 돌려주고 닫힙니다.`, {act:'print'});
      st.pop(); return fr.total;
    };
    snap(8, `count(${d})를 부르면 호출 스택(왼쪽 기둥)이 쌓입니다. 오른쪽 막대는 지금까지 연 인형 수입니다.`, {quiz:{q:`K = ${k}, D = 1이면 인형은 모두 몇 개일까요?`, opts:[...new Set([String(1 + k), String(k), '1'])].sort(), ans:[...new Set([String(1 + k), String(k), '1'])].sort().indexOf(String(1 + k)), why:`가장 큰 인형 1개 + 안쪽 인형 ${k}개 = ${1 + k}개입니다.`}});
    const ans = rec(d);
    out = ans + '\n';
    snap(8, `count(${d}) = ${ans}. 모두 ${ans}개를 출력합니다.`, {done:true, act:'print'});
    return S;
  }
},
{
  id:'outfit', stage:'5. 재귀·완전탐색', title:'옷 코디 고르기', tags:['조합','백트래킹','재귀'], time:'1초', mem:'128 MB', level:'보통',
  complexity:{time:'O(C(N,R) · R)', space:'O(R)'},
  statement:'옷이 1번부터 N번까지 N벌 있다. 이 중 R벌을 골라 입는 모든 방법을 출력하라. 같은 옷 조합은 순서와 상관없이 한 번만 나와야 하고, 각 조합은 번호가 작은 것부터 쓴다. 조합은 사전 순으로 출력한다.',
  input:'첫째 줄에 N과 R이 주어진다. (1 ≤ R ≤ N ≤ 5)',
  output:'가능한 조합을 한 줄에 하나씩 사전 순으로 출력한다. 번호는 공백으로 구분한다.',
  ex:[['4 2','1 2\n1 3\n1 4\n2 3\n2 4\n3 4'],['3 3','1 2 3'],['5 3','1 2 3\n1 2 4\n1 2 5\n1 3 4\n1 3 5\n1 4 5\n2 3 4\n2 3 5\n2 4 5\n3 4 5']],
  hint:'"지금 몇 번 옷부터 고를 수 있는지(start)"를 재귀 함수에 넘긴다. 옷을 하나 고르고 다음 호출은 i + 1부터 시작하므로 같은 옷을 두 번 고르거나 순서만 다른 조합이 생기지 않는다. 재귀에서 돌아오면 방금 고른 옷을 빼서(pop) 다른 옷을 시도한다.',
  code:['n, r = map(int, input().split())','picked = []','def choose(start):','    if len(picked) == r:','        print(*picked)','        return','    for i in range(start, n + 1):','        picked.append(i)','        choose(i + 1)','        picked.pop()','choose(1)'],
  view:{r:14, y:2.5},
  parse(t){
    const [n, r] = t.trim().split(/\s+/).map(Number);
    if (![n, r].every(Number.isInteger) || n < 1 || n > 5 || r < 1 || r > n) return '1 ≤ R ≤ N ≤ 5가 되도록 입력하세요.';
    return {n, r};
  },
  steps({n, r}){
    const S = [], X = i => (i - (n + 1) / 2) * 1.4, picked = [], res = [];
    let out = '', start = 1;
    const C = (a, b) => { let x = 1; for (let i = 0; i < b; i++) x = x * (a - i) / (i + 1); return Math.round(x); };
    const snap = (line, msg, extra = {}) => {
      const items = [];
      for (let i = 1; i <= n; i++) items.push({id:'o' + i, x:X(i), y:0, h: picked.includes(i) ? 1.8 : .8, w:1, bar:true, val:i, color: extra.hot === i ? C.b : picked.includes(i) ? C.done : C.base});
      items.push({id:'pk', free:true, tag:`picked = [${picked.join(', ')}]`, x:0, y:3.3, z:0});
      if (res.length) items.push({id:'rs', free:true, tag:`완성 ${res.length}가지: ${res.slice(-3).map(c => c.join('')).join(' · ')}`, x:0, y:4.3, z:0});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus:null, act:extra.act || 'read'}, vars:{start, picked:'[' + picked.join(', ') + ']', '완성':res.length}});
    };
    const tot = C(n, r);
    snap(10, `옷 ${n}벌 중 ${r}벌을 고릅니다. 초록 막대가 지금 고른 옷입니다.`, {quiz:{q:`${n}벌 중 ${r}벌을 고르는 조합은 모두 몇 가지일까요?`, opts:[...new Set([String(tot), String(n * r), String(Math.pow(n, r))])].sort((a, b) => a - b), ans:[...new Set([String(tot), String(n * r), String(Math.pow(n, r))])].sort((a, b) => a - b).indexOf(String(tot)), why:`순서가 중요하지 않은 조합이라 C(${n}, ${r}) = ${tot}가지입니다.`}});
    let asked = 0, askedPop = false;
    const rec = st => {
      start = st;
      if (picked.length === r) {
        res.push(picked.slice()); out += picked.join(' ') + '\n';
        snap(4, `${r}벌을 모두 골랐습니다. [${picked.join(' ')}]을 출력합니다.`, {act:'print'});
        return;
      }
      for (let i = st; i <= n; i++) {
        const pk = i === st && picked.length >= 1 && asked < 3 ? (asked++, {ask:`[${picked.join(', ')}]를 골랐어요. 이어서 가장 먼저 시도할 옷 번호를 눌러 보세요.`, ids:Array.from({length:n}, (_, q) => 'o' + (q + 1)), ans:'o' + st, names:id => id.slice(1) + '번', why:`앞 번호는 이미 지나갔어요. 같은 조합이 순서만 바뀌어 나오지 않게 ${st}번부터 봐요.`, miss:id => +id.slice(1) < st ? '그 옷은 이미 앞에서 시도했어요. 조합은 순서가 달라도 같은 거예요.' : null}) : null;
        picked.push(i);
        snap(7, `${i}번 옷을 고릅니다. 이제 ${i + 1}번부터 다음 옷을 고릅니다.`, {hot:i, act:'swap', pick:pk});
        rec(i + 1);
        picked.pop(); start = i;
        snap(9, `${i}번 옷을 다시 뺍니다. (되돌아가기)`, {act:'read',
          pick: !askedPop && picked.length >= 1 ? (askedPop = true, {ask:`${i}번을 시도해 봤으니, 되돌아와서 무엇을 할까요?`, acts:['방금 고른 옷을 빼고 다음 번호를 시도한다','처음부터 다시 시작한다'], ans:'방금 고른 옷을 빼고 다음 번호를 시도한다', why:'pop으로 방금 고른 옷만 빼면 앞에서 고른 옷은 그대로 두고 다른 선택을 해 볼 수 있어요.'}) : null});
      }
    };
    rec(1);
    start = 1;
    snap(10, `모든 조합 ${res.length}가지를 출력했습니다.`, {done:true, act:'print'});
    return S;
  }
},
{
  id:'lock-code', stage:'5. 재귀·완전탐색', title:'자물쇠 번호 만들기', tags:['순열','백트래킹','재귀'], time:'1초', mem:'128 MB', level:'보통',
  legend:{'#2f6fed':'고를 수 있는 수', '#f08a24':'방금 고른 수', '#00a862':'고른 수', '#4a5866':'이미 쓴 수'},
  complexity:{time:'O(N! · N)', space:'O(N)'},
  statement:'자물쇠에는 N칸이 있고, 1부터 N까지의 서로 다른 숫자를 한 칸에 하나씩 넣어야 한다. 가능한 모든 번호를 사전 순으로 출력하라.',
  input:'첫째 줄에 N이 주어진다. (1 ≤ N ≤ 4)',
  output:'가능한 번호를 한 줄에 하나씩 사전 순으로 출력한다. 숫자는 공백으로 구분한다.',
  ex:[['3','1 2 3\n1 3 2\n2 1 3\n2 3 1\n3 1 2\n3 2 1'],['1','1'],['4','1 2 3 4\n1 2 4 3\n1 3 2 4\n1 3 4 2\n1 4 2 3\n1 4 3 2\n2 1 3 4\n2 1 4 3\n2 3 1 4\n2 3 4 1\n2 4 1 3\n2 4 3 1\n3 1 2 4\n3 1 4 2\n3 2 1 4\n3 2 4 1\n3 4 1 2\n3 4 2 1\n4 1 2 3\n4 1 3 2\n4 2 1 3\n4 2 3 1\n4 3 1 2\n4 3 2 1']],
  hint:'칸을 앞에서부터 하나씩 채운다. 이미 쓴 숫자는 used에 표시해 다시 못 쓰게 하고, 칸을 다 채우면 출력한다. 재귀에서 돌아오면 숫자를 빼고 used도 되돌려야(백트래킹) 다른 숫자를 시도할 수 있다. 앞 문제(옷 코디)는 순서가 달라도 같은 조합이지만, 여기는 순서가 다르면 다른 번호다.',
  code:['n = int(input())','path = []','used = [False] * (n + 1)','def dfs():','    if len(path) == n:','        print(*path)','        return','    for x in range(1, n + 1):','        if not used[x]:','            used[x] = True','            path.append(x)','            dfs()','            path.pop()','            used[x] = False','dfs()'],
  view:{r:14, y:2.5},
  parse(t){
    const n = Number(t.trim());
    if (!Number.isInteger(n) || n < 1 || n > 4) return 'N은 1 이상 4 이하로 입력하세요.';
    return {n};
  },
  steps({n}){
    const S = [], X = i => (i - (n - 1) / 2) * 1.5, CX = x => (x - (n + 1) / 2) * 1.5, path = [], used = Array(n + 1).fill(false);
    let out = '', cnt = 0;
    const snap = (line, msg, extra = {}) => {
      const items = [];
      for (let k = 0; k < n; k++) items.push({id:'p' + k, x:X(k), y:0, h: k < path.length ? 1.5 : .35, w:1, bar:true, val: k < path.length ? path[k] : '_', color: k === path.length - 1 && extra.act === 'swap' ? C.b : k < path.length ? C.done : C.base});
      for (let x = 1; x <= n; x++) items.push({id:'c' + x, node:true, small:true, x:CX(x), z:-3.5, val:x, color: used[x] ? '#4a5866' : C.cmp});
      items.push({id:'cnt', free:true, tag:`완성 ${cnt}가지`, x:0, y:3.2, z:0});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus:null, act:extra.act || 'read'}, vars:{path:'[' + path.join(', ') + ']', used:'[' + used.slice(1).map(u => u ? 'T' : 'F').join(', ') + ']'}});
    };
    let askedTop = false, pickN = 0, askedBack = false;
    const fact = n === 4 ? 24 : n === 3 ? 6 : n === 2 ? 2 : 1;
    const dfs = () => {
      if (path.length === n) {
        cnt++; out += path.join(' ') + '\n';
        snap(5, `${n}칸이 모두 찼습니다. [${path.join(' ')}]을 출력합니다.`, {act:'print'});
        return;
      }
      let firstTry = true;
      for (let x = 1; x <= n; x++) {
        if (used[x]) continue;
        const pk = firstTry && path.length >= 1 && pickN < 4 ? (pickN++, {ask:`[${path.join(', ')}]를 넣었어요. 다음 칸에 넣을 수 있는 가장 작은 숫자를 눌러 보세요.`, ids:Array.from({length:n}, (_, q) => 'c' + (q + 1)), ans:'c' + x, names:id => id.slice(1), why:`이미 쓴 숫자(회색)는 못 써요. 남은 숫자 중 가장 작은 ${x}부터 시도해요.`, miss:id => used[+id.slice(1)] ? '그 숫자는 이미 썼어요.' : null}) : null;
        firstTry = false;
        used[x] = true; path.push(x);
        snap(10, `${x}을 ${path.length}번째 칸에 넣고 used 표시를 합니다.`, {act:'swap', pick:pk,
          quiz: !askedTop && path.length === 1 ? (askedTop = true, {q:`숫자 ${n}개를 한 줄로 늘어놓는 방법은 모두 몇 가지일까요?`, opts:[...new Set([String(fact), String(n * n), String(n)])].sort((a, b) => a - b), ans:[...new Set([String(fact), String(n * n), String(n)])].sort((a, b) => a - b).indexOf(String(fact)), why:`첫 칸 ${n}가지 × 다음 칸 ${n - 1}가지 × … = ${n}! = ${fact}가지입니다.`}) : null});
        dfs();
        path.pop(); used[x] = false;
        snap(13, `${x}을 다시 빼고 used를 False로 되돌립니다.`, {act:'read',
          pick: !askedBack && path.length >= 1 ? (askedBack = true, {ask:`${x}을 시도해 봤어요. 다음 숫자를 시도하기 전에 꼭 해야 할 일은?`, acts:['path에서 빼고 used를 되돌린다','used는 그대로 둔다'], ans:'path에서 빼고 used를 되돌린다', why:'used를 되돌리지 않으면 그 숫자를 영영 못 써서 번호가 빠져요.'}) : null});
      }
    };
    snap(14, `${n}칸 자물쇠입니다. 위쪽 막대가 칸, 뒤쪽 원판이 숫자 후보(회색은 사용 중)입니다.`);
    dfs();
    snap(14, `모든 번호 ${cnt}가지를 출력했습니다.`, {done:true, act:'print'});
    return S;
  }
},
{
  id:'coin-change', stage:'5. 재귀·완전탐색', title:'거스름돈 동전', tags:['그리디'], time:'1초', mem:'128 MB', level:'쉬움',
  complexity:{time:'O(1)', space:'O(1)'},
  statement:'동전은 500원, 100원, 50원, 10원이 있고 각각 얼마든지 쓸 수 있다. 거슬러 줄 금액이 주어질 때 동전을 가장 적게 써서 거슬러 주는 동전의 개수를 출력하라.',
  input:'첫째 줄에 금액 N이 주어진다. (10 ≤ N ≤ 3000, N은 10의 배수)',
  output:'필요한 동전의 최소 개수를 출력한다.',
  ex:[['1260','6'],['30','3'],['2000','4']],
  hint:'큰 동전부터 쓰는 것이 가장 이득이다. 동전 단위가 서로 배수 관계(500 > 100 > 50 > 10)라서 큰 동전을 최대한 쓰면 항상 최적이다. 동전마다 n // coin개를 쓰고 남은 금액은 n %= coin으로 줄인다.',
  code:['n = int(input())','count = 0','for coin in [500, 100, 50, 10]:','    count += n // coin','    n %= coin','print(count)'],
  view:{r:13, y:2.5},
  parse(t){
    const n = Number(t.trim());
    if (!Number.isInteger(n) || n < 10 || n > 3000 || n % 10) return 'N은 10 이상 3000 이하의 10의 배수로 입력하세요.';
    return {n};
  },
  steps({n}){
    const S = [], coins = [500, 100, 50, 10], X = i => (i - 1.5) * 1.8 + 1.2, cnt = [0, 0, 0, 0];
    let rem = n, ci = null, count = 0, out = '';
    const snap = (line, msg, extra = {}) => {
      const items = coins.map((c, i) => ({id:'c' + i, x:X(i), y:0, h:.3 + cnt[i] * .5, w:1, bar:true, val:`${c}원 ×${cnt[i]}`, color: i === ci ? C.b : cnt[i] ? C.done : C.base}));
      items.push({id:'rem', x:X(0) - 2.8, y:0, h:.3 + rem / Math.max(n, 1) * 3.5, w:1, bar:true, val:`남은 ${rem}원`, color:C.cmp});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus: ci != null ? X(ci) : null, act:extra.act || 'read'}, vars:{n:rem, coin: ci != null ? coins[ci] : '–', count}});
    };
    snap(1, `거슬러 줄 금액은 ${n}원. 왼쪽 막대가 남은 금액, 오른쪽 막대가 동전 개수입니다.`, {quiz:{q:'동전을 가장 적게 쓰려면 어떤 동전부터 쓸까요?', opts:['큰 동전부터','작은 동전부터'], ans:0, why:'큰 동전 하나가 작은 동전 여러 개를 대신해서 개수가 줄어듭니다.'}});
    coins.forEach((c, i) => {
      ci = i; const k = Math.floor(rem / c);
      snap(2, `${c}원 차례. 남은 금액 ${rem}원 안에 ${c}원이 몇 번 들어갈까요?`, {pick: i < 3 ? {ask:`${rem}원을 ${c}원 동전으로 몇 개까지 줄 수 있을까요?`, acts:[...new Set([k, k + 1, Math.max(0, k - 1)])].sort((a, b) => a - b).map(x => x + '개'), ans:k + '개', why:`${rem} // ${c} = ${k}이에요. 몫이 쓸 수 있는 최대 개수예요.`} : null});
      cnt[i] = k; count += k;
      snap(3, `${c}원 동전 ${k}개를 씁니다. 지금까지 ${count}개.`, {act:'swap'});
      const before = rem; rem = rem % c;
      snap(4, `남은 금액은 ${before} % ${c} = ${rem}원.`, {act:'swap', pick: i < 2 ? {ask:`${c}원 동전을 ${k}개 쓴 뒤 남은 금액은?`, acts:[...new Set([rem, before - c, 0])].sort((a, b) => a - b).map(x => x + '원'), ans:rem + '원', why:`나머지 연산 ${before} % ${c} = ${rem}이에요.`} : null});
    });
    ci = null; out = count + '\n';
    snap(5, `남은 금액이 0원이 되었습니다. 동전은 모두 ${count}개입니다.`, {done:true, act:'print', pick:{ask:'출력할 값은?', acts:[...new Set([count, 4, n / 10])].sort((a, b) => a - b).map(String), ans:String(count), why:'동전마다 쓴 개수를 모두 더한 값이에요.'}});
    return S;
  }
},
{
  id:'booth-select', stage:'5. 재귀·완전탐색', title:'체험 부스 많이 듣기', tags:['그리디','정렬','구간'], time:'1초', mem:'128 MB', level:'보통',
  complexity:{time:'O(N log N)', space:'O(N)'},
  statement:'체험 부스 N개의 시작 시각과 끝 시각이 주어진다. 시간이 겹치지 않게(한 부스가 끝나는 시각에 다른 부스가 시작하는 것은 허용) 가능한 한 많은 부스를 체험하려고 한다. 체험할 수 있는 부스의 최대 개수를 구하라.',
  input:'첫째 줄에 N이 주어진다. (1 ≤ N ≤ 6) 다음 N줄에 시작 시각과 끝 시각이 주어진다. (0 ≤ 시작 < 끝 ≤ 12)',
  output:'체험할 수 있는 부스의 최대 개수를 출력한다.',
  ex:[['5\n1 4\n3 5\n0 6\n5 7\n8 9','3'],['3\n1 3\n2 4\n3 5','2'],['4\n0 5\n1 2\n3 4\n4 6','3']],
  hint:'끝나는 시각이 이른 부스부터 고르는 것이 가장 이득이다. 끝나는 시각 순으로 정렬한 뒤, 이전에 고른 부스의 끝 시각 end 이상에서 시작하는 부스만 고르고 end를 갱신한다. 일찍 시작하는 순서나 짧은 순서로 고르면 틀리는 반례가 있다.',
  code:['n = int(input())','booths = []','for _ in range(n):','    s, e = map(int, input().split())','    booths.append((e, s))','booths.sort()','end = 0','count = 0','for e, s in booths:','    if s >= end:','        count += 1','        end = e','print(count)'],
  view:{r:14, y:2.5},
  parse(t){
    const L = t.trim().split(/\n+/).map(l => l.trim());
    const n = Number(L[0]);
    if (!Number.isInteger(n) || n < 1 || n > 6) return 'N은 1 이상 6 이하로 입력하세요.';
    const B = L.slice(1, 1 + n).map(l => l.split(/\s+/).map(Number));
    if (B.length !== n || !B.every(b => b.length === 2 && b.every(Number.isInteger) && b[0] >= 0 && b[0] < b[1] && b[1] <= 12)) return `${n}줄에 "시작 끝"을 입력하세요. (0 ≤ 시작 < 끝 ≤ 12)`;
    return {n, B:B.map(([s, e], i) => ({s, e, i}))};
  },
  steps({n, B}){
    const S = [], W = .62, TX = t => (t - 6) * W, Z = i => (i - (n - 1) / 2) * 1.15;
    let order = B.slice(), st = {}, end = 0, count = 0, cur = null, out = '', showEnd = false;
    const snap = (line, msg, extra = {}) => {
      const items = [];
      order.forEach((b, k) => {
        const L = (b.e - b.s) * W;
        items.push({id:'b' + b.i, free:true, notile:true, x:TX((b.s + b.e) / 2), y:.5, z:Z(k), sx:L / .88 - .05, sy:.3, sz:.8, color: st[b.i] === 'ok' ? C.done : st[b.i] === 'no' ? '#e5484d' : cur === b ? C.cmp : '#9aa5ae'});
        items.push({id:'bt' + b.i, free:true, tag:`${b.s}~${b.e}`, x:TX((b.s + b.e) / 2), y:1.1, z:Z(k)});
      });
      if (showEnd) items.push({id:'endl', free:true, notile:true, x:TX(end), y:.9, z:0, sx:.08, sy:1.6, sz:n * 1.15 + .6, color:C.b});
      items.push({id:'cl', free:true, tag:`고른 부스 ${count}개 · end ${end}`, x:0, y:3, z:Z(0) - 1.2});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus:null, act:extra.act || 'read'}, vars:{end, count, 'e, s': cur ? `${cur.e}, ${cur.s}` : '–'}});
    };
    snap(4, `부스 ${n}개가 입력 순서대로 시간 위에 놓여 있습니다. 막대 길이가 체험 시간입니다.`);
    order = B.slice().sort((a, b) => a.e - b.e || a.s - b.s);
    const first = order[0];
    snap(5, '끝나는 시각이 이른 순서로 줄을 세웠습니다.', {act:'swap',
      quiz:{q:'가장 많이 고르려면 무엇을 기준으로 정렬할까요?', opts:['시작 시각이 이른 순','체험 시간이 짧은 순','끝나는 시각이 이른 순'], ans:2, why:'일찍 끝나는 부스를 고르면 뒤에 남는 시간이 가장 길어서 더 많은 부스를 넣을 수 있습니다.'},
      pick:{ask:'정렬한 뒤 맨 앞에 설 부스(가장 일찍 끝나는 부스)를 눌러 보세요.', ids:B.map(b => 'b' + b.i), ans:'b' + first.i, names:id => `${B[+id.slice(1)].s}~${B[+id.slice(1)].e}`, why:`끝나는 시각 ${first.e}이 가장 이르기 때문이에요.`, miss:() => '더 일찍 끝나는 부스가 있어요.'}});
    showEnd = true;
    let askN = 0;
    order.forEach(b => {
      cur = b;
      const ok = b.s >= end;
      snap(9, `부스 ${b.s}~${b.e}: 시작 ${b.s}이 end ${end} 이상일까요?`, {pick: askN < 4 ? (askN++, {ask:`부스 ${b.s}~${b.e}를 고를 수 있을까요? (지금 end = ${end})`, acts:['고른다','건너뛴다'], ans: ok ? '고른다' : '건너뛴다', why: ok ? `시작 ${b.s} ≥ end ${end}라서 겹치지 않아요.` : `시작 ${b.s} < end ${end}라서 앞서 고른 부스와 겹쳐요.`}) : null});
      if (ok) { st[b.i] = 'ok'; count++; end = b.e; snap(11, `겹치지 않으니 고릅니다. 이제 end = ${end}, ${count}개째.`, {act:'swap'}); }
      else { st[b.i] = 'no'; snap(9, `겹치므로 건너뜁니다. (빨간색)`, {act:'read'}); }
    });
    cur = null; out = count + '\n';
    snap(12, `고른 부스는 모두 ${count}개입니다.`, {done:true, act:'print'});
    return S;
  }
},
{
  id:'biggest-number', stage:'5. 재귀·완전탐색', title:'가장 큰 수 만들기', tags:['그리디','정렬','문자열'], time:'1초', mem:'128 MB', level:'도전',
  legend:{'#2f6fed':'지금 끼워 넣을 수', '#f08a24':'지금 옮긴 수', '#9fd8b4':'정렬된 수'},
  complexity:{time:'O(N²)', space:'O(N)'},
  statement:'양의 정수 N개가 주어진다. 이 수들을 한 줄로 이어 붙여 만들 수 있는 가장 큰 수를 출력하라. 예를 들어 3, 30, 34, 5, 9를 이어 붙이면 9534330이 가장 크다.',
  input:'첫째 줄에 N이 주어진다. (1 ≤ N ≤ 6) 둘째 줄에 1 이상 999 이하의 정수 N개가 주어진다.',
  output:'이어 붙여서 만들 수 있는 가장 큰 수를 출력한다.',
  ex:[['5\n3 30 34 5 9','9534330'],['3\n10 2 1','2110'],['4\n12 121 9 98','99812121']],
  hint:'수 두 개 a, b를 어느 순서로 붙일지는 a + b와 b + a(문자열)를 비교해 큰 쪽으로 정한다. 3과 30은 "330"과 "303"이라서 3이 앞이다. 큰 수 우선(숫자 크기 순)으로만 정렬하면 틀린다. 이 비교로 삽입 정렬을 하면 정렬이 끝났을 때 이어 붙인 것이 가장 크다.',
  code:['n = int(input())','nums = input().split()','for i in range(1, n):','    key = nums[i]','    j = i - 1','    while j >= 0 and nums[j] + key < key + nums[j]:','        nums[j + 1] = nums[j]','        j -= 1','    nums[j + 1] = key',"print(''.join(nums))"],
  view:{r:14, y:2.5},
  parse(t){
    const L = t.trim().split(/\n+/);
    const n = Number(L[0]);
    if (!Number.isInteger(n) || n < 1 || n > 6) return 'N은 1 이상 6 이하로 입력하세요.';
    const v = (L[1] || '').trim().split(/\s+/);
    if (v.length !== n || !v.every(x => /^[1-9]\d{0,2}$/.test(x))) return `1~999 사이 정수를 정확히 ${n}개 입력하세요.`;
    return {n, v};
  },
  steps({n, v}){
    const S = [], X = p => (p - (n - 1) / 2) * 1.6;
    const slot = v.map((x, i) => ({x, id:'k' + i}));
    let key = null, gap = null, hot = null, sortedTo = 0, out = '';
    const snap = (line, msg, extra = {}) => {
      const items = [];
      slot.forEach((e, p) => { if (e) items.push({id:e.id, x:X(p), y:0, h:.5 + e.x.length * .7, w:1, bar:true, val:e.x, color: p === hot ? C.swap : p <= sortedTo ? '#9fd8b4' : C.base}); });
      if (key) items.push({id:key.id, x:X(gap), y:0, z:1.7, h:.5 + key.x.length * .7, w:1, bar:true, val:key.x, color:C.cmp});
      if (gap != null) items.push({id:'gp', tag:'빈자리', x:X(gap), y:-1.6});
      items.push({id:'cat', free:true, tag:'이어 붙이면 ' + slot.filter(Boolean).map(e => e.x).join(''), x:0, y:4.2, z:0});
      S.push({line, msg, items, quiz:extra.quiz, pick:extra.pick, out, done:extra.done, meta:{focus: gap != null ? X(gap) : null, act: hot != null ? 'swap' : key ? 'read' : 'idle'},
        vars:{i:extra.i ?? '–', key: key ? `"${key.x}"` : '–', j: extra.j ?? '–', nums:'[' + slot.map(e => e ? `"${e.x}"` : '_').join(', ') + ']'}});
    };
    snap(2, '첫 수는 혼자라서 이미 정렬된 것으로 봅니다. 두 수를 이어 붙인 문자열을 비교해 순서를 정합니다.');
    let asked = false, askedCmp = 0;
    for (let i = 1; i < n; i++) {
      key = slot[i]; slot[i] = null; gap = i;
      let j = i - 1;
      snap(3, `key = "${key.x}"을 빼 들고 왼쪽 수들과 비교합니다.`, {i, j});
      while (j >= 0) {
        const a = slot[j].x, ab = a + key.x, ba = key.x + a, shift = ab < ba;
        const pk = askedCmp < 3 ? (askedCmp++, {ask:`"${a}" 다음에 "${key.x}"를 붙이면 "${ab}", "${key.x}" 다음에 "${a}"를 붙이면 "${ba}"예요. 어느 쪽이 더 클까요?`, acts:[...new Set([ab, ba])].sort(), ans: shift ? ba : (ab >= ba ? ab : ba), why: shift ? `"${ba}"가 더 커요. 그래서 "${key.x}"가 "${a}"보다 앞에 와야 해서 "${a}"를 오른쪽으로 밀어요.` : `"${ab}"가 더 크거나 같아요. "${a}"가 앞에 있는 게 좋아서 "${key.x}"는 여기에 둬요.`}) : null;
        if (!shift) { snap(5, `"${ab}" ≥ "${ba}"이므로 "${a}"가 앞에 있어도 됩니다. 멈춥니다.`, {i, j, pick:pk}); break; }
        snap(5, `"${ab}" < "${ba}"이므로 "${key.x}"가 "${a}" 앞에 와야 합니다.`, {i, j, pick:pk,
          quiz: !asked ? (asked = true, {q:`"3"과 "30" 중 앞에 와야 하는 것은? (이어 붙인 "330"과 "303"을 비교)`, opts:['"3"','"30"'], ans:0, why:'"330"이 "303"보다 크므로 3을 앞에 둡니다. 숫자 크기가 아니라 이어 붙인 결과로 비교해야 합니다.'}) : null});
        slot[j + 1] = slot[j]; slot[j] = null; hot = j + 1; gap = j;
        snap(6, `"${a}"를 오른쪽으로 한 칸 밀었습니다.`, {i, j});
        hot = null; j--;
      }
      slot[j + 1] = key; key = null; gap = null; sortedTo = i;
      snap(8, `빈자리 ${j + 1}번에 key를 끼워 넣었습니다. 앞 ${i + 1}개가 정리되었습니다.`, {i, j});
    }
    const res = slot.map(e => e.x).join('');
    out = res + '\n';
    snap(9, `이어 붙인 "${res}"가 가장 큰 수입니다.`, {done:true, act:'print'});
    return S;
  }
}
);
Object.assign(JSOL, {
"matryoshka":"import java.util.*;\n\npublic class Main {\n    static int k;\n\n    static int count(int d) {\n        if (d == 0) return 0;\n        int total = 1;\n        for (int i = 0; i < k; i++) {\n            total += count(d - 1);\n        }\n        return total;\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        k = sc.nextInt();\n        int depth = sc.nextInt();\n        System.out.println(count(depth));\n    }\n}\n",
"outfit":"import java.util.*;\n\npublic class Main {\n    static int n, r;\n    static ArrayList<Integer> picked = new ArrayList<>();\n\n    static void choose(int start) {\n        if (picked.size() == r) {\n            StringBuilder sb = new StringBuilder();\n            for (int i = 0; i < picked.size(); i++) {\n                if (i > 0) sb.append(' ');\n                sb.append(picked.get(i));\n            }\n            System.out.println(sb);\n            return;\n        }\n        for (int i = start; i <= n; i++) {\n            picked.add(i);\n            choose(i + 1);\n            picked.remove(picked.size() - 1);\n        }\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        n = sc.nextInt();\n        r = sc.nextInt();\n        choose(1);\n    }\n}\n",
"lock-code":"import java.util.*;\n\npublic class Main {\n    static int n;\n    static boolean[] used;\n    static ArrayList<Integer> path = new ArrayList<>();\n\n    static void dfs() {\n        if (path.size() == n) {\n            StringBuilder sb = new StringBuilder();\n            for (int i = 0; i < n; i++) {\n                if (i > 0) sb.append(' ');\n                sb.append(path.get(i));\n            }\n            System.out.println(sb);\n            return;\n        }\n        for (int x = 1; x <= n; x++) {\n            if (!used[x]) {\n                used[x] = true;\n                path.add(x);\n                dfs();\n                path.remove(path.size() - 1);\n                used[x] = false;\n            }\n        }\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        n = sc.nextInt();\n        used = new boolean[n + 1];\n        dfs();\n    }\n}\n",
"coin-change":"import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int count = 0;\n        int[] coins = {500, 100, 50, 10};\n        for (int coin : coins) {\n            count += n / coin;\n            n %= coin;\n        }\n        System.out.println(count);\n    }\n}\n",
"booth-select":"import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] s = new int[n];\n        int[] e = new int[n];\n        for (int i = 0; i < n; i++) {\n            s[i] = sc.nextInt();\n            e[i] = sc.nextInt();\n        }\n        for (int i = 1; i < n; i++) {\n            int ks = s[i], ke = e[i];\n            int j = i - 1;\n            while (j >= 0 && (e[j] > ke || (e[j] == ke && s[j] > ks))) {\n                s[j + 1] = s[j];\n                e[j + 1] = e[j];\n                j--;\n            }\n            s[j + 1] = ks;\n            e[j + 1] = ke;\n        }\n        int end = 0;\n        int count = 0;\n        for (int i = 0; i < n; i++) {\n            if (s[i] >= end) {\n                count++;\n                end = e[i];\n            }\n        }\n        System.out.println(count);\n    }\n}\n",
"biggest-number":"import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        String[] nums = new String[n];\n        for (int i = 0; i < n; i++) nums[i] = sc.next();\n        for (int i = 1; i < n; i++) {\n            String key = nums[i];\n            int j = i - 1;\n            while (j >= 0 && (nums[j] + key).compareTo(key + nums[j]) < 0) {\n                nums[j + 1] = nums[j];\n                j--;\n            }\n            nums[j + 1] = key;\n        }\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i++) sb.append(nums[i]);\n        System.out.println(sb);\n    }\n}\n",
});
HG_ORDER = ["add-two", "apple-split", "receipt", "even-odd-light", "piggy-bank", "block-pyramid", "handshake", "sum-race", "pass-check", "tallest", "reverse-train", "seat-rotate", "palindrome", "caesar", "compress", "robot-cmd", "snail", "block-drop", "plate-stack", "bracket", "warmer-day", "ride-queue", "circle-out", "sushi-rail", "window-peak", "hot-potato", "attendance", "fruit-stock", "webtoon-cache", "anagram", "bubble-sort", "insertion-cards", "report-sort", "updown", "locker-search", "lamp-radius", "two-boxes", "visit-window", "shortest-sum", "rain-sum", "fast-queries", "farm-sum", "matryoshka", "hanoi", "folder-size", "mural-tiles", "all-lights", "outfit", "lock-code", "queens", "coin-change", "booth-select", "biggest-number", "fuel-stops", "min-brackets", "clay-merge", "maze-bfs", "island-count", "fire-maze", "button-bfs", "leaf-count", "er-heap", "org-depth", "running-median", "one-transfer", "subway-dijkstra", "delivery-town", "wall-break", "find-leader", "friend-groups", "same-group", "bridge-cost", "stairs", "grid-paths", "snack-bag", "typo-fix", "park-day", "truck-capacity", "power-restore"];
P.sort((a, b) => a.stage.localeCompare(b.stage) || ((HG_ORDER.indexOf(a.id) + 1 || 999) - (HG_ORDER.indexOf(b.id) + 1 || 999)));
var THINK_D = {
'matryoshka':{
  goal:'인형 안에 인형이 K개씩 D단계까지 들어 있을 때 인형이 모두 몇 개인지 재귀로 세는 문제예요.',
  ask:[{q:'count(d)가 하는 일을 말로 정하면?', opts:[
    {t:'d단계 인형 하나를 열었을 때 나오는 인형의 수 (자기 자신 포함)', ok:true, why:'이렇게 정해 두면 count(d) = 1 + K × count(d - 1)로 같은 모양의 작은 문제가 돼요.'},
    {t:'인형의 크기', ok:false, why:'이 문제는 크기가 아니라 개수를 세요.'},
    {t:'가장 안쪽 인형의 번호', ok:false, why:'안쪽 하나만이 아니라 전체 개수가 필요해요.'}]},
   {q:'재귀를 멈추는 종료 조건은?', opts:[
    {t:'d가 0이면 0을 돌려준다', ok:true, why:'가장 작은 인형 안은 비어 있어서 더 셀 것이 없어요.'},
    {t:'total이 1이면 멈춘다', ok:false, why:'total은 계속 변하는 값이라 멈추는 기준이 될 수 없어요.'},
    {t:'종료 조건이 필요 없다', ok:false, why:'없으면 count(-1), count(-2)…로 끝없이 호출해 오류가 나요.'}]}],
  hand:'닫힌 안쪽 인형을 골라 열고, 재귀 호출이 끝나면 total이 어떻게 바뀌는지 확인해요.',
  hints:['count(d)를 "d단계 인형 하나가 가진 인형 수"로 정의해요.','d가 0이면 0, 아니면 자기 자신 1개에 안쪽 K개의 count(d - 1)을 더해요.','K번 반복하며 total += count(d - 1)을 하고 마지막에 total을 돌려줘요.'],
  pseudo:'K, D를 읽는다\n함수 count(d):\n    d가 0이면 0을 돌려준다\n    total = 1   # 자기 자신\n    K번 반복:\n        total에 count(d - 1)을 더한다\n    total을 돌려준다\ncount(D)를 출력한다',
  keys:['종료 조건: d == 0이면 0','자기 자신 1개 + 안쪽 K개가 각각 가진 수','같은 모양의 작은 문제(d - 1)로 줄어든다','돌려받은 값을 total에 더한다']},
'outfit':{
  goal:'N벌 중 R벌을 고르는 모든 조합을 사전 순으로 출력하는 문제예요.',
  ask:[{q:'같은 옷 조합이 순서만 바뀌어 두 번 나오지 않게 하려면?', opts:[
    {t:'다음 옷은 방금 고른 옷보다 큰 번호부터 고른다', ok:true, why:'번호를 늘리는 방향으로만 고르면 [1, 3]만 나오고 [3, 1]은 나오지 않아요.'},
    {t:'모든 순서를 만들고 나중에 중복을 지운다', ok:false, why:'가능은 하지만 불필요하게 많이 만들어서 느려요.'},
    {t:'항상 1번부터 다시 고른다', ok:false, why:'같은 옷을 두 번 고르거나 순서만 다른 조합이 생겨요.'}]},
   {q:'재귀에서 돌아온 뒤 picked.pop()을 하는 이유는?', opts:[
    {t:'방금 고른 옷을 빼서 같은 자리에 다른 옷을 시도하려고', ok:true, why:'이렇게 선택을 되돌리는 것이 백트래킹이에요.'},
    {t:'출력을 지우려고', ok:false, why:'출력은 이미 끝났고 지워지지 않아요.'},
    {t:'N을 줄이려고', ok:false, why:'N은 바뀌지 않아요.'}]}],
  hand:'옷을 고르고 되돌아오는 과정을 따라가며, 다음에 시도할 옷을 직접 눌러 보세요.',
  hints:['picked에 지금까지 고른 옷을 담아요.','R벌이 모이면 출력하고 돌아와요.','for i in range(start, n + 1)로 옷을 고르고 choose(i + 1)을 부른 뒤 pop해요.'],
  pseudo:'N, R을 읽고 picked = 빈 목록\n함수 choose(start):\n    picked가 R벌이면 출력하고 끝낸다\n    i를 start부터 N까지:\n        i를 picked에 넣는다\n        choose(i + 1)\n        picked에서 i를 뺀다\nchoose(1)',
  keys:['번호가 커지는 방향으로만 고른다 (start)','R벌이 되면 출력하고 돌아온다','고른 뒤 재귀, 돌아오면 되돌린다 (백트래킹)','다음 호출은 i + 1부터']},
'lock-code':{
  goal:'1~N을 한 번씩 써서 만들 수 있는 모든 번호를 사전 순으로 출력하는 문제예요.',
  ask:[{q:'옷 코디(조합)와 이 문제(순열)의 가장 큰 차이는?', opts:[
    {t:'순서가 다르면 다른 번호라서 매번 1번부터 다시 고른다', ok:true, why:'[1, 2]와 [2, 1]이 서로 다른 번호예요. 그래서 start가 아니라 used로 중복만 막아요.'},
    {t:'조합과 똑같다', ok:false, why:'조합은 순서를 무시하지만 번호는 순서가 달라야 다른 번호예요.'},
    {t:'숫자를 두 번 쓸 수 있다', ok:false, why:'문제에서 서로 다른 숫자를 쓰라고 했어요.'}]}],
  hand:'칸을 채우며 쓸 수 있는 숫자를 눌러 보고, 막다른 길에서 되돌아오는 때를 확인해요.',
  hints:['path에 지금까지 넣은 숫자를, used에 쓴 숫자를 표시해요.','path가 N개면 출력하고 돌아와요.','x를 쓰면 used[x] = True, 돌아오면 used[x] = False로 되돌려요.'],
  pseudo:'N을 읽고 path = 빈 목록, used = 모두 거짓\n함수 dfs():\n    path가 N개이면 출력하고 끝낸다\n    x를 1부터 N까지:\n        x가 아직 안 쓰였으면:\n            x를 쓰고 path에 넣는다\n            dfs()\n            path에서 빼고 x를 다시 안 쓴 것으로 되돌린다\ndfs()',
  keys:['칸마다 쓸 수 있는 숫자를 1부터 차례로 시도한다','이미 쓴 숫자는 used로 건너뛴다','다 채우면 출력하고 돌아온다','돌아오면 path와 used를 모두 되돌린다']},
'coin-change':{
  goal:'거스름돈을 가장 적은 동전으로 주는 개수를 구하는 문제예요.',
  ask:[{q:'동전을 가장 적게 쓰는 방법은?', opts:[
    {t:'가장 큰 동전부터 최대한 쓴다', ok:true, why:'500원 하나가 100원 다섯 개를 대신해서 개수가 줄어요. 이 동전들은 서로 배수라서 항상 최적이에요.'},
    {t:'가장 작은 동전부터 쓴다', ok:false, why:'10원만 쓰면 개수가 너무 많아져요.'},
    {t:'아무거나 쓴다', ok:false, why:'순서에 따라 개수가 달라져요.'}]},
   {q:'동전이 1원, 3원, 4원이고 6원을 만들 때 큰 것부터 쓰면?', opts:[
    {t:'3+3 = 2개가 나온다', ok:false, why:'큰 것부터면 4원 하나를 먼저 쓰게 돼요.'},
    {t:'4+1+1 = 3개로 최적이 아니다', ok:true, why:'동전 단위가 배수 관계가 아니면 큰 것부터가 틀릴 수 있어요. 그래서 이 문제의 동전 조건이 중요해요.'},
    {t:'항상 최적이다', ok:false, why:'이 예처럼 아닐 수 있어요.'}]}],
  hand:'동전마다 몇 개를 쓰고 남은 금액이 얼마인지 맞혀 보세요.',
  hints:['큰 동전부터 차례로 봐요.','쓸 개수는 남은 금액 // 동전, 남은 금액은 남은 금액 % 동전.','개수를 모두 더해 출력해요.'],
  pseudo:'N을 읽고 개수 = 0\n동전 500, 100, 50, 10 순서로:\n    개수에 N // 동전을 더한다\n    N을 N % 동전으로 바꾼다\n개수를 출력한다',
  keys:['큰 동전부터 쓴다 (그리디)','몫은 쓰는 개수, 나머지는 남은 금액','동전이 서로 배수 관계라서 최적','개수를 누적해서 출력']},
'booth-select':{
  goal:'시간이 겹치지 않게 가장 많은 부스를 고르는 문제예요. 무엇을 기준으로 고를지가 핵심이에요.',
  ask:[{q:'가장 많이 고르려면 어떤 부스부터 고를까요?', opts:[
    {t:'먼저 시작하는 부스', ok:false, why:'아주 길게 이어지는 부스를 먼저 고르면 뒤 부스를 모두 놓쳐요.'},
    {t:'체험 시간이 짧은 부스', ok:false, why:'짧아도 중간에 걸쳐 있으면 양쪽 부스를 막을 수 있어요.'},
    {t:'끝나는 시각이 이른 부스', ok:true, why:'일찍 끝날수록 뒤에 남는 시간이 길어서 더 많이 넣을 수 있어요.'}]}],
  hand:'끝나는 순서대로 부스를 볼 때마다 고를지 건너뛸지 정해요.',
  hints:['부스를 (끝, 시작) 순으로 정렬해요.','end에는 마지막으로 고른 부스의 끝 시각을 담아요. 처음은 0.','시작 >= end이면 고르고 count를 늘리고 end를 갱신해요.'],
  pseudo:'N과 부스들(시작, 끝)을 읽는다\n끝나는 시각이 이른 순서로 정렬한다\nend = 0, count = 0\n부스마다:\n    시작이 end 이상이면:\n        count를 1 늘리고 end를 그 부스의 끝으로 바꾼다\ncount를 출력한다',
  keys:['끝나는 시각 순으로 정렬한다','end는 마지막으로 고른 부스의 끝','시작 >= end이면 겹치지 않는다 (끝과 시작이 같아도 된다)','고르면 end를 갱신한다']},
'biggest-number':{
  goal:'수들을 이어 붙여 가장 큰 수를 만드는 문제예요. 두 수의 앞뒤 순서를 어떻게 정할지가 핵심이에요.',
  ask:[{q:'3과 30은 어느 쪽이 앞에 와야 할까요?', opts:[
    {t:'30이 앞 (330보다 303이 크니까)', ok:false, why:'계산이 반대예요. "330"과 "303"을 비교하면 330이 더 커요.'},
    {t:'3이 앞 ("330"이 "303"보다 크니까)', ok:true, why:'두 수를 이어 붙인 결과를 직접 비교하면 돼요.'},
    {t:'크기가 큰 30이 앞', ok:false, why:'숫자 크기가 아니라 이어 붙인 결과의 크기로 정해요.'}]}],
  hand:'두 수를 이어 붙인 모양을 비교해 어느 쪽이 앞에 갈지 골라요.',
  hints:['수를 문자열로 다뤄요.','a가 b보다 앞이려면 a + b가 b + a보다 커야 해요.','이 비교로 삽입 정렬을 하고 이어 붙여 출력해요.'],
  pseudo:'N과 수들을 문자열로 읽는다\n삽입 정렬로 정렬한다 (비교 기준: a가 b 앞에 오려면 a + b > b + a)\n정렬된 수를 모두 이어 붙여 출력한다',
  keys:['숫자 크기가 아니라 이어 붙인 결과(a + b와 b + a)를 비교','a + b < b + a이면 b가 앞','이 비교로 정렬하면 전체가 최적','문자열 비교는 길이가 같을 때 숫자 비교와 같다']}
};
for (const p of P) if (THINK_D[p.id] && !p.think) p.think = THINK_D[p.id];

for (const { python, java, ...problem } of remainingLessons) {
  P.push(problem);
  PSOL[problem.id] = python.trim() + '\n';
  JSOL[problem.id] = java.trim() + '\n';
}
const curriculumOrder = new Map(HG_ORDER.map((id, index) => [id, index]));
P.sort((a, b) => a.stage.localeCompare(b.stage) ||
  (curriculumOrder.get(a.id) ?? Infinity) - (curriculumOrder.get(b.id) ?? Infinity));

export { P as problems, C as colors, PSOL as pythonSolutions, JSOL as javaSolutions };
