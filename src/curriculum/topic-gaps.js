import { defineLesson, board, graphItems, visited, active, accent } from './lesson.js';

// 쉬움·보통·도전 중 하나가 비어 있던 주제를 채우는 문제 묶음. webtoon-cache는 CS 실험실의 LRU 캐시와 이어진다.
const idle = '#e2ecf7';
const done = '#c9d3dd';
const range = '#9cc4ff';

export default [
  defineLesson({
    id: "window-peak",
    legend: {[active]: '오늘', [range]: '최근 K일', [visited]: '최고 기온 후보', [done]: '지나간 날'},
    title: "최근 K일의 최고 기온",
    stage: "tools",
    tags: ["덱","단조 덱","구간 최댓값"],
    level: "도전",
    time: "O(N)",
    space: "O(N)",
    statement: "N일 동안의 기온이 날짜 순서로 주어집니다. K번째 날부터 마지막 날까지, 그날을 포함한 최근 K일 중 가장 높은 기온을 차례로 구하세요.",
    input: "첫 줄 N K (1 ≤ K ≤ N ≤ 10). 둘째 줄에 기온 N개 (-20~40).",
    output: "K번째 날부터 하루씩, 최근 K일의 최고 기온을 공백으로 구분해 한 줄에 출력.",
    ex: [["6 3\n3 1 2 5 4 1","3 5 5 5"],["5 2\n9 7 5 3 1","9 7 5 3"],["4 1\n-3 0 -3 2","-3 0 -3 2"]],
    approach: ["어제가 20도, 오늘이 25도입니다. 어제 기온이 앞으로 최고 기온이 될 수 있을까요?",["될 수 있다","될 수 없다"],1,"어제가 최근 K일에 들어 있으면 오늘도 들어 있습니다. 오늘이 더 높으니 어제는 후보에서 빼도 됩니다."],
    decision: ["후보를 날짜순으로 늘어놓고 오늘보다 낮은 후보를 뒤에서 모두 뺐습니다. 최고 기온은 어디에 있나요?",["후보의 맨 뒤","후보의 맨 앞"],1,"남은 후보는 앞에서 뒤로 갈수록 기온이 낮아지므로 맨 앞이 가장 높습니다."],
    hints: ["앞으로 최고가 될 수 없는 날은 기억하지 않아도 돼요.","오늘 기온 이하인 후보는 뒤에서부터 모두 빼세요.","맨 앞 후보가 최근 K일을 벗어났으면 앞에서 빼세요. 그래서 양쪽에서 뺄 수 있는 덱이 필요합니다."],
    pseudo: `
N, K와 기온들을 읽고 빈 덱을 만든다
i를 첫날부터 마지막 날까지:
    덱 맨 뒤 날의 기온이 오늘 기온 이하인 동안 뒤에서 뺀다
    오늘 날짜 i를 덱 뒤에 넣는다
    덱 맨 앞 날이 최근 K일을 벗어났으면 앞에서 뺀다
    K번째 날부터는 덱 맨 앞 날의 기온을 답에 붙인다
답을 출력한다
`,
    keys: ["덱에는 기온이 아니라 날짜를 넣는다","뒤에서는 오늘보다 낮거나 같은 후보를 뺀다","앞에서는 K일이 지난 후보를 뺀다","날마다 한 번 들어가고 한 번 나가서 O(N)"],
    python: `
from collections import deque
n, k = map(int, input().split())
temp = list(map(int, input().split()))
dq = deque()
answer = []
for i in range(n):
    while dq and temp[dq[-1]] <= temp[i]:
        dq.pop()
    dq.append(i)
    if dq[0] <= i - k:
        dq.popleft()
    if i >= k - 1:
        answer.append(temp[dq[0]])
print(*answer)
`,
    java: `
import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        int k = s.nextInt();
        int[] temp = new int[n];
        for (int i = 0; i < n; i++) temp[i] = s.nextInt();
        ArrayDeque<Integer> dq = new ArrayDeque<>();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            while (!dq.isEmpty() && temp[dq.peekLast()] <= temp[i]) dq.pollLast();
            dq.addLast(i);
            if (dq.peekFirst() <= i - k) dq.pollFirst();
            if (i >= k - 1) {
                if (sb.length() > 0) sb.append(" ");
                sb.append(temp[dq.peekFirst()]);
            }
        }
        System.out.println(sb);
    }
}
`,
    trace(tokens, record) {
      const n = +tokens[0], k = +tokens[1], temp = tokens.slice(2, 2 + n).map(Number);
      const dq = [], answer = [];
      const show = (message, day, marker) => {
        const top = temp.map((_, i) => i === day ? active : day >= 0 && i <= day - k ? done : i < day ? range : idle);
        const bottom = temp.map((_, i) => dq.includes(i) ? visited : idle);
        record(message, {'오늘':day < 0 ? '-' : (day + 1) + '일', '후보 날짜':dq.map(i => i + 1), '답':[...answer]},
          board([temp.map(String), temp.map((t, i) => dq.includes(i) ? String(t) : '·')], [top, bottom]), marker);
      };
      show('윗줄은 날짜별 기온, 아랫줄은 최고 기온 후보입니다. 아직 후보가 없습니다.', -1, 'dq = deque');
      for (let i = 0; i < n; i++) {
        const removed = [];
        while (dq.length && temp[dq.at(-1)] <= temp[i]) removed.push(temp[dq.pop()]);
        if (removed.length) show('오늘은 ' + temp[i] + '도입니다. 오늘보다 높지 않은 후보 ' + removed.join(', ') + '도를 뒤에서 뺍니다.', i, 'dq.pop()');
        dq.push(i);
        show((i + 1) + '일 ' + temp[i] + '도를 후보 맨 뒤에 넣습니다.', i, 'dq.append');
        if (dq[0] <= i - k) {
          const old = dq.shift();
          show((old + 1) + '일은 최근 ' + k + '일을 벗어나 맨 앞에서 뺍니다.', i, 'dq.popleft');
        }
        if (i >= k - 1) {
          answer.push(temp[dq[0]]);
          show('맨 앞 후보 ' + temp[dq[0]] + '도가 최근 ' + k + '일의 최고 기온입니다.', i, 'answer.append');
        }
      }
      return answer.join(' ');
    },
  }),
  defineLesson({
    id: "webtoon-cache",
    legend: {[active]: '지금 여는 화', [visited]: '저장된 화', [accent]: '방금 연 화'},
    title: "웹툰 임시 저장함",
    stage: "tools",
    tags: ["해시","연결 리스트","캐시"],
    level: "보통",
    time: "O(N)",
    space: "O(C)",
    statement: "웹툰 앱은 최근에 연 화를 최대 C화까지 기기에 저장합니다. 여는 화가 저장돼 있으면 바로 보여 주고, 없으면 내려받아 저장합니다. 새로 저장할 자리가 없으면 연 지 가장 오래된 화를 먼저 지웁니다. 내려받은 횟수와 마지막에 저장돼 있는 화를 구하세요.",
    input: "첫 줄 C N (1 ≤ C ≤ 5, 1 ≤ N ≤ 12). 둘째 줄에 연 순서대로 화 번호 N개 (1~99).",
    output: "첫 줄에 내려받은 횟수. 둘째 줄에 저장된 화 번호를 연 지 오래된 것부터 공백으로 구분해 출력.",
    ex: [["3 7\n1 2 3 1 4 1 2","5\n4 1 2"],["2 4\n5 6 5 6","2\n5 6"],["4 3\n9 8 7","3\n9 8 7"]],
    approach: ["저장된 화를 다시 열었습니다. 이 화는 이제 언제 지워져야 할까요?",["원래 차례 그대로","저장된 화 중 가장 나중"],1,"방금 열었으니 연 지 가장 짧은 화가 됩니다. 순서의 맨 뒤로 옮겨야 합니다."],
    decision: ["저장함에는 연 지 오래된 화부터 놓습니다. 가득 찼을 때 새 화를 저장하려면 무엇을 지울까요?",["맨 앞의 화","맨 뒤의 화"],0,"맨 앞이 연 지 가장 오래된 화입니다."],
    hints: ["저장된 화를 '연 지 오래된 순서'로 늘어놓아 보세요.","저장된 화를 다시 열면 맨 뒤로 옮기고, 자리가 없으면 맨 앞을 지우세요.","Python의 OrderedDict나 Java의 LinkedHashSet은 '있나?'를 빨리 확인하면서 넣은 순서도 기억해요."],
    pseudo: `
C, N과 화 번호들을 읽고 빈 저장함을 만든다
downloads = 0
화 번호 x를 연 순서대로:
    x가 저장함에 있으면:
        x를 저장함 맨 뒤로 옮긴다
    없으면:
        downloads를 1 늘린다
        저장함이 가득 찼으면 맨 앞의 화를 지운다
        x를 저장함 맨 뒤에 넣는다
downloads와 저장함에 남은 화를 출력한다
`,
    keys: ["저장함은 연 지 오래된 순서로 유지한다","이미 있는 화를 열어도 맨 뒤로 옮긴다","가득 찼을 때만 맨 앞을 지운다","해시로 찾고 연결 리스트로 옮기면 한 번 열 때 평균 O(1)"],
    python: `
from collections import OrderedDict
c, n = map(int, input().split())
episodes = list(map(int, input().split()))
saved = OrderedDict()
downloads = 0
for x in episodes:
    if x in saved:
        saved.move_to_end(x)
    else:
        downloads += 1
        if len(saved) == c:
            saved.popitem(last=False)
        saved[x] = True
print(downloads)
print(*saved)
`,
    java: `
import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int c = s.nextInt();
        int n = s.nextInt();
        LinkedHashSet<Integer> saved = new LinkedHashSet<>();
        int downloads = 0;
        for (int i = 0; i < n; i++) {
            int x = s.nextInt();
            if (saved.contains(x)) {
                saved.remove(x);
            } else {
                downloads++;
                if (saved.size() == c) {
                    int oldest = 0;
                    for (int episode : saved) {
                        oldest = episode;
                        break;
                    }
                    saved.remove(oldest);
                }
            }
            saved.add(x);
        }
        System.out.println(downloads);
        StringBuilder sb = new StringBuilder();
        for (int episode : saved) {
            if (sb.length() > 0) sb.append(" ");
            sb.append(episode);
        }
        System.out.println(sb);
    }
}
`,
    trace(tokens, record) {
      const c = +tokens[0], n = +tokens[1], episodes = tokens.slice(2, 2 + n).map(Number);
      const saved = [];
      let downloads = 0;
      const show = (message, at, marker, latest) => {
        const slots = Array.from({length:c}, (_, i) => saved[i] ?? '·');
        record(message, {'여는 화':at < 0 ? '-' : episodes[at], '저장함 (오래된 순)':[...saved], '내려받은 횟수':downloads},
          board([episodes, slots], [
            episodes.map((_, i) => i === at ? active : i < at ? done : idle),
            slots.map(x => x === '·' ? idle : x === latest ? accent : visited),
          ], [[], slots.map((x, i) => x === '·' ? 'slot-' + i : 'saved-' + x)]), marker);
      };
      show('윗줄은 여는 순서, 아랫줄은 저장함입니다. 저장함의 맨 왼쪽이 연 지 가장 오래된 화입니다.', -1, 'saved = OrderedDict');
      episodes.forEach((x, i) => {
        const at = saved.indexOf(x);
        if (at >= 0) {
          saved.splice(at, 1);
          saved.push(x);
          show(x + '화는 저장돼 있습니다. 내려받지 않고 맨 뒤로 옮깁니다.', i, 'move_to_end', x);
          return;
        }
        downloads += 1;
        show(x + '화가 저장함에 없어 내려받습니다.', i, 'downloads += 1');
        if (saved.length === c) {
          const old = saved.shift();
          show('자리가 없어 연 지 가장 오래된 ' + old + '화를 지웁니다.', i, 'popitem');
        }
        saved.push(x);
        show(x + '화를 맨 뒤에 저장합니다.', i, 'saved[x] = True', x);
      });
      return downloads + '\n' + saved.join(' ');
    },
  }),
  defineLesson({
    id: "mural-tiles",
    legend: {[active]: '지금 살펴보는 정사각형', [visited]: '타일을 붙인 곳'},
    title: "벽화를 큰 타일로 덮기",
    stage: "search",
    tags: ["재귀","분할 정복"],
    level: "도전",
    time: "O(N² log N)",
    space: "O(log N)",
    statement: "N×N 벽화의 칸마다 색 번호 0 또는 1이 적혀 있습니다. 정사각형 안의 색이 모두 같으면 그 크기의 타일 한 장을 붙입니다. 색이 섞여 있으면 가로와 세로를 반으로 나눠 똑같은 크기의 정사각형 네 개로 만들고, 각각 같은 방법을 되풀이합니다. 벽화 전체에서 시작할 때 붙인 타일 수와 가장 작은 타일의 한 변 길이를 구하세요.",
    input: "첫 줄 N (1, 2, 4, 8 중 하나). 다음 N줄에 0과 1로 된 N글자.",
    output: "붙인 타일 수와 가장 작은 타일의 한 변 길이를 공백으로 구분해 출력.",
    ex: [["4\n0011\n0011\n0001\n0011","7 1"],["2\n11\n11","1 2"],["4\n1100\n1100\n0011\n0011","4 2"]],
    approach: ["색이 섞인 4×4 정사각형을 네 개로 나눴습니다. 작은 2×2 정사각형은 어떻게 처리할까요?",["4×4와 똑같은 방법으로 처리한다","무조건 1×1로 쪼갠다"],0,"크기만 작아진 같은 문제이므로 같은 함수를 다시 부르면 됩니다."],
    decision: ["더 나누지 않고 멈추는 때는?",["정사각형 안의 색이 모두 같을 때","항상 한 칸이 될 때까지 나눈다"],0,"색이 모두 같으면 타일 한 장이면 됩니다. 한 칸은 늘 색이 하나라서 반드시 멈춥니다."],
    hints: ["왼쪽 위 칸의 위치와 한 변 길이로 정사각형 하나를 나타내세요.","왼쪽 위 칸과 색이 다른 칸이 있는지 먼저 확인하세요.","섞여 있으면 half = 한 변 ÷ 2로 네 위치에서 자기 자신을 부르세요."],
    pseudo: `
N과 벽화를 읽고 count = 0, smallest = N
함수 cover(r, c, size):
    (r, c)에서 시작하는 정사각형의 색이 모두 같으면:
        count를 1 늘리고 smallest를 size와 비교해 작은 값으로 바꾼 뒤 돌아간다
    half = size ÷ 2
    왼쪽 위, 오른쪽 위, 왼쪽 아래, 오른쪽 아래에 cover(각 위치, half)를 부른다
cover(0, 0, N)을 부른다
count와 smallest를 출력한다
`,
    keys: ["정사각형 = 왼쪽 위 위치 + 한 변 길이","색이 모두 같으면 멈춘다","섞였으면 반으로 나눠 네 번 부른다","타일을 붙일 때 가장 작은 변을 갱신한다"],
    python: `
n = int(input())
wall = [input() for _ in range(n)]
count = 0
smallest = n

def same(r, c, size):
    for i in range(r, r + size):
        for j in range(c, c + size):
            if wall[i][j] != wall[r][c]:
                return False
    return True

def cover(r, c, size):
    global count, smallest
    if same(r, c, size):
        count += 1
        smallest = min(smallest, size)
        return
    half = size // 2
    cover(r, c, half)
    cover(r, c + half, half)
    cover(r + half, c, half)
    cover(r + half, c + half, half)

cover(0, 0, n)
print(count, smallest)
`,
    java: `
import java.util.*;
public class Main {
    static String[] wall;
    static int count = 0;
    static int smallest;
    static boolean same(int r, int c, int size) {
        for (int i = r; i < r + size; i++) {
            for (int j = c; j < c + size; j++) {
                if (wall[i].charAt(j) != wall[r].charAt(c)) return false;
            }
        }
        return true;
    }
    static void cover(int r, int c, int size) {
        if (same(r, c, size)) {
            count++;
            smallest = Math.min(smallest, size);
            return;
        }
        int half = size / 2;
        cover(r, c, half);
        cover(r, c + half, half);
        cover(r + half, c, half);
        cover(r + half, c + half, half);
    }
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        wall = new String[n];
        for (int i = 0; i < n; i++) wall[i] = s.next();
        smallest = n;
        cover(0, 0, n);
        System.out.println(count + " " + smallest);
    }
}
`,
    trace(tokens, record) {
      const n = +tokens[0], wall = tokens.slice(1, 1 + n), tile = wall.map(row => [...row].map(() => 0));
      let count = 0, smallest = n;
      const inside = (i, j, area) => area && i >= area[0] && i < area[0] + area[2] && j >= area[1] && j < area[1] + area[2];
      const show = (message, area, marker) => {
        const cells = wall.map((row, i) => [...row].map((color, j) => tile[i][j] ? '#' + tile[i][j] : color));
        const colors = wall.map((row, i) => [...row].map((_, j) => tile[i][j] ? visited : inside(i, j, area) ? active : idle));
        record(message, {'살펴보는 한 변':area ? area[2] : '-', '타일 수':count, '가장 작은 변':smallest}, board(cells, colors), marker);
      };
      const cover = (r, c, size) => {
        const area = [r, c, size];
        const at = (r + 1) + '행 ' + (c + 1) + '열에서 시작하는 ' + size + '×' + size;
        show(at + ' 정사각형의 색이 모두 같은지 살펴봅니다.', area, 'if same');
        const same = wall.slice(r, r + size).every(row => [...row.slice(c, c + size)].every(color => color === wall[r][c]));
        if (same) {
          count++;
          smallest = Math.min(smallest, size);
          for (let i = r; i < r + size; i++) for (let j = c; j < c + size; j++) tile[i][j] = count;
          show('색이 모두 같아 ' + size + '×' + size + ' 타일 #' + count + '을 붙입니다.', area, 'count += 1');
          return;
        }
        show('색이 섞여 있어 한 변이 ' + size / 2 + '인 정사각형 네 개로 나눕니다.', area, 'half = size');
        const half = size / 2;
        cover(r, c, half);
        cover(r, c + half, half);
        cover(r + half, c, half);
        cover(r + half, c + half, half);
      };
      show('칸의 0과 1은 색 번호입니다. 타일을 붙이면 #과 타일 번호로 바뀝니다.', null, 'wall =');
      cover(0, 0, n);
      return count + ' ' + smallest;
    },
  }),
  defineLesson({
    id: "all-lights",
    legend: {[active]: '지금 정하는 전등', [accent]: '켠 전등(1)', [done]: '끈 전등(0)'},
    title: "전등 켜고 끄는 모든 방법",
    stage: "search",
    tags: ["재귀","백트래킹"],
    level: "쉬움",
    time: "O(N · 2^N)",
    space: "O(N)",
    statement: "한 줄로 놓인 전등 N개를 각각 끄거나 켤 수 있습니다. 끈 전등은 0, 켠 전등은 1로 적을 때 가능한 모든 모양을 출력하세요. 왼쪽 전등부터 정하고, 끄는 경우를 켜는 경우보다 먼저 출력합니다.",
    input: "첫 줄에 전등 수 N (1~4).",
    output: "가능한 모양을 한 줄에 하나씩 출력.",
    ex: [["2","00\n01\n10\n11"],["1","0\n1"]],
    approach: ["전등이 하나 늘어나면 가능한 모양의 수는?",["2개 늘어난다","2배가 된다"],1,"원래 모양마다 새 전등을 끄는 경우와 켜는 경우가 하나씩 생깁니다."],
    decision: ["전등을 끈 경우를 모두 본 다음에는 무엇을 할까요?",["그 전등을 켜고 다음 전등부터 다시 정한다","첫 전등부터 처음부터 다시 정한다"],0,"방금 정한 자리만 바꾸고 뒤쪽을 다시 정하면 빠짐없이 모두 볼 수 있습니다."],
    hints: ["지금 몇 번째 전등을 정할 차례인지 함수에 넘기세요.","N개를 모두 정했으면 한 줄 출력하고 돌아가세요.","0을 적고 다음으로, 돌아와서 1을 적고 다음으로 가세요."],
    pseudo: `
N을 읽고 lights를 N칸 준비한다
함수 choose(i):
    i가 N이면 lights를 출력하고 돌아간다
    lights[i]를 0으로 하고 choose(i + 1)을 부른다
    lights[i]를 1로 하고 choose(i + 1)을 부른다
choose(0)을 부른다
`,
    keys: ["전등마다 0과 1 두 갈래","모두 정하면 출력하고 돌아온다","돌아온 뒤 같은 자리를 바꿔 다시 간다","모양은 모두 2^N가지"],
    python: `
n = int(input())
lights = [0] * n

def choose(i):
    if i == n:
        print(''.join(map(str, lights)))
        return
    lights[i] = 0
    choose(i + 1)
    lights[i] = 1
    choose(i + 1)

choose(0)
`,
    java: `
import java.util.*;
public class Main {
    static void choose(int i, int[] lights) {
        if (i == lights.length) {
            StringBuilder sb = new StringBuilder();
            for (int x : lights) sb.append(x);
            System.out.println(sb);
            return;
        }
        lights[i] = 0;
        choose(i + 1, lights);
        lights[i] = 1;
        choose(i + 1, lights);
    }
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        choose(0, new int[n]);
    }
}
`,
    trace(tokens, record) {
      const n = +tokens[0], lights = Array(n).fill('?'), out = [];
      const show = (message, cur, marker) => record(message, {'정할 차례':cur < n ? (cur + 1) + '번' : '모두 정함', '출력한 모양':[...out]},
        board([[...lights]], [lights.map((light, i) => i === cur ? active : light === '?' ? idle : light ? accent : done)]), marker);
      const choose = i => {
        if (i === n) {
          out.push(lights.join(''));
          show('전등을 모두 정했습니다. ' + out.at(-1) + '을 출력하고 돌아갑니다.', i, 'print');
          return;
        }
        for (const light of [0, 1]) {
          lights[i] = light;
          show((i + 1) + '번 전등을 ' + (light ? '켭니다(1).' : '끕니다(0).'), i, 'lights[i] = ' + light);
          choose(i + 1);
        }
        lights[i] = '?';
      };
      show('전등을 왼쪽부터 하나씩 정합니다. ?는 아직 정하지 않은 전등입니다.', 0, 'choose(0)');
      choose(0);
      return out.join('\n');
    },
  }),
  defineLesson({
    id: "leaf-count",
    legend: {[active]: '지금 표시하는 마디', [accent]: '자식이 있는 마디', [visited]: '자식이 없는 마디'},
    title: "가지 끝의 열매 세기",
    stage: "graph",
    tags: ["트리","배열"],
    level: "쉬움",
    time: "O(N)",
    space: "O(N)",
    statement: "나무의 마디 N개가 가지로 이어져 있습니다. 1번 마디가 뿌리이고, 다른 마디는 모두 부모 마디가 하나씩 있습니다. 자식이 하나도 없는 마디마다 열매가 한 개씩 열릴 때 열매는 모두 몇 개인가요?",
    input: "첫 줄 N (2~10). 둘째 줄에 2번부터 N번 마디까지 부모 번호 N-1개. 부모 번호는 항상 자기 번호보다 작습니다.",
    output: "열매의 수.",
    ex: [["6\n1 1 2 2 3","3"],["4\n1 2 3","1"],["5\n1 1 1 1","4"]],
    approach: ["어떤 마디에 자식이 있는지는 입력의 어디에서 알 수 있을까요?",["부모 번호 목록에 그 번호가 나오는지 본다","그 마디의 번호가 큰지 본다"],0,"누군가의 부모로 한 번이라도 적혀 있으면 자식이 있는 마디입니다."],
    decision: ["부모 목록이 1 1 2 2 3일 때 자식이 없는 마디는?",["1, 2, 3번","4, 5, 6번"],1,"1, 2, 3번은 부모로 적혀 있고 4, 5, 6번은 한 번도 나오지 않습니다."],
    hints: ["마디마다 자식이 있는지 적을 표를 만드세요.","부모 번호를 읽을 때마다 그 칸에 표시하세요.","표시되지 않은 마디를 세면 됩니다."],
    pseudo: `
N과 부모 번호들을 읽는다
마디마다 has_child = 거짓으로 둔다
부모 번호 p마다:
    has_child[p]를 참으로 바꾼다
has_child가 거짓인 마디를 센다
센 수를 출력한다
`,
    keys: ["부모로 적힌 마디는 자식이 있다","같은 부모가 여러 번 나와도 표시는 한 번이면 된다","자식이 없는 마디를 잎이라고 부른다"],
    python: `
n = int(input())
parents = list(map(int, input().split()))
has_child = [False] * (n + 1)
for p in parents:
    has_child[p] = True
count = 0
for node in range(1, n + 1):
    if not has_child[node]:
        count += 1
print(count)
`,
    java: `
import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        boolean[] hasChild = new boolean[n + 1];
        for (int i = 2; i <= n; i++) hasChild[s.nextInt()] = true;
        int count = 0;
        for (int node = 1; node <= n; node++) {
            if (!hasChild[node]) count++;
        }
        System.out.println(count);
    }
}
`,
    trace(tokens, record) {
      const n = +tokens[0], parents = tokens.slice(1, n).map(p => +p - 1);
      const children = Array.from({length:n}, () => []), depth = Array(n).fill(0), x = Array(n).fill(0);
      parents.forEach((p, i) => { children[p].push(i + 1); depth[i + 1] = depth[p] + 1; });
      let column = 0;
      const place = node => {
        children[node].forEach(place);
        x[node] = children[node].length ? (x[children[node][0]] + x[children[node].at(-1)]) / 2 : column++ * 1.9;
      };
      place(0);
      const midX = (column - 1) * 1.9 / 2, midZ = Math.max(...depth) * 1.9 / 2;
      const spots = x.map((value, i) => [value - midX, depth[i] * 1.9 - midZ]);
      const marked = Array(n).fill(false), leaves = [];
      const show = (message, focus, marker) => record(message,
        {'자식 있음':marked.flatMap((on, i) => on ? [i + 1] : []), '열매 수':leaves.length},
        [
          ...parents.map((p, i) => ({id:'edge-' + i, arrow:true, directed:true, from:spots[p], to:spots[i + 1], color:'#8396aa'})),
          ...spots.map(([sx, sz], i) => ({id:'vertex-' + i, node:true, x:sx, z:sz, val:String(i + 1),
            color:i === focus ? active : leaves.includes(i) ? visited : marked[i] ? accent : '#9aa5ae'})),
        ], marker);
      show('화살표는 부모에서 자식으로 향합니다. 아직 아무 마디도 표시하지 않았습니다.', -1, 'has_child =');
      parents.forEach((p, i) => {
        marked[p] = true;
        show((i + 2) + '번의 부모가 ' + (p + 1) + '번입니다. ' + (p + 1) + '번에 자식이 있다고 표시합니다.', p, 'has_child[p] = True');
      });
      for (let i = 0; i < n; i++) {
        if (marked[i]) continue;
        leaves.push(i);
        show((i + 1) + '번은 표시가 없어 자식이 없습니다. 열매는 지금까지 ' + leaves.length + '개입니다.', -1, 'count += 1');
      }
      return leaves.length;
    },
  }),
  defineLesson({
    id: "one-transfer",
    legend: {[active]: '지금 계산하는 정류장', [visited]: '지금까지 가장 빠른 길', [done]: '계산한 정류장'},
    title: "한 번 갈아타면 더 빠를까",
    stage: "graph",
    tags: ["최단 경로","최솟값"],
    level: "쉬움",
    time: "O(N)",
    space: "O(N)",
    statement: "집에서 학교까지 바로 가는 버스가 있고, 정류장 N곳 중 한 곳에서 갈아타고 가는 방법도 있습니다. 집에서 각 정류장까지 걸리는 시간과 각 정류장에서 학교까지 걸리는 시간을 알 때, 가장 빨리 가는 데 걸리는 시간을 구하세요. 갈아타는 데 드는 시간은 없고, 갈아타기는 많아야 한 번입니다.",
    input: "첫 줄에 정류장 수 N (1~8)과 바로 가는 시간 D (1~100). 둘째 줄에 집에서 각 정류장까지 걸리는 시간 N개, 셋째 줄에 각 정류장에서 학교까지 걸리는 시간 N개 (1~50).",
    output: "집에서 학교까지 가장 빠른 시간.",
    ex: [["3 20\n5 2 9\n12 16 4","13"],["2 10\n3 8\n9 7","10"],["4 30\n10 4 7 12\n6 20 8 3","15"]],
    approach: ["집에서 가장 가까운 정류장으로 가면 항상 가장 빠를까요?",["항상 빠르다","아닐 수 있다"],1,"그 정류장에서 학교까지 오래 걸릴 수 있습니다. 두 구간을 더한 시간을 비교해야 합니다."],
    decision: ["정류장 k에서 갈아탄 시간이 지금까지의 best보다 짧으면?",["best를 그 시간으로 바꾼다","best에 그 시간을 더한다"],0,"더 빠른 길을 찾았으니 가장 빠른 시간을 고쳐 적습니다."],
    hints: ["처음 best는 바로 가는 시간 D로 두세요.","정류장마다 집→정류장과 정류장→학교를 더하세요.","더한 값이 best보다 작을 때만 best를 바꾸세요."],
    pseudo: `
N, D와 두 구간의 시간들을 읽는다
best = D
정류장 k마다:
    via = (집에서 k까지) + (k에서 학교까지)
    via가 best보다 작으면 best를 via로 바꾼다
best를 출력한다
`,
    keys: ["바로 가는 시간에서 시작한다","거쳐 가는 시간 = 두 구간의 합","더 짧을 때만 고쳐 적는다","이 비교를 여러 번 되풀이하는 것이 최단 경로 알고리즘의 바탕"],
    python: `
n, direct = map(int, input().split())
to_stop = list(map(int, input().split()))
to_school = list(map(int, input().split()))
best = direct
for k in range(n):
    via = to_stop[k] + to_school[k]
    if via < best:
        best = via
print(best)
`,
    java: `
import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        int best = s.nextInt();
        int[] toStop = new int[n];
        for (int k = 0; k < n; k++) toStop[k] = s.nextInt();
        for (int k = 0; k < n; k++) {
            int via = toStop[k] + s.nextInt();
            if (via < best) best = via;
        }
        System.out.println(best);
    }
}
`,
    trace(tokens, record) {
      const n = +tokens[0], direct = +tokens[1];
      const first = tokens.slice(2, 2 + n).map(Number), second = tokens.slice(2 + n, 2 + 2 * n).map(Number);
      const sums = Array(n).fill('·');
      let best = direct, bestAt = -1;
      const show = (message, cur, marker) => {
        const colors = first.map((_, k) => k === cur ? active : k === bestAt ? visited : sums[k] !== '·' ? done : idle);
        record(message, {'정류장':cur < 0 ? '-' : cur + 1, 'best':best}, board([first, second, sums], [colors, colors, colors]), marker);
      };
      show('세로 한 줄이 정류장 하나입니다. 위부터 집→정류장, 정류장→학교, 두 시간의 합입니다. 바로 가면 ' + direct + '분입니다.', -1, 'best = direct');
      for (let k = 0; k < n; k++) {
        const via = first[k] + second[k];
        sums[k] = via;
        show((k + 1) + '번 정류장에서 갈아타면 ' + first[k] + ' + ' + second[k] + ' = ' + via + '분입니다.', k, 'via =');
        if (via < best) {
          const old = best;
          best = via;
          bestAt = k;
          show(old + '분보다 빠르므로 best를 ' + via + '분으로 바꿉니다.', -1, 'best = via');
        }
      }
      show(bestAt < 0 ? '갈아타서 더 빨라지는 정류장이 없습니다. 바로 갑니다.' : (bestAt + 1) + '번 정류장에서 갈아타는 길이 가장 빠릅니다.', -1, 'print');
      return best;
    },
  }),
  defineLesson({
    id: "find-leader",
    legend: {[active]: '지금 있는 사람', [accent]: '지나온 사람', [visited]: '찾은 대장'},
    title: "우리 팀 대장 찾기",
    stage: "graph",
    tags: ["유니온 파인드","대표 찾기"],
    level: "쉬움",
    time: "O(Q · N)",
    space: "O(N)",
    statement: "사람 N명이 저마다 자기가 따르는 사람을 한 명씩 가리킵니다. 팀의 대장은 자기 자신을 가리킵니다. 가리키는 사람을 계속 따라가면 반드시 대장이 나옵니다. 질문마다 그 사람이 속한 팀의 대장 번호를 출력하세요.",
    input: "첫 줄 N (1~8). 둘째 줄에 1번부터 N번까지 저마다 가리키는 사람 번호 N개. 셋째 줄에 질문 수 Q (1~5). 넷째 줄에 질문할 사람 번호 Q개.",
    output: "질문마다 대장 번호를 한 줄에 하나씩 출력.",
    ex: [["6\n1 1 2 4 4 3\n3\n6 5 1","1\n4\n1"],["4\n2 3 4 4\n2\n1 3","4\n4"]],
    approach: ["6번이 3번을, 3번이 2번을 가리킵니다. 6번의 대장은 바로 3번일까요?",["3번이다","3번이 자기 자신을 가리키지 않으니 더 따라간다"],1,"대장은 자기 자신을 가리키는 사람입니다. 그런 사람이 나올 때까지 따라갑니다."],
    decision: ["따라가기를 멈추는 때는?",["parent[x]가 x일 때","한 번 따라간 다음"],0,"자기 자신을 가리키면 그 사람이 대장입니다."],
    hints: ["지금 있는 사람을 변수 x 하나로 기억하세요.","parent[x]가 x가 아니면 x를 parent[x]로 바꾸세요.","멈췄을 때의 x가 대장입니다."],
    pseudo: `
N과 parent, 질문들을 읽는다
질문 x마다:
    parent[x]가 x가 아닌 동안:
        x를 parent[x]로 바꾼다
    x를 출력한다
`,
    keys: ["대장은 자기 자신을 가리킨다","한 번이 아니라 끝까지 따라간다","대장이 같으면 같은 팀이다"],
    python: `
n = int(input())
parent = [0] + list(map(int, input().split()))
q = int(input())
for x in map(int, input().split()):
    while parent[x] != x:
        x = parent[x]
    print(x)
`,
    java: `
import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        int[] parent = new int[n + 1];
        for (int i = 1; i <= n; i++) parent[i] = s.nextInt();
        int q = s.nextInt();
        for (int i = 0; i < q; i++) {
            int x = s.nextInt();
            while (parent[x] != x) x = parent[x];
            System.out.println(x);
        }
    }
}
`,
    trace(tokens, record) {
      const n = +tokens[0], parent = tokens.slice(1, 1 + n).map(p => +p - 1);
      const questions = tokens.slice(2 + n, 2 + n + +tokens[1 + n]).map(x => +x - 1);
      const edges = parent.flatMap((p, i) => p === i ? [] : [[i, p]]);
      const names = parent.map((_, i) => String(i + 1)), out = [];
      const show = (message, x, passed, marker, leader = -1) => {
        const items = graphItems(names, edges, x, true).map(item => {
          const i = item.node ? +item.id.slice('vertex-'.length) : -1;
          if (i < 0) return item;
          return {...item, color:i === leader ? visited : i === x ? active : passed.includes(i) ? accent : item.color};
        });
        record(message, {'x':x < 0 ? '-' : x + 1, 'parent':parent.map(p => p + 1), '출력':[...out]}, items, marker);
      };
      show('화살표는 따르는 사람을 향합니다. 화살표가 나가지 않는 사람이 대장입니다.', -1, [], 'parent =');
      for (const start of questions) {
        let x = start;
        const passed = [];
        show((start + 1) + '번의 대장을 찾습니다.', x, passed, 'for x in');
        while (parent[x] !== x) {
          passed.push(x);
          x = parent[x];
          show((passed.at(-1) + 1) + '번이 가리키는 ' + (x + 1) + '번으로 갑니다.', x, passed, 'x = parent[x]');
        }
        out.push(x + 1);
        show((x + 1) + '번은 자기 자신을 가리키므로 대장입니다.', x, passed, 'print(x)', x);
      }
      return out.join('\n');
    },
  }),
  defineLesson({
    id: "typo-fix",
    legend: {[active]: '지금 채우는 칸', [accent]: '값을 가져온 칸', [visited]: '답'},
    title: "오타를 고치는 최소 횟수",
    stage: "dp",
    tags: ["동적 계획법","문자열"],
    level: "도전",
    time: "O(NM)",
    space: "O(NM)",
    statement: "잘못 쓴 단어 A를 올바른 단어 B로 고칩니다. 한 번에 글자 하나를 넣거나, 글자 하나를 지우거나, 글자 하나를 다른 글자로 바꿀 수 있습니다. A를 B로 만드는 데 필요한 최소 횟수를 구하세요.",
    input: "첫 줄에 단어 A, 둘째 줄에 단어 B. 두 단어 모두 영어 소문자 1~7글자입니다.",
    output: "최소 횟수.",
    ex: [["aple\napple","1"],["kitan\nsitting","4"],["cat\ndog","3"]],
    approach: ["A와 B의 마지막 글자가 같으면 마지막 글자는 어떻게 할까요?",["그대로 두고 앞부분만 고친다","지우고 다시 넣는다"],0,"이미 맞는 글자에는 횟수를 쓸 필요가 없습니다."],
    decision: ["마지막 글자가 다르면 어떤 값에 1을 더할까요?",["왼쪽, 위, 왼쪽 위 세 칸 중 가장 작은 값","항상 왼쪽 위 칸의 값"],0,"왼쪽은 넣기, 위는 지우기, 왼쪽 위는 바꾸기입니다. 셋 중 가장 적게 드는 방법을 고릅니다."],
    hints: ["A의 앞 i글자를 B의 앞 j글자로 고치는 최소 횟수를 표에 적으세요.","빈 단어에서 j글자를 만들려면 j번 넣고, i글자를 없애려면 i번 지웁니다.","글자가 같으면 왼쪽 위 값을 그대로, 다르면 세 칸의 최솟값 + 1입니다."],
    pseudo: `
A와 B를 읽는다
dp[i][0] = i, dp[0][j] = j로 채운다
i를 1부터 A의 길이까지, j를 1부터 B의 길이까지:
    A의 i번째와 B의 j번째 글자가 같으면:
        dp[i][j] = dp[i-1][j-1]
    다르면:
        dp[i][j] = (위, 왼쪽, 왼쪽 위 중 가장 작은 값) + 1
표의 오른쪽 아래 값을 출력한다
`,
    keys: ["dp[i][j] = A 앞 i글자를 B 앞 j글자로 고치는 최소 횟수","첫 행과 첫 열은 0, 1, 2, …","같으면 왼쪽 위 값을 그대로 쓴다","다르면 지우기·넣기·바꾸기 중 최솟값 + 1"],
    python: `
a = input()
b = input()
n, m = len(a), len(b)
dp = [[0] * (m + 1) for _ in range(n + 1)]
for i in range(n + 1):
    dp[i][0] = i
for j in range(m + 1):
    dp[0][j] = j
for i in range(1, n + 1):
    for j in range(1, m + 1):
        if a[i - 1] == b[j - 1]:
            dp[i][j] = dp[i - 1][j - 1]
        else:
            dp[i][j] = min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]) + 1
print(dp[n][m])
`,
    java: `
import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        String a = s.next();
        String b = s.next();
        int n = a.length(), m = b.length();
        int[][] dp = new int[n + 1][m + 1];
        for (int i = 0; i <= n; i++) dp[i][0] = i;
        for (int j = 0; j <= m; j++) dp[0][j] = j;
        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= m; j++) {
                if (a.charAt(i - 1) == b.charAt(j - 1)) {
                    dp[i][j] = dp[i - 1][j - 1];
                } else {
                    dp[i][j] = Math.min(dp[i - 1][j - 1], Math.min(dp[i - 1][j], dp[i][j - 1])) + 1;
                }
            }
        }
        System.out.println(dp[n][m]);
    }
}
`,
    trace(tokens, record) {
      const [a, b] = tokens, n = a.length, m = b.length;
      const dp = Array.from({length:n + 1}, (_, i) => Array.from({length:m + 1}, (_, j) => i && j ? '·' : i + j));
      const show = (message, cell, from, marker, answer = false) => {
        const hit = (list, i, j) => list.some(([r, c]) => r === i && c === j);
        const rows = [['', '', ...b], ...dp.map((row, i) => [i ? a[i - 1] : '', ...row])].map(row => row.map(value => value === '' ? '-' : value));
        const colors = [Array(m + 2).fill(done), ...dp.map((row, i) => [done, ...row.map((_, j) =>
          cell && hit([cell], i, j) ? answer ? visited : active : hit(from, i, j) ? accent : idle)])];
        record(message, {'A 앞부분':cell ? a.slice(0, cell[0]) : '-', 'B 앞부분':cell ? b.slice(0, cell[1]) : '-', '횟수':cell ? dp[cell[0]][cell[1]] : '-'},
          board(rows, colors), marker);
      };
      show('세로는 A(' + a + '), 가로는 B(' + b + ')입니다. 첫 행은 글자를 넣기만, 첫 열은 지우기만 한 횟수입니다.', null, [], 'dp[0][j] = j');
      for (let i = 1; i <= n; i++) {
        for (let j = 1; j <= m; j++) {
          if (a[i - 1] === b[j - 1]) {
            dp[i][j] = dp[i - 1][j - 1];
            show('글자 ' + a[i - 1] + '가 같아 왼쪽 위 값 ' + dp[i][j] + '을 그대로 씁니다.', [i, j], [[i - 1, j - 1]], 'dp[i][j] = dp[i - 1][j - 1]');
          } else {
            const ways = [[dp[i - 1][j - 1], '바꾸기', [i - 1, j - 1]], [dp[i - 1][j], '지우기', [i - 1, j]], [dp[i][j - 1], '넣기', [i, j - 1]]];
            const [low, name, from] = ways.reduce((x, y) => y[0] < x[0] ? y : x);
            dp[i][j] = low + 1;
            show('글자 ' + a[i - 1] + '와 ' + b[j - 1] + '가 다릅니다. 가장 적게 드는 ' + name + '로 ' + low + ' + 1 = ' + dp[i][j] + '번입니다.', [i, j], [from], 'dp[i][j] = min');
          }
        }
      }
      show('오른쪽 아래 칸이 ' + a + '를 ' + b + '로 고치는 최소 횟수입니다.', [n, m], [], 'print', true);
      return dp[n][m];
    },
  }),
];
