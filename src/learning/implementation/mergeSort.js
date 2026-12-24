import { withOperationCount } from './javaExercise.js';
import { stableSortSource } from './stableSortExercise.js';

export function traceMergeSort(values) {
  const original = values.map((value, id) => ({ value, id }));
  const steps = [];
  let comparisons = 0;
  let bufferWrites = 0;

  function record(kind, detail) {
    steps.push({ kind, comparisons, bufferWrites, ...detail });
  }

  function sort(start, end, depth) {
    if (end - start < 2) return original.slice(start, end);
    const middle = start + Math.floor((end - start) / 2);
    const range = { start, middle, end, depth };
    record('split', {
      ...range, left: original.slice(start, middle), right: original.slice(middle, end), output: [],
    });

    const left = sort(start, middle, depth + 1);
    const right = sort(middle, end, depth + 1);
    const output = [];
    let i = 0;
    let j = 0;
    let picked = null;
    while (i < left.length || j < right.length) {
      const canCompare = i < left.length && j < right.length;
      if (depth === 0) {
        record('take', {
          ...range, left: left.slice(i), right: right.slice(j), output: [...output],
          tie: canCompare && left[i].value === right[j].value, picked,
        });
      }
      if (canCompare) comparisons += 1;
      if (j === right.length || (i < left.length && left[i].value <= right[j].value)) {
        picked = { side: 'left', card: left[i++] };
      } else {
        picked = { side: 'right', card: right[j++] };
      }
      output.push(picked.card);
      bufferWrites += 1;
    }
    record('merged', { ...range, left, right, output });
    return output;
  }

  if (original.length < 2) {
    record('base', { start: 0, end: original.length, depth: 0, left: [], right: [], output: original });
  } else {
    sort(0, original.length, 0);
  }
  return steps;
}

// 채점을 통과한 뒤에만 보여 준다.
export const mergeSortSolution = `static void mergeSort(int[] values, int[] ids) {
    int[] buffer = new int[values.length];
    int[] bufferIds = new int[ids.length];
    sort(values, ids, buffer, bufferIds, 0, values.length);
}

static void sort(int[] values, int[] ids, int[] buffer, int[] bufferIds, int lo, int hi) {
    if (hi - lo < 2) return;
    int mid = lo + (hi - lo) / 2;
    sort(values, ids, buffer, bufferIds, lo, mid);
    sort(values, ids, buffer, bufferIds, mid, hi);
    int i = lo;
    int j = mid;
    for (int k = lo; k < hi; k++) {
        int take;
        if (j == hi || (i < mid && values[i] <= values[j])) {
            take = i;
            i++;
        } else {
            take = j;
            j++;
        }
        buffer[k] = values[take];
        bufferIds[k] = ids[take];
    }
    for (int k = lo; k < hi; k++) {
        values[k] = buffer[k];
        ids[k] = bufferIds[k];
    }
}
`;

export const mergeSortStarter = `static void mergeSort(int[] values, int[] ids) {
    // 임시 배열은 여기에서 한 번 만들고 재귀 호출에 전달할 수 있어요.
    // 배열 전체를 정렬하도록 sort를 호출하세요.
}

static void sort(int[] values, int[] ids, int[] buffer, int[] bufferIds, int lo, int hi) {
    // [lo, hi)의 길이가 0 또는 1이면 끝내요.
    // 왼쪽과 오른쪽을 정렬한 다음 두 구간을 합쳐 보세요.
}
`;

export function mergeSortSource(methods) {
  return stableSortSource('mergeSort', methods);
}

export const mergeSortCases = [
  {
    label: '서로 다른 절반에 있는 같은 값',
    description: '양쪽 구간의 값이 같을 때 왼쪽 카드를 먼저 가져와 원래 순서를 유지하는지 확인합니다.',
    input: '6 7 4 9 4 2 6\n5 4 7 4 2 9\n4 5 5 5 5',
    expected: '2:4 4:1 4:3 6:5 7:0 9:2\n2:3 4:0 4:2 7:1 9:4\n5:0 5:1 5:2 5:3',
  },
  {
    label: '한쪽이 먼저 비는 병합',
    description: '한 구간을 모두 처리한 뒤 반대쪽에 남은 값을 빠뜨리지 않는지 확인합니다.',
    input: '6 -7 -5 -2 1 5 11\n6 11 5 1 -2 -5 -7\n7 9 6 2 -4 0 10 2',
    expected: '-7:0 -5:1 -2:2 1:3 5:4 11:5\n-7:5 -5:4 -2:3 1:2 5:1 11:0\n-4:3 0:4 2:2 2:6 6:1 9:0 10:5',
  },
  {
    label: '빈 배열과 카드 한 장',
    description: '더 나눌 필요가 없는 입력에서는 바로 끝나야 합니다.',
    input: '0\n1 -7',
    expected: 'EMPTY\n-7:0',
  },
].map(withOperationCount);
