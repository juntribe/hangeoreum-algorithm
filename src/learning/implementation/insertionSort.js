import { withJavaHarness, withOperationCount } from './javaExercise.js';

export const insertionExamples = [
  { id: 'mixed', title: '순서가 섞이고 같은 값이 있음', values: [4, 7, 4, 2, 9] },
  { id: 'sorted', title: '이미 오름차순', values: [2, 4, 4, 7, 9] },
  { id: 'reversed', title: '큰 값부터 나열', values: [9, 7, 4, 4, 2] },
];

export function traceInsertionSort(values) {
  const cards = values.map((value, id) => ({ value, id }));
  const steps = [];
  let comparisons = 0;
  let shifts = 0;
  let sorted = Math.min(1, cards.length);

  function record(kind, detail = {}) {
    steps.push({ kind, cards: [...cards], comparisons, shifts, sorted, ...detail });
  }

  record('start');
  for (let i = 1; i < cards.length; i++) {
    const held = cards[i];
    let hole = i;
    cards[hole] = null;
    record('pick', { held, hole });

    while (hole > 0) {
      const left = cards[hole - 1];
      const move = left.value > held.value;
      record('compare', { held, hole, left, move });
      comparisons += 1;
      if (!move) break;

      const movedTo = hole;
      cards[hole] = left;
      hole -= 1;
      cards[hole] = null;
      shifts += 1;
      record('shift', { held, hole, movedTo, left });
    }
    cards[hole] = held;
    sorted = i + 1;
    record('place', { placed: hole });
  }

  return steps;
}

export const insertionSortStarter = `static void insertionSort(int[] values, int[] ids) {
    // 1번 칸부터 카드를 한 장씩 꺼내요.
    // 값과 원래 번호(ids)를 함께 옮겨요.
}
`;

const harness = `
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int count = scanner.nextInt();
        for (int i = 0; i < count; i++) {
            int n = scanner.nextInt();
            int[] values = new int[n];
            int[] ids = new int[n];
            for (int j = 0; j < n; j++) {
                values[j] = scanner.nextInt();
                ids[j] = j;
            }
            insertionSort(values, ids);
            if (n == 0) {
                System.out.println("EMPTY");
            } else {
                String row = "";
                for (int j = 0; j < n; j++) row += values[j] + ":" + ids[j] + " ";
                System.out.println(row.trim());
            }
        }
    }
}
`;

export function insertionSortSource(methods) {
  return withJavaHarness(methods, harness);
}

export const insertionSortCases = [
  {
    label: '섞인 카드와 중복 값',
    description: '값을 오름차순으로 배치하고, 같은 값에서는 원래 앞에 있던 카드가 여전히 앞인지 확인합니다.',
    input: '5 4 7 4 2 9\n5 2 1 2 1 2\n4 7 7 7 7',
    expected: '2:3 4:0 4:2 7:1 9:4\n1:1 1:3 2:0 2:2 2:4\n7:0 7:1 7:2 7:3',
  },
  {
    label: '오름차순과 내림차순',
    description: '이미 정렬된 카드와 큰 값부터 나열된 카드의 값과 원래 번호를 함께 검사합니다.',
    input: '5 1 3 5 7 9\n5 9 7 5 3 1\n4 0 -2 -4 -6',
    expected: '1:0 3:1 5:2 7:3 9:4\n1:4 3:3 5:2 7:1 9:0\n-6:3 -4:2 -2:1 0:0',
  },
  {
    label: '빈 배열과 카드 한 장',
    description: '카드를 꺼낼 필요가 없는 경우에도 범위를 벗어나지 않는지 확인합니다.',
    input: '0\n1 -7',
    expected: 'EMPTY\n-7:0',
  },
].map(withOperationCount);
