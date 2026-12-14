export const runJava = (() => {
class D { constructor(v){ this.v = v; } }          // double
class Ch { constructor(c){ this.c = c; } }         // char (UTF-16 코드)
class JArr { constructor(elem, a){ this.elem = elem; this.a = a; this.id = ++JArr.n; } }
JArr.n = 0x1b6d3586;
class JErr { constructor(name, msg){ this.name = name; this.msg = msg; } }
class CompileErr { constructor(msg, line){ this.msg = msg; this.line = line; } }
class Brk { constructor(){} } class Cont { constructor(){} } class Ret { constructor(v){ this.v = v; } }
const BRK = new Brk(), CONT = new Cont();

/* ---- 토큰 ---- */
const KW = new Set('abstract boolean break byte case catch char class continue default do double else extends final finally float for if implements import instanceof int interface long new null package private protected public return short static super switch this throw throws true false try void while var'.split(' '));
const OPS = ['>>>=','<<=','>>=','>>>','...','->','::','++','--','&&','||','==','!=','<=','>=','+=','-=','*=','/=','%=','&=','|=','^=','<<','>>','+','-','*','/','%','=','<','>','!','~','?',':',';',',','.','(',')','[',']','{','}','&','|','^','@'];
function lex(src){
  const T = []; let i = 0, line = 1;
  const err = m => { throw new CompileErr(m, line); };
  while (i < src.length) {
    const c = src[i];
    if (c === '\n') { line++; i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (src.startsWith('//', i)) { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (src.startsWith('/*', i)) { const e = src.indexOf('*/', i+2); if (e < 0) err('주석이 닫히지 않았어요.'); for (let k = i; k < e; k++) if (src[k] === '\n') line++; i = e + 2; continue; }
    if (/[A-Za-z_$]/.test(c)) { let j = i; while (j < src.length && /[\w$]/.test(src[j])) j++; const w = src.slice(i, j); T.push({t: KW.has(w) ? 'kw' : 'id', v:w, line}); i = j; continue; }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i+1]))) {
      const m = src.slice(i).match(/^(0[xX][0-9a-fA-F_]+|[0-9][0-9_]*\.?[0-9_]*(?:[eE][+-]?[0-9]+)?|\.[0-9]+(?:[eE][+-]?[0-9]+)?)([lLdDfF]?)/);
      const raw = m[1].replace(/_/g, ''), suf = m[2].toLowerCase();
      if (suf === 'l') T.push({t:'num', k:'long', v:BigInt(raw), line});
      else if (suf === 'd' || suf === 'f' || /[.eE]/.test(raw) && !/^0x/i.test(raw)) T.push({t:'num', k:'double', v:Number(raw), line});
      else { const n = Number(raw); if (n > 2147483648) err(`int 범위를 넘는 수예요: ${raw} (long이면 끝에 L을 붙이세요)`); T.push({t:'num', k:'int', v:n|0, line}); }
      i += m[0].length; continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1, s = '';
      while (j < src.length && src[j] !== c) {
        if (src[j] === '\n') err('따옴표가 닫히지 않았어요.');
        if (src[j] === '\\') { const e = src[j+1]; s += {n:'\n', t:'\t', r:'\r', '0':'\0', '\\':'\\', "'":"'", '"':'"'}[e] ?? e; j += 2; }
        else s += src[j++];
      }
      if (j >= src.length) err('따옴표가 닫히지 않았어요.');
      if (c === "'" && s.length !== 1) err('char 값은 한 글자여야 해요.');
      T.push(c === '"' ? {t:'str', v:s, line} : {t:'chr', v:s.charCodeAt(0), line}); i = j + 1; continue;
    }
    const op = OPS.find(o => src.startsWith(o, i));
    if (!op) err(`알 수 없는 문자예요: ${c}`);
    T.push({t:'op', v:op, line}); i += op.length;
  }
  T.push({t:'eof', v:'(끝)', line});
  return T;
}

