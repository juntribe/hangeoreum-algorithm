import { defineLesson, board, graphItems, matrix, gridInput, active, blocked, visited, accent } from './lesson.js';

function neighbors(y, x, rows, cols) {
  return [[y-1,x],[y+1,x],[y,x-1],[y,x+1]].filter(([r,c])=>r>=0 && r<rows && c>=0 && c<cols);
}

export default [
  defineLesson({
    id: "island-count",
    title: "섬 개수",
    stage: "graph",
    tags: ["그래프","BFS","격자"],
    time: "O(RC)",
    space: "O(RC)",
    level: "보통",
    statement: "지도에서 상하좌우로 연결된 땅을 하나의 섬으로 봅니다. 서로 떨어진 섬은 모두 몇 개인가요?",
    input: "첫 줄에 R C (1~6). 다음 R줄에 C글자가 주어집니다. 1은 땅, 0은 물입니다.",
    output: "섬의 개수를 출력합니다.",
    ex: [["3 4\n1100\n0101\n0001","2"],["2 2\n10\n01","2"],["1 3\n000","0"]],
    approach: ["대각선에만 닿아 있는 땅은 같은 섬인가요?",["같다","다르다"],1,"상하좌우로 이어진 칸만 같은 섬입니다."],
    decision: ["새 땅에서 BFS를 시작했다면 섬 수는 언제 늘릴까요?",["BFS를 처음 시작할 때","땅 한 칸을 꺼낼 때마다"],0,"한 번의 BFS가 연결된 섬 전체를 방문합니다."],
    hints: ["미방문 땅에서만 탐색을 시작하세요.","큐에 넣는 순간 방문 표시하세요.","시작 횟수가 섬 개수입니다."],
    pseudo: `
모든 칸을 차례로 본다
미방문 땅에서 섬 수를 늘린다
큐로 붙어 있는 땅을 모두 방문한다
섬 수를 출력한다
`,
    keys: ["탐색 시작을 한 번 센다","상하좌우","방문 표시"],
    python: `
from collections import deque
r, c = map(int, input().split())
grid = [input().strip() for _ in range(r)]
dirs = [(-1, 0), (1, 0), (0, -1), (0, 1)]
seen = set()
count = 0
for i in range(r):
    for j in range(c):
        if grid[i][j] == '0' or (i, j) in seen:
            continue
        count += 1
        q = deque([(i, j)])
        seen.add((i, j))
        while q:
            y, x = q.popleft()
            for dy, dx in dirs:
                a, b = y + dy, x + dx
                if 0 <= a < r and 0 <= b < c and grid[a][b] == '1' and (a, b) not in seen:
                    seen.add((a, b))
                    q.append((a, b))
print(count)
`,
    java: `
import java.util.*;
public class Main {
    static int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int r = s.nextInt(), c = s.nextInt();
        String[] grid = new String[r];
        for (int i = 0; i < r; i++) grid[i] = s.next();
        boolean[][] seen = new boolean[r][c];
        int count = 0;
        ArrayDeque<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) {
            if (grid[i].charAt(j) == '0' || seen[i][j]) continue;
            count++;
            seen[i][j] = true;
            q.add(i*c+j);
            while (!q.isEmpty()) {
                int p = q.poll();
                for (int d = 0; d < 4; d++) {
                    int y = p/c + dr[d], x = p%c + dc[d];
                    if (0 <= y && y < r && 0 <= x && x < c && !seen[y][x] && grid[y].charAt(x) == '1') {
                        seen[y][x] = true;
                        q.add(y*c+x);
                    }
                }
            }
        }
        System.out.println(count);
    }
}
`,
    trace: function(tokens,record){
 const {rows,cols,grid}=gridInput(tokens), parts=matrix(rows,cols,0); let count=0;
 function show(y,x,msg,marker){const v=grid.map((row,r)=>row.map((cell,c)=>cell==='0'?'물':parts[r][c]||'땅'));
 record(msg,{'찾은 섬':count,'현재 행':y+1,'현재 열':x+1},board(v,grid.map((row,r)=>row.map((cell,c)=>r===y&&c===x?active:cell==='0'?blocked:parts[r][c]?visited:undefined))),marker);}
 show(-1,-1,'아직 방문한 땅이 없습니다.','seen =');
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  if(grid[r][c]!=='1'||parts[r][c])continue;
  count++; parts[r][c]=count; const q=[[r,c]];
  for(let h=0;h<q.length;h++){
   const [y,x]=q[h];show(y,x,count+'번 섬에 속한 땅을 방문합니다.','q.popleft');
   for(const [a,b] of neighbors(y,x,rows,cols))if(grid[a][b]==='1'&&!parts[a][b]){parts[a][b]=count;q.push([a,b]);}
  }
 }
 show(-1,-1,'새 탐색을 시작한 횟수를 셉니다.','print(');return count;
}
  }),
  defineLesson({
    id: "fire-maze",
    title: "불 난 미로",
    stage: "graph",
    tags: ["다중 시작점 BFS","격자"],
    time: "O(RC)",
    space: "O(RC)",
    level: "도전",
    statement: "미로에서 사람은 매 분 인접한 한 칸으로 움직이고 불은 인접한 빈 칸으로 퍼집니다. 사람은 불과 같은 시각 또는 그 이후에 도착하는 칸에 들어갈 수 없습니다. 가장자리에서 밖으로 한 걸음 나가면 탈출입니다.",
    input: "첫 줄에 R C (1~6), 다음 R줄에 길이 C의 지도. #은 벽, .은 빈 칸, F는 초기 불, J는 사람입니다. J는 한 칸이며 F는 여러 칸일 수 있습니다.",
    output: "최소 탈출 시간을 출력합니다. 탈출할 수 없으면 IMPOSSIBLE을 출력합니다.",
    ex: [["4 4\n####\n#JF#\n#..#\n#..#","3"],["3 3\n###\n#J#\n#F#","IMPOSSIBLE"],["1 2\nJF","1"]],
    approach: ["사람보다 먼저 계산하면 안전한 정보는?",["불이 각 칸에 처음 도착하는 시간","출구의 개수"],0,"불 도착 시간이 있으면 각 이동이 안전한지 비교할 수 있습니다."],
    decision: ["사람과 불이 같은 분에 한 칸에 도착하면?",["들어가지 못한다","들어갈 수 있다"],0,"불이 오는 시간보다 먼저 도착해야 합니다."],
    hints: ["모든 F를 동시에 큐에 넣으세요.","사람의 다음 시간이 불의 시간보다 작아야 합니다.","가장자리에서 밖으로 나가는 데 1분을 더하세요."],
    pseudo: `
불을 여러 출발점으로 BFS해 각 칸의 불 도착 시간을 적는다
사람을 시작점부터 BFS한다
다음 칸에 불보다 먼저 도착할 때만 큐에 넣는다
가장자리에서 밖으로 나가는 최단 시간을 출력한다
`,
    keys: ["다중 시작점","도착 시간이 같으면 실패","밖으로 나가는 한 걸음"],
    python: `
from collections import deque
r, c = map(int, input().split())
grid = [input().strip() for _ in range(r)]
dirs = [(-1, 0), (1, 0), (0, -1), (0, 1)]
fire = [[1000] * c for _ in range(r)]
q = deque()
for i in range(r):
    for j in range(c):
        if grid[i][j] == 'F':
            fire[i][j] = 0
            q.append((i,j))
        if grid[i][j] == 'J':
            start = (i,j)
while q:
    y,x = q.popleft()
    for dy,dx in dirs:
        a,b = y+dy,x+dx
        if 0 <= a < r and 0 <= b < c and grid[a][b] != '#' and fire[a][b] == 1000:
            fire[a][b] = fire[y][x] + 1
            q.append((a,b))
q.append((*start,0))
seen = {start}
result = 'IMPOSSIBLE'
while q:
    y,x,t = q.popleft()
    if y == 0 or x == 0 or y == r-1 or x == c-1:
        result = t + 1
        break
    for dy,dx in dirs:
        a,b = y+dy,x+dx
        if grid[a][b] != '#' and (a,b) not in seen and t+1 < fire[a][b]:
            seen.add((a,b))
            q.append((a,b,t+1))
print(result)
`,
    java: `
import java.util.*;
public class Main {
    static int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int r = s.nextInt(), c = s.nextInt();
        String[] grid = new String[r];
        for (int i = 0; i < r; i++) grid[i] = s.next();
        int[][] fire = new int[r][c];
        ArrayDeque<Integer> q = new ArrayDeque<>();
        int start = 0;
        for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) {
            char ch = grid[i].charAt(j);
            fire[i][j] = ch == 'F' ? 0 : 1000;
            if (ch == 'F') q.add(i*c+j);
            if (ch == 'J') start = i*c+j;
        }
        while (!q.isEmpty()) {
            int p = q.poll();
            for (int i = 0; i < 4; i++) {
                int y = p/c+dr[i], x = p%c+dc[i];
                if (y < 0 || y >= r || x < 0 || x >= c || grid[y].charAt(x) == '#' || fire[y][x] != 1000) continue;
                fire[y][x] = fire[p/c][p%c]+1;
                q.add(y*c+x);
            }
        }
        int[] dist = new int[r*c];
        Arrays.fill(dist, -1);
        dist[start] = 0;
        q.add(start);
        while (!q.isEmpty()) {
            int p = q.poll(), y = p/c, x = p%c;
            if (y == 0 || y == r-1 || x == 0 || x == c-1) {
                System.out.println(dist[p]+1);
                return;
            }
            int next = dist[p]+1;
            for (int i = 0; i < 4; i++) {
                int a = y+dr[i], b = x+dc[i], key = a*c+b;
                if (grid[a].charAt(b) == '#' || dist[key] >= 0 || next >= fire[a][b]) continue;
                dist[key] = next;
                q.add(key);
            }
        }
        System.out.println("IMPOSSIBLE");
    }
}
`,
    trace: function(tokens,record){
 const {rows,cols,grid}=gridInput(tokens),fire=matrix(rows,cols,Infinity),person=matrix(rows,cols,-1);
 const q=[];let start;
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){if(grid[y][x]==='F'){fire[y][x]=0;q.push([y,x]);}if(grid[y][x]==='J')start=[y,x];}
 function show(y,x,t,msg,marker){const cells=grid.map((row,i)=>row.map((cell,j)=>cell==='#'?'벽':person[i][j]>=0?'J '+person[i][j]:fire[i][j]<Infinity?'F '+fire[i][j]:'·'));
  record(msg,{'시간':t,'현재 행':y+1,'현재 열':x+1},board(cells,grid.map((row,i)=>row.map((cell,j)=>i===y&&j===x?active:cell==='#'?blocked:person[i][j]>=0?visited:fire[i][j]<Infinity?accent:undefined))),marker);}
 show(-1,-1,0,'모든 불의 시작 시간을 0으로 둡니다.','fire =');
 for(let h=0;h<q.length;h++){const [y,x]=q[h],t=fire[y][x];for(const [a,b] of neighbors(y,x,rows,cols))if(grid[a][b]!=='#'&&fire[a][b]===Infinity){fire[a][b]=t+1;q.push([a,b]);}
  show(y,x,t,'이 칸의 불이 빈 이웃 칸으로 1분 뒤 퍼집니다.','fire[a][b] =');}
 q.splice(0,q.length,start);person[start[0]][start[1]]=0;
 for(let h=0;h<q.length;h++){const [y,x]=q[h],t=person[y][x];show(y,x,t,'사람은 불보다 먼저 도착할 수 있는 이웃을 찾습니다.','y,x,t =');
 if(!y||!x||y===rows-1||x===cols-1)return t+1;
 for(const [a,b] of neighbors(y,x,rows,cols))if(grid[a][b]!=='#'&&person[a][b]<0&&t+1<fire[a][b]){person[a][b]=t+1;q.push([a,b]);}}
 return 'IMPOSSIBLE';
}
  }),
  defineLesson({
    id: "button-bfs",
    title: "버튼 BFS",
    stage: "graph",
    tags: ["상태 공간","최단 거리"],
    time: "O(M)",
    space: "O(M)",
    level: "보통",
    statement: "숫자 화면에서 −1, +1, ×2 버튼을 누를 수 있습니다. 0부터 M까지의 숫자만 화면에 둘 수 있을 때 S에서 T까지 최소 몇 번 눌러야 하나요?",
    input: "첫 줄에 M S T가 주어집니다. (1 ≤ M ≤ 30, 0 ≤ S,T ≤ M)",
    output: "최소 버튼 횟수를 출력합니다.",
    ex: [["20 5 17","4"],["10 0 0","0"],["5 0 3","3"]],
    approach: ["큐에 들어가는 하나의 상태는 무엇인가요?",["현재 화면의 숫자","버튼 하나의 이름"],0,"숫자가 정점이고 버튼으로 도달할 수 있는 수가 이웃입니다."],
    decision: ["숫자를 처음 큐에 넣었을 때 무엇을 기록하나요?",["버튼 수의 최솟값","최대로 버튼을 누른 횟수"],0,"BFS는 한 번, 두 번, 세 번 순서로 상태를 방문합니다."],
    hints: ["시작 거리 0부터 큐에 넣으세요.","세 가지 버튼 결과를 후보로 만드세요.","범위 바깥과 방문한 수는 빼세요."],
    pseudo: `
S의 거리를 0으로 표시해 큐에 넣는다
이웃 세 수에 현재 거리 + 1을 기록한다
처음 발견한 이웃만 큐에 넣는다
T의 거리를 출력한다
`,
    keys: ["BFS는 거리 순","숫자 범위 검사","처음 방문만 기록"],
    python: `
from collections import deque
m, start, target = map(int, input().split())
dist = [-1] * (m + 1)
dist[start] = 0
q = deque([start])
while q:
    u = q.popleft()
    if u == target:
        break
    for v in (u - 1, u + 1, u * 2):
        if 0 <= v <= m and dist[v] == -1:
            dist[v] = dist[u] + 1
            q.append(v)
print(dist[target])
`,
    java: `
import java.util.*;
public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int m = s.nextInt(), start = s.nextInt(), target = s.nextInt();
        int[] dist = new int[m + 1];
        Arrays.fill(dist, -1);
        dist[start] = 0;
        ArrayDeque<Integer> q = new ArrayDeque<>();
        q.add(start);
        while (!q.isEmpty()) {
            int u = q.poll();
            if (u == target) break;
            int[] next = {u-1, u+1, u*2};
            for (int v : next) if (v >= 0 && v <= m && dist[v] == -1) {
                dist[v] = dist[u]+1;
                q.add(v);
            }
        }
        System.out.println(dist[target]);
    }
}
`,
    trace: function(tokens,record){
 const [m,s,t]=tokens.map(Number),dist=Array(m+1).fill(-1),q=[s];dist[s]=0;
 function show(u,msg,marker){const rows=[];for(let x=0;x<=m;x+=7)rows.push(dist.slice(x,x+7).map((d,i)=>(x+i)+': '+(d<0?'·':d)));
 record(msg,{'화면':u,'버튼 횟수':dist[u],'발견한 숫자':dist.filter(d=>d>=0).length},board(rows,rows.map((row,r)=>row.map((_,i)=>r*7+i===u?active:r*7+i===t?accent:undefined))),marker);}
 show(s,'출발 숫자를 큐에 넣습니다.','dist[start]');
 for(let i=0;i<q.length;i++){const u=q[i];show(u,u+'에서 가능한 버튼을 확인합니다.','q.popleft');if(u===t)return dist[t];
 for(const v of [u-1,u+1,u*2])if(v>=0&&v<=m&&dist[v]===-1){dist[v]=dist[u]+1;q.push(v);}}
 return dist[t];
}
  }),
  defineLesson({
    id: "org-depth",
    title: "조직도 깊이",
    stage: "graph",
    tags: ["트리","깊이 탐색"],
    time: "O(N)",
    space: "O(N)",
    level: "보통",
    statement: "사장 1번의 깊이는 0입니다. 각 직원의 상사가 주어질 때 모든 직원 중 가장 깊은 깊이를 구하세요.",
    input: "첫 줄 N (1~10). N이 2 이상이면 둘째 줄에 2번부터 N번 직원의 직속 상사 번호 N−1개가 주어집니다. 하나의 트리가 주어집니다.",
    output: "가장 큰 깊이를 출력합니다.",
    ex: [["6\n1 1 2 4 3","3"],["4\n3 4 1","3"],["1","0"]],
    approach: ["자식의 깊이는 부모와 어떻게 다른가요?",["그대로다","부모 깊이에 1을 더한다"],1,"간선 하나를 따라 내려갈 때 깊이가 1 늘어납니다."],
    decision: ["상사의 번호가 직원보다 크면 어떻게 할까요?",["번호 대신 부모·자식 관계를 따라간다","큰 번호가 먼저 나오도록 직원 번호만 정렬한다"],0,"깊이는 번호가 아니라 루트에서 지나온 간선 수입니다."],
    hints: ["부모별 자식 목록을 만드세요.","1번에서 깊이 0으로 시작하세요.","방문한 깊이의 최댓값을 저장하세요."],
    pseudo: `
상사마다 직속 부하 목록을 만든다
루트에서 깊이 0으로 탐색한다
다음 직원은 현재 깊이 + 1로 방문한다
가장 큰 깊이를 출력한다
`,
    keys: ["루트 깊이 0","간선마다 +1","현재 최대 갱신"],
    python: `
n = int(input())
children = [[] for _ in range(n)]
if n > 1:
    for child, boss in enumerate(map(int, input().split()), 1):
        children[boss - 1].append(child)
stack = [(0, 0)]
best = 0
while stack:
    u, depth = stack.pop()
    best = max(best, depth)
    for child in children[u]:
        stack.append((child, depth + 1))
print(best)
`,
    java: `
import java.util.*;
public class Main {
    static int deepest(int node, int depth, int[] head, int[] next) {
        int best = depth;
        for (int c = head[node]; c >= 0; c = next[c])
            best = Math.max(best, deepest(c, depth+1, head, next));
        return best;
    }
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        int[] head = new int[n], next = new int[n];
        Arrays.fill(head, -1);
        for (int child = 1; child < n; child++) {
            int boss = s.nextInt() - 1;
            next[child] = head[boss];
            head[boss] = child;
        }
        System.out.println(deepest(0, 0, head, next));
    }
}
`,
    trace: function(tokens,record){
 const n=+tokens[0],children=Array.from({length:n},()=>[]),edges=[],depths=Array(n).fill('-');
 for(let c=1;c<n;c++){const p=+tokens[c]-1;children[p].push(c);edges.push([p,c]);}
 function show(u,d,msg,marker){record(msg,{'직원':u+1,'깊이':d,'최대 깊이':best},graphItems(depths.map((v,i)=>(i+1)+': '+v),edges,u,true),marker);}
 const stack=[[0,0]];let best=0;
 show(0,0,'사장의 깊이를 0으로 시작합니다.','stack =');
 while(stack.length){const [u,d]=stack.pop();depths[u]=d;best=Math.max(best,d);show(u,d,(u+1)+'번 직원의 깊이는 '+d+'입니다.','best = max');for(const c of children[u])stack.push([c,d+1]);}
 return best;
}
  }),
  defineLesson({
    id: "wall-break",
    title: "벽 부수기",
    stage: "graph",
    tags: ["상태 BFS","최단 경로"],
    time: "O(RC)",
    space: "O(RC)",
    level: "도전",
    statement: "왼쪽 위에서 오른쪽 아래까지 상하좌우로 이동합니다. 가는 동안 벽을 최대 한 번 부술 수 있을 때 최소 이동 횟수를 구하세요.",
    input: "첫 줄 R C (1~6), 다음 R줄에 C글자. 0은 빈 칸, 1은 벽입니다. 출발과 도착은 빈 칸입니다.",
    output: "이동 횟수를 출력합니다. 도달할 수 없으면 -1을 출력합니다.",
    ex: [["3 3\n010\n110\n100","4"],["3 3\n011\n111\n110","-1"],["1 1\n0","0"]],
    approach: ["같은 칸에 도착한 두 경로는 항상 같은 상태인가요?",["항상 같다","벽을 부쉈는지에 따라 다르다"],1,"벽을 부술 기회가 남아 있는지가 다음 이동에 영향을 줍니다."],
    decision: ["부수고 도착한 칸을 나중에 기회 1번이 남은 채 방문할 수 있나요?",["가능하다","이미 방문했으므로 불가능하다"],0,"도착 좌표는 같아도 방문 표의 층이 서로 다릅니다."],
    hints: ["방문 표를 두 층으로 나누세요.","벽을 지나면 사용한 상태로 바꾸세요.","BFS에서 도착점을 처음 꺼낸 거리를 쓰세요."],
    pseudo: `
출발 상태를 좌표와 벽 사용 여부 0으로 큐에 넣는다
이웃이 벽이면 벽 사용 여부를 1로 바꾼다
같은 좌표도 사용 여부마다 방문 표시한다
도착 상태의 가장 짧은 거리를 출력한다
`,
    keys: ["상태는 행·열·벽 사용","벽은 한 번만","첫 도착이 최단"],
    python: `
from collections import deque
r, c = map(int, input().split())
grid = [input().strip() for _ in range(r)]
dirs = [(-1, 0), (1, 0), (0, -1), (0, 1)]
q = deque([(0,0,0,0)])
seen = {(0,0,0)}
answer = -1
while q:
    y,x,used,t = q.popleft()
    if y == r-1 and x == c-1:
        answer = t
        break
    for dy,dx in dirs:
        a,b = y+dy,x+dx
        if not (0 <= a < r and 0 <= b < c):
            continue
        next_used = used + int(grid[a][b])
        state = (a,b,next_used)
        if next_used <= 1 and state not in seen:
            seen.add(state)
            q.append((*state,t+1))
print(answer)
`,
    java: `
import java.util.*;
public class Main {
    static int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int r = s.nextInt(), c = s.nextInt();
        String[] grid = new String[r];
        for (int i = 0; i < r; i++) grid[i] = s.next();
        int[][] dist = new int[2][r*c];
        Arrays.fill(dist[0], -1);
        Arrays.fill(dist[1], -1);
        dist[0][0] = 0;
        ArrayDeque<Integer> q = new ArrayDeque<>();
        q.add(0);
        while (!q.isEmpty()) {
            int key = q.poll(), used = key%2, pos = key/2;
            if (pos == r*c-1) {
                System.out.println(dist[used][pos]);
                return;
            }
            for (int i = 0; i < 4; i++) {
                int a = pos/c+dr[i], b = pos%c+dc[i];
                if (a < 0 || a >= r || b < 0 || b >= c) continue;
                int after = used + (grid[a].charAt(b)-'0'), p = a*c+b;
                if (after > 1 || dist[after][p] >= 0) continue;
                dist[after][p] = dist[used][pos]+1;
                q.add(2*p+after);
            }
        }
        System.out.println(-1);
    }
}
`,
    trace: function(tokens,record){
 const {rows,cols,grid}=gridInput(tokens),dist=[matrix(rows,cols,-1),matrix(rows,cols,-1)],q=[[0,0,0]];dist[0][0][0]=0;
 function show(y,x,used,msg,marker){const values=grid.map((row,r)=>row.map((cell,c)=>dist[used][r][c]>=0?dist[used][r][c]:cell==='1'?'벽':'·'));
 record(msg,{'벽 사용':used,'거리':dist[used][y][x],'큐에 들어간 상태':q.length},board(values,grid.map((row,r)=>row.map((cell,c)=>r===y&&c===x?active:cell==='1'?blocked:undefined))),marker);}
 show(0,0,0,'벽을 부수지 않은 상태에서 시작합니다.','q =');
 for(let h=0;h<q.length;h++){const [y,x,used]=q[h];const t=dist[used][y][x];show(y,x,used,'현재 칸의 벽 사용 상태에서 가능한 이동을 확인합니다.','q.popleft');if(y===rows-1&&x===cols-1)return t;
 for(const [a,b] of neighbors(y,x,rows,cols)){const after=used+Number(grid[a][b]);if(after<=1&&dist[after][a][b]<0){dist[after][a][b]=t+1;q.push([a,b,after]);}}}
 return -1;
}
  })
];
