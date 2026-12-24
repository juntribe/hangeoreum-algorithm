import { colors as C, javaSolutions as JSOL, pythonSolutions as PSOL } from '../problems.js';
import { modelPseudo } from './pseudoCards.js';
import { autoFocus, cleanFocus } from '../visualization/focus.js';
import { legendOf } from '../visualization/legend.js';
import { normalizeOutput } from '../runtimes/judge.js';
import { createRunner } from '../runtimes/runner.js';
import { javaGuide } from './javaGuide.js';
import { problemCases } from './cases.js';
import { makeVerifier } from './review/review.js';

export function mountLearningSession(root, { onStep, onMode, onLock, onPlaying, onScene, onActivity, onApproachComplete, onGraded = () => {} }) {
  /* ---------- 화면 ---------- */
  const $ = id => root.querySelector("#" + id);
  const controller = new AbortController();
  const listen = (target, name, listener) => target.addEventListener(name, listener, {signal: controller.signal});
  let scene = null, scenePick = null;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const store = {get(k){ try { return localStorage.getItem(k); } catch { return null; } }, set(k,v){ try { localStorage.setItem(k,v); } catch {} }};
  let prob, steps = [], cur = 0, timer = null, mode = 'code', errLine = null, lang = store.get('hg-lang') === 'java' ? 'java' : 'py';
  const codeKey = () => 'hg-code2-' + prob.id + (lang === 'java' ? '-java' : '');
  /* 시작 코드: 문제별 정답 흐름 없이 뼈대만 준다 (사용자 결정 12-14). 문제가 꼭 필요한 뼈대를 주려면 p.skeleton = {py, java} */
  const SKEL = {
    py:'# 여기에 풀이를 작성하세요.\n# 입력은 input()으로 한 줄씩 읽고, 답은 print()로 출력해요.\n\n',
    java:'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // 여기에 풀이를 작성하세요.\n        \n    }\n}\n'
  };
  const starter = () => (prob.skeleton && prob.skeleton[lang]) || SKEL[lang];
  /* 빠진 import 찾기: 실제 Java/Python에서 컴파일·실행 오류가 날 곳을 미리 알려 준다 */
  const JPKG = {Scanner:'java.util', ArrayList:'java.util', List:'java.util', LinkedList:'java.util', ArrayDeque:'java.util', Deque:'java.util', Queue:'java.util', Stack:'java.util',
    HashMap:'java.util', Map:'java.util', HashSet:'java.util', Set:'java.util', TreeMap:'java.util', TreeSet:'java.util', LinkedHashMap:'java.util', LinkedHashSet:'java.util',
    PriorityQueue:'java.util', Arrays:'java.util', Collections:'java.util', StringTokenizer:'java.util', Iterator:'java.util',
    BufferedReader:'java.io', InputStreamReader:'java.io', IOException:'java.io', BufferedWriter:'java.io', OutputStreamWriter:'java.io'};
  const PYIMP = [[/\bdeque\s*\(/, 'deque', 'from collections import deque'], [/\bdefaultdict\s*\(/, 'defaultdict', 'from collections import defaultdict'], [/\bCounter\s*\(/, 'Counter', 'from collections import Counter'],
    [/\bheapq\./, 'heapq', 'import heapq'], [/\bmath\./, 'math', 'import math'], [/\bsys\./, 'sys', 'import sys'], [/\bbisect\./, 'bisect', 'import bisect'],
    [/\bpermutations\s*\(/, 'permutations', 'from itertools import permutations'], [/\bcombinations\s*\(/, 'combinations', 'from itertools import combinations'],
    [/\bbisect_left\s*\(/, 'bisect_left', 'from bisect import bisect_left'], [/\bbisect_right\s*\(/, 'bisect_right', 'from bisect import bisect_right']];
  function missingImports(src, lg){
    const strip = lg === 'java' ? src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, '""')
                                : src.replace(/#.*$/gm, '').replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, '""');
    const out = [], notes = [];
    if (lg === 'java') {
      const imps = [...strip.matchAll(/^\s*import\s+([\w.]+(?:\.\*)?)\s*;/gm)].map(m => m[1]);
      const body = strip.replace(/^\s*import\s+[^;]*;/gm, '');
      const need = new Map();
      for (const [cls, pkg] of Object.entries(JPKG)) {
        if (!new RegExp('(^|[^.\\w])' + cls + '\\b').test(body)) continue;
        if (imps.includes(pkg + '.*') || imps.includes(pkg + '.' + cls)) continue;
        need.set(cls, pkg);
      }
      const byPkg = new Map(); for (const [cls, pkg] of need) byPkg.set(pkg, [...(byPkg.get(pkg) || []), cls]);
      for (const [pkg, cs] of byPkg) out.push(cs.length > 1 ? `import ${pkg}.*;` : `import ${pkg}.${cs[0]};`);
      if (/\bBufferedReader\b/.test(body) && /readLine\s*\(/.test(body) && !/main\s*\([^)]*\)\s*throws\b/.test(body)) notes.push('BufferedReader의 readLine()을 쓰면 실제 Java에서는 main 옆에 <code>throws IOException</code>이 필요해요.');
    } else {
      for (const [re, name, line] of PYIMP) {
        if (!re.test(strip)) continue;
        const has = new RegExp('^\\s*(import\\s+' + name.split('.')[0] + '\\b|from\\s+\\w+\\s+import\\s+[^\\n]*\\b' + name + '\\b)', 'm').test(strip);
        if (!has && !out.includes(line)) out.push(line);
      }
    }
    return {lines:out, notes};
  }
  function showImports(){
    const m = missingImports(ed.value, lang);
    if (!m.lines.length && !m.notes.length) { $('impNote').innerHTML = ''; return m; }
    $('impNote').innerHTML = `<div class="imp">${m.lines.length ? (lang === 'java'
        ? `import가 빠졌어요: ${m.lines.map(l => `<code>${esc(l)}</code>`).join(' ')}<br>실제 Java라면 컴파일 오류가 나요. 여기서는 자동으로 채워서 실행했어요.`
        : `import가 빠졌어요: ${m.lines.map(l => `<code>${esc(l)}</code>`).join(' ')}<br>파이썬은 import 없이 쓰면 NameError가 나요.`) : ''}
      ${m.notes.length ? (m.lines.length ? '<br>' : '') + m.notes.join('<br>') : ''}
      ${m.lines.length ? '<br><button id="impFix">맨 위에 import 추가하기</button>' : ''}</div>`;
    return m;
  }
  listen($('impNote'), 'click', e => {
    if (e.target.id !== 'impFix') return;
    const m = missingImports(ed.value, lang);
    const v = ed.value, lines = v.split('\n');
    let at = 0; while (at < lines.length && /^\s*(import|from|package)\b/.test(lines[at])) at++;
    lines.splice(at, 0, ...m.lines);
    ed.value = lines.join('\n'); ed.dispatchEvent(new Event('input')); showImports();
  });

  // ③ 풀이 코드: 단계(step.line)는 Python 줄 번호라서, Java를 고르면 이어 둔 Java 줄로 바꿔 강조한다.
  let guide = null;
  function showGuideCode(){
    const ready = javaGuide(prob.id);
    guide = lang === 'java' ? ready : null;
    $('code').innerHTML = (guide?.code ?? prob.code).map(l => `<div>${sxLine(l, Boolean(guide))}</div>`).join('');
    for (const button of $('guideLang').children) button.setAttribute('aria-pressed', button.dataset.lang === lang);
    $('guideLangNote').hidden = lang !== 'java' || Boolean(ready);
  }
  const guideLines = step => (guide ? guide.lines[step?.line] ?? [] : [step?.line]);

  function loadProblemEditor(p){
    showGuideCode();
    $('which').innerHTML = p.ex.map((e,i) => `<option value="${i}">예제 ${i+1} 입력 불러오기</option>`).join('');
    $('gwhich').innerHTML = p.ex.map((e,i) => `<option value="${i}">예제 ${i+1} 따라가기</option>`).join('');
    $('mine').value = p.ex[0][0];
    $('lang').value = lang;
    $('src').value = store.get(codeKey()) ?? starter();
    runLabel();
    $('runOutput').hidden = true; $('judge').innerHTML = ''; $('banner').innerHTML = ''; $('impNote').innerHTML = '';
    onGraded(null);
    syncEditor();
  }

  /* ---------- 편집기 ---------- */
  const LH = 24, PAD = 10, ed = $('src');
  const SXK = {
    py: /^(def|return|if|elif|else|for|while|in|not|and|or|is|import|from|as|class|pass|break|continue|None|True|False|lambda|global|try|except|with|yield)$/,
    java: /^(public|private|static|void|class|return|if|else|for|while|do|new|import|final|break|continue|null|true|false|this|throws|throw|try|catch|switch|case|extends)$/
  };
  const SXT = /^(int|long|double|float|char|boolean|byte|short|String|Scanner|System|Math|Integer|Long|Double|Character|Arrays|Collections|ArrayList|LinkedList|ArrayDeque|Stack|List|Queue|Deque|Map|HashMap|TreeMap|LinkedHashMap|Set|HashSet|TreeSet|LinkedHashSet|PriorityQueue|StringBuilder|StringTokenizer|BufferedReader|InputStreamReader|print|input|range|len|list|str|map|sorted|min|max|sum|abs|enumerate|deque)$/;
  function sxLine(src, java){
    const re = java ? /(\/\/.*$)|("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?)|(\b\d+(?:\.\d+)?[lLdD]?\b)|([A-Za-z_]\w*)(\s*\()?/g
                    : /(#.*$)|("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(\s*\()?/g;
    let out = '', last = 0, m;
    const kw = java ? SXK.java : SXK.py;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index)); last = re.lastIndex;
      if (m[1]) out += `<span class="sx-c">${esc(m[1])}</span>`;
      else if (m[2]) out += `<span class="sx-s">${esc(m[2])}</span>`;
      else if (m[3]) out += `<span class="sx-n">${esc(m[3])}</span>`;
      else {
        const w = m[4], c = kw.test(w) ? 'sx-k' : SXT.test(w) ? 'sx-t' : m[5] ? 'sx-f' : '';
        out += (c ? `<span class="${c}">${esc(w)}</span>` : esc(w)) + (m[5] ? esc(m[5]) : '');
      }
    }
    return out + esc(src.slice(last));
  }
  const sxCode = (src, java) => src.split('\n').map(l => sxLine(l, java)).join('\n');
  function syncEditor(){
    const n = ed.value.split('\n').length;
    $('gut').innerHTML = Array.from({length:n}, (_,i) => `<div>${i+1}</div>`).join('');
    $('gut').style.height = ed.offsetHeight + 'px';
    $('gut').scrollTop = ed.scrollTop;
    const sx = $('sx');
    sx.innerHTML = sxCode(ed.value, lang === 'java') + '\n';
    sx.scrollTop = ed.scrollTop; sx.scrollLeft = ed.scrollLeft;
    placeHL();
  }
  function placeHL(){
    const s = mode === 'code' && steps[cur], line = errLine && cur === steps.length-1 ? errLine : s && s.line;
    const h = $('hl');
    if (!line) { h.style.display = 'none'; return; }
    h.style.display = 'block';
    h.classList.toggle('err', !!(errLine && line === errLine && cur === steps.length-1));
    h.style.top = (PAD + (line-1)*LH - ed.scrollTop) + 'px';
  }
  function revealLine(line){
    const top = PAD + (line-1)*LH;
    if (top < ed.scrollTop || top + LH > ed.scrollTop + ed.clientHeight) ed.scrollTop = top - ed.clientHeight/2;
  }
  listen(ed, 'input', () => {
    if (activeRun) {
      cancelRun('코드가 바뀌어 이전 실행을 중지했어요.');
      load([], '새 코드로 다시 실행해 보세요.');
    }
    syncEditor(); store.set(codeKey(), ed.value); onActivity(prob.id, mode, 'working');
  });
  listen(ed, 'scroll', syncEditor);
  const editorObserver = new ResizeObserver(syncEditor);
  editorObserver.observe(ed);
  let escaped = false;
  listen(ed, 'keydown', e => {
    if (e.key === 'Escape') { escaped = true; return; }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runCode(); return; }
    const v = ed.value, a = ed.selectionStart, b = ed.selectionEnd;
    const put = t => { ed.setRangeText(t, a, b, 'end'); ed.dispatchEvent(new Event('input')); };
    if (e.key === 'Tab' && !escaped && !e.shiftKey) { e.preventDefault(); put('    '); }
    else if (e.key === 'Enter') {
      const ls = v.lastIndexOf('\n', a-1) + 1, line = v.slice(ls, a);
      let ind = line.match(/^ */)[0];
      if (/[:{]\s*$/.test(line)) ind += '    ';
      e.preventDefault();
      if (/\{\s*$/.test(line) && v[a] === '}') { ed.setRangeText('\n' + ind + '\n' + ind.slice(4), a, b, 'end'); ed.selectionStart = ed.selectionEnd = a + 1 + ind.length; ed.dispatchEvent(new Event('input')); }
      else put('\n' + ind);
    }
    else if (e.key === '}' && a === b) {
      const ls = v.lastIndexOf('\n', a-1) + 1, before = v.slice(ls, a);
      if (/^ {4,}$/.test(before)) { e.preventDefault(); ed.setRangeText(before.slice(4) + '}', ls, a, 'end'); ed.dispatchEvent(new Event('input')); }
    }
    else if (e.key === 'Backspace' && a === b && a > 0) {
      const ls = v.lastIndexOf('\n', a-1) + 1, before = v.slice(ls, a);
      if (before.length && /^ +$/.test(before) && before.length % 4 === 0) { e.preventDefault(); ed.setRangeText('', a-4, a, 'end'); ed.dispatchEvent(new Event('input')); }
    }
    escaped = false;
  });

  /* ---------- 브라우저 코드 실행 ---------- */
  const runner = createRunner();
  let pythonStatus = 'idle', pythonTask = null, activeRun = null, stdinShown = '';

  function showRunStatus(message){
    const status = $('runStatus');
    status.textContent = message;
    status.hidden = !message;
  }

  function runLabel(){
    const run = $('run');
    run.disabled = Boolean(activeRun) || (lang === 'py' && pythonStatus === 'loading');
    run.textContent = activeRun ? '실행 중…'
      : lang === 'py' && pythonStatus === 'loading' ? 'Python 준비 중…'
      : lang === 'py' && pythonStatus === 'failed' ? 'Python 다시 불러오기' : '▶ 실행';
    $('stopRun').hidden = !activeRun;
  }

  function preparePython(){
    if (lang !== 'py' || pythonTask || pythonStatus === 'ready') return;
    const retry = pythonStatus === 'failed';
    pythonStatus = 'loading';
    runLabel();
    const request = runner.preparePython();
    pythonTask = request;
    request.then(() => {
      if (pythonTask !== request || controller.signal.aborted) return;
      pythonTask = null;
      pythonStatus = 'ready';
      if (retry && lang === 'py' && !activeRun) showRunStatus('');
      runLabel();
    }, () => {
      if (pythonTask !== request || controller.signal.aborted) return;
      pythonTask = null;
      pythonStatus = 'failed';
      if (lang === 'py') showRunStatus('Python을 불러오지 못했어요. 연결을 확인한 뒤 다시 시도해 보세요.');
      runLabel();
    });
  }

  function resetRunner(){
    pythonTask = null;
    pythonStatus = 'idle';
    runner.cancel();
  }

  function cancelRun(message = ''){
    if (!activeRun) return;
    activeRun = null;
    resetRunner();
    showRunStatus(message);
    runLabel();
    if (message && mode === 'code') preparePython();
  }

  const HINTS = {SyntaxError:'문법이 맞지 않아요. 괄호, 콜론(:), 따옴표를 확인해 보세요.', IndentationError:'들여쓰기가 맞지 않아요.',
    NameError:'아직 만들지 않은 이름(변수나 함수)을 사용했어요.', TypeError:'자료형이 맞지 않아요. 문자열과 숫자를 섞어 쓰지 않았는지 확인해 보세요.',
    IndexError:'리스트의 범위를 벗어난 위치에 접근했어요.', ValueError:'값을 바꿀 수 없어요. 예를 들어 int()에 숫자가 아닌 문자열을 넣었을 수 있어요.',
    ZeroDivisionError:'0으로 나눴어요.', ArithmeticException:'0으로 나눴어요.', CompileError:'컴파일 오류예요.',
    ArrayIndexOutOfBoundsException:'배열의 범위를 벗어난 칸에 접근했어요. 인덱스는 0부터 길이-1까지예요.', IndexOutOfBoundsException:'리스트의 범위를 벗어난 위치에 접근했어요.',
    StringIndexOutOfBoundsException:'문자열의 범위를 벗어난 위치에 접근했어요.', NullPointerException:'값이 비어 있는(null) 변수를 사용했어요.',
    NumberFormatException:'숫자로 바꿀 수 없는 문자열이에요.', InputMismatchException:'입력 형식이 맞지 않아요. 숫자를 기대했는데 다른 값이 들어왔어요.',
    NoSuchElementException:'더 읽을 입력이나 꺼낼 원소가 없어요. Scanner라면 오른쪽 입력(stdin) 칸에 값이 충분한지 확인해 보세요.', EmptyStackException:'비어 있는 스택에서 꺼내려 했어요.', StackOverflowError:'재귀 호출이 너무 깊어요. 종료 조건을 확인해 보세요.',
    NegativeArraySizeException:'배열 크기가 음수예요.', InternalError:'해석기 내부 오류예요. 이 코드를 알려 주시면 고칠게요.', EOFError:'입력을 더 읽으려 했지만 남은 입력이 없어요. 오른쪽 입력(stdin) 칸에 값을 더 넣어 보세요.', STEP_LIMIT:'실행 단계가 4000개를 넘어서 멈췄어요. 끝나지 않는 반복문이 없는지 확인해 보세요.'};
  function explain(err){
    const kind = err.msg === 'STEP_LIMIT' ? 'STEP_LIMIT' : err.msg.split(':')[0];
    let hint = HINTS[kind] || '실행 중 오류가 났어요.';
    if (kind === 'NameError') { const nm = (err.msg.match(/name '(\w+)'/) || [])[1], im = PYIMP.find(x => x[1] === nm); if (im) hint = `${nm}은(는) import해야 쓸 수 있어요. 맨 위에 ${im[2]} 를 적어 주세요.`; }
    if (kind === 'CompileError') return (err.line ? `${err.line}번째 줄 ` : '') + '컴파일 오류: ' + err.msg.replace(/^CompileError: /, '');
    return (err.line ? `${err.line}번째 줄에서 멈췄어요. ` : '') + hint + (kind === 'STEP_LIMIT' ? '' : `\n(${err.msg})`);
  }

  async function runCode(){
    if (mode !== 'code' || activeRun) return;
    if (lang === 'py' && pythonStatus !== 'ready') {
      preparePython();
      return;
    }
    const request = { lang, source: ed.value, input: $('mine').value, cases: problemCases(prob) };
    activeRun = request;
    store.set(codeKey(), request.source);
    onActivity(prob.id, mode, 'working');
    showImports();
    load([], '코드를 실행하고 있어요.');
    $('runOutput').hidden = true; $('judge').innerHTML = ''; $('banner').innerHTML = '';
    onGraded(null);
    showRunStatus('예제와 경계 사례를 검사하고 있어요.');
    runLabel();

    let evaluation;
    try {
      evaluation = await runner.run(request);
    } catch (error) {
      if (activeRun !== request) return;
      activeRun = null;
      resetRunner();
      const message = error.name === 'TimeoutError'
        ? '실행 시간이 초과됐어요. 반복문의 종료 조건을 확인해 보세요.'
        : '코드 실행기를 다시 시작해야 해요. 다시 실행해 보세요.';
      showRunStatus(message);
      load([], message);
      runLabel();
      return;
    }
    if (activeRun !== request || controller.signal.aborted) return;
    activeRun = null;
    showRunStatus('');
    runLabel();

    const { results, replay } = evaluation;
    $('stdout').textContent = replay.err ? [replay.out, explain(replay.err)].filter(Boolean).join('\n') : replay.out || '(출력 없음)';
    $('runOutput').hidden = false;
    const cards = results.map(result => {
      const label = esc(result.label);
      if (result.ok) return '<div class="ok">' + label + ' 통과</div>';
      const details = result.err ? esc(result.err.msg === 'STEP_LIMIT' ? '실행 단계 초과' : result.err.msg)
        : '내 출력 ' + esc(JSON.stringify(normalizeOutput(result.out, result.aligned)))
          + ' · 기대 ' + esc(JSON.stringify(normalizeOutput(result.expected, result.aligned)));
      const description = result.description ? esc(result.description) + '<br>' : '';
      return '<div class="no"><b>' + label + ' ' + (result.err ? '오류' : '틀림')
        + '</b><br>' + description + details
        + '<details><summary>테스트 입력 보기</summary><pre>' + esc(result.input)
        + '</pre><button class="small" data-stdin="' + esc(result.input) + '">이 입력 불러오기</button></details></div>';
    });
    $('judge').innerHTML = cards.join('');
    const allOk = results.every(result => result.ok);
    if (allOk) {
      onActivity(prob.id, mode, 'solved');
      // AI가 '이 입력에서 틀린다'고 하면 모범 풀이와 같은 실행기로 돌려 확인한다(review.js aiReview).
      const reference = request.lang === 'java' ? JSOL[prob.id] : PSOL[prob.id] || prob.code.join('\n') + '\n';
      const verify = makeVerifier(runner.run, { lang: request.lang, source: request.source, reference, aligned: Boolean(request.cases[0]?.aligned) });
      onGraded({ problemId: prob.id, lang: request.lang, source: request.source, results, verify });
      $('banner').innerHTML = '<div class="banner">예제와 경계 사례를 모두 통과했어요! 풀이 따라가기에서 예측 퀴즈로 복습해 보세요.</div>';
    }
    stdinShown = request.input;
    steps = snapsToSteps(replay.snaps, request.source);
    errLine = null;
    if (replay.err) {
      errLine = replay.err.line;
      const last = steps[steps.length - 1];
      steps.push({ ...(last || {items:[], vars:{}}), line:replay.err.line, msg:explain(replay.err), err:true, out:replay.out });
    }
    if (!steps.length) steps.push({line:null, msg:'실행할 코드가 없어요.', items:[], vars:{}});
    if (allOk && !replay.err) steps[steps.length - 1].celebrate = true;
    load(steps);
    play();
  }

  listen($('judge'), 'click', e => {
    const button = e.target.closest('button[data-stdin]');
    if (!button) return;
    $('mine').value = button.dataset.stdin;
    $('mine').focus({preventScroll:true});
  });

  /* 내 코드의 실행 기록(snapshot)을 장면 단계로 바꾼다 */
  const PAL = ['#2f6fed','#f08a24','#8a5cf6','#e0457b','#14a3b8','#7a8b99'];
  const PTR = /^(i|j|k|lo|hi|mid|left|right|l|r|p|q|idx|start|end|pos|cur)$/;
  function snapsToSteps(snaps, src){
    const lines = src.split('\n'), order = [];
    for (const s of snaps) for (const k in s.vars) if (!order.includes(k)) order.push(k);
    const listName = order.includes('arr') && snaps.some(s => Array.isArray(s.vars.arr)) ? 'arr' : order.find(k => snaps.some(s => Array.isArray(s.vars[k])));
    let prevVals = null, prevIds = null, nid = 0, rd = 0, wr = 0, ringMax = 0;
    const ring = prob && prob.viz === 'ring';
    return snaps.map((s, k) => {
      let outX = 0;
      const items = [], pv = k ? snaps[k-1].vars : {}, notes = [];
      const list = listName && Array.isArray(s.vars[listName]) ? s.vars[listName] : null;
      rd += s.r.length; wr += s.w.length;
      let ringFocus = null;
      if (list && ring) {
        /* 원형 리스트: 리스트 원소를 원 위의 노드로, 이웃끼리 화살표로 잇고 마지막은 처음으로 잇는다 */
        ringMax = Math.max(ringMax, list.length);
        const m = list.length, Rr = ringR(ringMax), uniq = new Set(list).size === m;
        const pos = p => { const a = 2 * Math.PI * p / Math.max(m, 1); return {x:Rr * Math.sin(a), z:-Rr * Math.cos(a)}; };
        const ids = list.map((v, p) => uniq ? 'N' + v : 'N#' + p);
        list.forEach((v, p) => { const q = pos(p); items.push({id:ids[p], node:true, val:v, x:q.x, z:q.z, color: s.w.includes(p) ? C.swap : s.r.includes(p) ? C.cmp : C.base}); });
        if (m > 1) list.forEach((v, p) => { const a = pos(p), b = pos((p + 1) % m); items.push({id:'A' + ids[p], arrow:true, x:0, from:[a.x, a.z], to:[b.x, b.z], color:'#58646d'}); });
        const resName = order.find(n2 => n2 !== listName && Array.isArray(s.vars[n2]));
        if (resName) s.vars[resName].forEach((v, i) => items.push({id: uniq && !list.includes(v) ? 'N' + v : 'R' + i, node:true, small:true, val:v, x:(i - (ringMax - 1) / 2) * 1.0, z:Rr + 2.1, color:C.done}));
        let row = 0;
        for (const name of order) {
          const v = s.vars[name];
          if (PTR.test(name) && Number.isInteger(v) && v >= 0 && v < m) { const q = pos(v), f = 1.32 + row++ * .3; items.push({id:'P' + name, tag:name, flag:true, x:q.x * f, z:q.z * f}); if (!ringFocus) ringFocus = {x:q.x * .45, z:q.z * .45}; }
        }
        if (pv[listName] && pv[listName].length !== m) notes.push(`${listName}에서 한 명이 빠졌어요: [${list.join(', ')}]`);
        else if (JSON.stringify(pv[listName]) !== JSON.stringify(list)) notes.push(`${listName} = [${list.join(', ')}]`);
      } else if (list) {
        const ids = [], used = new Set();
        list.forEach((v,p) => { if (prevVals && prevVals[p] === v && prevIds[p] != null && !used.has(prevIds[p])) { ids[p] = prevIds[p]; used.add(ids[p]); } });
        list.forEach((v,p) => {
          if (ids[p] != null) return;
          let best = -1, bd = 1e9;
          if (prevVals) prevVals.forEach((x,q) => { if (x === v && !used.has(prevIds[q]) && Math.abs(q-p) < bd) { bd = Math.abs(q-p); best = q; } });
          ids[p] = best >= 0 ? prevIds[best] : 'n' + (nid++); used.add(ids[p]);
        });
        prevVals = list; prevIds = ids;
        const n = list.length, mx = Math.max(1, ...list.map(v => Math.abs(v)));
        list.forEach((v,p) => items.push({id:'L'+ids[p], x:(p-(n-1)/2)*1.4, y:0, h:.3 + Math.abs(v)/mx*5, w:1, bar:true, val:v,
          color: s.w.includes(p) ? C.swap : s.r.includes(p) ? C.cmp : C.base}));
        let row = 0;
        for (const name of order) {
          const v = s.vars[name];
          if (PTR.test(name) && Number.isInteger(v) && v >= 0 && v < n) items.push({id:'P'+name, tag:name, x:(v-(n-1)/2)*1.4, y:-.8 - row++*.8});
        }
        if (JSON.stringify(pv[listName]) !== JSON.stringify(list) && !s.w.length) notes.push(`${listName} = [${list.join(', ')}]`);
        if (s.r.length) notes.push(`읽음: ${s.r.map(i => `${listName}[${i}]`).join(', ')}`);
        if (s.w.length) notes.push(`바뀜: ${s.w.map(i => `${listName}[${i}]`).join(', ')}`);
      } else {
        prevVals = prevIds = null;
        const shown = order.filter(name => name in s.vars && !Array.isArray(s.vars[name])).slice(0, 6);
        const lastOut = s.out.trimEnd().split('\n').pop(), outInt = /^\d+$/.test(lastOut) && +lastOut <= 30 ? +lastOut : null;
        const slotsN = shown.length + (s.out ? 1 : 0), sx = si => (si - (slotsN-1)/2) * 3;
        shown.forEach((name, si) => {
          const v = s.vars[name], x = sx(si), c = PAL[order.indexOf(name) % PAL.length];
          if (Number.isInteger(v) && v >= 0 && v <= 30) {
            for (let b = 0; b < v; b++) items.push({id:`V${name}_${b}`, x, y:b*1.05+.5, h:1, w:1, color:c});
            items.push({id:'T'+name, tag:`${name} = ${v}`, x, y:v*1.05+1});
          } else {
            const t = typeof v === 'string' ? `${name} = "${v}"` : v && v.strs ? `${name} = [${v.strs.map(x => `"${x}"`).join(', ')}]` : `${name} = ${v}`;
            items.push({id:'T'+name, tag:t.length > 28 ? t.slice(0,27) + '…' : t, x, y:1.5});
          }
        });
        if (s.out) {
          outX = sx(slotsN - 1);
          /* 출력이 정수면 블록 탑으로 쌓는다. 정수 변수들의 합과 같으면 각 변수의 색 블록을 이어 쌓아 "합치기"를 보여 준다 */
          const ints = shown.filter(n => Number.isInteger(s.vars[n]) && s.vars[n] >= 0 && s.vars[n] <= 30);
          const sum = ints.reduce((a, n) => a + s.vars[n], 0);
          if (outInt != null) {
            const cols = ints.length > 1 && sum === outInt ? ints.flatMap(n => Array(s.vars[n]).fill(PAL[order.indexOf(n) % PAL.length])) : Array(outInt).fill(C.done);
            cols.forEach((c, b) => items.push({id:'O' + b, x:outX, y:b*1.05+.5, h:1, w:1, color:c}));
          }
        }
      }
      const outNow = s.out.trimEnd().split('\n').pop();
      if (s.out && s.out !== (k ? snaps[k-1].out : '')) {
        notes.push(`출력: ${outNow}`);
      }
      if (s.out) items.push({id:'OUT', tag:'출력 ' + (outNow.length > 20 ? outNow.slice(0,19) + '…' : outNow), x:outX, y:6, big:true});
      const changed = Object.keys(s.vars).filter(name => name !== listName && JSON.stringify(s.vars[name]) !== JSON.stringify(pv[name]));
      if (changed.length) notes.unshift('값이 정해짐: ' + changed.map(name => `${name} = ${typeof s.vars[name] === 'string' ? `"${s.vars[name]}"` : s.vars[name].strs ? '[…]' : JSON.stringify(s.vars[name])}`).join(', '));
      let focus = null, act = 'idle';
      if (ring && list) { focus = ringFocus; act = pv[listName] && pv[listName].length !== list.length ? 'swap' : ringFocus ? 'read' : 'idle'; }
      else if (list && (s.r.length || s.w.length)) { const ix = [...s.r, ...s.w]; focus = ix.reduce((a, i) => a + (i - (list.length-1)/2) * 1.4, 0) / ix.length; act = s.w.length ? 'swap' : 'read'; }
      else if (!list && changed.length) { const it = items.find(i => i.id === 'T' + changed[0]); if (it) focus = it.x; act = 'read'; }
      if (s.out && s.out !== (k ? snaps[k-1].out : '')) { act = 'print'; focus = outX; }
      return {meta:{focus, act}, line:s.line, msg:`${s.line}번째 줄  ${(lines[s.line-1] || '').trim()}` + (notes.length ? '\n' + notes.join(' · ') : ''),
        items, vars:s.vars, out:s.out, inpos:s.inpos, stats:list && ring ? {'실행한 줄':k+1, '남은 원소':list.length} : list ? {'실행한 줄':k+1, '배열 읽기':rd, '배열 쓰기':wr} : {'실행한 줄':k+1}};
    });
  }

  /* ---------- 단계 재생 ---------- */
  let answered = new Map(), pending = null, score = {ok:0, all:0}, extentSteps = null;
  function load(st, message){
    stop(); closeQuiz(); steps = st; cur = 0;
    answered = new Map(); score = {ok:0, all:0}; showScore();
    show(message);
  }
  function show(message){
    const step = steps[cur];
    const input = mode === "guide" ? prob.ex[+$("gwhich").value][0] : mode === "code" && !step ? $("mine").value : stdinShown;
    const inpos = step?.inpos;
    const read = inpos == null ? (mode === "guide" || !step ? null : 0) : Math.min(inpos, input.length);
    const previous = cur > 0 ? steps[cur - 1]?.vars || {} : {};
    const formatValue = value => Array.isArray(value) ? "[" + value.join(", ") + "]"
      : value && value.strs ? "[" + value.strs.map(value => JSON.stringify(value)).join(", ") + "]"
      : typeof value === "string" && mode === "code" ? JSON.stringify(value) : value;
    onStep({
      current: cur,
      count: steps.length,
      message: message ?? step?.msg ?? "",
      error: Boolean(step?.err),
      output: step?.out || "",
      input, read,
      stats: Object.entries(step?.stats || {}),
      legend: legendOf(step?.items, prob?.legend),
      variables: Object.entries(step?.vars || {}).map(([name, value]) => ({
        name, value: formatValue(value),
        changed: cur > 0 && JSON.stringify(previous[name]) !== JSON.stringify(value),
      })),
    });
    const nowLines = guideLines(step);
    [...$("code").children].forEach((el, index) => el.classList.toggle("on", mode === "guide" && nowLines.includes(index)));
    if (mode === "code" && step?.line) revealLine(step.line);
    placeHL();
    if (scene && extentSteps !== steps) { extentSteps = steps; scene.setExtent(steps.map(s => ({items: s.items || [], meta: metaOf(s)}))); }
    if (scene) scene.set(step?.items || [], step ? metaOf(step) : {});
  }
  function metaOf(s){
    const m = s.meta ? {...s.meta} : (() => {
      const {focus, hot} = autoFocus(s.items, C);
      return {focus, act: hot.some(i => i.color === C.swap) ? 'swap' : hot.length ? 'read' : s.out && (cur === 0 || steps[cur-1].out !== s.out) ? 'print' : 'idle'};
    })();
    m.focus = cleanFocus(m.focus);
    m.aside = true; // 문제 풀이: 로봇이 설명 대상을 가리지 않는 자리에 선다
    if (s.err) m.act = 'err';
    m.celebrate = cur === steps.length - 1 && (s.celebrate || (mode !== 'code' && s.done));
    return m;
  }
  const go = i => { cur = Math.max(0, Math.min(steps.length-1, i)); show(); };
  function forward(){
    if (cur >= steps.length - 1) return false;
    const t = cur + 1, q = steps[t].quiz;
    if (mode === 'think') {
      const pk = steps[t].pick;
      if (pk && !answered.has(t)) { stop(); openPick(t); return false; }
      go(t); return true;
    }
    if (q && mode === 'guide' && $('predict').checked && !answered.has(t)) { stop(); openQuiz(t, q); return false; }
    go(t); return true;
  }
  function openQuiz(t, q){
    pending = t;
    $('quiz').hidden = false;
    $('qq').textContent = q.q;
    $('qf').textContent = '';
    $('qnext').hidden = true;
    $('qo').innerHTML = q.opts.map((o,i) => `<button data-o="${i}">${esc(o)}</button>`).join('');
    onLock(true);
    $('qo').firstElementChild.focus({preventScroll:true});
  }
  function closeQuiz(){ pending = null; $('quiz').hidden = true; onLock(pickAt != null); }
  listen($('qo'), 'click', e => {
    const i = e.target.dataset.o;
    if (i == null || pending == null || answered.has(pending)) return;
    const q = steps[pending].quiz, ok = +i === q.ans;
    answered.set(pending, ok); score.all++; if (ok) score.ok++; showScore();
    [...$('qo').children].forEach((b,k) => { b.disabled = true; if (k === q.ans) b.className = 'right'; else if (k === +i) b.className = 'wrong'; });
    $('qf').textContent = (ok ? '정답! ' : '아쉬워요. ') + q.why;
    $('qnext').hidden = false; $('qnext').focus({preventScroll:true});
  });
  $('qnext').onclick = () => { const t = pending; closeQuiz(); go(t); };
  function showScore(){ $('score').textContent = score.all ? `예측 ${score.ok} / ${score.all}` : ''; }
  function stop(){ clearInterval(timer); timer = null; onPlaying(false); }
  function play(){
    if (timer) return stop();
    if (!steps.length) return;
    if (cur === steps.length - 1) go(0);
    onPlaying(true);
    timer = setInterval(() => { if (!forward()) stop(); }, +$('speed').value);
  }
  const jump = i => { stop(); closeQuiz(); closePick(); go(i); };
  function next(){ stop(); forward(); }
  function changeSpeed(){ if (timer) { stop(); play(); } }
  $('predict').onchange = () => { if (!$('predict').checked && pending != null) { const t = pending; closeQuiz(); go(t); } };
  listen(document, 'keydown', e => {
    if ($('stage').closest('[hidden]') || e.defaultPrevented || e.target.closest?.('dialog[open]') || /TEXTAREA|INPUT|SELECT/.test(e.target.tagName) || pending != null || pickAt != null) return;
    if (e.key === 'ArrowRight') { stop(); forward(); }
    if (e.key === 'ArrowLeft') jump(cur-1);
  });

  /* ---------- 모드와 버튼 ---------- */
  function setMode(nextMode){
    if (mode === "code" && nextMode !== "code") {
      cancelRun();
      $("solutionDialog").close();
    }
    mode = nextMode;
    closePick();
    onMode(nextMode);
  }
  /* ---------- 풀이 생각하기: 접근법 고르기, 손으로 풀기, 단계별 힌트 ---------- */
  let pickAt = null, pickSel = new Set(), pickMiss = 0, hand = {ok:0, all:0}, hintN = 0;
  const hasPick = st => st.some(s => s.pick);
  const pickList = s => !s.pick ? [] : Array.isArray(s.pick) ? s.pick : [s.pick];
  function startThink(){
    setMode('think'); errLine = null;
    const st = prob.steps(prob.parse(prob.ex[0][0]));
    // 한 단계에 결정이 여러 개면 같은 그림으로 나눠 묻는다
    const out = [];
    for (const s of st) {
      const ps = pickList(s);
      if (ps.length > 1) { ps.slice(0, -1).forEach(p => out.push({...(out[out.length-1] || s), pick:p, quiz:null, sub:true})); out.push({...s, pick:ps[ps.length-1]}); }
      else out.push(s);
    }
    hand = {ok:0, all:0};
    stdinShown = prob.ex[0][0];
    load(out, hasPick(out) ? '예제 1로 직접 풀어 봐요. "손으로 풀기 시작"을 누르면 진행하다가, 결정할 순간마다 멈춰서 물어봐요. 3D 물체나 아래 선택 단추를 눌러 답하세요.' : out[0]?.msg);
    renderThink();
  }
  function renderThink(){
    const t = prob.think || {};
    $('tkGoal').textContent = t.goal || '';
    $('tkAsk').innerHTML = (t.ask || []).map((a, i) => `<div class="apq" data-q="${i}"><p>${esc(a.q)}</p><div class="qo">${a.opts.map((o, k) => `<button data-a="${k}">${esc(o.t)}</button>`).join('')}</div><p class="fb" aria-live="polite"></p></div>`).join('')
      || '<p class="goal">이 문제의 접근법 질문은 준비 중이에요. 문제를 읽고 2번으로 넘어가 보세요.</p>';
    $('tk1').classList.remove('done');
    $('tkHand').textContent = t.hand || (hasPick(steps) ? '예제 1을 직접 풀어 봐요. 멈추는 곳마다 다음에 할 일을 골라요.' : '이 문제는 아직 손으로 풀기 질문이 없어요. 시작을 누르면 풀이 과정을 차례로 보여 줘요.');
    $('handScore').textContent = '';
    $('tk2').classList.remove('done');
    hintN = 0; drawHints(); drawPseudo();
  }
  function hintsOf(){ const t = prob.think || {}; return t.hints && t.hints.length ? t.hints : prob.hint ? [prob.hint] : []; }
  function drawHints(){
    const H = hintsOf();
    $('tkHints').innerHTML = H.slice(0, hintN).map(h => `<li>${esc(h)}</li>`).join('');
    $('hintMore').hidden = hintN >= H.length;
    $('hintMore').textContent = hintN ? `다음 힌트 보기 (${hintN + 1}/${H.length})` : `힌트 1 보기 (모두 ${H.length}개)`;
    $('tk3').classList.toggle('done', H.length > 0 && hintN >= H.length);
  }
  $('hintMore').onclick = () => { hintN++; drawHints(); };
  const pseudoKey = () => 'hg-pseudo-' + prob.id;
  const PSEUDO_MIN = 2;
  const pseudoLines = () => $('pseudo').value.split('\n').filter(l => l.replace(/\s/g, '').length >= 2).length;
  function gatePseudo(){
    const n = pseudoLines(), ok = n >= PSEUDO_MIN;
    $('pseudoCheck').disabled = !ok;
    $('pseudoGate').className = 'pgate' + (ok ? ' ok' : '');
    $('pseudoGate').textContent = ok ? `${n}줄 적었어요. 이제 모범 수도코드와 비교할 수 있어요.` : `직접 ${PSEUDO_MIN}줄 이상 적으면 비교 단추가 열려요. (지금 ${n}줄)`;
  }
  function drawPseudo(){
    $('pseudo').value = store.get(pseudoKey()) || '';
    gatePseudo();
    $('pseudoCmp').hidden = true; $('pseudoMsg').textContent = '';
    $('tkP').classList.remove('done');
  }
  listen($('pseudo'), 'input', () => { store.set(pseudoKey(), $('pseudo').value); gatePseudo(); onActivity(prob.id, mode, 'working'); });
  $('pseudoCheck').onclick = () => {
    const mine = $('pseudo').value.trim();
    if (pseudoLines() < PSEUDO_MIN) { gatePseudo(); $('pseudo').focus(); return; }
    const t = prob.think || {};
    $('pMine').textContent = mine;
    $('pModel').textContent = modelPseudo(prob) || '이 문제의 모범 수도코드는 준비 중이에요. 아래 핵심 생각으로 점검해 보세요.';
    const keys = t.keys && t.keys.length ? t.keys : hintsOf();
    $('pKeys').innerHTML = keys.map((k, i) => `<li><label><input type="checkbox" data-k="${i}"> <span>${esc(k)}</span></label></li>`).join('');
    $('pseudoCmp').hidden = false; $('pseudoMsg').textContent = '아래에 나란히 비교해 뒀어요.';
    $('pseudoCmp').classList.remove('flash'); void $('pseudoCmp').offsetWidth; $('pseudoCmp').classList.add('flash');
    $('pseudoCmp').scrollIntoView({block:'start', behavior:'smooth'});
  };
  listen($('pKeys'), 'change', () => {
    const b = [...$('pKeys').querySelectorAll('input')], n = b.filter(x => x.checked).length;
    $('tkP').classList.toggle('done', n === b.length);
    $('pseudoMsg').textContent = n === b.length ? '핵심 생각이 모두 들어 있어요. 이제 코드로 옮겨 봐요!' : `핵심 생각 ${b.length}개 중 ${n}개 확인`;
  });
  $('toCode').onclick = () => {
    startCode();
    const ps = ($('pseudo').value || '').trim();
    if (ps && ed.value === starter()) {
      const cm = lang === 'java' ? '        // ' : '# ';
      const block = '내 수도코드\n' + ps;
      const lines = block.split('\n').map(l => cm + l).join('\n');
      ed.value = lang === 'java' ? ed.value.replace('        // 여기에 풀이를 작성하세요.\n', lines + '\n') : lines + '\n\n';
      ed.dispatchEvent(new Event('input'));
    }
    requestAnimationFrame(() => { if (!controller.signal.aborted && mode === 'code') ed.focus({preventScroll:true}); });
  };
  listen($('tkAsk'), 'click', e => {
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const box = b.closest('.apq'), a = prob.think.ask[+box.dataset.q], o = a.opts[+b.dataset.a], fb = box.querySelector('.fb');
    b.className = o.ok ? 'right' : 'wrong';
    fb.className = 'fb ' + (o.ok ? 'ok' : 'no');
    fb.textContent = (o.ok ? '좋아요. ' : '다시 생각해 봐요. ') + (o.why || '');
    if (o.ok) box.querySelectorAll('button').forEach(x => x.disabled = true);
    const complete = [...$('tkAsk').querySelectorAll('.apq')].every(q => q.querySelector('button.right'));
    $('tk1').classList.toggle('done', complete);
    if (complete) onApproachComplete(prob.id);
  });
  $('handGo').onclick = () => {
    if (cur >= steps.length - 1) { closePick(); go(0); hand = {ok:0, all:0}; $('handScore').textContent = ''; answered = new Map(); }
    play();
  };
  const itemName = (p, id, items) => {
    if (p.names) { const n = typeof p.names === 'function' ? p.names(id) : p.names[id]; if (n != null) return n; }
    const it = items.find(i => i.id === id);
    return it ? String(it.val ?? it.tag ?? id) : id;
  };
  function setScenePick(p = null, ids = []){
    if (!p || p.acts) scenePick = null;
    else {
      const map = p.map || (id => id);
      const candidates = [...ids, ...(p.extra || [])].filter(id => !pickSel.has(map(id)));
      scenePick = { candidates, choose:id => choosePick(map(id)) };
    }
    if (scenePick) scene?.setPick(scenePick.candidates, scenePick.choose);
    else scene?.setPick(null);
  }
  function openPick(t){
    pickAt = t; pickSel = new Set(); pickMiss = 0;
    const p = steps[t].pick, items = steps[cur].items || [];
    $('pickBox').hidden = false; $('pkf').textContent = ''; $('pknext').hidden = true;
    $('pkq').textContent = p.ask;
    let ids = [];
    if (p.acts) {
      $('pko').innerHTML = p.acts.map(a => `<button data-k="${esc(a)}">${esc(a)}</button>`).join('');
      $('pktip').hidden = true;
    } else {
      ids = p.ids || items.filter(i => i.bar || i.node || (!i.tag && !i.arrow && !i.flag)).map(i => i.id);
      $('pko').innerHTML = ids.map(id => `<button data-k="${esc(id)}">${esc(itemName(p, id, items))}</button>`).join('');
      $('pktip').hidden = false;
      $('pktip').textContent = p.all ? `맞는 것을 모두 골라요 (${[].concat(p.ans).length}개). 3D 화면에서 눌러도 되고, 아래 단추를 눌러도 돼요.` : '3D 화면에서 물체를 직접 눌러도 되고, 아래 단추를 눌러도 돼요.';
    }
    onLock(true);
    setScenePick(p, ids);
    const showStage = p.focusScene && scene;
    $(showStage ? 'stage' : 'pickBox').scrollIntoView({block:showStage ? 'start' : 'nearest', behavior:'smooth'});
  }
  function closePick(){ pickAt = null; $('pickBox').hidden = true; onLock(pending != null); setScenePick(); }
  function choosePick(k){
    if (pickAt == null || answered.has(pickAt)) return;
    const p = steps[pickAt].pick, ans = [].concat(p.ans), btn = [...$('pko').children].find(b => b.dataset.k === k);
    if (!p.acts && !(p.ids || [...$('pko').children].map(b => b.dataset.k)).includes(k)) return;
    if (ans.includes(k)) {
      if (p.all) {
        if (pickSel.has(k)) return;
        pickSel.add(k); if (btn) btn.className = 'sel';
        setScenePick(p, [...$('pko').children].map(button => button.dataset.k));
        if (pickSel.size < ans.length) { $('pkf').textContent = `맞아요. ${ans.length - pickSel.size}개 더 있어요.`; return; }
      }
      answered.set(pickAt, true); hand.all++; if (!pickMiss) hand.ok++;
      [...$('pko').children].forEach(b => { b.disabled = true; if (ans.includes(b.dataset.k)) b.className = 'right'; });
      $('pkf').textContent = '맞아요! ' + (p.why || '');
      $('handScore').textContent = `결정 ${hand.all}번 중 ${hand.ok}번을 한 번에 맞혔어요.`;
      $('pknext').hidden = false; $('pknext').focus({preventScroll:true});
      setScenePick();
      return;
    }
    pickMiss++;
    if (btn) { btn.className = 'wrong'; setTimeout(() => { if (btn.className === 'wrong') btn.className = ''; }, 900); }
    scene?.nope();
    const m = p.miss ? p.miss(k) : null;
    $('pkf').textContent = (m || '그건 아니에요. 다시 골라 보세요.') + (pickMiss >= 2 && p.why ? ' 힌트: ' + p.why : '');
    if (pickMiss >= 2) [...$('pko').children].forEach(b => { if (ans.includes(b.dataset.k) && !pickSel.has(b.dataset.k)) b.classList.add('hint'); });
  }
  listen($('pko'), 'click', e => { const b = e.target.closest('button[data-k]'); if (b) choosePick(b.dataset.k); });
  $('pknext').onclick = () => {
    const t = pickAt; closePick(); go(t);
    if (cur === steps.length - 1) { $('tk2').classList.add('done'); return; }
    play();
  };

  function startGuide(){
    setMode('guide'); errLine = null;
    onActivity(prob.id, mode);
    load(prob.steps(prob.parse(prob.ex[+$('gwhich').value][0])));
  }
  function startCode(){
    setMode("code"); errLine = null;
    onActivity(prob.id, mode);
    preparePython();
    runLabel();
    load([], "코드를 고치고 ▶ 실행을 누르면, 코드가 한 줄씩 실행되는 모습이 여기에 나타나요.");
  }
  function selectMode(nextMode){
    if (mode === nextMode) return;
    if (nextMode === "think") { startThink(); onActivity(prob.id, mode); }
    else if (nextMode === "guide") startGuide();
    else startCode();
  }
  $('gwhich').onchange = startGuide;
  $('run').onclick = runCode;
  listen($('stopRun'), 'click', () => {
    cancelRun('실행을 중지했어요.');
    load([], '실행을 중지했어요.');
  });
  $('which').onchange = () => { $('mine').value = prob.ex[+$('which').value][0]; };
  $('reset').onclick = () => { ed.value = starter(); ed.dispatchEvent(new Event('input')); $('impNote').innerHTML = ''; };
  listen($('answer'), 'click', () => {
    $('solutionTitle').textContent = (lang === 'java' ? 'Java' : 'Python') + ' 모범 답안';
    $('solutionCode').value = lang === 'java' ? JSOL[prob.id] : PSOL[prob.id] || prob.code.join('\n') + '\n';
    $('solutionDialog').showModal();
  });
  listen($('applySolution'), 'click', () => {
    ed.value = $('solutionCode').value;
    ed.dispatchEvent(new Event('input'));
    $('solutionDialog').close();
    ed.focus({preventScroll:true});
  });
  // ②와 ③은 같은 언어를 쓴다. ③에서 바꾸면 보던 단계에 그대로 머문다.
  function changeLang(next){
    cancelRun();
    showRunStatus('');
    $('solutionDialog').close();
    lang = next; $('lang').value = lang; store.set('hg-lang', lang);
    ed.value = store.get(codeKey()) ?? starter(); syncEditor(); runLabel(); showGuideCode();
    $('runOutput').hidden = true; $('judge').innerHTML = ''; $('banner').innerHTML = ''; $('impNote').innerHTML = '';
  }
  $('lang').onchange = () => { changeLang($('lang').value); startCode(); };
  listen($('guideLang'), 'click', e => {
    const next = e.target.dataset.lang;
    if (!next || next === lang) return;
    changeLang(next);
    const nowLines = guideLines(steps[cur]);
    [...$('code').children].forEach((el, index) => el.classList.toggle('on', nowLines.includes(index)));
  });

  let sceneRequested = false;
  function ensureScene(){
    if (sceneRequested) return;
    sceneRequested = true;
    import("../visualization/scene.js").then(({createScene}) => {
      if (controller.signal.aborted) return;
      scene = createScene($("stage"), $("sceneCanvas"));
      if (prob) scene.view(prob.view);
      const step = steps[cur];
      extentSteps = steps; scene.setExtent(steps.map(s => ({items: s.items || [], meta: metaOf(s)})));
      if (step) scene.set(step.items, metaOf(step));
      if (scenePick) scene.setPick(scenePick.candidates, scenePick.choose);
      onScene(true);
    }).catch(() => {
      if (!controller.signal.aborted) onScene(false);
    });
  }

  function setProblem(problem){
    cancelRun();
    showRunStatus('');
    onGraded(null);
    prob = problem;
    stdinShown = problem.ex[0][0];
    loadProblemEditor(problem);
    if (scene) { scene.clear(); extentSteps = null; scene.view(problem.view); }
    startThink();
  }

  function dispose(){
    controller.abort();
    editorObserver.disconnect();
    activeRun = null;
    resetRunner();
    clearInterval(timer);
    scene?.dispose();
    for (const [id, event] of [["qnext","onclick"],["predict","onchange"],["hintMore","onclick"],["pseudoCheck","onclick"],["toCode","onclick"],["handGo","onclick"],["pknext","onclick"],["gwhich","onchange"],["run","onclick"],["which","onchange"],["reset","onclick"],["lang","onchange"]]) $(id)[event] = null;
  }

  return {
    setProblem, selectMode, ensureScene, jump, next, play, changeSpeed, syncEditor, dispose,
    overview: () => scene?.overview(),
    setFollow: on => scene?.setFollow(on),
  };
}
