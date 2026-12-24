// 단계별 화면 옆에 보여 주는 핵심 코드.
// 한 줄 = { at: 강조할 때 부르는 이름, parts: [글자 또는 [글자, 가림 번호]] }.
// 가림 번호가 붙은 부분은 예측 퀴즈의 답이라서, 화면이 그 번호를 열어 줄 때까지 ▢▢▢로 보인다.
const line = (at, ...parts) => ({ at, parts });

// 여러 줄을 한 번에 적는 꼴: '이름|코드'. 가릴 부분은 ⟦번호:글자⟧로 감싼다.
export const coreLines = text => text.trim().split('\n').map(row => {
  const bar = row.indexOf('|');
  const parts = row.slice(bar + 1).split(/⟦(\d):(.*?)⟧/);
  const joined = [];
  for (let i = 0; i < parts.length; i += 3) {
    if (parts[i]) joined.push(parts[i]);
    if (parts[i + 1]) joined.push([parts[i + 2], Number(parts[i + 1])]);
  }
  return line(row.slice(0, bar).trim(), ...joined);
});

// 삽입 정렬 가림: 1 = 무엇을 비교하는지(카드 밀기 퀴즈), 2 = 같은 값도 미는지(같은 값 퀴즈).
export const insertionCore = {
  java: [
    line('outer', 'for (int i = 1; i < values.length; i++) {'),
    line('pick', '    int held = values[i];'),
    line('pick', '    int hole = i;'),
    line('compare', '    while (hole > 0 && ', ['values[hole - 1]', 1], [' > ', 2], ['held', 1], ') {'),
    line('shift', '        values[hole] = values[hole - 1];'),
    line('shift', '        hole--;'),
    line('', '    }'),
    line('place', '    values[hole] = held;'),
    line('', '}'),
  ],
  py: [
    line('outer', 'for i in range(1, len(values)):'),
    line('pick', '    held = values[i]'),
    line('pick', '    hole = i'),
    line('compare', '    while hole > 0 and ', ['values[hole - 1]', 1], [' > ', 2], ['held', 1], ':'),
    line('shift', '        values[hole] = values[hole - 1]'),
    line('shift', '        hole -= 1'),
    line('place', '    values[hole] = held'),
  ],
};

// 이분 탐색 가림: 1 = 비교한 뒤 바꿀 경계.
const boundaryCore = (javaName, pyName, sign) => ({
  java: [
    line('', `static int ${javaName}(int[] a, int target) {`),
    line('', '    int lo = 0;'),
    line('', '    int hi = a.length;'),
    line('', '    while (lo < hi) {'),
    line('mid', '        int mid = lo + (hi - lo) / 2;'),
    line('compare', `        if (a[mid] ${sign} target) {`),
    line('hi', '            ', ['hi = mid;', 1]),
    line('', '        } else {'),
    line('lo', '            ', ['lo = mid + 1;', 1]),
    line('', '        }'),
    line('', '    }'),
    line('return', '    return lo;'),
    line('', '}'),
  ],
  py: [
    line('', `def ${pyName}(a, target):`),
    line('', '    lo = 0'),
    line('', '    hi = len(a)'),
    line('', '    while lo < hi:'),
    line('mid', '        mid = (lo + hi) // 2'),
    line('compare', `        if a[mid] ${sign} target:`),
    line('hi', '            ', ['hi = mid', 1]),
    line('', '        else:'),
    line('lo', '            ', ['lo = mid + 1', 1]),
    line('return', '    return lo'),
  ],
});

export const binarySearchCore = {
  lower: boundaryCore('lowerBound', 'lower_bound', '>='),
  upper: boundaryCore('upperBound', 'upper_bound', '>'),
};

// 이어진 가림은 빈칸 하나로 합친다.
export function visibleParts({ parts }, open = []) {
  const shown = [];
  for (const part of parts) {
    const [text, gap] = Array.isArray(part) ? part : [part];
    const hidden = gap !== undefined && !open.includes(gap);
    const last = shown.at(-1);
    if (last && last.hidden === hidden) last.text += hidden ? '' : text;
    else shown.push({ hidden, text: hidden ? text.replace(/\S.*\S|\S/, '▢▢▢') : text });
  }
  return shown;
}

export const fullCode = lines => lines.map(({ parts }) => parts.map(part => (Array.isArray(part) ? part[0] : part)).join('')).join('\n');

// 함수가 여럿인 핵심 코드에서 n번째 함수만 고른다(빈 줄로 나뉜다). 실험실이 연산 하나의 코드만 보여 줄 때 쓴다.
export function functionOf(code, n) {
  const pick = lines => {
    const groups = [[]];
    for (const row of lines) {
      if (row.parts.length) groups.at(-1).push(row);
      else groups.push([]);
    }
    return groups[n];
  };
  return { java: pick(code.java), py: pick(code.py) };
}
