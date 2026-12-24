import { withJavaHarness, withOperationCount } from './javaExercise.js';

const lockers = [3, 7, 7, 7, 12, 18, 24];

export const boundaryExamples = [
  { id: 'duplicates', title: '같은 번호가 여러 개', values: lockers, target: 7 },
  { id: 'gap', title: '중간 번호가 없음', values: lockers, target: 10 },
  { id: 'after', title: '모든 번호보다 큼', values: lockers, target: 30 },
  { id: 'empty', title: '비어 있는 배열', values: [], target: 7 },
];

export const boundaries = {
  lower: { name: 'lower_bound', symbol: '≥', accepts: (value, target) => value >= target },
  upper: { name: 'upper_bound', symbol: '>', accepts: (value, target) => value > target },
};

export function traceBoundary(values, target, mode) {
  const { accepts } = boundaries[mode];
  const frames = [];
  let lo = 0;
  let hi = values.length;
  let previous = null;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const value = values[mid];
    const move = accepts(value, target) ? 'hi' : 'lo';
    frames.push({ lo, hi, mid, value, move, previous });
    previous = { mid, value, move };
    if (move === 'hi') hi = mid;
    else lo = mid + 1;
  }
  frames.push({ lo, hi, mid: null, previous });
  return frames;
}

export function linearComparisons(values, target, mode) {
  const index = values.findIndex(value => boundaries[mode].accepts(value, target));
  return index < 0 ? values.length : index + 1;
}

// 채점을 통과한 뒤에만 보여 준다.
export const binarySearchSolution = `static int lowerBound(int[] a, int target) {
    int lo = 0;
    int hi = a.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] >= target) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}

static int upperBound(int[] a, int target) {
    int lo = 0;
    int hi = a.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] > target) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}
`;

export const binarySearchStarter = `static int lowerBound(int[] a, int target) {
    // 처음으로 a[i] >= target이 되는 인덱스를 찾아요.
    return a.length;
}

static int upperBound(int[] a, int target) {
    // 처음으로 a[i] > target이 되는 인덱스를 찾아요.
    return a.length;
}
`;

const harness = `
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int count = scanner.nextInt();
        for (int i = 0; i < count; i++) {
            int n = scanner.nextInt();
            int target = scanner.nextInt();
            int[] a = new int[n];
            for (int j = 0; j < n; j++) a[j] = scanner.nextInt();
            System.out.println(lowerBound(a, target) + " " + upperBound(a, target));
        }
    }
}
`;

export function binarySearchSource(methods) {
  return withJavaHarness(methods, harness);
}

export const binarySearchCases = [
  {
    label: '중복 값의 양쪽 경계',
    description: '중복 값이 연속된 경우, 첫 번째 같은 값과 그 묶음 바로 뒤의 인덱스를 확인합니다.',
    input: '7 7 3 7 7 7 12 18 24\n4 5 5 5 5 5\n6 9 1 4 5 9 9 9',
    expected: '1 4\n0 4\n3 6',
  },
  {
    label: '중간 값이 없거나 범위를 벗어남',
    description: '중간에 없는 값, 최솟값보다 작은 값, 최댓값보다 큰 값의 삽입 위치를 확인합니다.',
    input: '4 10 2 5 12 18\n4 1 2 5 12 18\n4 20 2 5 12 18',
    expected: '2 2\n0 0\n4 4',
  },
  {
    label: '빈 배열과 원소 하나',
    description: '비어 있는 배열에서도 안전하고, 하나뿐인 값이 target과 같을 때 두 경계가 다른지 확인합니다.',
    input: '0 42\n1 -3 -3\n1 -4 -3\n1 -2 -3',
    expected: '0 0\n0 1\n0 0\n1 1',
  },
].map(withOperationCount);