/* ---- 파서 ---- */
const PRIM = new Set(['int','long','double','float','boolean','char','byte','short','void','var']);
function parse(src){
  const T = lex(src); let p = 0;
  const peek = (k=0) => T[p+k], nx = () => T[p++];
  const is = (v, k=0) => { const t = T[p+k]; return t && (t.t === 'op' || t.t === 'kw') && t.v === v; };
  const err = (m, t = peek()) => { throw new CompileErr(m, t.line); };
  const muts = [], undo = m => { while (muts.length > m) { const [i, t] = muts.pop(); T[i] = t; } };
  const eat = v => { if (is(v)) return nx(); if (v === '>' && is('>>')) { muts.push([p, T[p]]); T[p] = {...T[p], v:'>'}; return T[p]; } if (v === '>' && is('>>>')) { muts.push([p, T[p]]); T[p] = {...T[p], v:'>>'}; return T[p]; } err(`'${v}'이(가) 필요해요. (지금: ${peek().v})`, v === ';' && p > 0 ? T[p-1] : peek()); };
  const ident = () => { const t = nx(); if (t.t !== 'id') err(`이름이 와야 할 자리예요. (지금: ${t.v})`, t); return t.v; };
  const mods = () => { while (['public','private','protected','static','final','abstract'].some(m => is(m)) || is('@')) { if (is('@')) { nx(); nx(); } else nx(); } };

  function typeArgs(){ if (!is('<')) return; eat('<'); if (!is('>')) { parseType(); while (is(',')) { nx(); parseType(); } } eat('>'); }
  function parseType(){
    let t = peek(), name;
    if (t.t === 'kw' && PRIM.has(t.v)) { nx(); name = t.v; }
    else if (t.t === 'id') { nx(); name = t.v; while (is('.') && peek(1).t === 'id') { nx(); name = nx().v; } typeArgs(); }
    else err(`자료형이 와야 할 자리예요. (지금: ${t.v})`);
    let dims = 0; while (is('[') && is(']', 1)) { nx(); nx(); dims++; }
    return {name, dims};
  }
  function isDecl(){
    const save = p, m0 = muts.length;
    try { if (is('final')) nx(); const t = peek(); if (!(t.t === 'id' || t.t === 'kw' && PRIM.has(t.v))) return false; parseType(); return peek().t === 'id'; }
    catch { return false; } finally { p = save; undo(m0); }
  }

  function program(){
    const methods = {}, fields = [];
    while (is('import') || is('package')) { while (!is(';')) nx(); nx(); }
    while (peek().t !== 'eof') {
      mods();
      if (!is('class')) err('class 선언이 필요해요. 예: public class Main { ... }');
      nx(); ident(); if (is('extends') || is('implements')) err('상속은 아직 지원하지 않아요.');
      eat('{');
      while (!is('}')) {
        const line = peek().line; mods();
        if (is('class') || is('interface')) err('클래스 안의 클래스는 아직 지원하지 않아요.');
        const type = parseType(), name = ident();
        if (is('(')) {
          nx(); const params = [];
          while (!is(')')) { if (is('final')) nx(); const pt = parseType(); if (is('...')) err('가변 인자는 지원하지 않아요.'); params.push({type:pt, name:ident()}); if (!is(')')) eat(','); }
          nx();
          if (is('throws')) { nx(); parseType(); while (is(',')) { nx(); parseType(); } }
          (methods[name] ||= []).push({name, type, params, body:block(), line});
        } else {
          const decl = [{name, type, init: is('=') ? (nx(), varInit(type)) : null}];
          while (is(',')) { nx(); const n2 = ident(); decl.push({name:n2, type, init: is('=') ? (nx(), varInit(type)) : null}); }
          eat(';'); fields.push({line, decl});
        }
      }
      nx();
    }
    if (!methods.main) err('public static void main(String[] args) 메서드가 필요해요.');
    return {methods, fields};
  }
  function varInit(type){ return is('{') ? arrInit(type.name, type.dims) : expr(); }
  function arrInit(elem, dims){
    const line = peek().line; eat('{'); const items = [];
    while (!is('}')) { items.push(is('{') ? arrInit(elem, dims-1) : expr()); if (!is('}')) eat(','); }
    nx(); return {k:'arrlit', elem, dims, items, line};
  }
  function block(){
    const line = peek().line; eat('{'); const body = [];
    while (!is('}')) { if (peek().t === 'eof') err('중괄호 }가 닫히지 않았어요.'); body.push(stmt()); }
    nx(); return {k:'block', body, line};
  }
  function localDecl(){
    const line = peek().line; if (is('final')) nx();
    const type = parseType(), decl = [];
    do { if (decl.length) nx(); const name = ident(); let t = type; let extra = 0; while (is('[')) { nx(); eat(']'); extra++; } if (extra) t = {...type, dims:type.dims+extra}; decl.push({name, type:t, init: is('=') ? (nx(), varInit(t)) : null}); } while (is(','));
    return {k:'decl', decl, line};
  }
  function stmt(){
    const t = peek(), line = t.line;
    if (is('{')) return block();
    if (is(';')) { nx(); return {k:'empty', line}; }
    if (is('if')) { nx(); eat('('); const cond = expr(); eat(')'); const then = stmt(); let els = null; if (is('else')) { nx(); els = stmt(); } return {k:'if', cond, then, els, line}; }
    if (is('while')) { nx(); eat('('); const cond = expr(); eat(')'); return {k:'while', cond, body:stmt(), line}; }
    if (is('do')) { nx(); const body = stmt(); eat('while'); eat('('); const cond = expr(); eat(')'); eat(';'); return {k:'do', cond, body, line, cline: T[p-1].line}; }
    if (is('for')) {
      nx(); eat('(');
      if (isDecl()) {
        const save = p, m0 = muts.length; if (is('final')) nx(); const type = parseType(), name = ident();
        if (is(':')) { nx(); const it = expr(); eat(')'); return {k:'foreach', type, name, it, body:stmt(), line}; }
        p = save; undo(m0);
      }
      let init = null; if (!is(';')) init = isDecl() ? localDecl() : {k:'exprs', list:exprList(), line};
      eat(';'); const cond = is(';') ? null : expr(); eat(';');
      const upd = is(')') ? [] : exprList(); eat(')');
      return {k:'for', init, cond, upd, body:stmt(), line};
    }
    if (is('return')) { nx(); const e = is(';') ? null : expr(); eat(';'); return {k:'return', e, line}; }
    if (is('break')) { nx(); if (peek().t === 'id') err('레이블 break는 지원하지 않아요.'); eat(';'); return {k:'break', line}; }
    if (is('continue')) { nx(); eat(';'); return {k:'continue', line}; }
    if (is('switch') || is('try') || is('throw')) err(`${t.v} 문은 아직 지원하지 않아요.`);
    if (isDecl()) { const d = localDecl(); eat(';'); return d; }
    const e = expr(); eat(';'); return {k:'expr', e, line};
  }
  function exprList(){ const l = [expr()]; while (is(',')) { nx(); l.push(expr()); } return l; }

  const BIN = [['||'],['&&'],['|'],['^'],['&'],['==','!='],['<','>','<=','>=','instanceof'],['<<','>>','>>>'],['+','-'],['*','/','%']];
  function expr(){ return assign(); }
  function assign(){
    const l = ternary();
    const t = peek();
    if (t.t === 'op' && ['=','+=','-=','*=','/=','%=','&=','|=','^=','<<=','>>=','>>>='].includes(t.v)) {
      nx(); if (!['name','index','field'].includes(l.k)) err('값을 넣을 수 없는 곳에 대입했어요.', t);
      return {k:'assign', op:t.v, target:l, value:assign(), line:t.line};
    }
    return l;
  }
  function ternary(){
    const c = bin(0); if (!is('?')) return c;
    const line = nx().line; const a = assign(); eat(':'); return {k:'cond', c, a, b:assign(), line};
  }
  function bin(lv){
    if (lv >= BIN.length) return unary();
    let l = bin(lv+1);
    while (peek().t === 'op' || peek().t === 'kw') {
      const t = peek(); if (!BIN[lv].includes(t.v)) break;
      if (t.v === '>' && (is('>', 1))) break;
      nx(); if (t.v === 'instanceof') err('instanceof는 지원하지 않아요.', t);
      l = {k:'bin', op:t.v, l, r:bin(lv+1), line:t.line};
    }
    return l;
  }
  function unary(){
    const t = peek();
    if (t.t === 'op' && ['+','-','!','~'].includes(t.v)) { nx(); return {k:'un', op:t.v, e:unary(), line:t.line}; }
    if (t.t === 'op' && (t.v === '++' || t.v === '--')) { nx(); return {k:'inc', op:t.v, pre:true, e:unary(), line:t.line}; }
    if (is('(') && peek(1).t === 'kw' && PRIM.has(peek(1).v)) {
      let k = 2, dims = 0; while (is('[', k) && is(']', k+1)) { k += 2; dims++; }
      if (is(')', k)) { nx(); const ty = nx().v; for (let d = 0; d < dims; d++) { nx(); nx(); } nx(); return {k:'cast', to:ty, dims, e:unary(), line:t.line}; }
    }
    if (is('(') && peek(1).t === 'id' && ['String','Integer','Long','Double','Character'].includes(peek(1).v) && is(')', 2) && (peek(3).t !== 'op' || is('(', 3))) { nx(); const ty = nx().v; nx(); return {k:'cast', to:ty, dims:0, e:unary(), line:t.line}; }
    return postfix(primary());
  }
  function postfix(e){
    for (;;) {
      const t = peek();
      if (is('.')) { nx(); typeArgs(); const name = ident(); if (is('(')) e = {k:'call', obj:e, name, args:args(), line:t.line}; else e = {k:'field', obj:e, name, line:t.line}; }
      else if (is('[')) { nx(); const i = expr(); eat(']'); e = {k:'index', arr:e, i, line:t.line}; }
      else if (is('++') || is('--')) { nx(); if (!['name','index','field'].includes(e.k)) err('++/--는 변수에만 쓸 수 있어요.', t); e = {k:'inc', op:t.v, pre:false, e, line:t.line}; }
      else if (is('::') || is('->')) err('람다와 메서드 참조는 아직 지원하지 않아요.');
      else return e;
    }
  }
  function args(){ eat('('); const a = []; while (!is(')')) { a.push(expr()); if (!is(')')) eat(','); } nx(); return a; }
  function primary(){
    const t = nx(), line = t.line;
    if (t.t === 'num') return {k:'lit', v: t.k === 'double' ? new D(t.v) : t.v, line};
    if (t.t === 'str') return {k:'lit', v:t.v, line};
    if (t.t === 'chr') return {k:'lit', v:new Ch(t.v), line};
    if (t.t === 'kw' && (t.v === 'true' || t.v === 'false')) return {k:'lit', v:t.v === 'true', line};
    if (t.t === 'kw' && t.v === 'null') return {k:'lit', v:null, line};
    if (is('(', -1) && t.t === 'op' && t.v === '(') { const e = expr(); eat(')'); return e; }
    if (t.t === 'kw' && t.v === 'new') {
      const tt = peek(); let name;
      if (tt.t === 'kw' && PRIM.has(tt.v)) { nx(); name = tt.v; } else { name = ident(); while (is('.')) { nx(); name = ident(); } typeArgs(); }
      if (is('[')) {
        const dims = []; let total = 0;
        while (is('[')) { nx(); if (is(']')) { nx(); total++; continue; } dims.push(expr()); eat(']'); total++; }
        if (is('{')) return arrInit(name, total);
        return {k:'newarr', elem:name, dims, total, line};
      }
      return {k:'new', name, args:args(), line};
    }
    if (t.t === 'id' && (t.v === 'java' || t.v === 'javax') && is('.')) { while (is('.') && peek(1).t === 'id' && /^[a-z]/.test(peek(1).v)) { nx(); nx(); } nx(); return {k:'name', name:ident(), line}; }
    if (t.t === 'id') { if (is('(')) return {k:'call', obj:null, name:t.v, args:args(), line}; return {k:'name', name:t.v, line}; }
    if (t.t === 'kw' && t.v === 'this') err('this는 지원하지 않아요. static 메서드와 변수를 써 주세요.', t);
    err(`여기에 ${t.v}이(가) 올 수 없어요.`, t);
  }
  return program();
}

