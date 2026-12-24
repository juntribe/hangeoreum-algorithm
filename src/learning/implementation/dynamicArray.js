import { withJavaHarness, withOperationCount } from './javaExercise.js';

const sampleValues = [7, -2, 0, 14, 3, -6, 20, 5, 11];

export function traceDynamicArray(values) {
  const steps = [{ values: [], capacity: 2, copied: 0, totalCopies: 0 }];
  for (const value of values) {
    const previous = steps.at(-1);
    const size = previous.values.length;
    const grows = size === previous.capacity;
    const copied = grows ? size : 0;
    steps.push({
      values: [...previous.values, value],
      capacity: grows ? previous.capacity * 2 : previous.capacity,
      copied,
      totalCopies: previous.totalCopies + copied,
    });
  }
  return steps;
}

export const dynamicArraySteps = traceDynamicArray(sampleValues);

const harness = `
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int count = scanner.nextInt();
        for (int i = 0; i < count; i++) {
            int op = scanner.nextInt();
            if (op == 1) {
                add(scanner.nextInt());
            } else if (op == 2) {
                System.out.println(get(scanner.nextInt()));
            } else {
                System.out.println(size + " " + data.length);
            }
        }
    }
}
`;

// 채점을 통과한 뒤에만 보여 준다.
export const dynamicArraySolution = `static int[] data = new int[2];
static int size = 0;

static void add(int value) {
    if (size == data.length) {
        int[] larger = new int[data.length * 2];
        for (int i = 0; i < size; i++) {
            larger[i] = data[i];
        }
        data = larger;
    }
    data[size] = value;
    size++;
}

static int get(int index) {
    return data[index];
}
`;

export const dynamicArrayStarter = `static int[] data = new int[2];
static int size = 0;

static void add(int value) {
    // 빈칸이 없으면 두 배 크기의 배열을 만들고, 기존 값을 옮겨요.
    // 새 값을 넣은 뒤 size를 늘려요.
}

static int get(int index) {
    // index에 있는 값을 돌려줘요.
    return 0;
}
`;

export function dynamicArraySource(methods) {
  return withJavaHarness(methods, harness);
}

export const dynamicArrayCases = [
  {
    label: '빈 배열과 첫 추가',
    description: '아직 값이 없을 때와 0, 음수를 넣었을 때의 크기·용량·인덱스를 확인합니다.',
    input: ['3', '1 0', '2 0', '1 -6', '2 1', '3'].join('\n'),
    expected: '0 2\n0\n-6\n2 2',
  },
  {
    label: '첫 확장 후 순서 유지',
    description: '용량이 2에서 4로 늘어난 뒤 맨 앞과 중간, 마지막 값이 남아 있는지 확인합니다.',
    input: ['1 7', '1 -2', '1 0', '2 0', '2 1', '2 2', '3'].join('\n'),
    expected: '7\n-2\n0\n3 4',
  },
  {
    label: '여러 번 확장하고 중간에 조회',
    description: '두 번 확장하는 사이에 같은 인덱스를 여러 번 확인하고, 새 값과 기존 값의 순서를 확인합니다.',
    input: ['1 10', '2 0', '1 20', '1 -3', '3', '2 2', '1 20', '1 99', '2 0', '2 3', '2 4', '3'].join('\n'),
    expected: '10\n3 4\n-3\n10\n20\n99\n5 8',
  },
].map(withOperationCount);
