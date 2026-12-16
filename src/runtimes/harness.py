import sys, io, json, traceback

class _Ev:
    r = set(); w = set()

class TList(list):
    def _ix(self, k):
        n = len(self)
        return k + n if k < 0 and n else k
    def __getitem__(self, k):
        if isinstance(k, int) and not isinstance(k, bool): _Ev.r.add(self._ix(k))
        return list.__getitem__(self, k)
    def __setitem__(self, k, v):
        if isinstance(k, int) and not isinstance(k, bool): _Ev.w.add(self._ix(k))
        list.__setitem__(self, k, v)

def _ser(v):
    if isinstance(v, bool): return str(v)
    if isinstance(v, (int, float)): return v
    if isinstance(v, str): return v[:40]
    if isinstance(v, (list, tuple)) and len(v) <= 30:
        if all(isinstance(x, (int, float)) and not isinstance(x, bool) for x in v): return list(v)
        if all(isinstance(x, str) for x in v): return {'strs': [x[:10] for x in v]}
    return None

def run(src, stdin, limit=4000):
    snaps, out = [], io.StringIO()
    inp = io.StringIO(stdin)
    g = {'__name__': '__main__', 'list': TList}
    st = {'line': None, 'stack': []}
    _Ev.r.clear(); _Ev.w.clear()
    def snap(dicts, line):
        vs = {}
        for d in dicts:
            for k, v in d.items():
                if k.startswith('_') or k == 'list': continue
                s = _ser(v)
                if s is not None: vs[k] = s
        snaps.append({'line': line, 'vars': vs, 'r': sorted(_Ev.r), 'w': sorted(_Ev.w), 'out': out.getvalue()[-2000:], 'inpos': inp.tell()})
        _Ev.r.clear(); _Ev.w.clear()
        if len(snaps) > limit: raise RuntimeError('STEP_LIMIT')
    def tr(frame, event, arg):
        if frame.f_code.co_filename != '<user>': return None
        if event == 'call':
            st['stack'].append(st['line']); st['line'] = None
        elif event in ('line', 'return'):
            if st['line'] is not None:
                snap((frame.f_globals, frame.f_locals) if frame.f_locals is not frame.f_globals else (frame.f_globals,), st['line'])
            st['line'] = frame.f_lineno if event == 'line' else (st['stack'].pop() if st['stack'] else None)
        return tr
    err = None
    old = sys.stdin, sys.stdout
    sys.stdin, sys.stdout = inp, out
    try:
        code = compile(src, '<user>', 'exec')
        sys.settrace(tr)
        try:
            exec(code, g)
        finally:
            sys.settrace(None)
    except RuntimeError as e:
        err = {'msg': 'STEP_LIMIT' if str(e) == 'STEP_LIMIT' else f'RuntimeError: {e}', 'line': st['line']}
    except SyntaxError as e:
        err = {'msg': f'SyntaxError: {e.msg}', 'line': e.lineno}
    except BaseException as e:
        line = None
        for fr in traceback.extract_tb(e.__traceback__):
            if fr.filename == '<user>': line = fr.lineno
        err = {'msg': f'{type(e).__name__}: {e}', 'line': line}
    finally:
        sys.stdin, sys.stdout = old
    if st['line'] is not None and not err:
        snap((g,), st['line'])
    return json.dumps({'snaps': snaps, 'out': out.getvalue(), 'err': err}, ensure_ascii=False)

def timed(src, stdin):
    """경주용: 단계 기록 없이 그대로 실행해서 걸린 시간(ms)과 출력을 돌려준다."""
    import time
    out = io.StringIO()
    old = sys.stdin, sys.stdout
    sys.stdin, sys.stdout = io.StringIO(stdin), out
    err = None
    start = time.perf_counter()
    try:
        exec(compile(src, '<user>', 'exec'), {'__name__': '__main__'})
    except BaseException as e:
        line = None
        for fr in traceback.extract_tb(e.__traceback__):
            if fr.filename == '<user>': line = fr.lineno
        if isinstance(e, SyntaxError): line = e.lineno
        err = {'msg': f'{type(e).__name__}: {e}', 'line': line}
    finally:
        ms = (time.perf_counter() - start) * 1000
        sys.stdin, sys.stdout = old
    return json.dumps({'ms': ms, 'out': out.getvalue()[-2000:], 'err': err}, ensure_ascii=False)