/* ---- 값 도우미 ---- */
const isLong = v => typeof v === 'bigint';
const num = v => v instanceof D ? v.v : v instanceof Ch ? v.c : typeof v === 'bigint' ? Number(v) : v;
const ival = v => v instanceof Ch ? v.c : v;
function fmtD(x){
  if (Number.isNaN(x)) return 'NaN'; if (!Number.isFinite(x)) return x > 0 ? 'Infinity' : '-Infinity';
  const a = Math.abs(x);
  if (a !== 0 && (a >= 1e7 || a < 1e-3)) { let [m, e] = x.toExponential().split('e'); if (!m.includes('.')) m += '.0'; return m + 'E' + (+e); }
  return Number.isInteger(x) ? x.toFixed(1) : String(x);
}
function jstr(v){
  if (v === null || v === undefined) return 'null';
  if (v instanceof D) return fmtD(v.v);
  if (v instanceof Ch) return String.fromCharCode(v.c);
  if (v instanceof JArr) return `[${{int:'I',long:'J',double:'D',char:'C',boolean:'Z'}[v.elem] || 'L' + v.elem + ';'}@${v.id.toString(16)}`;
  if (v && v.toJ) return v.toJ();
  return String(v);
}
function defVal(type){ return type.dims ? null : {int:0, short:0, byte:0, long:0n, double:new D(0), float:new D(0), boolean:false, char:new Ch(0)}[type.name] ?? null; }
const tname = v => v === null ? 'null' : typeof v === 'number' ? 'int' : typeof v === 'bigint' ? 'long' : v instanceof D ? 'double' : v instanceof Ch ? 'char' : typeof v === 'string' ? 'String' : typeof v === 'boolean' ? 'boolean' : v instanceof JArr ? v.elem + '[]' : 'object';
const NUMT = {int:['int','char'], short:['int','char'], byte:['int','char'], long:['int','long','char'], double:['int','long','double','char'], float:['int','long','double','char'], char:['char','int'], boolean:['boolean'], String:['String','null']};
function strict(name, dims, v){
  const ok = dims ? (v === null || v instanceof JArr) : NUMT[name] ? NUMT[name].includes(tname(v)) : true;
  if (ok) return;
  if (v === null && NUMT[name]) throw new JErr('NullPointerException', `${name} 변수에 null을 넣으려 했어요. Map에 없는 키를 get()하면 null이 나와요`);
  const t = tname(v);
  let hint = '';
  if (['int','long','short','byte','char'].includes(name) && t === 'double') hint = ` 소수점을 버리려면 (${name})로 형변환하세요.`;
  else if (name === 'int' && t === 'long') hint = ' (int)로 형변환하거나 변수를 long으로 선언하세요.';
  else if (t === 'String' && NUMT[name] && name !== 'String') hint = ' 문자열을 숫자로 바꾸려면 Integer.parseInt()를 쓰세요.';
  throw new JErr('CompileError', `자료형이 맞지 않아요: ${dims ? name + '[]'.repeat(dims) : name} 자리에 ${t} 값을 넣을 수 없어요.${hint}`);
}
function coerce(name, dims, v, chk){
  if (chk && name !== 'var') strict(name, dims, v);
  if (dims) return v;
  switch (name) {
    case 'int': case 'short': case 'byte': return v instanceof D ? Math.trunc(v.v)|0 : isLong(v) ? Number(BigInt.asIntN(32, v)) : v instanceof Ch ? v.c : v;
    case 'long': return isLong(v) ? v : v instanceof D ? BigInt(Math.trunc(v.v)) : typeof v === 'number' ? BigInt(v) : v instanceof Ch ? BigInt(v.c) : v;
    case 'double': case 'float': return v instanceof D ? v : (typeof v === 'number' || isLong(v) || v instanceof Ch) ? new D(num(v)) : v;
    case 'char': return v instanceof Ch ? v : typeof v === 'number' ? new Ch(v & 0xffff) : v;
    default: return v;
  }
}
function arith(op, a, b){
  if (op === '+' && (typeof a === 'string' || typeof b === 'string')) return jstr(a) + jstr(b);
  a = ival(a); b = ival(b);
  const bad = x => !(typeof x === 'number' || typeof x === 'bigint' || x instanceof D);
  if (['&','|','^'].includes(op) && typeof a === 'boolean') return op === '&' ? a && b : op === '|' ? a || b : a !== b;
  if (a === null || b === null) throw new JErr('NullPointerException', `null 값으로 ${op} 계산을 하려 했어요. Map에 없는 키를 get()하면 null이 나와요. getOrDefault(키, 0)을 써 보세요`);
  if (bad(a) || bad(b)) throw new JErr('CompileError', `'${op}' 연산을 할 수 없는 값이에요: ${jstr(a)} ${op} ${jstr(b)}`);
  if (a instanceof D || b instanceof D) {
    const x = num(a), y = num(b);
    switch (op) { case '+': return new D(x+y); case '-': return new D(x-y); case '*': return new D(x*y); case '/': return new D(x/y); case '%': return new D(x%y); }
    throw new JErr('CompileError', `double에는 ${op} 연산을 쓸 수 없어요.`);
  }
  if (isLong(a) || isLong(b)) {
    if (op === '<<' || op === '>>' || op === '>>>') { if (!isLong(a)) { b = Number(b); } else { const s = BigInt(Number(b) & 63); return op === '<<' ? BigInt.asIntN(64, a << s) : op === '>>' ? a >> s : BigInt.asIntN(64, BigInt.asUintN(64, a) >> s); } }
    else {
      const x = BigInt(a), y = BigInt(b);
      if ((op === '/' || op === '%') && y === 0n) throw new JErr('ArithmeticException', '/ by zero');
      const r = {'+':x+y, '-':x-y, '*':x*y, '/':y ? x/y : 0n, '%':y ? x%y : 0n, '&':x&y, '|':x|y, '^':x^y}[op];
      return BigInt.asIntN(64, r);
    }
  }
  switch (op) {
    case '+': return (a+b)|0; case '-': return (a-b)|0; case '*': return Math.imul(a, b);
    case '/': if (b === 0) throw new JErr('ArithmeticException', '/ by zero'); return Math.trunc(a/b)|0;
    case '%': if (b === 0) throw new JErr('ArithmeticException', '/ by zero'); return a % b | 0;
    case '&': return a & b; case '|': return a | b; case '^': return a ^ b;
    case '<<': return a << b; case '>>': return a >> b; case '>>>': return a >>> b | 0;
  }
}
function cmp(op, a, b){
  if (op === '==' || op === '!=') {
    let eq;
    const n = x => typeof x === 'number' || typeof x === 'bigint' || x instanceof D || x instanceof Ch;
    if (n(a) && n(b)) eq = num(a) === num(b) || (isLong(a) && isLong(b) && a === b); else eq = a === b;
    return op === '==' ? eq : !eq;
  }
  const x = isLong(a) && isLong(b) ? a : num(a), y = isLong(a) && isLong(b) ? b : num(b);
  return op === '<' ? x < y : op === '>' ? x > y : op === '<=' ? x <= y : x >= y;
}

