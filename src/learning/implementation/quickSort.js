import { withJavaHarness, withOperationCount } from './javaExercise.js';

export const quickSortExamples = [
  { id: 'mixed', title: '섞인 카드', values: [1, 5, 3, 6, 2, 7, 4] },
  { id: 'ordered', title: '이미 정렬된 카드', values: [1, 2, 3, 4, 5, 6, 7] },
  { id: 'duplicates', title: '같은 값이 있는 카드', values: [4, 7, 2, 6, 1, 5, 3, 4] },
];

export function traceQuickSort(input) {
  const values = [...input];
  const steps = [];
  let comparisons = 0;
  let swaps = 0;

  function record(detail) {
    steps.push({ values: [...values], comparisons, swaps, ...detail });
  }

  function swap(i, j) {
    if (i === j) return;
    [values[i], values[j]] = [values[j], values[i]];
    swaps += 1;
  }

  function sort(lo, hi, depth) {
    if (hi - lo < 2) return;
    const last = hi - 1;
    const pivot = values[last];
    const range = { lo, hi, depth, pivot };
    let boundary = lo;

    for (let scan = lo; scan < last; scan++) {
      if (depth === 0) record({ kind: 'compare', ...range, boundary, scan });
      comparisons += 1;
      if (values[scan] < pivot) {
        swap(boundary, scan);
        boundary += 1;
      }
    }
    swap(boundary, last);
    record({ kind: 'partitioned', ...range, boundary });
    sort(lo, boundary, depth + 1);
    sort(boundary + 1, hi, depth + 1);
  }

  sort(0, values.length, 0);
  record({ kind: 'done' });
  return steps;
}

// 채점을 통과한 뒤에만 보여 준다.
export const quickSortSolution = `static int partition(int[] values, int lo, int hi) {
    int pivot = values[hi - 1];
    int boundary = lo;
    for (int i = lo; i < hi - 1; i++) {
        if (values[i] < pivot) {
            swap(values, boundary, i);
            boundary++;
        }
    }
    swap(values, boundary, hi - 1);
    return boundary;
}

static void quickSort(int[] values, int lo, int hi) {
    if (hi - lo < 2) return;
    int p = partition(values, lo, hi);
    quickSort(values, lo, p);
    quickSort(values, p + 1, hi);
}

static void swap(int[] values, int i, int j) {
    int saved = values[i];
    values[i] = values[j];
    values[j] = saved;
}
`;

export const quickSortStarter = `static int partition(int[] values, int lo, int hi) {
    // 마지막 값을 피벗으로 잡고 피벗보다 작은 왼쪽 구간을 만들어요.
    // 피벗을 구간의 경계와 바꾸고 새 위치를 반환하세요.
    return lo;
}

static void quickSort(int[] values, int lo, int hi) {
    // 길이가 0 또는 1이면 끝내요.
    // 피벗 양쪽의 구간을 재귀로 정렬하세요.
}
`;

export function quickSortSource(methods) {
  return withJavaHarness(methods, `    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int lines = sc.nextInt();
        for (int line = 0; line < lines; line++) {
            int mode = sc.nextInt();
            int size = sc.nextInt();
            int lo = sc.nextInt();
            int hi = sc.nextInt();
            int[] values = new int[size];
            for (int i = 0; i < size; i++) values[i] = sc.nextInt();
            if (mode == 0) {
                int pivotIndex = partition(values, lo, hi);
                System.out.print(pivotIndex + ": ");
            } else {
                quickSort(values, lo, hi);
            }
            if (size == 0) System.out.print("EMPTY");
            for (int i = 0; i < size; i++) {
                if (i > 0) System.out.print(" ");
                System.out.print(values[i]);
            }
            System.out.println();
        }
    }
}
`);
}

export const quickSortCases = [
  {
    label: '피벗 위치와 구간 경계',
    description: '피벗보다 작은 값만 왼쪽에 두고, [lo, hi) 바깥은 그대로 두었는지 확인합니다.',
    input: '0 8 1 7 99 4 7 2 1 3 4 -99\n0 4 0 4 5 5 5 5\n0 5 0 5 4 1 5 3 -2',
    expected: '4: 99 2 1 3 4 4 7 -99\n0: 5 5 5 5\n0: -2 1 5 3 4',
  },
  {
    label: '중복과 음수가 있는 정렬',
    description: '피벗은 재귀 구간에서 빼고, 배열 전체와 가운데 일부를 오름차순으로 정렬합니다.',
    input: '1 8 0 8 4 7 2 6 1 5 3 4\n1 6 1 5 99 4 -7 2 -7 -99\n1 5 0 5 5 4 3 2 1\n1 5 0 5 -3 -1 0 2 8',
    expected: '1 2 3 4 4 5 6 7\n99 -7 -7 2 4 -99\n1 2 3 4 5\n-3 -1 0 2 8',
  },
  {
    label: '빈 구간과 원소 한 개',
    description: '길이가 0 또는 1인 구간은 값을 읽거나 분할하기 전에 바로 끝내야 합니다.',
    input: '1 0 0 0\n1 1 0 1 -7\n1 3 2 2 4 0 1',
    expected: 'EMPTY\n-7\n4 0 1',
  },
].map(withOperationCount);
