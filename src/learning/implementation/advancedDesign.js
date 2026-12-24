import { backtrackingCore, dynamicProgrammingCore, greedyCore } from './coreAlgorithms.js';

function board(placement) {
  return Array.from({ length: 4 }, (_, row) => [
    row + 1, ...Array.from({ length: 4 }, (_, col) => placement[row] === col ? 'Q' : '·'),
  ]);
}

export function backtrackingDemo() {
  const steps = [];
  const placement = [];
  function record(now, message, focus, quiz) {
    steps.push({ rows: board(placement), now, message, focus, quiz, status: `퀸 ${placement.length}개 배치` });
  }
  record(['next', 'check'], '행마다 퀸을 하나씩 놓아요. 같은 열과 두 대각선은 다시 사용할 수 없어요.', 1);
  placement.push(0, 2);
  record(['place'], '1행의 1열과 2행의 3열에 퀸을 놓았어요. 3행을 살펴봐요.', 3, {
    question: '3행에 놓을 자리가 없으면 어느 선택부터 되돌릴까요?',
    choices: ['2행 배치', '1행 배치'], answer: '2행 배치',
    explanation: '가장 최근에 놓은 2행의 퀸을 빼고, 그 행의 다음 후보를 확인해요.',
  });
  placement.pop();
  record(['next', 'check'], '2행의 선택을 되돌렸어요. 같은 1행 배치로 2행의 다른 후보를 이어서 검사해요.', 2);
  placement.push(3, 1);
  record(['place', 'back'], '후보를 바꿨더니 3행까지 놓았지만 4행에서 다시 막혀요. 이 갈래도 되돌려요.', 4);
  placement.splice(0, 3, 1, 3, 0, 2);
  record(['found'], '같은 규칙으로 다른 갈래를 탐색하면 1행 2열에서 시작하는 해를 찾을 수 있어요.', 1);
  placement.splice(0, 4, 2, 0, 3, 1);
  record(['back'], '끝까지 다른 후보도 확인하면, 4×4 보드에 퀸 네 개를 놓는 방법은 두 가지예요.', 1);
  return { code: backtrackingCore, label: '막힌 퀸 배치 되돌리기', columns: ['행', '1열', '2열', '3열', '4열'], steps };
}

export function dynamicProgrammingDemo() {
  const ways = [1, 1, null, null, null, null];
  const steps = [];
  function record(now, message, focus, quiz) {
    const rows = ways.map((count, n) => [n, count ?? '미계산', n < 2 ? '기저값' : `${n - 1}계단과 ${n - 2}계단`]);
    steps.push({ rows, now, message, focus, quiz, status: `표에서 계산한 칸 ${ways.filter(value => value !== null).length}개` });
  }
  record(['base'], '0계단은 아무것도 하지 않는 한 가지, 1계단은 한 번 1칸 오르는 한 가지로 시작해요.');
  for (let n = 2; n < ways.length; n++) {
    const one = ways[n - 1];
    const two = ways[n - 2];
    if (n === 4) record(['fill'], '4계단에는 마지막에 1칸이나 2칸을 올라 도착해요.', n, {
      question: '4계단까지 가는 방법은 몇 가지일까요?',
      choices: [3, 5, 8], answer: one + two,
      explanation: '3계단까지 가는 3가지와 2계단까지 가는 2가지를 더해요.',
    });
    ways[n] = one + two;
    record(['fill'], `${n - 1}계단의 ${one}가지와 ${n - 2}계단의 ${two}가지를 더해 ${ways[n]}가지예요.`, n);
  }
  record(['end'], '단순 재귀는 5계단을 세는 동안 15번 호출해요. 표 채우기는 기저값 두 개를 놓고 나머지 네 칸을 한 번씩 계산해요.');
  return { code: dynamicProgrammingCore, label: '계단 경우의 수를 표에 채우기', columns: ['계단 수', '방법 수', '필요한 하위 문제'], steps };
}

const intervals = [
  { id: 'A', start: 0, end: 5 },
  { id: 'B', start: 1, end: 2 },
  { id: 'C', start: 2, end: 3 },
  { id: 'D', start: 3, end: 4 },
];

export function greedyDemo() {
  const steps = [];
  const accepted = [];
  const skipped = [];
  function record(now, message, focus, quiz) {
    const rows = intervals.map(({ id, start, end }) => [id, start, end,
      accepted.includes(id) ? '선택' : skipped.includes(id) ? '겹침' : '후보']);
    steps.push({ rows, now, message, focus, quiz, status: `선택한 일정 ${accepted.join(' → ') || '없음'}` });
  }
  record(['order'], '회의실 하나에 서로 겹치지 않게 최대한 많은 일정을 배치해요. 끝나는 시각과 다음 시작 시각이 같으면 함께 배치할 수 있어요.', undefined, {
    question: '첫 번째로 어떤 일정을 고르면 뒤에 가장 많은 시간이 남을까요?',
    choices: ['A', 'B', 'C'], answer: 'B', explanation: 'B가 가장 먼저 끝나요. 가능한 첫 일정을 B로 바꾸어도 뒤 일정은 더 일찍 시작할 수 있어요.',
  });
  let lastEnd = -Infinity;
  for (const { id, start, end } of [...intervals].sort((a, b) => a.end - b.end)) {
    if (start >= lastEnd) {
      accepted.push(id);
      lastEnd = end;
      record(['check', 'take'], `${id}는 앞 일정과 겹치지 않아요. 종료 시각 ${end}를 기억해요.`, id);
    } else {
      skipped.push(id);
      record(['check'], `${id}는 이미 선택한 일정과 겹쳐요.`, id);
    }
  }
  record(['end'], 'B, C, D를 배치했어요. 가장 일찍 시작하는 A를 먼저 골랐다면 하나만 배치할 수 있었어요.');
  return {
    code: greedyCore,
    codeNote: '직접 구현의 채점기는 람다(->)를 읽지 못해요. 거기서는 정렬 대신 가장 일찍 끝나는 일정을 반복문으로 찾아요.',
    label: '가장 일찍 끝나는 일정 고르기', columns: ['일정', '시작', '종료', '상태'], steps,
  };
}