/* ---- 내장 객체 ---- */
class Scan {
  constructor(io){ this.io = io; }
  tok(){ const io = this.io; while (io.pos < io.s.length && /\s/.test(io.s[io.pos])) io.pos++; if (io.pos >= io.s.length) throw new JErr('NoSuchElementException', '더 읽을 입력이 없어요'); const st = io.pos; while (io.pos < io.s.length && !/\s/.test(io.s[io.pos])) io.pos++; return io.s.slice(st, io.pos); }
  call(m){
    const io = this.io;
    switch (m) {
      case 'next': return this.tok();
      case 'nextInt': { const t = this.tok(); if (!/^[+-]?\d+$/.test(t) || Math.abs(+t) > 2147483647) throw new JErr('InputMismatchException', `For input string: "${t}"`); return +t|0; }
      case 'nextLong': { const t = this.tok(); if (!/^[+-]?\d+$/.test(t)) throw new JErr('InputMismatchException', `For input string: "${t}"`); return BigInt(t); }
      case 'nextDouble': { const t = this.tok(); if (isNaN(+t)) throw new JErr('InputMismatchException', `For input string: "${t}"`); return new D(+t); }
      case 'nextLine': { if (io.pos >= io.s.length) throw new JErr('NoSuchElementException', 'No line found'); const e = io.s.indexOf('\n', io.pos); const r = io.s.slice(io.pos, e < 0 ? io.s.length : e); io.pos = e < 0 ? io.s.length : e + 1; return r.replace(/\r$/, ''); }
      case 'hasNext': case 'hasNextInt': case 'hasNextLine': return /\S/.test(io.s.slice(io.pos)) || (m === 'hasNextLine' && io.pos < io.s.length);
      case 'close': return;
    }
    throw new JErr('CompileError', `Scanner에는 ${m}() 메서드가 없어요.`);
  }
}
class Reader {
  constructor(io){ this.io = io; }
  call(m){
    const io = this.io;
    if (m === 'readLine') { if (io.pos >= io.s.length) return null; const e = io.s.indexOf('\n', io.pos); const r = io.s.slice(io.pos, e < 0 ? io.s.length : e); io.pos = e < 0 ? io.s.length : e + 1; return r.replace(/\r$/, ''); }
    if (m === 'read') { return io.pos < io.s.length ? io.s.charCodeAt(io.pos++) : -1; }
    if (m === 'close') return;
    throw new JErr('CompileError', `BufferedReader에는 ${m}() 메서드가 없어요.`);
  }
}
class Tok {
  constructor(s, d = ' \t\n\r\f'){ if (s === null) throw new JErr('NullPointerException', 'StringTokenizer에 null이 들어왔어요 (입력이 끝났을 수 있어요)'); const re = new RegExp('[' + d.replace(/[\]\\^-]/g, '\\$&') + ']+'); this.t = s.split(re).filter(x => x !== ''); }
  call(m){
    if (m === 'nextToken') { if (!this.t.length) throw new JErr('NoSuchElementException', '남은 토큰이 없어요'); return this.t.shift(); }
    if (m === 'hasMoreTokens' || m === 'hasMoreElements') return this.t.length > 0;
    if (m === 'countTokens') return this.t.length;
    throw new JErr('CompileError', `StringTokenizer에는 ${m}() 메서드가 없어요.`);
  }
}
class SB {
  constructor(s = ''){ this.s = typeof s === 'string' ? s : ''; }
  toJ(){ return this.s; }
  call(m, a){
    switch (m) {
      case 'append': this.s += jstr(a[0]); return this;
      case 'toString': return this.s; case 'length': return this.s.length;
      case 'reverse': this.s = [...this.s].reverse().join(''); return this;
      case 'charAt': return new Ch(this.s.charCodeAt(a[0]));
      case 'insert': this.s = this.s.slice(0, a[0]) + jstr(a[1]) + this.s.slice(a[0]); return this;
      case 'setLength': this.s = this.s.slice(0, a[0]); return;
      case 'deleteCharAt': this.s = this.s.slice(0, a[0]) + this.s.slice(a[0]+1); return this;
    }
    throw new JErr('CompileError', `StringBuilder에는 ${m}() 메서드가 없어요.`);
  }
}
class JList {
  constructor(kind){ this.kind = kind; this.a = []; this.id = ++JArr.n; }
  toJ(){ return '[' + this.a.map(jstr).join(', ') + ']'; }
  chk(i){ if (i < 0 || i >= this.a.length) throw new JErr('IndexOutOfBoundsException', `Index ${i} out of bounds for length ${this.a.length}`); }
  empty(m){ if (!this.a.length) { if (['remove','pop','element','getFirst','getLast','removeFirst','removeLast','firstElement','lastElement'].includes(m)) throw new JErr(this.kind === 'Stack' ? 'EmptyStackException' : 'NoSuchElementException', '비어 있는 자료구조에서 꺼내려 했어요'); return true; } return false; }
  call(m, a, rt){
    const L = this.a, stack = this.kind === 'Stack';
    switch (m) {
      case 'add': case 'addLast': case 'offer': case 'offerLast': if (a.length === 2) { L.splice(a[0], 0, a[1]); return; } L.push(a[0]); return true;
      case 'push': if (stack) { L.push(a[0]); return a[0]; } L.unshift(a[0]); return;
      case 'addFirst': case 'offerFirst': L.unshift(a[0]); return true;
      case 'get': this.chk(a[0]); rt.read(this, a[0]); return L[a[0]];
      case 'set': { this.chk(a[0]); const o = L[a[0]]; L[a[0]] = a[1]; rt.write(this, a[0]); return o; }
      case 'size': return L.length; case 'isEmpty': case 'empty': return L.length === 0;
      case 'clear': L.length = 0; return;
      case 'contains': return L.some(x => cmp('==', x, a[0]) || x === a[0]);
      case 'indexOf': return L.findIndex(x => cmp('==', x, a[0]));
      case 'peek': case 'peekFirst': case 'element': case 'getFirst': case 'firstElement': if (this.empty(m)) return null; return stack && m === 'peek' ? L[L.length-1] : L[0];
      case 'peekLast': case 'getLast': case 'lastElement': if (this.empty(m)) return null; return L[L.length-1];
      case 'poll': case 'pollFirst': case 'removeFirst': if (this.empty(m)) return null; return L.shift();
      case 'pop': if (this.empty(m)) return null; return stack ? L.pop() : L.shift();
      case 'pollLast': case 'removeLast': if (this.empty(m)) return null; return L.pop();
      case 'remove': if (!a.length) { if (this.empty(m)) return null; return L.shift(); }
        if (typeof a[0] === 'number' && (this.kind === 'ArrayList' || this.kind === 'LinkedList')) { this.chk(a[0]); return L.splice(a[0], 1)[0]; }
        { const i = L.findIndex(x => cmp('==', x, a[0])); if (i >= 0) L.splice(i, 1); return i >= 0; }
    }
    throw new JErr('CompileError', `${this.kind}에서 ${m}()은 아직 지원하지 않아요.`);
  }
}
/* ---- 커리큘럼: HashMap · HashSet · TreeMap · TreeSet · PriorityQueue (자바와 같은 순회·출력 순서를 흉내 낸다) ---- */
function jhash(v){
  if (typeof v === 'number') return v | 0;
  if (typeof v === 'bigint') return Number(BigInt.asIntN(32, v ^ (BigInt.asUintN(64, v) >> 32n)));
  if (v instanceof Ch) return v.c;
  if (typeof v === 'boolean') return v ? 1231 : 1237;
  if (typeof v === 'string') { let h = 0; for (let i = 0; i < v.length; i++) h = (Math.imul(31, h) + v.charCodeAt(i)) | 0; return h; }
  if (v instanceof D) { const b = new DataView(new ArrayBuffer(8)); b.setFloat64(0, v.v); return (b.getInt32(0) ^ b.getInt32(4)) | 0; }
  return v && v.id ? v.id : 0;
}
const hkey = v => v === null || v === undefined ? 'N' : typeof v === 'number' || typeof v === 'bigint' ? 'n' + v : v instanceof Ch ? 'c' + v.c : v instanceof D ? 'd' + v.v : typeof v === 'string' ? 's' + v : typeof v === 'boolean' ? 'b' + v : 'o' + (v.id ?? '');
function natCmp(x, y){
  if (typeof x === 'string' && typeof y === 'string') return x < y ? -1 : x > y ? 1 : 0;
  if (typeof x === 'boolean' && typeof y === 'boolean') return (x ? 1 : 0) - (y ? 1 : 0);
  if (x === null || y === null || typeof x === 'string' || typeof y === 'string' || x instanceof JArr || y instanceof JArr || (typeof x === 'object' && !(x instanceof D) && !(x instanceof Ch)))
    throw new JErr('ClassCastException', '크기를 비교할 수 없는 값이에요. 배열을 넣으려면 비교 방법(Comparator)이 필요해요');
  return cmp('<', x, y) ? -1 : cmp('>', x, y) ? 1 : 0;
}
class JEntry { constructor(k, v){ this.k = k; this.v = v; this.id = ++JArr.n; }
  toJ(){ return jstr(this.k) + '=' + jstr(this.v); }
  call(m, a){ if (m === 'getKey') return this.k; if (m === 'getValue') return this.v; if (m === 'setValue') { const o = this.v; this.v = a[0]; this.box?.set(this.k, a[0]); return o; } throw new JErr('CompileError', `Map.Entry에는 ${m}() 메서드가 없어요.`); } }
