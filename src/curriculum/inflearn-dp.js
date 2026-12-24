import { defineLesson, board, matrix, active } from './lesson.js';


export default [
  defineLesson({
    id: "course-rgb",
    title: "이웃한 집의 색 고르기",
    stage: "dp",
    tags: ["동적 계획법","상태"],
    time: "O(N)",
    space: "O(1)",
    statement: "일렬로 놓인 집들을 빨강, 초록, 파랑 중 한 색으로 칠합니다. 나란한 집의 색이 서로 달라야 할 때 총비용을 최소로 만드세요.",
    input: "첫 줄 N (2~8), 다음 N줄에 각 집의 빨강·초록·파랑 비용 (1~30).",
    output: "최소 비용.",
    ex: [["3\n4 1 5\n1 4 6\n2 3 1","3"],["2\n1 9 8\n1 2 8","3"]],
    approach: ["이번 집이 빨강이면 앞집의 후보는?",["초록이나 파랑","빨강만"],0,"인접한 두 집은 같은 색을 쓸 수 없습니다."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["초록이나 파랑","빨강만"],0,"인접한 두 집은 같은 색을 쓸 수 없습니다."],
    hints: ["끝 색깔별 최소 비용을 기록한다.","이번 색과 다른 두 이전 값 중 작은 것을 더한다.","마지막 세 값 중 최소를 출력한다."],
    keys: ["끝 색깔별 최소 비용을 기록한다.","이번 색과 다른 두 이전 값 중 작은 것을 더한다.","마지막 세 값 중 최소를 출력한다."],
    pseudo: `
끝 색깔별 최소 비용을 기록한다.
이번 색과 다른 두 이전 값 중 작은 것을 더한다.
마지막 세 값 중 최소를 출력한다.
`,
    python: `
n = int(input())
cost = [0, 0, 0]
for _ in range(n):
    r, g, b = map(int, input().split())
    cost = [r+min(cost[1],cost[2]), g+min(cost[0],cost[2]), b+min(cost[0],cost[1])]
print(min(cost))
`,
    java: `
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), r = 0, g = 0, b = 0;
        for (int i = 0; i < n; i++) {
            int x = s.nextInt() + Math.min(g, b);
            int y = s.nextInt() + Math.min(r, b);
            int z = s.nextInt() + Math.min(r, g);
            r = x;
            g = y;
            b = z;
        }
        System.out.println(Math.min(r, Math.min(g, b)));
    }
}
`,
    trace: function(t,record){let a=[0,0,0];record('아직 칠한 집이 없습니다.',{비용:a},board([a]),'cost =');for(let i=1;i<t.length;i+=3){a=[+t[i]+Math.min(a[1],a[2]),+t[i+1]+Math.min(a[0],a[2]),+t[i+2]+Math.min(a[0],a[1])];record('이번 집의 끝 색깔별 비용을 기록합니다.',{비용:a},board([['빨강','초록','파랑'],a]),'min(cost');}return Math.min(...a);}
  }),
  defineLesson({
    id: "course-lis",
    title: "오름차순으로 골라 잇기",
    stage: "dp",
    tags: ["동적 계획법","부분수열"],
    time: "O(N²)",
    space: "O(N)",
    statement: "수열에서 순서를 유지하며 원소를 몇 개 고릅니다. 고른 값이 매번 더 커지도록 할 때 최대로 몇 개를 고를 수 있나요?",
    input: "첫 줄 N (1~12), 다음 줄에 1~30 사이의 정수 N개.",
    output: "가장 긴 길이.",
    ex: [["6\n5 1 4 2 3 7","4"],["3\n3 2 1","1"]],
    approach: ["같은 수 뒤에 같은 수를 이어도 될까요?",["된다","안 된다"],1,"값이 엄격하게 커져야 합니다."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["된다","안 된다"],1,"값이 엄격하게 커져야 합니다."],
    hints: ["각 칸을 마지막 원소로 두고 길이 1을 기록한다.","앞쪽의 더 작은 수에서만 이어 붙인다.","모든 칸 길이의 최댓값을 출력한다."],
    keys: ["각 칸을 마지막 원소로 두고 길이 1을 기록한다.","앞쪽의 더 작은 수에서만 이어 붙인다.","모든 칸 길이의 최댓값을 출력한다."],
    pseudo: `
각 칸을 마지막 원소로 두고 길이 1을 기록한다.
앞쪽의 더 작은 수에서만 이어 붙인다.
모든 칸 길이의 최댓값을 출력한다.
`,
    python: `
n = int(input())
a = list(map(int, input().split()))
dp = [1] * n
for i in range(n):
    for j in range(i):
        if a[j] < a[i]:
            dp[i] = max(dp[i], dp[j]+1)
print(max(dp))
`,
    java: `
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        int[] a = new int[n], dp = new int[n];
        int best = 1;
        for (int i = 0; i < n; i++) {
            a[i] = s.nextInt();
            dp[i] = 1;
            for (int j = 0; j < i; j++) if (a[j] < a[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
            best = Math.max(best, dp[i]);
        }
        System.out.println(best);
    }
}
`,
    trace: function(t,record){const a=t.slice(1).map(Number),dp=a.map(()=>1);record('각 칸의 길이를 1로 시작합니다.',{길이:dp},board([a,dp]),'dp =');for(let i=0;i<a.length;i++){for(let j=0;j<i;j++)if(a[j]<a[i])dp[i]=Math.max(dp[i],dp[j]+1);record(a[i]+'로 끝나는 길이는 '+dp[i]+'입니다.',{길이:dp},board([a,dp],[a.map((_,j)=>j===i?active:undefined)]),'max(dp[i]');}return Math.max(...dp);}
  }),
  defineLesson({
    id: "course-lcs",
    title: "두 문자열에서 공통 순서 찾기",
    stage: "dp",
    tags: ["동적 계획법","문자열"],
    time: "O(NM)",
    space: "O(NM)",
    statement: "두 문자열에서 글자를 각각 골라 같은 문자열을 만들어요. 뽑은 글자의 순서를 유지할 때 공통으로 만들 수 있는 가장 긴 길이를 구하세요.",
    input: "두 줄에 각각 길이 1~6의 영문 대문자 문자열.",
    output: "공통으로 만들 수 있는 가장 긴 길이.",
    ex: [["ABDAC\nBACD","3"],["AAB\nBAA","2"]],
    approach: ["두 글자가 다르면 어느 표 값을 볼까요?",["위와 왼쪽 중 큰 값","대각선에 1을 더한 값"],0,"둘 중 하나를 건너뛸 수 있습니다."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["위와 왼쪽 중 큰 값","대각선에 1을 더한 값"],0,"둘 중 하나를 건너뛸 수 있습니다."],
    hints: ["빈 접두사의 길이는 0이다.","같은 글자면 대각선에 1을 더한다.","다르면 위와 왼쪽 중 큰 값을 고른다."],
    keys: ["빈 접두사의 길이는 0이다.","같은 글자면 대각선에 1을 더한다.","다르면 위와 왼쪽 중 큰 값을 고른다."],
    pseudo: `
빈 접두사의 길이는 0이다.
같은 글자면 대각선에 1을 더한다.
다르면 위와 왼쪽 중 큰 값을 고른다.
`,
    python: `
a = input().strip()
b = input().strip()
dp = [[0]*(len(b)+1) for _ in range(len(a)+1)]
for i, x in enumerate(a, 1):
    for j, y in enumerate(b, 1):
        if x == y:
            dp[i][j] = dp[i-1][j-1]+1
        else:
            dp[i][j] = max(dp[i-1][j],dp[i][j-1])
print(dp[len(a)][len(b)])
`,
    java: `
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        String a = s.next(), b = s.next();
        int[][] dp = new int[a.length() + 1][b.length() + 1];
        for (int i = 1; i <= a.length(); i++)
            for (int j = 1; j <= b.length(); j++) {
                if (a.charAt(i - 1) == b.charAt(j - 1)) dp[i][j] = dp[i - 1][j - 1] + 1;
                else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        System.out.println(dp[a.length()][b.length()]);
    }
}
`,
    trace: function(t,record){const [a,b]=t,dp=matrix(a.length+1,b.length+1,0);function show(i,j,msg,mark){record(msg,{행:i,열:j},board([['·','·',...b],...dp.map((row,r)=>[r?a[r-1]:'·',...row])],[[], ...dp.map((row,r)=>[undefined,...row.map((_,c)=>r===i&&c===j?active:undefined)])]),mark);}show(0,0,'빈 접두사에서 시작합니다.','dp =');for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){const match=a[i-1]===b[j-1];dp[i][j]=match?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1]);show(i,j,match?'같은 글자를 골라 길이를 1 늘립니다.':'두 글자가 달라 위와 왼쪽 중 큰 값을 고릅니다.',match?'dp[i-1][j-1]+1':'max(dp');}return dp[a.length][b.length];}
  }),
  defineLesson({
    id: "course-kadane",
    title: "연속 구간의 최대 합",
    stage: "dp",
    tags: ["동적 계획법","연속 구간"],
    time: "O(N)",
    space: "O(1)",
    statement: "수열에서 이웃한 원소들을 연달아 하나 이상 선택합니다. 가능한 구간 합 중에서 가장 큰 값을 구하세요.",
    input: "첫 줄 N (1~12), 다음 줄에 −30~30 사이의 정수 N개.",
    output: "가장 큰 연속 구간 합.",
    ex: [["6\n-4 3 -1 5 -8 2","7"],["4\n3 -1 3 -5","5"]],
    approach: ["현재 칸에서 새로 시작하는 때는?",["기존 합을 더한 값보다 현재 수가 클 때","항상 첫 칸에서만 시작한다"],0,"앞 부분을 붙이면 오히려 작아질 수 있습니다."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["기존 합을 더한 값보다 현재 수가 클 때","항상 첫 칸에서만 시작한다"],0,"앞 부분을 붙이면 오히려 작아질 수 있습니다."],
    hints: ["첫 원소를 현재 합과 전체 최대로 기록한다.","각 칸에서 새로 시작하거나 이어 붙인 값을 비교한다.","지금까지의 최대값을 갱신한다."],
    keys: ["첫 원소를 현재 합과 전체 최대로 기록한다.","각 칸에서 새로 시작하거나 이어 붙인 값을 비교한다.","지금까지의 최대값을 갱신한다."],
    pseudo: `
첫 원소를 현재 합과 전체 최대로 기록한다.
각 칸에서 새로 시작하거나 이어 붙인 값을 비교한다.
지금까지의 최대값을 갱신한다.
`,
    python: `
n = int(input())
a = list(map(int, input().split()))
end = best = a[0]
for x in a[1:]:
    end = max(x, end+x)
    best = max(best, end)
print(best)
`,
    java: `
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), end = s.nextInt(), best = end;
        for (int i = 1; i < n; i++) {
            int x = s.nextInt();
            end = Math.max(x, end + x);
            best = Math.max(best, end);
        }
        System.out.println(best);
    }
}
`,
    trace: function(t,record){const a=t.slice(1).map(Number);let end=a[0],best=end;function show(i,msg,marker){record(msg,{'현재 구간 합':end,'전체 최대':best},board([a], [a.map((_,j)=>i===j?active:undefined)]),marker);}show(0,'첫 원소로 시작합니다.','end =');for(let i=1;i<a.length;i++){end=Math.max(a[i],end+a[i]);best=Math.max(best,end);show(i,'현재 칸에서 다시 시작할지 이어갈지 비교합니다.','end = max');}show(a.length-1,'전체 최댓값을 확인합니다.','print');return best;}
  })
];
