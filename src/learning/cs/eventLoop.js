// 이벤트 루프 모형. 코드는 실제 JavaScript로도 돌아가고, 테스트가 진짜 실행 결과와 모형의 출력을 비교한다.
function createTrace() {
  const state = { stack: [], microtasks: [], tasks: [], output: [] };
  const steps = [];

  function record(line, message, question) {
    steps.push({
      line, message, question,
      stack: [...state.stack], microtasks: [...state.microtasks], tasks: [...state.tasks], output: [...state.output],
    });
  }

  return {
    steps, record,
    call(name, line, message) { state.stack.push(name); record(line, message); },
    end(line, message, question) { state.stack.pop(); record(line, message, question); },
    print(line, text, message = `'${text}' 출력.`) { state.output.push(text); record(line, message); },
    queueTask(name, line, message) { state.tasks.push(name); record(line, message); },
    queueMicrotask(name, line, message) { state.microtasks.push(name); record(line, message); },
    runTask(line, message) { state.stack.push(state.tasks.shift()); record(line, message); },
    runMicrotask(line, message) { state.stack.push(state.microtasks.shift()); record(line, message); },
  };
}

const ask = (prompt, options, answer, explanation, hint) => ({
  prompt, options: options.map(value => ({ value, label: value })), answer, explanation, hint,
});

const queueHint = '호출 스택이 비면 마이크로태스크 큐를 먼저 모두 비우고, 그다음 태스크를 하나 꺼내요.';

function orderTrace() {
  const t = createTrace();
  t.call('전체 코드', 1, '전체 코드가 호출 스택에 올라가요.');
  t.print(1, '시작');
  t.queueTask('타이머 콜백', 2, '콜백을 지금 부르지 않아요. 0밀리초 타이머가 끝나 태스크 큐에서 기다려요.');
  t.queueMicrotask('then 콜백', 4, '이미 완료된 Promise라서 then 콜백이 마이크로태스크 큐에 들어가요.');
  t.print(5, '끝');
  t.end(5, '전체 코드가 끝나 호출 스택이 비었어요.', ask(
    '이제 무엇이 출력될까요?', ['타이머', '프로미스'], '프로미스',
    '먼저 등록한 것은 타이머지만, 마이크로태스크 큐를 먼저 비워요.', queueHint,
  ));
  t.runMicrotask(4, '마이크로태스크 큐에서 then 콜백을 꺼내 실행해요.');
  t.print(4, '프로미스');
  t.end(4, '마이크로태스크 큐가 비었어요. 이제 태스크를 꺼낼 수 있어요.');
  t.runTask(2, '태스크 큐에서 타이머 콜백을 꺼내 실행해요.');
  t.print(2, '타이머');
  t.end(2, '스택과 두 큐가 모두 비었어요.');
  return t.steps;
}

function betweenTrace() {
  const t = createTrace();
  t.call('전체 코드', 1, '전체 코드가 호출 스택에 올라가요.');
  t.queueTask('타이머 1 콜백', 1, '첫 번째 콜백이 태스크 큐에서 기다려요.');
  t.queueTask('타이머 2 콜백', 6, '두 번째 콜백이 그 뒤에 줄을 서요.');
  t.print(7, '끝');
  t.end(7, '전체 코드가 끝났어요. 마이크로태스크가 없으니 태스크 차례예요.');
  t.runTask(1, '태스크 큐 맨 앞의 콜백 하나만 꺼내요.');
  t.print(2, '타이머 1');
  t.queueMicrotask('then 콜백', 4, '실행 중에 새 마이크로태스크가 생겼어요.');
  t.end(5, '첫 번째 콜백이 끝나 스택이 비었어요.', ask(
    '이제 무엇이 출력될까요?', ['타이머 2', '프로미스'], '프로미스',
    '태스크 하나가 끝날 때마다 마이크로태스크 큐부터 비워요. 타이머 2는 그다음이에요.', queueHint,
  ));
  t.runMicrotask(4, '다음 태스크로 가기 전에 then 콜백을 실행해요.');
  t.print(4, '프로미스');
  t.end(4, '마이크로태스크 큐가 비었어요.');
  t.runTask(6, '이제 두 번째 타이머 콜백을 꺼내요.');
  t.print(6, '타이머 2');
  t.end(6, '스택과 두 큐가 모두 비었어요.');
  return t.steps;
}

function awaitTrace() {
  const t = createTrace();
  t.call('전체 코드', 1, '전체 코드가 호출 스택에 올라가요. load 함수는 아직 실행하지 않아요.');
  t.call('load()', 7, 'load를 호출해요.');
  t.print(2, '요청', "async 함수도 await를 만나기 전까지는 바로 실행해요. '요청' 출력.");
  t.queueMicrotask('load 이어서 실행', 3, 'await에서 load가 멈춰요. 기다릴 값이 이미 있어서 나머지 부분이 마이크로태스크 큐에 들어가요.');
  t.end(7, 'load가 잠시 스택에서 내려오고, 호출한 곳으로 돌아가요.', ask(
    '이제 무엇이 출력될까요?', ['응답', '다음 줄'], '다음 줄',
    'await는 load 안에서만 기다려요. 호출한 쪽 코드는 멈추지 않고 이어져요.',
    '호출 스택에 아직 무엇이 남아 있는지 보세요. 스택이 비어야 큐에서 꺼낼 수 있어요.',
  ));
  t.print(8, '다음 줄');
  t.end(8, '전체 코드가 끝나 호출 스택이 비었어요.');
  t.runMicrotask(3, '멈췄던 load를 await 다음부터 이어서 실행해요.');
  t.print(4, '응답');
  t.end(5, 'load가 끝났어요.');
  return t.steps;
}

export const eventLoopExamples = [
  {
    id: 'order',
    label: 'setTimeout과 Promise',
    description: '타이머를 0밀리초로 맡겨도 바로 실행되지 않아요. 네 가지 출력이 어떤 순서로 출력될지 예상해 보세요.',
    code: [
      "console.log('시작');",
      "setTimeout(() => console.log('타이머'), 0);",
      'Promise.resolve()',
      "  .then(() => console.log('프로미스'));",
      "console.log('끝');",
    ],
    trace: orderTrace,
  },
  {
    id: 'between-tasks',
    label: '타이머 사이의 Promise',
    description: '첫 번째 타이머가 실행되는 도중에 Promise가 생겨요. 두 번째 타이머보다 먼저일까요?',
    code: [
      'setTimeout(() => {',
      "  console.log('타이머 1');",
      '  Promise.resolve()',
      "    .then(() => console.log('프로미스'));",
      '}, 0);',
      "setTimeout(() => console.log('타이머 2'), 0);",
      "console.log('끝');",
    ],
    trace: betweenTrace,
  },
  {
    id: 'await',
    label: 'async와 await',
    description: 'await를 만난 함수는 멈추지만, 그 함수를 부른 코드는 어떻게 될까요?',
    code: [
      'async function load() {',
      "  console.log('요청');",
      '  await null;',
      "  console.log('응답');",
      '}',
      '',
      'load();',
      "console.log('다음 줄');",
    ],
    trace: awaitTrace,
  },
];