class JMap {
  constructor(kind){ this.kind = kind; this.m = new Map(); this.seq = 0; this.cap = 16; this.id = ++JArr.n; this.tree = kind.startsWith('Tree'); this.linked = kind.startsWith('Linked'); this.set = kind.endsWith('Set'); }
  grow(){ while (this.m.size > this.cap * .75) this.cap *= 2; }
  order(){
    const E = [...this.m.values()];
    if (this.tree) return E.sort((p, q) => natCmp(p.k, q.k));
    if (this.linked) return E.sort((p, q) => p.s - q.s);
    const cap = this.cap, b = e => { const h = jhash(e.k); return (h ^ (h >>> 16)) & (cap - 1); };
    return E.sort((p, q) => b(p) - b(q) || p.s - q.s);
  }
  keys(){ return this.order().map(e => e.k); }
  toJ(){ const E = this.order(); return this.set ? '[' + E.map(e => jstr(e.k)).join(', ') + ']' : '{' + E.map(e => jstr(e.k) + '=' + jstr(e.v)).join(', ') + '}'; }
  iter(){ return this.set ? this.keys() : null; }
  view(kind){ const M = this; return {id:++JArr.n, kind, iter(){ const E = M.order(); return kind === 'keys' ? E.map(e => e.k) : kind === 'values' ? E.map(e => e.v) : E.map(e => { const x = new JEntry(e.k, e.v); x.box = M; return x; }); },
    toJ(){ return '[' + this.iter().map(jstr).join(', ') + ']'; }, call(m, a){ const L = this.iter(); if (m === 'size') return L.length; if (m === 'isEmpty') return !L.length; if (m === 'contains') return L.some(x => cmp('==', x, a[0]) || x === a[0]); throw new JErr('CompileError', `${m}()은 아직 지원하지 않아요.`); }}; }
  put(k, v){ const h = hkey(k), e = this.m.get(h); if (e) { const o = e.v; e.v = v; return o; } if (this.tree && this.m.size) natCmp(k, k); this.m.set(h, {k, v, s:this.seq++}); this.grow(); return null; }
  call(m, a){
    const M = this.m;
    if (this.set) switch (m) {
      case 'add': { if (M.has(hkey(a[0]))) return false; this.put(a[0], true); return true; }
      case 'contains': return M.has(hkey(a[0]));
      case 'remove': return M.delete(hkey(a[0]));
      case 'size': return M.size; case 'isEmpty': return M.size === 0; case 'clear': M.clear(); return;
      case 'first': case 'last': { if (!M.size) throw new JErr('NoSuchElementException', '비어 있는 집합이에요'); const K = this.keys(); return m === 'first' ? K[0] : K[K.length - 1]; }
    }
    else switch (m) {
      case 'put': return this.put(a[0], a[1]);
      case 'get': { const e = M.get(hkey(a[0])); return e ? e.v : null; }
      case 'getOrDefault': { const e = M.get(hkey(a[0])); return e ? e.v : a[1]; }
      case 'containsKey': return M.has(hkey(a[0]));
      case 'containsValue': return [...M.values()].some(e => cmp('==', e.v, a[0]) || e.v === a[0]);
      case 'putIfAbsent': { const e = M.get(hkey(a[0])); if (e && e.v !== null) return e.v; this.put(a[0], a[1]); return null; }
      case 'remove': { const h = hkey(a[0]), e = M.get(h); if (!e) return null; M.delete(h); return e.v; }
      case 'size': return M.size; case 'isEmpty': return M.size === 0; case 'clear': M.clear(); return;
      case 'keySet': return this.view('keys'); case 'values': return this.view('values'); case 'entrySet': return this.view('entries');
      case 'firstKey': case 'lastKey': { if (!M.size) throw new JErr('NoSuchElementException', '비어 있는 맵이에요'); const K = this.keys(); return m === 'firstKey' ? K[0] : K[K.length - 1]; }
    }
    throw new JErr('CompileError', `${this.kind}에서 ${m}()은 아직 지원하지 않아요.`);
  }
}
class JPQ {
  constructor(rev){ this.kind = 'PriorityQueue'; this.q = []; this.rev = !!rev; this.id = ++JArr.n; }
  c(x, y){ const r = natCmp(x, y); return this.rev ? -r : r; }
  toJ(){ return '[' + this.q.map(jstr).join(', ') + ']'; }
  iter(){ return this.q.slice(); }
  call(m, a){
    const q = this.q;
    switch (m) {
      case 'add': case 'offer': { if (a[0] === null) throw new JErr('NullPointerException', 'PriorityQueue에는 null을 넣을 수 없어요'); if (q.length) this.c(a[0], q[0]); let k = q.length; const x = a[0];
        while (k > 0) { const p = (k - 1) >> 1; if (this.c(x, q[p]) >= 0) break; q[k] = q[p]; k = p; } q[k] = x; return true; }
      case 'peek': return q.length ? q[0] : null;
      case 'element': if (!q.length) throw new JErr('NoSuchElementException', '비어 있는 큐예요'); return q[0];
      case 'poll': case 'remove': {
        if (m === 'remove' && a.length) { const i = q.findIndex(y => cmp('==', y, a[0]) || y === a[0]); if (i < 0) return false; const rest = q.filter((_, j) => j !== i); q.length = 0; rest.forEach(y => this.call('add', [y])); return true; }
        if (!q.length) { if (m === 'remove') throw new JErr('NoSuchElementException', '비어 있는 큐예요'); return null; }
        const top = q[0], x = q.pop(), n = q.length;
        if (n) { let k = 0; const half = n >> 1; while (k < half) { let c = 2 * k + 1; const r = c + 1; if (r < n && this.c(q[c], q[r]) > 0) c = r; if (this.c(x, q[c]) <= 0) break; q[k] = q[c]; k = c; } q[k] = x; }
        return top; }
      case 'size': return q.length; case 'isEmpty': return q.length === 0; case 'clear': q.length = 0; return;
      case 'contains': return q.some(y => cmp('==', y, a[0]) || y === a[0]);
    }
    throw new JErr('CompileError', `PriorityQueue에서 ${m}()은 아직 지원하지 않아요.`);
  }
}
const CLASSES = new Set(['System','Math','Integer','Long','Double','String','Arrays','Collections','Character','Boolean']);

