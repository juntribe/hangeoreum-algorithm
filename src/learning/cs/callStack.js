function createTrace() {
  const stack = [];
  const steps = [];

  function record(line, message, detail = {}) {
    steps.push({ line, message, stack: stack.map(frame => ({ ...frame })), ...detail });
  }

  function enter(call, locals, line, message) {
    stack.push({ call, locals, waiting: '' });
    record(line, message);
  }

  function wait(line, expression, message, detail) {
    stack.at(-1).waiting = expression;
    record(line, message, detail);
  }

  function resume(line, locals, message, returned) {
    Object.assign(stack.at(-1), { locals, waiting: '' });
    record(line, message, { returned });
  }

  function leave(line, value, quiz) {
    const { call } = stack.at(-1);
    record(line, `${call}의 반환값은 ${value}입니다.`, { quiz });
    stack.pop();
    return { call, value };
  }

  return { steps, record, enter, wait, resume, leave };
}

const quiz = (question, options, answer, explanation) => ({ question, options, answer, explanation });

const sumCode = [
  'def sum_to(n):',
  '    if n == 0:',
  '        return 0',
  '    return n + sum_to(n - 1)',
  '',
  'print(sum_to(3))',
];

function sumTrace(baseLesson = false) {
  const trace = createTrace();
  const initial = baseLesson ? 1 : 3;
  trace.record(6, `sum_to(${initial}) 호출을 준비합니다.`);

  function run(n) {
    trace.enter(`sum_to(${n})`, `n = ${n}`, 1, '호출한 함수의 매개변수를 새 프레임에 저장합니다.');
    trace.record(2, `n == 0의 결과는 ${n === 0 ? '참' : '거짓'}입니다.`, {
      quiz: baseLesson && n === 0 ? quiz('n이 0이면 다음에 무엇을 할까요?', ['sum_to(-1)을 호출한다', '0을 반환한다', '1을 반환한다'], 1, '종료 조건을 만족했으므로 재귀 호출 없이 0을 반환해요.') : undefined,
    });
    if (n === 0) return trace.leave(3, 0, baseLesson ? undefined : quiz(
      'sum_to(0)이 반환하면 어느 함수에서 실행을 이어갈까요?',
      ['sum_to(3)', 'sum_to(2)', 'sum_to(1)'], 2,
      '바로 아래 프레임인 sum_to(1)이 결과 0을 받아 1 + 0을 계산해요.',
    ));

    trace.wait(4, `${n} + □`, `덧셈의 오른쪽에서 sum_to(${n - 1}) 호출을 만났습니다.`, {
      quiz: !baseLesson && n === 3 ? quiz(
        "sum_to(2)를 호출하면 sum_to(3)의 덧셈은 어떻게 될까요?",
        ["곧바로 3을 반환한다", "sum_to(2)의 결과를 기다린다", "프레임이 스택에서 사라진다"], 1,
        "sum_to(3)의 프레임은 남아 있고, sum_to(2)가 반환해야 덧셈을 이어갈 수 있어요.",
      ) : undefined,
    });
    const returned = run(n - 1);
    const value = n + returned.value;
    trace.resume(4, `${n} + ${returned.value} = ${value}`, '대기 중이던 덧셈을 마칩니다.', returned);
    return trace.leave(4, value);
  }

  const returned = run(initial);
  trace.record(6, '가장 바깥 호출이 끝났습니다. print가 반환값을 출력합니다.', { returned, output: returned.value });
  return trace.steps;
}

function missingBaseTrace() {
  const trace = createTrace();
  trace.record(4, 'sum_to(1) 호출을 준비합니다.');
  for (const n of [1, 0, -1, -2]) {
    trace.enter(`sum_to(${n})`, `n = ${n}`, 1, '새 호출이 스택 맨 위에 놓입니다.');
    trace.wait(2, `${n} + □`, `n = ${n}일 때도 2행에 도착합니다.`, {
      quiz: n === 0 ? quiz('종료 조건이 없을 때 n = 0 다음에는 어떻게 될까요?',
        ['0을 반환한다', 'sum_to(-1)을 호출한다', '출력하고 끝낸다'], 1,
        '0일 때도 같은 줄을 실행하므로 다음 호출까지 이어져요.') : undefined,
    });
  }
  trace.record(2, '프레임이 쌓이는 모습을 보고 실험을 멈췄습니다. 이 코드를 Python에서 계속 실행하면 재귀 깊이 제한에 도달해 RecursionError가 발생합니다.', { stopped: true });
  return trace.steps;
}

const sizes = [0, 2, 4, 6, 3, 5];
const children = [[], [2, 3], [4, 5], [], [], []];

