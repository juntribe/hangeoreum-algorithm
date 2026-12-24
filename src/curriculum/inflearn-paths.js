import { defineLesson, board, matrix } from './lesson.js';

function show(record, message, values, line) {
  const row = values.length ? values : ['없음'];
  const rows = Array.from({length:Math.ceil(row.length/7)}, (_,i)=>row.slice(i*7,i*7+7));
  record(message, {'상태':row}, board(rows), line);
}
export default [
  defineLesson({
    id: "course-bitonic",
    title: "오르다가 내려가는 수열",
    stage: "dp",
    tags: ["바이토닉"],
    time: "O(N²)",
    space: "O(N)",
    statement: "수열에서 순서를 지키며 값을 고릅니다. 고른 값은 꼭대기까지 엄격히 커지고 그 뒤에는 엄격히 작아져야 합니다. 한쪽 구간의 길이는 0일 수 있어요.",
    input: "첫 줄 N (1~9), 다음 줄에 정수 N개 (−20~20).",
    output: "가장 긴 길이.",
    ex: [["5\n1 4 2 5 1","4"],["4\n4 3 2 1","4"]],
    approach: ["꼭대기가 i일 때 합칠 값은?",["i까지 증가한 길이와 i부터 감소한 길이","i 앞뒤의 모든 원소 수"],0,"꼭대기가 겹쳐 세어지므로 한 번 빼요."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["i까지 증가한 길이와 i부터 감소한 길이","i 앞뒤의 모든 원소 수"],0,"꼭대기가 겹쳐 세어지므로 한 번 빼요."],
    hints: ["왼쪽에서 증가 길이를 계산한다.","오른쪽에서 감소 길이를 계산한다.","같은 꼭대기를 한 번만 센다."],
    keys: ["왼쪽에서 증가 길이를 계산한다.","오른쪽에서 감소 길이를 계산한다.","같은 꼭대기를 한 번만 센다."],
    pseudo: `
왼쪽에서 증가 길이를 계산한다.
오른쪽에서 감소 길이를 계산한다.
같은 꼭대기를 한 번만 센다.
`,
    python: `
n=int(input())
a=list(map(int,input().split()))
up=[1]*n
down=[1]*n
for i in range(n):
    for j in range(i):
        if a[j]<a[i]: up[i]=max(up[i],up[j]+1)
for i in range(n-1,-1,-1):
    for j in range(i+1,n):
        if a[j]<a[i]: down[i]=max(down[i],down[j]+1)
print(max(up[i]+down[i]-1 for i in range(n)))
`,
    java: `
import java.util.*;

public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), best = 1;
        int[] a = new int[n], up = new int[n], down = new int[n];
        for (int i = 0; i < n; i++) {
            a[i] = s.nextInt();
            up[i] = 1;
            down[i] = 1;
        }
        for (int i = 0; i < n; i++)
            for (int j = 0; j < i; j++) if (a[j] < a[i]) up[i] = Math.max(up[i], up[j] + 1);
        for (int i = n - 1; i >= 0; i--)
            for (int j = i + 1; j < n; j++)
                if (a[j] < a[i]) down[i] = Math.max(down[i], down[j] + 1);
        for (int i = 0; i < n; i++) best = Math.max(best, up[i] + down[i] - 1);
        System.out.println(best);
    }
}
`,
    trace: function(t,r){const a=t.slice(1).map(Number),u=a.map(()=>1),d=[...u];show(r,"각 칸의 길이를 1로 시작합니다.",a,"up=");for(let i=0;i<a.length;i++)for(let j=0;j<i;j++)if(a[j]<a[i])u[i]=Math.max(u[i],u[j]+1);for(let i=a.length-1;i>=0;i--){for(let j=i+1;j<a.length;j++)if(a[j]<a[i])d[i]=Math.max(d[i],d[j]+1);r("마지막 칸부터 내리막 길이를 구합니다.",{꼭대기:i+1},board([a,u,d]),"down[i]");}return Math.max(...u.map((x,i)=>x+d[i]-1));}
  }),
  defineLesson({
    id: "course-tile-three",
    title: "높이 3인 바닥 타일 채우기",
    stage: "dp",
    tags: ["타일링"],
    time: "O(N²)",
    space: "O(N)",
    statement: "3×N 바닥을 1×2와 2×1 타일로 겹침 없이 채우는 방법의 수를 구하세요. 빈 바닥을 채우는 방법은 한 가지로 셉니다.",
    input: "첫 줄 N (0~10).",
    output: "가능한 배치 수.",
    ex: [["4","11"],["3","0"]],
    approach: ["폭이 홀수면 왜 답이 0일까요?",["칸 수가 홀수라 두 칸 타일로 못 채운다","타일을 세로로 놓을 수 없다"],0,"3×홀수 칸을 2칸씩 덮을 수 없어요."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["칸 수가 홀수라 두 칸 타일로 못 채운다","타일을 세로로 놓을 수 없다"],0,"3×홀수 칸을 2칸씩 덮을 수 없어요."],
    hints: ["폭이 짝수인 값만 계산한다.","끝 2열의 세 배치를 더한다.","폭 4 이상을 가로지르는 두 대칭 배치도 더한다."],
    keys: ["폭이 짝수인 값만 계산한다.","끝 2열의 세 배치를 더한다.","폭 4 이상을 가로지르는 두 대칭 배치도 더한다."],
    pseudo: `
폭이 짝수인 값만 계산한다.
끝 2열의 세 배치를 더한다.
폭 4 이상을 가로지르는 두 대칭 배치도 더한다.
`,
    python: `
n=int(input())
dp=[0]*(n+1)
dp[0]=1
for w in range(2,n+1,2):
    dp[w]=3*dp[w-2]
    for k in range(4,w+1,2):
        dp[w]+=2*dp[w-k]
print(dp[n])
`,
    java: `
import java.util.*;

public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        int[] dp = new int[n + 1];
        dp[0] = 1;
        for (int w = 2; w <= n; w += 2) {
            dp[w] = 3 * dp[w - 2];
            for (int k = 4; k <= w; k += 2) dp[w] += 2 * dp[w - k];
        }
        System.out.println(dp[n]);
    }
}
`,
    trace: function(t,r){const n=+t[0],dp=Array(n+1).fill(0);dp[0]=1;show(r,"빈 바닥에서 시작합니다.",dp,"dp[0]");for(let w=2;w<=n;w+=2){dp[w]=3*dp[w-2];for(let k=4;k<=w;k+=2)dp[w]+=2*dp[w-k];show(r,w+"열을 채우는 경우를 더했습니다.",dp,"dp[w]+=");}show(r,"요청한 너비를 확인합니다.",[dp[n]],"print");return dp[n];}
  }),
  defineLesson({
    id: "course-cave",
    title: "동굴에서 피할 높이 찾기",
    stage: "sort",
    tags: ["누적 개수"],
    time: "O(N+H)",
    space: "O(H)",
    statement: "동굴 장애물이 바닥과 천장에서 번갈아 나옵니다. 수평으로 한 높이를 골라 날 때, 부딪히는 장애물 수의 최솟값과 그 높이가 몇 개인지 구하세요.",
    input: "첫 줄 짝수 N (2~10)과 높이 H (2~10). 이후 N줄에 장애물 길이 (1~H)가 바닥부터 번갈아 주어집니다.",
    output: "최소 충돌 수와 해당 높이의 개수.",
    ex: [["4 4\n1\n1\n2\n2","1 2"],["2 3\n3\n3","2 3"]],
    approach: ["높이 h에서 바닥 장애물은 언제 닿나요?",["길이가 h 이상일 때","길이가 h보다 짧을 때"],0,"바닥부터 길이만큼 차지합니다."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["길이가 h 이상일 때","길이가 h보다 짧을 때"],0,"바닥부터 길이만큼 차지합니다."],
    hints: ["바닥·천장 길이별 개수를 따로 센다.","뒤에서 누적해 길이 이상인 개수를 만든다.","각 높이의 충돌을 비교한다."],
    keys: ["바닥·천장 길이별 개수를 따로 센다.","뒤에서 누적해 길이 이상인 개수를 만든다.","각 높이의 충돌을 비교한다."],
    pseudo: `
바닥·천장 길이별 개수를 따로 센다.
뒤에서 누적해 길이 이상인 개수를 만든다.
각 높이의 충돌을 비교한다.
`,
    python: `
n,h=map(int,input().split())
a=[0]*(h+2)
b=[0]*(h+2)
for i in range(n):
    v=int(input())
    if i%2: b[v]+=1
    else: a[v]+=1
for i in range(h,0,-1):
    a[i]+=a[i+1]
    b[i]+=b[i+1]
scores=[a[i]+b[h-i+1] for i in range(1,h+1)]
best=min(scores)
print(best,scores.count(best))
`,
    java: `
import java.util.*;

public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), h = s.nextInt();
        int[] a = new int[h + 2], b = new int[h + 2];
        for (int i = 0; i < n; i++) {
            int v = s.nextInt();
            if (i % 2 == 0) a[v]++;
            else b[v]++;
        }
        for (int i = h; i > 0; i--) {
            a[i] += a[i + 1];
            b[i] += b[i + 1];
        }
        int best = n + 1, count = 0;
        for (int i = 1; i <= h; i++) {
            int v = a[i] + b[h - i + 1];
            if (v < best) {
                best = v;
                count = 1;
            } else if (v == best) count++;
        }
        System.out.println(best + " " + count);
    }
}
`,
    trace: function(t,r){const h=+t[1],a=t.slice(2).map(Number),scores=[];show(r,"바닥과 천장에서 내려오는 길이를 봅니다.",a,"range(n)");for(let y=1;y<=h;y++){scores.push(a.filter((v,i)=>v>=(i%2?h-y+1:y)).length);show(r,y+"번 높이의 충돌을 기록합니다.",scores,"scores");}const min=Math.min(...scores);return min+" "+scores.filter(x=>x===min).length;}
  }),
  defineLesson({
    id: "course-router",
    title: "공유기 간격의 최댓값",
    stage: "sort",
    tags: ["매개변수 탐색"],
    time: "O(N log N + N log X)",
    space: "O(N)",
    statement: "서로 다른 좌표의 집 N채 중 C채에 공유기를 놓습니다. 가장 가까운 두 공유기 사이 거리를 최대화하세요.",
    input: "첫 줄 N C (2 ≤ C ≤ N ≤ 8). 다음 N줄에 서로 다른 좌표 (0~40).",
    output: "가능한 최대 최소 간격.",
    ex: [["5 3\n0\n2\n4\n8\n10","4"],["2 2\n7\n4","3"]],
    approach: ["간격 d가 가능하면 d보다 작은 간격은?",["역시 놓을 수 있다","항상 놓을 수 없다"],0,"가능 여부가 한쪽 방향으로 이어져 이분 탐색을 쓸 수 있어요."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["역시 놓을 수 있다","항상 놓을 수 없다"],0,"가능 여부가 한쪽 방향으로 이어져 이분 탐색을 쓸 수 있어요."],
    hints: ["집을 정렬한다.","첫 집부터 가능한 가장 이른 집에 공유기를 놓는다.","설치 가능 여부로 탐색 범위를 바꾼다."],
    keys: ["집을 정렬한다.","첫 집부터 가능한 가장 이른 집에 공유기를 놓는다.","설치 가능 여부로 탐색 범위를 바꾼다."],
    pseudo: `
집을 정렬한다.
첫 집부터 가능한 가장 이른 집에 공유기를 놓는다.
설치 가능 여부로 탐색 범위를 바꾼다.
`,
    python: `
n,c=map(int,input().split())
a=sorted(int(input()) for _ in range(n))
lo,hi=1,a[-1]-a[0]+1
while lo<hi:
    d=(lo+hi)//2
    count,last=1,a[0]
    for x in a[1:]:
        if x-last>=d:
            count,last=count+1,x
    if count>=c: lo=d+1
    else: hi=d
print(lo-1)
`,
    java: `
import java.util.*;

public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), c = s.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = s.nextInt();
        Arrays.sort(a);
        int lo = 1, hi = a[n - 1] - a[0] + 1;
        while (lo < hi) {
            int d = (lo + hi) / 2, count = 1, last = a[0];
            for (int i = 1; i < n; i++)
                if (a[i] - last >= d) {
                    count++;
                    last = a[i];
                }
            if (count >= c) lo = d + 1;
            else hi = d;
        }
        System.out.println(lo - 1);
    }
}
`,
    trace: function(t,r){const c=+t[1],a=t.slice(2).map(Number).sort((x,y)=>x-y);let lo=1,hi=a.at(-1)-a[0]+1;show(r,"집의 좌표를 정렬합니다.",a,"sorted");while(lo<hi){const d=(lo+hi)>>1,placed=[a[0]];for(const x of a.slice(1))if(x-placed.at(-1)>=d)placed.push(x);show(r,d+" 간격으로 "+placed.length+"채에 설치할 수 있어요.",placed,"count>=c");if(placed.length>=c)lo=d+1;else hi=d;}return lo-1;}
  }),
  defineLesson({
    id: "course-graph-orders",
    title: "깊이 우선과 너비 우선 순서",
    stage: "graph",
    tags: ["DFS·BFS"],
    time: "O(N²)",
    space: "O(N²)",
    statement: "무방향 그래프에서 같은 시작점으로 DFS와 BFS를 실행합니다. 방문 후보 여럿 중 번호가 작은 정점을 먼저 확인하세요.",
    input: "첫 줄 N M S (1 ≤ N ≤ 7, 0 ≤ M ≤ 12, 1 ≤ S ≤ N). 다음 M줄에 간선 양끝 번호.",
    output: "DFS 순서를 첫 줄, BFS 순서를 둘째 줄에 출력합니다.",
    ex: [["4 4 1\n1 2\n1 3\n2 4\n3 4","1 2 4 3\n1 2 3 4"],["2 0 2","2\n2"]],
    approach: ["BFS의 다음 정점을 어디에서 꺼내나요?",["큐의 맨 앞","큐의 맨 뒤"],0,"먼저 발견한 정점을 먼저 처리해요."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["큐의 맨 앞","큐의 맨 뒤"],0,"먼저 발견한 정점을 먼저 처리해요."],
    hints: ["작은 이웃부터 확인한다.","DFS는 한 갈래를 먼저 깊게 간다.","BFS는 발견 순서대로 큐 앞에서 꺼낸다."],
    keys: ["작은 이웃부터 확인한다.","DFS는 한 갈래를 먼저 깊게 간다.","BFS는 발견 순서대로 큐 앞에서 꺼낸다."],
    pseudo: `
작은 이웃부터 확인한다.
DFS는 한 갈래를 먼저 깊게 간다.
BFS는 발견 순서대로 큐 앞에서 꺼낸다.
`,
    python: `
from collections import deque
n,m,start=map(int,input().split())
g=[[False]*(n+1) for _ in range(n+1)]
for _ in range(m):
    a,b=map(int,input().split())
    g[a][b]=g[b][a]=True
seen=set()
order=[]
def dfs(u):
    seen.add(u)
    order.append(u)
    for v in range(1,n+1):
        if g[u][v] and v not in seen: dfs(v)
dfs(start)
print(*order)
seen={start}
q=deque([start]); order=[]
while q:
    u=q.popleft()
    order.append(u)
    for v in range(1,n+1):
        if g[u][v] and v not in seen:
            seen.add(v)
            q.append(v)
print(*order)
`,
    java: `
import java.util.*;

public class Main {
    static void dfs(boolean[][] g, boolean[] seen, int u, StringBuilder out) {
        seen[u] = true;
        out.append(u).append(" ");
        for (int v = 1; v < g.length; v++) if (g[u][v] && !seen[v]) dfs(g, seen, v, out);
    }

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), m = s.nextInt(), start = s.nextInt();
        boolean[][] g = new boolean[n + 1][n + 1];
        for (int i = 0; i < m; i++) {
            int a = s.nextInt(), b = s.nextInt();
            g[a][b] = true;
            g[b][a] = true;
        }
        StringBuilder out = new StringBuilder();
        dfs(g, new boolean[n + 1], start, out);
        System.out.println(out.toString().trim());
        boolean[] seen = new boolean[n + 1];
        ArrayDeque<Integer> q = new ArrayDeque<>();
        q.add(start);
        seen[start] = true;
        out = new StringBuilder();
        while (!q.isEmpty()) {
            int u = q.poll();
            out.append(u).append(" ");
            for (int v = 1; v <= n; v++)
                if (g[u][v] && !seen[v]) {
                    seen[v] = true;
                    q.add(v);
                }
        }
        System.out.println(out.toString().trim());
    }
}
`,
    trace: function(t,r){const [n,m,start]=t.map(Number),g=matrix(n+1,n+1,false),orders=[];for(let i=0;i<m;i++){const a=+t[3+i*2],b=+t[4+i*2];g[a][b]=g[b][a]=true;}show(r,"정점 "+start+"에서 시작합니다.",[start],"dfs(start)");const seen=new Set(),depth=[];function dfs(u){seen.add(u);depth.push(u);show(r,"DFS에서 현재 갈래를 따라갑니다.",depth,"order.append");for(let v=1;v<=n;v++)if(g[u][v]&&!seen.has(v))dfs(v);}dfs(start);orders.push(depth);const q=[start];seen.clear();seen.add(start);for(let i=0;i<q.length;i++){const u=q[i];for(let v=1;v<=n;v++)if(g[u][v]&&!seen.has(v)){seen.add(v);q.push(v);}show(r,"BFS의 다음 대기 순서를 확인합니다.",q.slice(i+1),"q.append");}orders.push(q);return orders.map(a=>a.join(" ")).join("\n");}
  }),
  defineLesson({
    id: "course-free-jump",
    title: "순간 이동이 무료인 추격",
    stage: "graph",
    tags: ["0-1 BFS"],
    time: "O(M)",
    space: "O(M)",
    statement: "숫자 위치에서 한 칸 걷기는 1초, 두 배 위치로 순간 이동하기는 0초입니다. 0부터 M까지 위치만 쓸 수 있을 때 목표까지 걸리는 최소 시간을 구하세요.",
    input: "첫 줄 M S T (1 ≤ M ≤ 20, 0 ≤ S,T ≤ M).",
    output: "최소 시간.",
    ex: [["20 5 17","2"],["12 3 12","0"]],
    approach: ["0초 이동 후 위치는 덱 어디에 넣나요?",["맨 앞","맨 뒤"],0,"같은 시간에 도달한 상태를 1초 뒤 상태보다 먼저 처리해요."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["맨 앞","맨 뒤"],0,"같은 시간에 도달한 상태를 1초 뒤 상태보다 먼저 처리해요."],
    hints: ["거리 갱신을 할 때만 이동 후보를 넣는다.","0초는 앞, 1초는 뒤에 넣는다.","목표 거리 값을 출력한다."],
    keys: ["거리 갱신을 할 때만 이동 후보를 넣는다.","0초는 앞, 1초는 뒤에 넣는다.","목표 거리 값을 출력한다."],
    pseudo: `
거리 갱신을 할 때만 이동 후보를 넣는다.
0초는 앞, 1초는 뒤에 넣는다.
목표 거리 값을 출력한다.
`,
    python: `
from collections import deque
m,s,t=map(int,input().split())
d=[100]*(m+1); d[s]=0
q=deque([s])
while q:
    u=q.popleft()
    for v,w in ((2*u,0),(u-1,1),(u+1,1)):
        if 0<=v<=m and d[u]+w<d[v]:
            d[v]=d[u]+w
            if w==0: q.appendleft(v)
            else: q.append(v)
print(d[t])
`,
    java: `
import java.util.*;

public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int m = s.nextInt(), start = s.nextInt(), t = s.nextInt();
        int[] d = new int[m + 1];
        Arrays.fill(d, 100);
        d[start] = 0;
        ArrayDeque<Integer> q = new ArrayDeque<>();
        q.add(start);
        while (!q.isEmpty()) {
            int u = q.poll();
            int[] v = {2 * u, u - 1, u + 1};
            for (int i = 0; i < 3; i++) {
                int w = i == 0 ? 0 : 1, x = v[i];
                if (x >= 0 && x <= m && d[u] + w < d[x]) {
                    d[x] = d[u] + w;
                    if (w == 0) q.addFirst(x);
                    else q.addLast(x);
                }
            }
        }
        System.out.println(d[t]);
    }
}
`,
    trace: function(t,r){const [m,s,target]=t.map(Number),d=Array(m+1).fill(100),q=[s];d[s]=0;show(r,"출발 시간은 0초입니다.",q,"q=deque");while(q.length){const u=q.shift();for(const [v,w] of [[2*u,0],[u-1,1],[u+1,1]])if(v>=0&&v<=m&&d[u]+w<d[v]){d[v]=d[u]+w;if(w)q.push(v);else q.unshift(v);show(r,u+"에서 "+v+"로 "+w+"초에 갈 수 있어요.",q,w?"q.append(v)":"appendleft");}}show(r,"목표의 최단 시간을 확인합니다.",[d[target]],"print");return d[target];}
  }),
  defineLesson({
    id: "course-party",
    title: "행사장까지 왕복 시간",
    stage: "graph",
    tags: ["다익스트라"],
    time: "O(N²+M)",
    space: "O(N²)",
    statement: "일방통행인 길을 이용해 행사장으로 갔다가 돌아옵니다. 왕복 최단 시간의 합이 가장 큰 참가자의 시간을 구하세요. 모든 정점은 행사장으로 왕복할 수 있어요.",
    input: "첫 줄 N M X (2 ≤ N ≤ 6, 2 ≤ M ≤ 12). 다음 M줄 A B W는 A에서 B로 가는 시간 (1~20).",
    output: "가장 긴 왕복 최단 시간.",
    ex: [["3 4 2\n1 2 3\n2 1 1\n2 3 5\n3 2 2","7"],["2 2 1\n1 2 4\n2 1 7","11"]],
    approach: ["모든 집에서 행사장까지를 한 번에 구하는 방법은?",["간선 방향을 뒤집고 행사장에서 시작한다","각 간선 비용을 2배로 한다"],0,"뒤집힌 경로는 원래 경로를 반대 순서로 따라가요."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["간선 방향을 뒤집고 행사장에서 시작한다","각 간선 비용을 2배로 한다"],0,"뒤집힌 경로는 원래 경로를 반대 순서로 따라가요."],
    hints: ["원래 방향의 행사장 출발 거리를 구한다.","뒤집힌 그래프의 행사장 출발 거리를 구한다.","두 거리의 합 중 가장 큰 값을 고른다."],
    keys: ["원래 방향의 행사장 출발 거리를 구한다.","뒤집힌 그래프의 행사장 출발 거리를 구한다.","두 거리의 합 중 가장 큰 값을 고른다."],
    pseudo: `
원래 방향의 행사장 출발 거리를 구한다.
뒤집힌 그래프의 행사장 출발 거리를 구한다.
두 거리의 합 중 가장 큰 값을 고른다.
`,
    python: `
n,m,x=map(int,input().split())
x-=1
g=[[1000]*n for _ in range(n)]
for _ in range(m):
    a,b,w=map(int,input().split())
    g[a-1][b-1]=min(g[a-1][b-1],w)
def shortest(reverse):
    d=[1000]*n; d[x]=0
    used=[False]*n
    for _ in range(n):
        u=min((i for i in range(n) if not used[i]), key=d.__getitem__)
        used[u]=True
        for v in range(n):
            w=g[v][u] if reverse else g[u][v]
            d[v]=min(d[v],d[u]+w)
    return d
a,b=shortest(False),shortest(True)
print(max(a[i]+b[i] for i in range(n)))
`,
    java: `
import java.util.*;

public class Main {
    static int[] shortest(int[][] g, int x, boolean reverse) {
        int n = g.length;
        int[] d = new int[n];
        boolean[] used = new boolean[n];
        Arrays.fill(d, 1000);
        d[x] = 0;
        for (int i = 0; i < n; i++) {
            int u = -1;
            for (int j = 0; j < n; j++) if (!used[j] && (u < 0 || d[j] < d[u])) u = j;
            used[u] = true;
            for (int v = 0; v < n; v++) d[v] = Math.min(d[v], d[u] + (reverse ? g[v][u] : g[u][v]));
        }
        return d;
    }

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), m = s.nextInt(), x = s.nextInt() - 1;
        int[][] g = new int[n][n];
        for (int i = 0; i < n; i++) Arrays.fill(g[i], 1000);
        for (int i = 0; i < m; i++) {
            int a = s.nextInt() - 1, b = s.nextInt() - 1, w = s.nextInt();
            g[a][b] = Math.min(g[a][b], w);
        }
        int[] a = shortest(g, x, false), b = shortest(g, x, true);
        int best = 0;
        for (int i = 0; i < n; i++) best = Math.max(best, a[i] + b[i]);
        System.out.println(best);
    }
}
`,
    trace: function(t,r){const [n,m,x]=t.map(Number),g=matrix(n,n,1000);for(let i=0;i<m;i++){const [a,b,w]=t.slice(3+3*i,6+3*i).map(Number);g[a-1][b-1]=Math.min(g[a-1][b-1],w);}function shortest(rev){const d=Array(n).fill(1000),used=new Set();d[x-1]=0;for(let i=0;i<n;i++){let u=-1;for(let j=0;j<n;j++)if(!used.has(j)&&(u<0||d[j]<d[u]))u=j;used.add(u);for(let v=0;v<n;v++)d[v]=Math.min(d[v],d[u]+(rev?g[v][u]:g[u][v]));show(r,(rev?"거꾸로":"그대로")+" 진행하며 "+(u+1)+"번까지의 거리를 확정합니다.",d.map(v=>v===1000?"·":v),"used[u]=True");}return d;}const a=shortest(false),b=shortest(true);return Math.max(...a.map((v,i)=>v+b[i]));}
  })
];
