import { defineLesson, board, matrix, active } from './lesson.js';

function show(record, message, values, line) {
  const row = values.length ? values : ['없음'];
  const rows = Array.from({length:Math.ceil(row.length/7)}, (_,i)=>row.slice(i*7,i*7+7));
  record(message, {'상태':row}, board(rows), line);
}
export default [
  defineLesson({
    id: "course-lucky",
    title: "이웃한 글자가 다른 문자열",
    stage: "search",
    tags: ["백트래킹"],
    time: "O(N!·N)",
    space: "O(N)",
    statement: "주어진 글자를 빠짐없이 재배열해 이웃한 글자가 모두 다르게 만드세요. 완성된 문자열이 같으면 한 번만 셉니다.",
    input: "한 줄에 a~d로 이루어진 길이 1~5의 문자열.",
    output: "가능한 서로 다른 배열 수.",
    ex: [["aab","1"],["abc","6"]],
    approach: ["같은 글자 a 두 개를 서로 바꾸면?",["같은 결과로 센다","두 가지 결과로 센다"],0,"같은 글자는 개수만 관리하면 중복 분기가 생기지 않아요."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["같은 결과로 센다","두 가지 결과로 센다"],0,"같은 글자는 개수만 관리하면 중복 분기가 생기지 않아요."],
    hints: ["글자마다 남은 개수를 기록한다.","직전과 다른 글자만 붙인다.","함수가 돌아오면 개수를 복구한다."],
    keys: ["글자마다 남은 개수를 기록한다.","직전과 다른 글자만 붙인다.","함수가 돌아오면 개수를 복구한다."],
    pseudo: `
글자마다 남은 개수를 기록한다.
직전과 다른 글자만 붙인다.
함수가 돌아오면 개수를 복구한다.
`,
    python: `
word=input().strip()
counts=[word.count(c) for c in 'abcd']
def dfs(left, last):
    if left==0:
        return 1
    total=0
    for i in range(4):
        if i!=last and counts[i]:
            counts[i]-=1
            total+=dfs(left-1,i)
            counts[i]+=1
    return total
print(dfs(len(word),-1))
`,
    java: `
import java.util.*;

public class Main {
    static int dfs(int[] a, int left, int last) {
        if (left == 0) return 1;
        int out = 0;
        for (int i = 0; i < 4; i++)
            if (i != last && a[i] > 0) {
                a[i]--;
                out += dfs(a, left - 1, i);
                a[i]++;
            }
        return out;
    }

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        String x = s.next();
        int[] a = new int[4];
        for (int i = 0; i < x.length(); i++) a[x.charAt(i) - 'a']++;
        System.out.println(dfs(a, x.length(), -1));
    }
}
`,
    trace: function(t,r){const a=[0,0,0,0],path=[],x=t[0];for(const c of x)a[c.charCodeAt(0)-97]++;show(r,"남은 글자 개수를 확인합니다.",a,"counts");function dfs(last){if(path.length===x.length)return 1;let ans=0;for(let i=0;i<4;i++)if(i!==last&&a[i]){a[i]--;path.push("abcd"[i]);show(r,"직전 글자와 다른 글자를 붙입니다.",path,"dfs(left-1");ans+=dfs(i);path.pop();a[i]++;}return ans;}const ans=dfs(-1);show(r,"조건을 만족한 문자열을 셉니다.",[ans],"print");return ans;}
  }),
  defineLesson({
    id: "course-library",
    title: "책을 다시 꽂는 최단 이동",
    stage: "search",
    tags: ["그리디"],
    time: "O(N log N)",
    space: "O(N)",
    statement: "원점에 쌓인 책을 해당 위치까지 옮깁니다. 한 번에 M권까지 운반하며 다음 운반 전에는 원점으로 돌아옵니다. 마지막 운반은 돌아올 필요가 없습니다.",
    input: "첫 줄 N M (1 ≤ M ≤ N ≤ 8). 다음 줄에 0이 아닌 위치 N개 (−20~20).",
    output: "최소 이동 거리.",
    ex: [["4 2\n-6 -2 3 9","21"],["1 1\n-8","8"]],
    approach: ["마지막 운반에 맡길 가장 먼 묶음은?",["전체에서 가장 먼 묶음","전체에서 가장 가까운 묶음"],0,"돌아오지 않아 절약하는 거리를 가장 크게 할 수 있어요."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["전체에서 가장 먼 묶음","전체에서 가장 가까운 묶음"],0,"돌아오지 않아 절약하는 거리를 가장 크게 할 수 있어요."],
    hints: ["양수 쪽과 음수 쪽을 분리한다.","거리 역순으로 M권씩 묶는다.","왕복 합에서 전체 최댓값을 한 번 뺀다."],
    keys: ["양수 쪽과 음수 쪽을 분리한다.","거리 역순으로 M권씩 묶는다.","왕복 합에서 전체 최댓값을 한 번 뺀다."],
    pseudo: `
양수 쪽과 음수 쪽을 분리한다.
거리 역순으로 M권씩 묶는다.
왕복 합에서 전체 최댓값을 한 번 뺀다.
`,
    python: `
n,m=map(int,input().split())
a=list(map(int,input().split()))
pos=sorted([x for x in a if x>0],reverse=True)
neg=sorted([-x for x in a if x<0],reverse=True)
print(2*(sum(pos[::m])+sum(neg[::m]))-max(map(abs,a)))
`,
    java: `
import java.util.*;

public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), m = s.nextInt(), far = 0;
        int[] a = new int[n];
        for (int i = 0; i < n; i++) {
            a[i] = s.nextInt();
            far = Math.max(far, Math.abs(a[i]));
        }
        Arrays.sort(a);
        int total = 0;
        for (int i = 0; i < n && a[i] < 0; i += m) total -= 2 * a[i];
        for (int i = n - 1; i >= 0 && a[i] > 0; i -= m) total += 2 * a[i];
        System.out.println(total - far);
    }
}
`,
    trace: function(t,r){const m=+t[1],a=t.slice(2).map(Number),groups=[];show(r,"원점 양쪽의 책을 구분합니다.",a,"pos");for(const sign of [-1,1]){const b=a.filter(x=>x*sign>0).map(Math.abs).sort((x,y)=>y-x);for(let i=0;i<b.length;i+=m){groups.push(b[i]);show(r,"가장 먼 책과 같은 방향의 책을 묶습니다.",groups,"print");}}return 2*groups.reduce((x,y)=>x+y,0)-Math.max(...groups);}
  }),
  defineLesson({
    id: "course-chess-paint",
    title: "체스판의 부분을 다시 칠하기",
    stage: "search",
    tags: ["완전탐색"],
    time: "O(RC K²)",
    space: "O(RC)",
    statement: "격자에서 K×K 구역을 골라 인접한 모든 칸의 색이 다르도록 바꿉니다. 필요한 색 변경 횟수의 최소를 구하세요.",
    input: "첫 줄 R C K (2 ≤ R,C ≤ 5, 2 ≤ K ≤ min(R,C)). 다음 R줄에 B 또는 W가 C글자씩 들어옵니다.",
    output: "최소 변경 횟수.",
    ex: [["3 3 2\nBBB\nBWB\nBBB","1"],["2 2 2\nBW\nWB","0"]],
    approach: ["왼쪽 위가 W인 경우만 봐도 되나요?",["B인 경우도 비교한다","W만 확인한다"],0,"두 기본 모양 중 어느 쪽이 가까운지 입력마다 달라요."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["B인 경우도 비교한다","W만 확인한다"],0,"두 기본 모양 중 어느 쪽이 가까운지 입력마다 달라요."],
    hints: ["가능한 왼쪽 위 좌표를 고른다.","B로 시작한 모양과 다른 칸을 센다.","나머지 칸 수와 비교해 작은 값을 남긴다."],
    keys: ["가능한 왼쪽 위 좌표를 고른다.","B로 시작한 모양과 다른 칸을 센다.","나머지 칸 수와 비교해 작은 값을 남긴다."],
    pseudo: `
가능한 왼쪽 위 좌표를 고른다.
B로 시작한 모양과 다른 칸을 센다.
나머지 칸 수와 비교해 작은 값을 남긴다.
`,
    python: `
r,c,k=map(int,input().split())
g=[input() for _ in range(r)]
best=k*k
for y in range(r-k+1):
    for x in range(c-k+1):
        d=0
        for i in range(k):
            for j in range(k):
                expected='B' if (i+j)%2==0 else 'W'
                d+=g[y+i][x+j]!=expected
        best=min(best,d,k*k-d)
print(best)
`,
    java: `
import java.util.*;

public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int r = s.nextInt(), c = s.nextInt(), k = s.nextInt(), best = k * k;
        String[] g = new String[r];
        for (int i = 0; i < r; i++) g[i] = s.next();
        for (int y = 0; y + k <= r; y++)
            for (int x = 0; x + k <= c; x++) {
                int d = 0;
                for (int i = 0; i < k; i++)
                    for (int j = 0; j < k; j++)
                        if (g[y + i].charAt(x + j) != ((i + j) % 2 == 0 ? 'B' : 'W')) d++;
                best = Math.min(best, Math.min(d, k * k - d));
            }
        System.out.println(best);
    }
}
`,
    trace: function(t,record){const [h,w,k]=t.map(Number),g=t.slice(3).map(s=>[...s]);let best=k*k;record("다시 칠할 부분을 하나씩 고릅니다.",{},board(g),"best =");for(let y=0;y+k<=h;y++)for(let x=0;x+k<=w;x++){let d=0;const colors=matrix(h,w,undefined);for(let i=0;i<k;i++)for(let j=0;j<k;j++){colors[y+i][x+j]=active;if(g[y+i][x+j]!==((i+j)%2?"W":"B"))d++;}best=Math.min(best,d,k*k-d);record("선택한 영역의 두 시작 색을 비교합니다.",{변경:d,반대색:k*k-d,최소:best},board(g,colors),"best=min");}return best;}
  }),
  defineLesson({
    id: "course-candy",
    title: "사탕을 한 번 바꾸기",
    stage: "search",
    tags: ["완전탐색"],
    time: "O(N⁴)",
    space: "O(N²)",
    statement: "가로 또는 세로로 붙은 사탕 두 개를 최대 한 번 교환합니다. 교환 뒤 같은 색이 연속한 가로줄 또는 세로줄의 최대 길이를 구하세요.",
    input: "첫 줄 N (2~4). 다음 N줄에 A~D 색상 N글자씩.",
    output: "가장 긴 연속 길이.",
    ex: [["3\nABA\nBAB\nAAA","3"],["2\nAB\nBA","2"]],
    approach: ["모든 교환을 시험하려면 어느 방향만 봐도 되나요?",["오른쪽과 아래","왼쪽만"],0,"반대쪽을 다시 시험하면 같은 두 칸을 또 바꾸게 돼요."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["오른쪽과 아래","왼쪽만"],0,"반대쪽을 다시 시험하면 같은 두 칸을 또 바꾸게 돼요."],
    hints: ["오른쪽 또는 아래 이웃과 바꾼다.","가로와 세로의 연속 길이를 센다.","다음 교환 전에 두 칸을 돌려 놓는다."],
    keys: ["오른쪽 또는 아래 이웃과 바꾼다.","가로와 세로의 연속 길이를 센다.","다음 교환 전에 두 칸을 돌려 놓는다."],
    pseudo: `
오른쪽 또는 아래 이웃과 바꾼다.
가로와 세로의 연속 길이를 센다.
다음 교환 전에 두 칸을 돌려 놓는다.
`,
    python: `
n=int(input())
g=[list(input()) for _ in range(n)]
def score():
    best=1
    for i in range(n):
        x=y=1
        for j in range(1,n):
            x=x+1 if g[i][j]==g[i][j-1] else 1
            y=y+1 if g[j][i]==g[j-1][i] else 1
            best=max(best,x,y)
    return best
best=score()
for y in range(n):
    for x in range(n):
        for a,b in ((y+1,x),(y,x+1)):
            if a<n and b<n and g[y][x]!=g[a][b]:
                g[y][x],g[a][b]=g[a][b],g[y][x]
                best=max(best,score())
                g[y][x],g[a][b]=g[a][b],g[y][x]
print(best)
`,
    java: `
import java.util.*;

public class Main {
    static void swap(char[][] g, int y, int x, int a, int b) {
        char tmp = g[y][x];
        g[y][x] = g[a][b];
        g[a][b] = tmp;
    }

    static int score(char[][] g) {
        int n = g.length, best = 1;
        for (int i = 0; i < n; i++) {
            int a = 1, b = 1;
            for (int j = 1; j < n; j++) {
                a = g[i][j] == g[i][j - 1] ? a + 1 : 1;
                b = g[j][i] == g[j - 1][i] ? b + 1 : 1;
                best = Math.max(best, Math.max(a, b));
            }
        }
        return best;
    }

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        char[][] g = new char[n][n];
        for (int i = 0; i < n; i++) g[i] = s.next().toCharArray();
        int best = score(g);
        for (int y = 0; y < n; y++)
            for (int x = 0; x < n; x++)
                for (int d = 0; d < 2; d++) {
                    int a = y + d, b = x + 1 - d;
                    if (a >= n || b >= n || g[y][x] == g[a][b]) continue;
                    swap(g, y, x, a, b);
                    best = Math.max(best, score(g));
                    swap(g, y, x, a, b);
                }
        System.out.println(best);
    }
}
`,
    trace: function(t,r){const n=+t[0],g=t.slice(1).map(s=>[...s]);function score(){let out=1;for(let i=0;i<n;i++){let x=1,y=1;for(let j=1;j<n;j++){x=g[i][j]===g[i][j-1]?x+1:1;y=g[j][i]===g[j-1][i]?y+1:1;out=Math.max(out,x,y);}}return out;}let best=score();r("바꾸기 전 길이부터 확인합니다.",{최대:best},board(g),"best=score");for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(const [a,b] of [[y+1,x],[y,x+1]])if(a<n&&b<n&&g[y][x]!==g[a][b]){[g[y][x],g[a][b]]=[g[a][b],g[y][x]];best=Math.max(best,score());const marks=matrix(n,n,undefined);marks[y][x]=marks[a][b]=active;r("두 칸을 바꾼 뒤 줄을 살펴봅니다.",{최대:best},board(g,marks),"best=max");[g[y][x],g[a][b]]=[g[a][b],g[y][x]];}r("모든 교환을 확인했습니다.",{최대:best},board(g),"print");return best;}
  }),
  defineLesson({
    id: "course-alphabet-path",
    title: "같은 글자를 피하는 길",
    stage: "search",
    tags: ["백트래킹"],
    time: "O(4^(RC))",
    space: "O(RC)",
    statement: "왼쪽 위에서 출발해 상하좌우로 움직입니다. 이미 쓴 글자의 칸에는 들어갈 수 없을 때 방문 가능한 최대 칸 수를 구하세요.",
    input: "첫 줄 R C (1~3), 다음 R줄에 A~F로 된 길이 C의 문자열.",
    output: "최대 방문 칸 수.",
    ex: [["2 3\nABC\nADE","5"],["1 3\nABA","2"]],
    approach: ["같은 글자가 다른 위치에 있으면?",["이 경로에서는 갈 수 없다","위치가 다르니 갈 수 있다"],0,"기록하는 대상은 칸 좌표가 아니라 글자예요."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["이 경로에서는 갈 수 없다","위치가 다르니 갈 수 있다"],0,"기록하는 대상은 칸 좌표가 아니라 글자예요."],
    hints: ["경로에 나온 글자를 표시한다.","새 글자 칸만 따라간다.","돌아오면서 표시를 되돌린다."],
    keys: ["경로에 나온 글자를 표시한다.","새 글자 칸만 따라간다.","돌아오면서 표시를 되돌린다."],
    pseudo: `
경로에 나온 글자를 표시한다.
새 글자 칸만 따라간다.
돌아오면서 표시를 되돌린다.
`,
    python: `
r,c=map(int,input().split())
g=[input() for _ in range(r)]
used={g[0][0]}
def visit(y,x):
    best=len(used)
    for a,b in ((y-1,x),(y+1,x),(y,x-1),(y,x+1)):
        if 0<=a<r and 0<=b<c and g[a][b] not in used:
            ch=g[a][b]
            used.add(ch)
            best=max(best,visit(a,b))
            used.remove(ch)
    return best
print(visit(0,0))
`,
    java: `
import java.util.*;

public class Main {
    static int visit(String[] g, int c, int y, int x, int mask, int count) {
        int best = count;
        int[] dy = {-1, 1, 0, 0}, dx = {0, 0, -1, 1};
        for (int i = 0; i < 4; i++) {
            int a = y + dy[i], b = x + dx[i];
            if (a < 0 || a >= g.length || b < 0 || b >= c) continue;
            int bit = 1 << (g[a].charAt(b) - 'A');
            if ((mask & bit) == 0) best = Math.max(best, visit(g, c, a, b, mask | bit, count + 1));
        }
        return best;
    }

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int r = s.nextInt(), c = s.nextInt();
        String[] g = new String[r];
        for (int i = 0; i < r; i++) g[i] = s.next();
        System.out.println(visit(g, c, 0, 0, 1 << (g[0].charAt(0) - 'A'), 1));
    }
}
`,
    trace: function(t,r){const [h,w]=t.map(Number),g=t.slice(2).map(x=>[...x]),used=new Set([g[0][0]]);function dfs(y,x){const colors=matrix(h,w,undefined);colors[y][x]=active;r("현재 경로에서 아직 쓰지 않은 이웃 글자를 찾습니다.",{글자:[...used]},board(g,colors),"best=len");let best=used.size;for(const [a,b] of [[y-1,x],[y+1,x],[y,x-1],[y,x+1]])if(a>=0&&a<h&&b>=0&&b<w&&!used.has(g[a][b])){used.add(g[a][b]);best=Math.max(best,dfs(a,b));used.delete(g[a][b]);}return best;}const ans=dfs(0,0);r("모든 경로에서 찾은 최대 길이입니다.",{최대:ans},board(g),"print");return ans;}
  }),
  defineLesson({
    id: "course-sudoku-four",
    title: "작은 스도쿠 완성",
    stage: "search",
    tags: ["백트래킹"],
    time: "O(4^B)",
    space: "O(B)",
    statement: "4×4 표의 빈칸을 채우세요. 각 행과 열, 그리고 네 개의 2×2 구역에는 1부터 4까지가 한 번씩 들어갑니다.",
    input: "네 줄에 정수 4개씩. 빈칸은 0이고 해가 하나인 표가 주어집니다. 빈칸은 최대 6개입니다.",
    output: "완성된 표를 공백으로 구분해 네 줄 출력합니다.",
    ex: [["0 2 3 4\n3 4 1 2\n2 1 4 3\n4 3 2 0","1 2 3 4\n3 4 1 2\n2 1 4 3\n4 3 2 1"],["1 0 3 4\n3 4 1 0\n2 1 4 3\n4 3 2 1","1 2 3 4\n3 4 1 2\n2 1 4 3\n4 3 2 1"]],
    approach: ["숫자를 놓기 전에 무엇을 검사하나요?",["같은 행·열·구역","같은 행만"],0,"세 곳 모두에 중복이 없어야 합니다."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["같은 행·열·구역","같은 행만"],0,"세 곳 모두에 중복이 없어야 합니다."],
    hints: ["빈칸을 하나 찾는다.","행·열·구역에서 허용하는 숫자를 시도한다.","막히면 직전 숫자를 지운다."],
    keys: ["빈칸을 하나 찾는다.","행·열·구역에서 허용하는 숫자를 시도한다.","막히면 직전 숫자를 지운다."],
    pseudo: `
빈칸을 하나 찾는다.
행·열·구역에서 허용하는 숫자를 시도한다.
막히면 직전 숫자를 지운다.
`,
    python: `
g=[list(map(int,input().split())) for _ in range(4)]
def solve(i):
    if i==16:
        return True
    y,x=divmod(i,4)
    if g[y][x]:
        return solve(i+1)
    for v in range(1,5):
        if any(g[y][j]==v or g[j][x]==v or g[y//2*2+j//2][x//2*2+j%2]==v for j in range(4)):
            continue
        g[y][x]=v
        if solve(i+1):
            return True
        g[y][x]=0
    return False
solve(0)
for row in g: print(*row)
`,
    java: `
import java.util.*;

public class Main {
    static boolean solve(int[][] g, int i) {
        if (i == 16) return true;
        int y = i / 4, x = i % 4;
        if (g[y][x] != 0) return solve(g, i + 1);
        for (int v = 1; v <= 4; v++) {
            boolean ok = true;
            for (int j = 0; j < 4; j++)
                if (g[y][j] == v || g[j][x] == v || g[y / 2 * 2 + j / 2][x / 2 * 2 + j % 2] == v)
                    ok = false;
            if (!ok) continue;
            g[y][x] = v;
            if (solve(g, i + 1)) return true;
            g[y][x] = 0;
        }
        return false;
    }

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int[][] g = new int[4][4];
        for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) g[i][j] = s.nextInt();
        solve(g, 0);
        for (int i = 0; i < 4; i++)
            System.out.println(g[i][0] + " " + g[i][1] + " " + g[i][2] + " " + g[i][3]);
    }
}
`,
    trace: function(t,r){const g=Array.from({length:4},(_,i)=>t.slice(i*4,i*4+4).map(Number));function dfs(i){if(i===16)return true;const y=i>>2,x=i%4;if(g[y][x])return dfs(i+1);for(let v=1;v<=4;v++){if(g.some((row,j)=>g[y][j]===v||row[x]===v||g[(y>>1)*2+(j>>1)][(x>>1)*2+j%2]===v))continue;g[y][x]=v;r("행·열·구역에 없는 숫자를 놓습니다.",{숫자:v},board(g),"g[y][x]=v");if(dfs(i+1))return true;g[y][x]=0;}return false;}r("빈칸을 찾습니다.",{},board(g),"g=");dfs(0);r("완성한 표를 출력합니다.",{},board(g),"print");return g.map(row=>row.join(" ")).join("\n");}
  })
];
