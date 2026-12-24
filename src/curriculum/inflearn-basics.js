import { defineLesson, board } from './lesson.js';

function chart(record, message, values, marker) {
  const rows = values.length ? Array.from({length:Math.ceil(values.length/7)}, (_,i)=>values.slice(i*7,i*7+7)) : [['빈 선택']];
  record(message, {'값':values}, board(rows), marker);
}
export default [
  defineLesson({
    id: "course-fibonacci",
    title: "피보나치 두 칸",
    stage: "search",
    tags: ["피보나치","점화식"],
    time: "O(N)",
    space: "O(N)",
    statement: "0과 1에서 시작하고, 뒤의 수는 바로 앞 두 수를 더해서 만듭니다. 0부터 세었을 때 N번째 값을 구하세요.",
    input: "첫 줄에 N (0~12).",
    output: "N번째 값 한 개.",
    ex: [["6","8"],["0","0"]],
    approach: ["새 항을 만드는 데 필요한 값은?",["앞의 두 항","앞의 한 항"],0,"새 항은 바로 앞 두 항의 합입니다."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["앞의 두 항","앞의 한 항"],0,"새 항은 바로 앞 두 항의 합입니다."],
    hints: ["0번째와 1번째 값을 먼저 적는다.","2번째부터 앞의 두 항을 더한다.","N번째 값을 꺼낸다."],
    keys: ["0번째와 1번째 값을 먼저 적는다.","2번째부터 앞의 두 항을 더한다.","N번째 값을 꺼낸다."],
    pseudo: `
0번째와 1번째 값을 먼저 적는다.
2번째부터 앞의 두 항을 더한다.
N번째 값을 꺼낸다.
`,
    python: `
n = int(input())
fib = [0, 1]
for i in range(2, n + 1):
    fib.append(fib[i-1] + fib[i-2])
print(fib[n])
`,
    java: `
import java.util.*;
public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        int[] f = new int[n+2];
        f[1] = 1;
        for (int i = 2; i <= n; i++) f[i] = f[i-1]+f[i-2];
        System.out.println(f[n]);
    }
}
`,
    trace: function(tokens,record){const n=+tokens[0],a=[0,1];chart(record,'0번째와 1번째 항을 준비합니다.',a,'fib =');for(let i=2;i<=n;i++){a.push(a[i-1]+a[i-2]);chart(record,i+'번째 항을 구합니다.',a,'append');}chart(record,'N번째 칸을 확인합니다.',a,'print');return a[n];}
  }),
  defineLesson({
    id: "course-cantor",
    title: "세 조각으로 나누는 선",
    stage: "search",
    tags: ["칸토어 집합","재귀"],
    time: "O(3^N)",
    space: "O(3^N)",
    statement: "길이가 3의 N제곱인 선을 같은 길이의 세 구간으로 나눕니다. 가운데를 지우고 양끝 구간에 같은 동작을 반복하세요. 길이 1에서는 멈춥니다.",
    input: "정수 N을 한 줄씩 주며 입력 끝까지 처리합니다. N은 0~3, 입력은 1~3줄입니다.",
    output: "남은 부분을 하이픈, 지운 부분을 공백으로 그려 입력마다 한 줄을 출력합니다.",
    ex: [["1\n2","- -\n- -   - -"],["0","-"]],
    approach: ["다시 나눌 구간은 어디인가요?",["가운데","양끝"],1,"가운데는 지웠으므로 좌우 구간에만 같은 동작을 적용합니다."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["가운데","양끝"],1,"가운데는 지웠으므로 좌우 구간에만 같은 동작을 적용합니다."],
    hints: ["길이가 1이면 하이픈 하나를 반환한다.","길이를 3으로 나눠 양끝 패턴을 계산한다.","같은 길이의 공백을 가운데 넣는다."],
    keys: ["길이가 1이면 하이픈 하나를 반환한다.","길이를 3으로 나눠 양끝 패턴을 계산한다.","같은 길이의 공백을 가운데 넣는다."],
    pseudo: `
길이가 1이면 하이픈 하나를 반환한다.
길이를 3으로 나눠 양끝 패턴을 계산한다.
같은 길이의 공백을 가운데 넣는다.
`,
    python: `
import sys
def line(n):
    if n == 0:
        return '-'
    side = line(n-1)
    return side + ' ' * len(side) + side
for text in sys.stdin:
    print(line(int(text)))
`,
    java: `
import java.util.*;
public class Main {
    static String line(int n) {
        if (n == 0) return "-";
        String side = line(n-1), gap = "";
        for (int i = 0; i < side.length(); i++) gap += " ";
        return side + gap + side;
    }
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        while (s.hasNextInt()) System.out.println(line(s.nextInt()));
    }
}
`,
    trace: function(tokens,record){const result=[];for(const t of tokens){let s='-';chart(record,'길이 1의 선에서 시작합니다.',[s],"return '-'");for(let i=0;i<+t;i++){s=s+' '.repeat(s.length)+s;chart(record,'가운데 길이만큼을 비웁니다.',[...s].map(c=>c===' '?'·':c),'return side');}result.push(s);}chart(record,'남은 선을 출력합니다.',[...result.at(-1)].map(c=>c===' '?'·':c),'print');return result.join('\n');}
  }),
  defineLesson({
    id: "course-password",
    title: "모음과 자음을 골라 만든 암호",
    stage: "search",
    tags: ["조합","백트래킹"],
    time: "O(2^C C)",
    space: "O(C)",
    statement: "서로 다른 글자에서 L개를 골라 알파벳 순으로 배열합니다. 모음이 한 개 이상이고 자음이 두 개 이상인 후보만 출력하세요.",
    input: "첫 줄에 L C (3 ≤ L ≤ C ≤ 7), 다음 줄에 서로 다른 영어 소문자 C개.",
    output: "유효한 후보를 사전순으로 한 줄씩 출력합니다. 후보가 없으면 빈 출력입니다.",
    ex: [["3 4\nd a c b","abc\nabd\nacd"],["3 3\na e b",""]],
    approach: ["같은 글자 조합을 한 번만 만들려면?",["다음 글자를 현재 글자 뒤에서 고른다","항상 첫 글자부터 다시 고른다"],0,"정렬한 뒤 인덱스를 늘리면 순서가 고정됩니다."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["다음 글자를 현재 글자 뒤에서 고른다","항상 첫 글자부터 다시 고른다"],0,"정렬한 뒤 인덱스를 늘리면 순서가 고정됩니다."],
    hints: ["글자를 정렬한다.","선택한 글자 뒤에서 다음 글자를 고른다.","길이가 L이면 모음 1개와 자음 2개 조건을 검사한다."],
    keys: ["글자를 정렬한다.","선택한 글자 뒤에서 다음 글자를 고른다.","길이가 L이면 모음 1개와 자음 2개 조건을 검사한다."],
    pseudo: `
글자를 정렬한다.
선택한 글자 뒤에서 다음 글자를 고른다.
길이가 L이면 모음 1개와 자음 2개 조건을 검사한다.
`,
    python: `
from itertools import combinations
l, c = map(int, input().split())
chars = sorted(input().split())
for selected in combinations(chars, l):
    vowels = sum(ch in 'aeiou' for ch in selected)
    if vowels >= 1 and l-vowels >= 2:
        print(''.join(selected))
`,
    java: `
import java.util.*;

public class Main {
    static void choose(String[] a, int l, int start, String word, int vowels) {
        if (word.length() == l) {
            if (vowels >= 1 && l - vowels >= 2) System.out.println(word);
            return;
        }
        for (int i = start; i < a.length; i++) {
            int next = "aeiou".indexOf(a[i]) >= 0 ? 1 : 0;
            choose(a, l, i + 1, word + a[i], vowels + next);
        }
    }

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int l = s.nextInt(), c = s.nextInt();
        String[] chars = new String[c];
        for (int i = 0; i < c; i++) chars[i] = s.next();
        Arrays.sort(chars);
        choose(chars, l, 0, "", 0);
    }
}
`,
    trace: function(tokens,record){const [l]=tokens.map(Number),a=tokens.slice(2).sort(),out=[];chart(record,'글자를 사전순으로 정렬합니다.',a,'sorted');function dfs(i,s){if(s.length===l){const v=[...s].filter(c=>'aeiou'.includes(c)).length;if(v>=1&&l-v>=2)out.push(s);chart(record,(v>=1&&l-v>=2?'조건을 만족합니다. ':'조건을 만족하지 않아요. ')+s,[...s],'if vowels');return;}for(let j=i;j<a.length;j++)dfs(j+1,s+a[j]);}dfs(0,'');return out.join('\n');}
  }),
  defineLesson({
    id: "course-points",
    title: "좌표 두 기준 정렬",
    stage: "sort",
    tags: ["정렬","좌표"],
    time: "O(N log N)",
    space: "O(N)",
    statement: "점의 가로 좌표가 작은 순으로 정렬하세요. 가로 좌표가 같은 점은 세로 좌표가 작은 것이 먼저입니다.",
    input: "첫 줄에 점의 수 N (1~12). 다음 N줄에 X Y (−20~20).",
    output: "정렬된 좌표를 한 줄에 하나씩 출력합니다.",
    ex: [["4\n2 0\n1 5\n2 -1\n0 0","0 0\n1 5\n2 -1\n2 0"],["1\n-2 -3","-2 -3"]],
    approach: ["두 점의 X가 같으면?",["Y가 작은 점부터 놓는다","입력 순서로 놓는다"],0,"두 번째 정렬 기준을 적용합니다."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["Y가 작은 점부터 놓는다","입력 순서로 놓는다"],0,"두 번째 정렬 기준을 적용합니다."],
    hints: ["X를 먼저 비교한다.","X가 같으면 Y를 비교한다.","정렬한 순서대로 쓴다."],
    keys: ["X를 먼저 비교한다.","X가 같으면 Y를 비교한다.","정렬한 순서대로 쓴다."],
    pseudo: `
X를 먼저 비교한다.
X가 같으면 Y를 비교한다.
정렬한 순서대로 쓴다.
`,
    python: `
n = int(input())
points = [tuple(map(int, input().split())) for _ in range(n)]
points.sort()
for x, y in points:
    print(x, y)
`,
    java: `
import java.util.*;

public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = (s.nextInt() + 20) * 41 + s.nextInt() + 20;
        Arrays.sort(a);
        for (int v : a) System.out.println((v / 41 - 20) + " " + (v % 41 - 20));
    }
}
`,
    trace: function(tokens,record){const a=[];for(let i=1;i<tokens.length;i+=2)a.push([+tokens[i],+tokens[i+1]]);chart(record,'입력된 점들을 확인합니다.',a.map(p=>p.join(', ')),'points =');a.sort(([x,y],[u,v])=>x-u||y-v);chart(record,'X 우선, 동률이면 Y로 정렬합니다.',a.map(p=>p.join(', ')),'sort');return a.map(p=>p.join(' ')).join('\n');}
  }),
  defineLesson({
    id: "course-subset",
    title: "선택한 숫자의 합 맞추기",
    stage: "search",
    tags: ["부분수열","완전탐색"],
    time: "O(2^N)",
    space: "O(N)",
    statement: "주어진 수열에서 하나 이상 고릅니다. 고른 값의 합이 S인 선택의 수를 구하세요. 값이 같아도 위치가 다르면 별개입니다.",
    input: "첫 줄 N S (1 ≤ N ≤ 7, −50 ≤ S ≤ 50), 다음 줄에 −9~9 사이의 정수 N개.",
    output: "선택 방법의 수.",
    ex: [["4 3\n1 2 3 -1","3"],["3 0\n0 1 -1","3"]],
    approach: ["아무 원소도 고르지 않은 경우는?",["S가 0일 때 센다","항상 제외한다"],1,"하나 이상 고르는 조건이 있습니다."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["S가 0일 때 센다","항상 제외한다"],1,"하나 이상 고르는 조건이 있습니다."],
    hints: ["원소마다 고르거나 건너뛴다.","끝까지 오면 합을 비교한다.","하나 이상 골랐는지도 확인한다."],
    keys: ["원소마다 고르거나 건너뛴다.","끝까지 오면 합을 비교한다.","하나 이상 골랐는지도 확인한다."],
    pseudo: `
원소마다 고르거나 건너뛴다.
끝까지 오면 합을 비교한다.
하나 이상 골랐는지도 확인한다.
`,
    python: `
n, target = map(int, input().split())
values = list(map(int, input().split()))
def count(i, total, used):
    if i == n:
        return int(used and total == target)
    return count(i+1,total,used) + count(i+1,total+values[i],True)
print(count(0,0,False))
`,
    java: `
import java.util.*;

public class Main {
    static int count(int[] a, int target, int i, int total, boolean used) {
        if (i == a.length) return used && target == total ? 1 : 0;
        return count(a, target, i + 1, total, used) + count(a, target, i + 1, total + a[i], true);
    }

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), target = s.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = s.nextInt();
        System.out.println(count(a, target, 0, 0, false));
    }
}
`,
    trace: function(tokens,record){const target=+tokens[1],a=tokens.slice(2).map(Number),pick=[];let out=0;chart(record,'목표 합은 '+target+'입니다.',a,'values =');function dfs(i,sum){if(i===a.length){if(pick.length&&sum===target)out++;chart(record,'선택한 합 '+sum+'을 목표와 비교합니다.',pick,'total ==');return;}dfs(i+1,sum);pick.push(a[i]);dfs(i+1,sum+a[i]);pick.pop();}dfs(0,0);return out;}
  }),
  defineLesson({
    id: "course-treasure",
    title: "두 수열의 곱을 작게",
    stage: "search",
    tags: ["그리디","정렬"],
    time: "O(N log N)",
    space: "O(N)",
    statement: "같은 길이의 두 수열에서 원소를 한 번씩 짝짓습니다. 각 쌍의 곱을 더한 값이 가장 작아지게 하세요.",
    input: "첫 줄 N (1~10), 다음 두 줄에 각 수열의 음이 아닌 정수 N개 (0~30).",
    output: "곱의 합의 최솟값.",
    ex: [["3\n1 2 4\n3 6 7","31"],["2\n0 3\n9 1","3"]],
    approach: ["가장 큰 값과 짝지을 값은?",["가장 작은 값","가장 큰 값"],0,"큰 값끼리 곱할 때보다 가장 큰 값과 작은 값을 짝지을 때 총합이 작거나 같습니다."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["가장 작은 값","가장 큰 값"],0,"큰 값끼리 곱할 때보다 가장 큰 값과 작은 값을 짝지을 때 총합이 작거나 같습니다."],
    hints: ["두 수열을 정렬한다.","한 수열의 작은 값과 다른 수열의 큰 값을 순서대로 짝짓는다.","각 곱을 누적한다."],
    keys: ["두 수열을 정렬한다.","한 수열의 작은 값과 다른 수열의 큰 값을 순서대로 짝짓는다.","각 곱을 누적한다."],
    pseudo: `
두 수열을 정렬한다.
한 수열의 작은 값과 다른 수열의 큰 값을 순서대로 짝짓는다.
각 곱을 누적한다.
`,
    python: `
n = int(input())
a = sorted(map(int, input().split()))
b = sorted(map(int, input().split()), reverse=True)
total = 0
for i in range(n):
    total += a[i] * b[i]
print(total)
`,
    java: `
import java.util.*;

public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        int[] a = new int[n], b = new int[n];
        for (int i = 0; i < n; i++) a[i] = s.nextInt();
        for (int i = 0; i < n; i++) b[i] = s.nextInt();
        Arrays.sort(a);
        Arrays.sort(b);
        int total = 0;
        for (int i = 0; i < n; i++) total += a[i] * b[n - 1 - i];
        System.out.println(total);
    }
}
`,
    trace: function(tokens,record){const n=+tokens[0],a=tokens.slice(1,1+n).map(Number).sort((x,y)=>x-y),b=tokens.slice(1+n).map(Number).sort((x,y)=>y-x);let total=0;chart(record,'두 수열을 반대 순서로 정렬합니다.',a.map((x,i)=>x+'×'+b[i]),'sorted');for(let i=0;i<n;i++){total+=a[i]*b[i];chart(record,'곱을 더하면 지금까지 '+total+'입니다.',a.slice(0,i+1).map((x,j)=>x*b[j]),'total +=');}return total;}
  })
];
