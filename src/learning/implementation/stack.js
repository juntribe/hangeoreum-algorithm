import { stackCore } from './coreStructures.js';

// 네 칸짜리 배열에 넣고 꺼내며, 꺼낸 값이 지워지지 않고 size 밖에 남는 것까지 보여 준다.
export function stackDemo() {
  const data = [7, 3, null, null];
  let size = 2;
  const steps = [];
  function record(now, message, focus, quiz) {
    const rows = data.map((value, i) => [i, value ?? '빈칸', i === size - 1 ? '맨 위' : i < size ? '쌓임' : value === null ? '—' : '꺼냄 (size 밖)']);
    steps.push({ rows, now, message, focus, quiz, status: `size = ${size}` });
  }
  function push(value) {
    data[size] = value;
    size += 1;
  }

  record([], '7과 3이 쌓여 있어요. size가 2이니 맨 위 값은 바로 앞인 1번 칸에 있어요.', 1);
  push(9);
  record(['room', 'put'], '빈칸이 있으니 size가 가리키던 2번 칸에 9를 넣고 size를 늘렸어요.', 2);
  push(5);
  record(['room', 'put'], '3번 칸에 5를 넣었어요. 이제 배열이 꽉 차서, 한 번 더 넣으면 grow가 배열을 늘려요.', 3,
    { question: 'pop을 부르면 어떤 값이 나올까요?', choices: [7, 9, 5], answer: 5, explanation: '마지막에 넣은 5가 맨 위(size - 1번 칸)에 있어요.' });
  size -= 1;
  record(['look', 'take'], '맨 위의 5를 돌려주고 size만 줄였어요. 3번 칸의 5는 지우지 않아도 이제 스택에 없는 값이에요.', 3);
  record(['peek'], 'peek은 맨 위의 9를 보기만 해요. size가 그대로라 스택도 그대로예요.', 2);
  size -= 1;
  record(['look', 'take'], '한 번 더 꺼내면 9가 나와요. 나중에 넣은 5, 9 순서로 나왔어요.', 2);
  push(8);
  record(['room', 'put'], '새 값 8을 넣으면 size가 가리키는 2번 칸을 덮어써요. 꺼낸 칸을 이렇게 다시 써요.', 2);
  return { code: stackCore, label: '배열에 쌓고 꺼내기', columns: ['칸', '값', '상태'], steps, codeNote: 'grow는 배열을 두 배로 늘리는 도우미예요. 동적 배열에서 만든 것과 같아요.' };
}