/* ---- 실행기 ---- */
function run(src, stdin, limit = 4000){
  const snaps = []; let out = '', R = new Set(), W = new Set();
  const io = {s:stdin, pos:0};
  let prog;
  try { prog = parse(src); }
  catch (e) { if (e instanceof CompileErr) return {snaps, out, err:{msg:'CompileError: ' + e.msg, line:e.line}}; throw e; }
  const statics = new Map(); const frames = []; let curLine = null;
  const rt = {
    read(o, i){ if (o === trackedOf()) R.add(i); },
    write(o, i){ if (o === trackedOf()) W.add(i); },
  };
  let tracked = null;
  function trackedOf(){ return tracked; }
  const frame = () => frames[frames.length-1];
  function lookup(name){
    const f = frame();
    if (f) for (let i = f.scopes.length-1; i >= 0; i--) if (f.scopes[i].has(name)) return f.scopes[i].get(name);
    return statics.get(name) || null;
  }
  function declare(name, type, v, line){
    const sc = frame().scopes, top = sc[sc.length-1];
    for (const s of sc) if (s.has(name)) throw new CompileErr(`변수 ${name}이(가) 이미 선언되어 있어요.`, line);
    top.set(name, {type, v});
  }
  function ser(v){
    if (typeof v === 'number') return v; if (typeof v === 'bigint') return Number(v);
    if (v instanceof D) return v.v; if (v instanceof Ch) return String.fromCharCode(v.c);
    if (typeof v === 'boolean') return String(v); if (typeof v === 'string') return v.slice(0, 40);
    const arr = v instanceof JArr ? v.a : v instanceof JList ? v.a : null;
    if (arr && arr.length <= 30) {
      if (arr.every(x => typeof x === 'number' || typeof x === 'bigint' || x instanceof D)) return arr.map(num);
      if (arr.every(x => typeof x === 'string' || x instanceof Ch)) return {strs: arr.map(x => jstr(x).slice(0, 10))};
    }
    if (v instanceof SB) return v.s.slice(0, 40);
    if (v instanceof JMap || v instanceof JPQ) return v.toJ().slice(0, 40);
    return null;
  }
  function snap(line){
    const vars = {}, f = frame();
    const add = (k, e) => { if (k === 'args') return; const s = ser(e.v); if (s !== null) vars[k] = s; };
    for (const [k, e] of statics) add(k, e);
    if (f) for (const sc of f.scopes) for (const [k, e] of sc) add(k, e);
    if (!tracked) { const c = (f && [...f.scopes].reverse().map(s => s.get('arr')).find(Boolean)) || statics.get('arr'); if (c && (c.v instanceof JArr || c.v instanceof JList)) tracked = c.v; }
    if (!tracked && f) for (const sc of f.scopes) for (const [k, e] of sc) if (!tracked && k !== 'args' && e.v instanceof JArr && ser(e.v) && Array.isArray(ser(e.v))) tracked = e.v;
    snaps.push({line, vars, r:[...R].sort((a,b) => a-b), w:[...W].sort((a,b) => a-b), out:out.slice(-2000), inpos:io.pos});
    R = new Set(); W = new Set();
    if (snaps.length > limit) throw new JErr('STEP_LIMIT', '');
  }

  function newArr(elem, dims, total){
    const [n, ...rest] = dims;
    if (n < 0) throw new JErr('NegativeArraySizeException', String(n));
    if (n > 1e7) throw new JErr('OutOfMemoryError', '배열이 너무 커요');
    const a = new Array(n);
    for (let i = 0; i < n; i++) a[i] = rest.length ? newArr(elem, rest, total-1) : total > 1 ? null : defVal({name:elem, dims:0});
    return new JArr(total > 1 ? elem + '[]'.repeat(total-1) : elem, a);
  }
  function arrLit(node){
    const sub = node.dims - 1;
    return new JArr(sub ? node.elem + '[]'.repeat(sub) : node.elem, node.items.map(it => it.k === 'arrlit' ? arrLit(it) : coerce(node.elem, sub, ev(it), true)));
  }
  function index(a, i, line){
    if (a === null) throw new JErr('NullPointerException', '배열이 null이에요');
    i = ival(i); if (typeof i === 'bigint') throw new CompileErr('배열 인덱스에는 long을 쓸 수 없어요.', line);
    if (i < 0 || i >= a.a.length) throw new JErr('ArrayIndexOutOfBoundsException', `Index ${i} out of bounds for length ${a.a.length}`);
    return i;
  }
  function elemType(a){ const m = a.elem.match(/^(\w+)((?:\[\])*)$/); return {name:m[1], dims:m[2].length/2}; }
  function getRef(node){
    if (node.k === 'name') { const e = lookup(node.name); if (!e) throw new CompileErr(`변수 ${node.name}을(를) 찾을 수 없어요. 선언했는지 확인하세요.`, node.line); return {get:() => e.v, set:(v, c) => { e.v = coerce(e.type.name, e.type.dims, v, c); }}; }
    if (node.k === 'index') { const a = ev(node.arr); const i = index(a, ev(node.i), node.line); const t = elemType(a);
      return {get:() => { rt.read(a, i); return a.a[i]; }, set:(v, c) => { a.a[i] = coerce(t.name, t.dims, v, c); rt.write(a, i); }}; }
    throw new CompileErr('여기에는 값을 넣을 수 없어요.', node.line);
  }
  function truthy(v, line){ if (typeof v !== 'boolean') throw new CompileErr('조건식에는 true/false 값이 와야 해요.', line); return v; }

  function ev(n){
    switch (n.k) {
      case 'lit': return n.v;
      case 'name': { const e = lookup(n.name); if (e) return e.v; if (CLASSES.has(n.name)) return {cls:n.name}; throw new CompileErr(`변수 ${n.name}을(를) 찾을 수 없어요. 선언했는지 확인하세요.`, n.line); }
      case 'arrlit': return arrLit(n);
      case 'newarr': return newArr(n.elem, n.dims.map(d => { const v = ival(ev(d)); if (typeof v !== 'number') throw new CompileErr('배열 크기는 int여야 해요.', n.line); return v; }), n.total);
      case 'index': { const a = ev(n.arr); const i = index(a, ev(n.i), n.line); rt.read(a, i); return a.a[i]; }
      case 'assign': {
        const ref = getRef(n.target);
        if (n.op === '=') { const v = ev(n.value); ref.set(v, true); return v; }
        const cur = ref.get(), v = ev(n.value), op = n.op.slice(0, -1);
        ref.set(arith(op, cur, v)); return ref.get();
      }
      case 'inc': { const ref = getRef(n.e); const old = ref.get(); ref.set(arith(n.op[0], old, 1)); return n.pre ? ref.get() : old; }
      case 'cond': return truthy(ev(n.c), n.line) ? ev(n.a) : ev(n.b);
      case 'un': { const v = ev(n.e);
        if (n.op === '!') return !truthy(v, n.line);
        if (n.op === '-') return v instanceof D ? new D(-v.v) : isLong(v) ? BigInt.asIntN(64, -v) : (-ival(v))|0;
        if (n.op === '~') return isLong(v) ? ~v : ~ival(v);
        return v instanceof Ch ? v.c : v; }
      case 'bin': {
        if (n.op === '&&') return truthy(ev(n.l), n.line) && truthy(ev(n.r), n.line);
        if (n.op === '||') return truthy(ev(n.l), n.line) || truthy(ev(n.r), n.line);
        const a = ev(n.l), b = ev(n.r);
        if (['==','!=','<','>','<=','>='].includes(n.op)) return cmp(n.op, a, b);
        try { return arith(n.op, a, b); } catch (e) { if (e instanceof JErr && e.name === 'CompileError') throw new CompileErr(e.msg, n.line); throw e; }
      }
      case 'cast': { const v = ev(n.e);
        if (n.to === 'String') return v;
        if (n.to === 'Integer') return coerce('int', 0, v); if (n.to === 'Long') return coerce('long', 0, v); if (n.to === 'Double') return coerce('double', 0, v); if (n.to === 'Character') return coerce('char', 0, v);
        if (n.to === 'int' || n.to === 'short' || n.to === 'byte') { if (v instanceof D) { const x = v.v; if (Number.isNaN(x)) return 0; return x >= 2147483647 ? 2147483647 : x <= -2147483648 ? -2147483648 : Math.trunc(x); } const r = coerce('int', 0, v); return n.to === 'int' ? r : n.to === 'short' ? (r << 16) >> 16 : (r << 24) >> 24; }
        return coerce(n.to, n.dims, v); }
      case 'new': {
        const a = n.args.map(ev);
        switch (n.name) {
          case 'Scanner': return new Scan(io); case 'BufferedReader': return new Reader(io); case 'InputStreamReader': return {isr:true};
          case 'StringTokenizer': return new Tok(a[0], a[1]); case 'StringBuilder': return new SB(a[0]);
          case 'ArrayList': case 'LinkedList': case 'ArrayDeque': case 'Stack': { const L = new JList(n.name), s = a[0]; if (s && typeof s === 'object') L.a = (s.iter ? s.iter() : s.a || []).slice(); return L; }
          case 'HashMap': case 'TreeMap': case 'LinkedHashMap': case 'HashSet': case 'TreeSet': case 'LinkedHashSet': { const M = new JMap(n.name), s = a[0];
            if (s instanceof JMap && !M.set && !s.set) for (const e of s.order()) M.put(e.k, e.v); else if (s && typeof s === 'object' && M.set) for (const x of (s.iter ? s.iter() : s.a || [])) M.call('add', [x]); return M; }
          case 'PriorityQueue': { const Q = new JPQ(a.some(x => x && x.rev)), s = a.find(x => x && typeof x === 'object' && !x.rev); if (s) for (const x of (s.iter ? s.iter() : s.a || [])) Q.call('add', [x]); return Q; }
          case 'String': return a.length ? (a[0] instanceof JArr ? a[0].a.map(jstr).join('') : jstr(a[0])) : '';
        }
        throw new CompileErr(`new ${n.name}()은(는) 아직 지원하지 않아요.`, n.line);
      }
      case 'field': {
        if (n.obj.k === 'name' && !lookup(n.obj.name)) {
          const c = n.obj.name, f = n.name;
          if (c === 'System' && (f === 'out' || f === 'err')) return {out:f};
          if (c === 'System' && f === 'in') return {sysin:true};
          if (c === 'Integer') { if (f === 'MAX_VALUE') return 2147483647; if (f === 'MIN_VALUE') return -2147483648; }
          if (c === 'Long') { if (f === 'MAX_VALUE') return 9223372036854775807n; if (f === 'MIN_VALUE') return -9223372036854775808n; }
          if (c === 'Math') { if (f === 'PI') return new D(Math.PI); if (f === 'E') return new D(Math.E); }
          if (c === 'Double') { if (f === 'MAX_VALUE') return new D(Number.MAX_VALUE); if (f === 'MIN_VALUE') return new D(Number.MIN_VALUE); }
        }
        const o = ev(n.obj);
        if (n.name === 'length' && o instanceof JArr) return o.a.length;
        if (o === null) throw new JErr('NullPointerException', `null에서 ${n.name}을(를) 읽으려 했어요`);
        throw new CompileErr(`${n.name} 필드는 지원하지 않아요.`, n.line);
      }
      case 'call': return call(n);
    }
    throw new CompileErr('지원하지 않는 식이에요.', n.line);
  }

  function fmt(f, a){
    let k = 0;
    return f.replace(/%([-0+ ,]*)(\d+)?(?:\.(\d+))?([dsfcnxb%])/g, (m, flags, w, prec, c) => {
      if (c === '%') return '%'; if (c === 'n') return '\n';
      const v = a[k++]; let s;
      if (c === 'd') s = String(isLong(v) ? v : ival(v)); else if (c === 'f') s = num(v).toFixed(prec == null ? 6 : +prec);
      else if (c === 'c') s = v instanceof Ch ? String.fromCharCode(v.c) : String.fromCharCode(v); else if (c === 'x') s = (ival(v) >>> 0).toString(16); else s = jstr(v);
      if (flags.includes(',') && (c === 'd' || c === 'f')) { const [i, d] = s.split('.'); s = i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (d ? '.' + d : ''); }
      if (w) s = flags.includes('-') ? s.padEnd(+w) : s.padStart(+w, flags.includes('0') ? '0' : ' ');
      return s;
    });
  }
  function strCall(s, m, a, line){
    switch (m) {
      case 'length': return s.length;
      case 'charAt': if (a[0] < 0 || a[0] >= s.length) throw new JErr('StringIndexOutOfBoundsException', `Index ${a[0]} out of bounds for length ${s.length}`); return new Ch(s.charCodeAt(a[0]));
      case 'substring': { const b = a[1] ?? s.length; if (a[0] < 0 || b > s.length || a[0] > b) throw new JErr('StringIndexOutOfBoundsException', `begin ${a[0]}, end ${b}, length ${s.length}`); return s.slice(a[0], b); }
      case 'equals': return s === a[0]; case 'equalsIgnoreCase': return typeof a[0] === 'string' && s.toLowerCase() === a[0].toLowerCase();
      case 'isEmpty': return s.length === 0; case 'isBlank': return !/\S/.test(s);
      case 'indexOf': return s.indexOf(jstr(a[0]), a[1] ?? 0); case 'lastIndexOf': return s.lastIndexOf(jstr(a[0]));
      case 'contains': return s.includes(jstr(a[0])); case 'startsWith': return s.startsWith(a[0]); case 'endsWith': return s.endsWith(a[0]);
      case 'trim': case 'strip': return s.trim(); case 'toUpperCase': return s.toUpperCase(); case 'toLowerCase': return s.toLowerCase();
      case 'replace': return s.split(jstr(a[0])).join(jstr(a[1]));
      case 'compareTo': { for (let i = 0; i < Math.min(s.length, a[0].length); i++) if (s[i] !== a[0][i]) return s.charCodeAt(i) - a[0].charCodeAt(i); return s.length - a[0].length; }
      case 'toCharArray': return new JArr('char', [...s].map(c => new Ch(c.charCodeAt(0))));
      case 'split': { let r = s.split(new RegExp(a[0])); if (r.length > 1 && r[0] === '' && s.length && new RegExp(a[0]).exec(s)?.index === 0 && new RegExp(a[0]).exec(s)[0] === '') r.shift(); while (r.length > 1 && r[r.length-1] === '') r.pop(); if (s === '') r = ['']; return new JArr('String', r); }
      case 'repeat': return s.repeat(a[0]); case 'hashCode': { let h = 0; for (const c of s) h = (Math.imul(31, h) + c.charCodeAt(0)) | 0; return h; }
      case 'toString': return s;
    }
    throw new CompileErr(`String에는 ${m}() 메서드가 없어요.`, line);
  }
  function staticCall(c, m, a, line){
    const parse = (t, s) => { const v = typeof s === 'string' ? s.trim() === s ? s : null : null; if (v === null || !/^[+-]?\d+$/.test(v) || (t === 'int' && Math.abs(+v) > 2147483648)) throw new JErr('NumberFormatException', `For input string: "${jstr(s)}"`); return t === 'int' ? +v|0 : BigInt(v); };
    switch (c + '.' + m) {
      case 'Integer.parseInt': case 'Integer.valueOf': return typeof a[0] === 'string' ? parse('int', a[0]) : a[0];
      case 'Long.parseLong': case 'Long.valueOf': return typeof a[0] === 'string' ? parse('long', a[0]) : coerce('long', 0, a[0]);
      case 'Double.parseDouble': case 'Double.valueOf': { const x = Number(a[0]); if (typeof a[0] !== 'string' || a[0].trim() === '' || Number.isNaN(x)) throw new JErr('NumberFormatException', `For input string: "${jstr(a[0])}"`); return new D(x); }
      case 'Integer.toString': case 'Long.toString': case 'String.valueOf': case 'Double.toString': case 'Character.toString': return a[0] instanceof JArr ? a[0].a.map(jstr).join('') : jstr(a[0]);
      case 'Integer.max': case 'Math.max': return pick(a, (x, y) => x >= y); case 'Integer.min': case 'Math.min': return pick(a, (x, y) => x <= y);
      case 'Math.abs': return a[0] instanceof D ? new D(Math.abs(a[0].v)) : isLong(a[0]) ? (a[0] < 0n ? -a[0] : a[0]) : Math.abs(ival(a[0]))|0;
      case 'Math.sqrt': return new D(Math.sqrt(num(a[0]))); case 'Math.pow': return new D(Math.pow(num(a[0]), num(a[1])));
      case 'Math.floor': return new D(Math.floor(num(a[0]))); case 'Math.ceil': return new D(Math.ceil(num(a[0])));
      case 'Math.round': return a[0] instanceof D ? BigInt(Math.floor(a[0].v + .5)) : a[0];
      case 'Math.log': return new D(Math.log(num(a[0]))); case 'Math.random': return new D(Math.random());
      case 'Integer.compare': case 'Long.compare': case 'Double.compare': return num(a[0]) < num(a[1]) ? -1 : num(a[0]) > num(a[1]) ? 1 : 0;
      case 'Character.isDigit': return /[0-9]/.test(String.fromCharCode(ival(a[0]))); case 'Character.isLetter': return /\p{L}/u.test(String.fromCharCode(ival(a[0])));
      case 'Character.isUpperCase': { const s = String.fromCharCode(ival(a[0])); return s !== s.toLowerCase(); } case 'Character.isLowerCase': { const s = String.fromCharCode(ival(a[0])); return s !== s.toUpperCase(); }
      case 'Character.getNumericValue': { const r = parseInt(String.fromCharCode(ival(a[0])), 36); return Number.isNaN(r) ? -1 : r; }
      case 'Character.toUpperCase': return new Ch(String.fromCharCode(ival(a[0])).toUpperCase().charCodeAt(0)); case 'Character.toLowerCase': return new Ch(String.fromCharCode(ival(a[0])).toLowerCase().charCodeAt(0));
      case 'Arrays.toString': return a[0] === null ? 'null' : '[' + a[0].a.map(jstr).join(', ') + ']';
      case 'Arrays.fill': { const t = elemType(a[0]); const [from, to, v] = a.length === 4 ? [a[1], a[2], a[3]] : [0, a[0].a.length, a[1]]; for (let i = from; i < to; i++) { a[0].a[i] = coerce(t.name, t.dims, v); rt.write(a[0], i); } return; }
      case 'Arrays.sort': { const arr = a[0], from = a.length >= 3 ? a[1] : 0, to = a.length >= 3 ? a[2] : arr.a.length; const part = arr.a.slice(from, to).sort((x, y) => typeof x === 'string' ? (x < y ? -1 : x > y ? 1 : 0) : num(x) - num(y) || (isLong(x) ? (x < y ? -1 : x > y ? 1 : 0) : 0)); arr.a.splice(from, part.length, ...part); for (let i = from; i < to; i++) rt.write(arr, i); return; }
      case 'Collections.sort': a[0].a.sort((x, y) => typeof x === 'string' ? (x < y ? -1 : x > y ? 1 : 0) : num(x) - num(y)); return;
      case 'Collections.reverse': a[0].a.reverse(); return;
      case 'Collections.reverseOrder': return {rev:true, id:0};
      case 'Collections.max': case 'Collections.min': { const L = a[0] && a[0].iter ? a[0].iter() : a[0] && a[0].a; if (!L || !L.length) throw new JErr('NoSuchElementException', '비어 있어요'); return L.reduce((x, y) => (natCmp(y, x) > 0) === (c + '.' + m === 'Collections.max') ? y : x); }
      case 'String.format': return fmt(a[0], a.slice(1));
      case 'String.join': return (a[1] instanceof JArr || a[1] instanceof JList ? a[1].a : a[1] && a[1].iter ? a[1].iter() : a.slice(1)).map(jstr).join(a[0]);
      case 'System.exit': throw {exit:true};
      case 'System.currentTimeMillis': case 'System.nanoTime': return BigInt(Date.now());
    }
    throw new CompileErr(`${c}.${m}()은(는) 아직 지원하지 않아요.`, line);
  }
  function pick(a, f){
    if (a.some(x => x instanceof D)) return new D(f(num(a[0]), num(a[1])) ? num(a[0]) : num(a[1]));
    if (a.some(isLong)) { const x = BigInt(ival(a[0])), y = BigInt(ival(a[1])); return f(x, y) ? x : y; }
    return f(ival(a[0]), ival(a[1])) ? ival(a[0]) : ival(a[1]);
  }
  function call(n){
    if (!n.obj) return invoke(n.name, n.args.map(ev), n.line);
    if (n.obj.k === 'name' && !lookup(n.obj.name) && CLASSES.has(n.obj.name)) return staticCall(n.obj.name, n.name, n.args.map(ev), n.line);
    const o = ev(n.obj), a = n.args.map(ev);
    if (o && o.out) {
      if (n.name === 'println') { if (o.out === 'out') out += (a.length ? (a[0] instanceof JArr && a[0].elem === 'char' ? a[0].a.map(jstr).join('') : jstr(a[0])) : '') + '\n'; return; }
      if (n.name === 'print') { if (o.out === 'out') out += jstr(a[0]); return; }
      if (n.name === 'printf' || n.name === 'format') { if (o.out === 'out') out += fmt(a[0], a.slice(1)); return; }
      if (n.name === 'flush' || n.name === 'close') return;
    }
    if (o === null || o === undefined) throw new JErr('NullPointerException', `null 값에서 ${n.name}()을 부르려 했어요`);
    if (typeof o === 'string') return strCall(o, n.name, a, n.line);
    if (o instanceof JArr) { if (n.name === 'clone') return new JArr(o.elem, o.a.slice()); }
    if (o.call) { try { return o.call(n.name, a, rt); } catch (e) { if (e instanceof JErr && e.name === 'CompileError') throw new CompileErr(e.msg, n.line); throw e; } }
    if (n.name === 'equals') return cmp('==', o, a[0]);
    if (n.name === 'toString') return jstr(o);
    throw new CompileErr(`${n.name}() 메서드를 찾을 수 없어요.`, n.line);
  }
  function invoke(name, args, line){
    const cands = prog.methods[name];
    if (!cands) throw new CompileErr(`메서드 ${name}()을(를) 찾을 수 없어요.`, line);
    const m = cands.find(c => c.params.length === args.length);
    if (!m) throw new CompileErr(`${name}()에 넘긴 값의 개수가 맞지 않아요.`, line);
    if (frames.length > 1500) throw new JErr('StackOverflowError', '재귀 호출이 너무 깊어요');
    const sc = new Map(); m.params.forEach((p, i) => sc.set(p.name, {type:p.type, v:coerce(p.type.name, p.type.dims, args[i], true)}));
    frames.push({scopes:[sc], name});
    const saved = curLine; curLine = null;
    try { exec(m.body); }
    catch (e) { if (e instanceof Ret) { return m.type.name === 'void' ? undefined : coerce(m.type.name, m.type.dims, e.v, true); } throw e; }
    finally { frames.pop(); curLine = saved; }
    if (m.type.name !== 'void') throw new CompileErr(`${name}() 메서드가 값을 return하지 않고 끝났어요.`, m.line);
  }
  function scoped(f){ const sc = frame().scopes; sc.push(new Map()); try { return f(); } finally { sc.pop(); } }
  function exec(s){
    curLine = s.line;
    switch (s.k) {
      case 'block': return scoped(() => { for (const x of s.body) exec(x); });
      case 'empty': return;
      case 'decl': for (const d of s.decl) { if (d.type.name === 'var' && !d.init) throw new CompileErr('var는 초기값이 필요해요.', s.line); const v = d.init ? ev(d.init) : defVal(d.type); declare(d.name, d.type, coerce(d.type.name, d.type.dims, v, !!d.init), s.line); } snap(s.line); return;
      case 'expr': ev(s.e); snap(s.line); return;
      case 'exprs': s.list.forEach(ev); return;
      case 'if': { const c = truthy(ev(s.cond), s.line); snap(s.line); if (c) exec(s.then); else if (s.els) exec(s.els); return; }
      case 'while': for (;;) { curLine = s.line; const c = truthy(ev(s.cond), s.line); snap(s.line); if (!c) return; try { exec(s.body); } catch (e) { if (e === BRK) return; if (e !== CONT) throw e; } }
      case 'do': for (;;) { try { exec(s.body); } catch (e) { if (e === BRK) return; if (e !== CONT) throw e; } curLine = s.cline; const c = truthy(ev(s.cond), s.cline); snap(s.cline); if (!c) return; }
      case 'for': return scoped(() => {
        if (s.init) { if (s.init.k === 'decl') { for (const d of s.init.decl) declare(d.name, d.type, coerce(d.type.name, d.type.dims, d.init ? ev(d.init) : defVal(d.type), !!d.init), s.line); } else s.init.list.forEach(ev); }
        for (;;) {
          curLine = s.line;
          const c = s.cond ? truthy(ev(s.cond), s.line) : true; snap(s.line);
          if (!c) return;
          try { exec(s.body); } catch (e) { if (e === BRK) return; if (e !== CONT) throw e; }
          curLine = s.line; s.upd.forEach(ev);
        }
      });
      case 'foreach': return scoped(() => {
        const it = ev(s.it);
        if (it === null) throw new JErr('NullPointerException', '반복할 배열이 null이에요');
        const list = it instanceof JArr || it instanceof JList ? it.a : it && it.iter ? it.iter() : null;
        if (!list) throw new CompileErr(it instanceof JMap ? 'Map은 바로 for-each할 수 없어요. keySet(), values(), entrySet() 중 하나를 쓰세요.' : 'for-each는 배열, 리스트, 집합에만 쓸 수 있어요.', s.line);
        declare(s.name, s.type, defVal(s.type), s.line);
        const e = frame().scopes.at(-1).get(s.name);
        for (let i = 0; i < list.length; i++) {
          curLine = s.line; if (it instanceof JArr) rt.read(it, i); e.v = coerce(s.type.name, s.type.dims, list[i]); snap(s.line);
          try { exec(s.body); } catch (x) { if (x === BRK) return; if (x !== CONT) throw x; }
        }
        curLine = s.line; snap(s.line);
      });
      case 'return': { const v = s.e ? ev(s.e) : undefined; snap(s.line); throw new Ret(v); }
      case 'break': snap(s.line); throw BRK;
      case 'continue': snap(s.line); throw CONT;
    }
  }

  let err = null;
  try {
    frames.push({scopes:[new Map()], name:'<clinit>'});
    for (const f of prog.fields) for (const d of f.decl) { curLine = f.line; statics.set(d.name, {type:d.type, v:coerce(d.type.name, d.type.dims, d.init ? ev(d.init) : defVal(d.type))}); }
    frames.pop();
    const main = prog.methods.main[0];
    frames.push({scopes:[new Map([['args', {type:{name:'String', dims:1}, v:new JArr('String', [])}]])], name:'main'});
    exec(main.body);
  } catch (e) {
    if (e instanceof CompileErr) err = {msg:'CompileError: ' + e.msg, line:e.line};
    else if (e instanceof JErr) err = {msg: e.name === 'STEP_LIMIT' ? 'STEP_LIMIT' : `${e.name}: ${e.msg}`, line:curLine};
    else if (e instanceof Ret || (e && e.exit)) err = null;
    else if (e === BRK || e === CONT) err = {msg:'CompileError: 반복문 밖에서 break/continue를 썼어요.', line:curLine};
    else if (e instanceof RangeError) err = {msg:'StackOverflowError: 재귀 호출이 너무 깊어요', line:curLine};
    else err = {msg:'InternalError: ' + (e && e.message || e), line:curLine};
  }
  return {snaps, out, err};
}
return run;
})();