function folderTrace() {
  const trace = createTrace();
  trace.record(7, '1번 폴더의 전체 크기를 구합니다.');

  function run(node) {
    let total = sizes[node];
    trace.enter(`size(${node})`, `node = ${node}, total = ${total}`, 2, '이 폴더에 직접 들어 있는 파일의 크기로 시작합니다.');

    for (const child of children[node]) {
      trace.wait(4, `${total} + size(${child})`, `${child}번 하위 폴더의 전체 크기를 구합니다.`);
      const returned = run(child);
      total += returned.value;
      trace.resume(4, `node = ${node}, total = ${total}`, '돌아온 하위 폴더 크기를 이 폴더의 합계에 더합니다.', returned);
    }
    return trace.leave(5, total, node === 2 ? quiz(
      'size(2)가 12를 반환하면 size(1)의 total은 얼마가 될까요?', ['2', '12', '14'], 2,
      '1번 폴더의 파일 크기 2에 하위 폴더의 전체 크기 12를 더해요.',
    ) : undefined);
  }

  const returned = run(1);
  trace.record(7, '모든 하위 폴더의 크기를 더했습니다.', { returned, output: returned.value });
  return trace.steps;
}

function fibonacciTrace() {
  const trace = createTrace();
  const visits = new Map();
  trace.record(7, 'fib(4) 호출을 준비합니다.');

  function run(n) {
    const call = `fib(${n})`;
    const count = (visits.get(n) ?? 0) + 1;
    visits.set(n, count);
    trace.enter(call, `n = ${n}`, 2, `${call}의 ${count}번째 호출입니다.`);

    if (n < 2) return trace.leave(3, n);

    trace.wait(4, `fib(${n - 1}) + □`, '먼저 왼쪽 항의 값을 구합니다.');
    const left = run(n - 1);
    trace.resume(4, `n = ${n}, left = ${left.value}`, '왼쪽 항의 값을 현재 프레임에 저장합니다.', left);
    trace.wait(5, `${left.value} + fib(${n - 2})`, '이제 오른쪽 항을 호출합니다.', {
      quiz: n === 4 ? quiz('fib(4)의 오른쪽 항을 구할 때 어떤 계산이 반복될까요?',
        ['fib(2)', 'fib(3)', 'fib(4)'], 0,
        'fib(2)는 왼쪽 항인 fib(3)을 구할 때 이미 한 번 실행했어요.') : undefined,
    });
    const right = run(n - 2);
    trace.resume(5, `left = ${left.value}, 오른쪽 값 = ${right.value}`, '두 항의 반환값을 더합니다.', right);
    return trace.leave(5, left.value + right.value);
  }

  const returned = run(4);
  trace.record(7, `출력은 ${returned.value}입니다. 같은 fib(2)를 ${visits.get(2)}번 실행했습니다.`, { returned, output: returned.value });
  return trace.steps;
}

export const callStackLessons = [
  {
    title: '호출한 곳으로 돌아가기',
    examples: [
      {
        id: 'return-address',
        title: '반환 위치 찾기',
        description: 'sum_to(3)의 덧셈이 잠시 멈춥니다. 어떤 프레임이 다음 반환값을 받을지 찾아보세요.',
        code: sumCode,
        trace: sumTrace,
      },
    ],
  },
  {
    title: '종료 조건의 역할',
    examples: [
      {
        id: 'base-case',
        title: '종료 조건 있음',
        description: 'sum_to(1)에서 n이 0이 되면 어떤 줄을 실행하는지 확인하세요.',
        code: [...sumCode.slice(0, 5), 'print(sum_to(1))'],
        trace: () => sumTrace(true),
      },
      {
        id: 'missing-base',
        title: '종료 조건 없음',
        description: '같은 입력 1에서 종료 조건을 빼면 스택이 어떻게 달라지는지 확인하세요.',
        code: ['def sum_to(n):', '    return n + sum_to(n - 1)', '', 'print(sum_to(1))'],
        trace: missingBaseTrace,
      },
    ],
  },
  {
    title: '코딩테스트 문제에 적용',
    examples: [
      {
        id: 'folder-size',
        title: '폴더 크기',
        description: '1번의 하위 폴더는 2번과 3번, 2번의 하위 폴더는 4번과 5번입니다. 각 폴더의 파일 크기는 번호 순서대로 2, 4, 6, 3, 5예요.',
        code: ['def size(node):', '    total = sizes[node]', '    for child in children[node]:', '        total += size(child)', '    return total', '', 'print(size(1))'],
        trace: folderTrace,
        problemId: 'folder-size',
      },
      {
        id: 'fibonacci',
        title: '피보나치 두 칸',
        description: '두 항을 각각 재귀로 부르면 같은 값을 몇 번 계산할까요? 문제에서 제공하는 반복 풀이와 비교해 보세요.',
        code: ['def fib(n):', '    if n < 2:', '        return n', '    left = fib(n - 1)', '    return left + fib(n - 2)', '', 'print(fib(4))'],
        trace: fibonacciTrace,
        problemId: 'course-fibonacci',
      },
    ],
  },
];

export function callStackExampleFor(problemId) {
  return callStackLessons.flatMap(lesson => lesson.examples).find(example => example.problemId === problemId);
}
