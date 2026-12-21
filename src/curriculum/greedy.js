import { defineLesson, board, visited, active, accent } from './lesson.js';

const idle = '#e2ecf7';
const done = '#c9d3dd';

export default [
  defineLesson({
    id: "fuel-stops",
    legend: {[visited]: '지금까지 가장 싼 도시', [active]: '지금 있는 도시', [accent]: '지금 달리는 구간', [done]: '지나온 곳'},
    title: "기름값 아끼며 달리기",
    stage: "search",
    tags: ["그리디","최솟값 유지"],
    level: "쉬움",
    time: "O(N)",
    space: "O(N)",
    statement: "일직선 위의 도시 N개를 1번 도시에서 출발해 N번 도시까지 차로 갑니다. 1km를 가려면 기름 1L가 필요하고, 처음에는 기름이 하나도 없습니다. 도시마다 기름 1L의 값이 다르고, 기름통은 아무리 많이 넣어도 됩니다. 도착할 때까지 드는 기름값의 최솟값을 구하세요.",
    input: "첫 줄 N (2~10). 둘째 줄에 이웃한 도시 사이 거리 N-1개 (1~20). 셋째 줄에 1번부터 N번 도시까지 기름 1L 값 N개 (1~20).",
    output: "기름값의 최솟값.",
    ex: [["4\n2 3 1\n5 2 4 1","18"],["3\n4 4\n3 5 1","24"],["5\n1 1 1 1\n4 6 3 5 2","14"]],
    approach: ["2번 도시 기름이 지금까지 본 값 중 가장 쌉니다. 4번 도시가 더 비싸면 4번에서 갈 거리의 기름은?",["2번 도시에서 미리 넣어 둔다","4번 도시에서 넣는다"],0,"기름통에 제한이 없으니 지나온 도시 중 가장 싼 곳에서 미리 넣어 둔 셈으로 치면 됩니다."],
    decision: ["다음 구간 기름값은 어느 도시 값으로 계산할까요?",["지금까지 지나온 도시 중 가장 싼 값","지금 있는 도시의 값"],0,"앞에서 더 싼 도시를 지났다면 그때 넉넉히 넣어 두었다고 생각하면 됩니다."],
    hints: ["구간마다 기름값을 따로 계산해 보세요.","지금까지 본 가장 싼 값을 변수 하나로 기억하세요.","구간 비용 = 가장 싼 값 × 그 구간 거리입니다."],
    pseudo: `
N, 거리들, 값들을 읽는다
cheap = 1번 도시 값, total = 0
i를 1번 도시부터 N-1번 도시까지:
    cheap = cheap과 i번 도시 값 중 작은 값
    total에 cheap × (i번 다음 구간 거리)를 더한다
total을 출력한다
`,
    keys: ["지나온 도시 중 가장 싼 값만 기억한다","구간마다 cheap × 거리를 더한다","마지막 도시의 값은 쓰지 않는다"],
    python: `
n = int(input())
dist = list(map(int, input().split()))
price = list(map(int, input().split()))
cheap = price[0]
total = 0
for i in range(n - 1):
    cheap = min(cheap, price[i])
    total += cheap * dist[i]
print(total)
`,
    java: `
import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        int[] dist = new int[n - 1];
        int[] price = new int[n];
        for (int i = 0; i < n - 1; i++) dist[i] = s.nextInt();
        for (int i = 0; i < n; i++) price[i] = s.nextInt();
        int cheap = price[0];
        int total = 0;
        for (int i = 0; i < n - 1; i++) {
            cheap = Math.min(cheap, price[i]);
            total += cheap * dist[i];
        }
        System.out.println(total);
    }
}
`,
    trace(tokens, record) {
      const n = +tokens[0], dist = tokens.slice(1, n).map(Number), price = tokens.slice(n, 2 * n).map(Number);
      let cheap = price[0], best = 0, total = 0;
      const show = (message, cur, marker) => {
        const top = price.map(p => p + '원');
        const bottom = dist.map(d => d + 'km');
        const topColors = price.map((_, i) => i === best ? visited : i === cur ? active : i < cur ? done : idle);
        const bottomColors = dist.map((_, i) => i === cur ? accent : i < cur ? done : idle);
        record(message, {'도시':cur + 1, 'cheap':cheap, 'total':total}, board([top, bottom], [topColors, bottomColors]), marker);
      };
      show('윗줄은 도시별 기름값, 아랫줄은 다음 도시까지 거리입니다. 처음에는 1번 도시 값이 가장 쌉니다(초록).', -1, 'price =');
      for (let i = 0; i < n - 1; i++) {
        if (price[i] < cheap) { cheap = price[i]; best = i; }
        show((i + 1) + '번 도시입니다. 지금까지 가장 싼 값은 ' + (best + 1) + '번 도시의 ' + cheap + '원입니다.', i, 'cheap = min');
        total += cheap * dist[i];
        show(cheap + '원 × ' + dist[i] + 'km를 더해 지금까지 ' + total + '원입니다.', i, 'total +=');
      }
      return total;
    },
  }),
  defineLesson({
    id: "min-brackets",
    legend: {[visited]: '더한 수', [accent]: '뺀 수', [active]: '지금 읽는 칸', [done]: '읽은 기호'},
    title: "괄호를 쳐서 가장 작게",
    stage: "search",
    tags: ["그리디","문자열","수식"],
    time: "O(L)",
    space: "O(L)",
    statement: "0 이상의 정수와 +, -로만 이루어진 식이 있습니다. 괄호를 원하는 곳에 몇 쌍이든 쳐서 식의 값을 가장 작게 만들려고 합니다. 만들 수 있는 가장 작은 값을 구하세요.",
    input: "첫 줄에 식 하나. 길이는 1~50, 공백이 없고 숫자로 시작해 숫자로 끝납니다. 각 수는 0~999입니다.",
    output: "가장 작은 값.",
    ex: [["55-50+40","-35"],["10+20+30","60"],["1-2+3-4+5","-13"]],
    approach: ["처음 나온 - 뒤에 +로 이어진 수들은 어떻게 만들 수 있을까요?",["괄호로 묶어 모두 빼는 값으로 만든다","그대로 더해야 한다"],0,"- 바로 뒤에서 괄호를 열고 다음 - 앞에서 닫으면 그 안의 + 수들이 모두 빠집니다."],
    decision: ["- 를 한 번 만난 뒤에 나오는 수는?",["모두 뺀다","+ 앞이면 더하고 - 앞이면 뺀다"],0,"첫 - 뒤에서는 괄호로 묶어 어떤 수든 빼는 쪽으로 만들 수 있어요."],
    hints: ["식을 수와 기호로 나눠 왼쪽부터 읽어 보세요.","처음 - 가 나오기 전의 수는 더할 수밖에 없어요.","처음 - 가 나온 뒤의 수는 모두 빼면 됩니다."],
    pseudo: `
식을 읽고 result = 0, minus = 거짓
식을 수와 기호로 나눠 왼쪽부터:
    기호가 - 이면 minus = 참
    수이면:
        minus가 참이면 result에서 뺀다
        아니면 result에 더한다
result를 출력한다
`,
    keys: ["처음 - 전까지는 더한다","처음 - 뒤로는 + 앞의 수도 모두 뺀다","여러 자리 수를 한 수로 읽는다"],
    python: `
expr = input()
result = 0
minus = False
num = 0
for ch in expr + '+':
    if ch.isdigit():
        num = num * 10 + int(ch)
    else:
        if minus:
            result -= num
        else:
            result += num
        num = 0
        if ch == '-':
            minus = True
print(result)
`,
    java: `
import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        String expr = s.next() + "+";
        int result = 0;
        boolean minus = false;
        int num = 0;
        for (int i = 0; i < expr.length(); i++) {
            char ch = expr.charAt(i);
            if (ch >= '0' && ch <= '9') {
                num = num * 10 + (ch - '0');
            } else {
                if (minus) result -= num;
                else result += num;
                num = 0;
                if (ch == '-') minus = true;
            }
        }
        System.out.println(result);
    }
}
`,
    trace(tokens, record) {
      const parts = tokens[0].match(/\d+|[+-]/g);
      let result = 0, minus = false;
      const show = (message, cur, marker) => {
        let seen = false;
        const colors = parts.map((part, i) => {
          if (part === '-') seen = true;
          if (i === cur) return active;
          if (i > cur) return idle;
          if (part === '+' || part === '-') return done;
          return seen ? accent : visited;
        });
        record(message, {'result':result, 'minus':minus}, board([parts], [colors]), marker);
      };
      show('식을 왼쪽부터 읽어요. 더하는 수는 초록, 빼는 수는 주황으로 칠합니다.', -1, 'expr =');
      parts.forEach((part, i) => {
        if (part === '-') {
          minus = true;
          show(minus && parts.slice(0, i).includes('-') ? '이미 빼는 중이라 계속 뺍니다.' : '처음 - 입니다. 여기부터는 괄호로 묶어 모두 뺄 수 있어요.', i, "ch == '-'");
        } else if (part === '+') {
          show(minus ? '- 뒤의 + 는 괄호 안에 넣어 같이 뺍니다.' : '아직 - 가 없어 더합니다.', i, 'if minus');
        } else {
          const value = +part;
          if (minus) result -= value; else result += value;
          show((minus ? '수 ' + value + ' 빼기' : '수 ' + value + ' 더하기') + ', 지금 값은 ' + result + '입니다.', i, minus ? 'result -=' : 'result +=');
        }
      });
      show('끝까지 읽었어요. 초록 수는 더하고 주황 수는 모두 뺀 값이 ' + result + '입니다.', parts.length, 'print');
      return result;
    },
  }),
  defineLesson({
    id: "clay-merge",
    legend: {[accent]: '꺼낸 가장 가벼운 두 덩어리', [visited]: '방금 붙여 넣은 덩어리'},
    title: "점토 덩어리 하나로 붙이기",
    stage: "search",
    tags: ["그리디","우선순위 큐"],
    level: "도전",
    time: "O(N log N)",
    space: "O(N)",
    statement: "점토 덩어리 N개를 두 개씩 붙여 하나로 만듭니다. 무게가 a와 b인 두 덩어리를 붙이면 a + b만큼 힘이 들고, 무게 a + b인 덩어리 하나가 됩니다. 붙이는 순서를 잘 골라 드는 힘의 합을 가장 작게 하세요.",
    input: "첫 줄 N (1~10). 둘째 줄에 덩어리 무게 N개 (1~50).",
    output: "힘의 합의 최솟값. 덩어리가 하나뿐이면 0.",
    ex: [["3\n10 20 40","100"],["4\n5 5 5 5","40"],["5\n3 1 4 1 5","30"]],
    approach: ["먼저 붙인 덩어리의 무게는 뒤에서 붙일 때마다 다시 더해집니다. 그렇다면 먼저 붙일 것은?",["지금 가장 가벼운 두 덩어리","지금 가장 무거운 두 덩어리"],0,"일찍 붙인 무게일수록 여러 번 더해지니 가벼운 것부터 붙여야 합니다."],
    decision: ["새로 생긴 덩어리는 어떻게 할까요?",["다시 후보에 넣고 가장 가벼운 두 개를 또 고른다","맨 뒤에 두고 남은 것끼리 순서대로 붙인다"],0,"새 덩어리가 남은 것보다 가벼울 수 있어서 매번 가장 가벼운 두 개를 다시 골라야 합니다."],
    hints: ["가벼운 것부터 붙이는 게 왜 좋은지 먼저 생각해 보세요.","붙여서 생긴 덩어리도 다시 후보가 됩니다.","가장 작은 값을 빠르게 꺼내는 자료구조를 쓰세요."],
    pseudo: `
N과 무게들을 읽어 모두 후보 상자에 넣는다
total = 0
후보가 2개 이상인 동안:
    가장 가벼운 두 덩어리 a, b를 꺼낸다
    total에 a + b를 더한다
    a + b 덩어리를 다시 후보 상자에 넣는다
total을 출력한다
`,
    keys: ["매번 가장 가벼운 두 개를 붙인다","붙인 덩어리를 다시 후보에 넣는다","작은 값 꺼내기는 우선순위 큐(힙)로"],
    python: `
import heapq
n = int(input())
heap = list(map(int, input().split()))
heapq.heapify(heap)
total = 0
while len(heap) > 1:
    a = heapq.heappop(heap)
    b = heapq.heappop(heap)
    total += a + b
    heapq.heappush(heap, a + b)
print(total)
`,
    java: `
import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        for (int i = 0; i < n; i++) pq.add(s.nextInt());
        int total = 0;
        while (pq.size() > 1) {
            int a = pq.poll();
            int b = pq.poll();
            total += a + b;
            pq.add(a + b);
        }
        System.out.println(total);
    }
}
`,
    trace(tokens, record) {
      const n = +tokens[0];
      let lumps = tokens.slice(1, 1 + n).map(Number);
      let total = 0;
      const show = (message, picked, marker, made) => {
        const sorted = [...lumps].sort((x, y) => x - y);
        const madeAt = made === undefined ? -1 : sorted.lastIndexOf(made);
        const colors = sorted.map((_, i) => i < picked ? accent : i === madeAt ? visited : idle);
        record(message, {'후보':sorted, 'total':total}, board([sorted.length ? sorted.map(String) : ['비어 있음']], [colors]), marker);
      };
      show('무게를 가벼운 순으로 늘어놓았습니다.', 0, 'heapify');
      while (lumps.length > 1) {
        lumps.sort((x, y) => x - y);
        const [a, b] = lumps;
        show('가장 가벼운 두 덩어리(' + a + ', ' + b + ')를 꺼냅니다.', 2, 'heappop');
        lumps = [...lumps.slice(2), a + b];
        total += a + b;
        show(a + ' + ' + b + ' = ' + (a + b) + '만큼 힘을 써서 지금 ' + total + '입니다. 새 덩어리를 다시 넣습니다.', 0, 'heappush', a + b);
      }
      show('덩어리가 하나만 남아 더 붙일 것이 없습니다.', 0, 'while len', lumps[0]);
      return total;
    },
  }),
];
