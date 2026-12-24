import { defineLesson, board, graphItems, matrix, gridInput, active, blocked, visited, accent } from './lesson.js';

export default [
  defineLesson({
    id: "queens",
    title: "N퀸",
    stage: "search",
    tags: ["백트래킹","체스판"],
    time: "O(N!)",
    space: "O(N)",
    level: "도전",
    statement: "N×N 체스판에 퀸 N개를 놓되 서로 공격하지 않게 배치하는 방법의 수를 구하세요. 퀸은 같은 행, 열, 대각선을 공격합니다.",
    input: "첫 줄에 N이 주어집니다. (1 ≤ N ≤ 5)",
    output: "가능한 배치 수를 한 줄에 출력합니다.",
    ex: [["4","2"],["3","0"],["1","1"]],
    approach: ["한 행에 퀸을 하나 놓았다면 다음에 옮길 곳은?",["같은 행","다음 행","다음 대각선"],1,"한 행에는 하나만 놓을 수 있으므로 다음 행으로 넘어갑니다."],
    hand: "두 번째 행에서 퀸을 놓을 수 있는 첫 칸을 골라 보세요.",
    decision: ["열은 다르지만 행 차이와 열 차이가 같다면 놓을 수 있나요?",["놓을 수 있다","대각선이 겹쳐 놓을 수 없다"],1,"두 위치 사이의 행 차이와 열 차이가 같으면 같은 대각선입니다."],
    hints: ["한 행씩 진행하세요.","이미 놓은 퀸과 열·대각선이 겹치는지 확인하세요.","재귀에서 돌아오면 방금 놓은 퀸을 제거하세요."],
    pseudo: `
빈 체스판에서 0행부터 시작한다
행마다 놓을 수 있는 열을 모두 시험한다
N행에 도달하면 정답을 하나 늘린다
되돌아올 때 현재 행의 퀸을 지운다
`,
    keys: ["같은 열 금지","같은 대각선 금지","재귀가 끝나면 배치를 되돌린다"],
    python: `
n = int(input())
cols = [-1] * n

def count(row):
    if row == n:
        return 1
    total = 0
    for col in range(n):
        if any(cols[r] == col or abs(cols[r] - col) == row - r for r in range(row)):
            continue
        cols[row] = col
        total += count(row + 1)
        cols[row] = -1
    return total

print(count(0))
`,
    java: `
import java.util.*;
public class Main {
    static int count(int row, int[] cols) {
        if (row == cols.length) return 1;
        int total = 0;
        for (int col = 0; col < cols.length; col++) {
            boolean ok = true;
            for (int r = 0; r < row; r++) {
                if (cols[r] == col || Math.abs(cols[r] - col) == row - r) ok = false;
            }
            if (!ok) continue;
            cols[row] = col;
            total += count(row + 1, cols);
        }
        return total;
    }
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        System.out.println(count(0, new int[n]));
    }
}
`,
    trace(tokens, record) {
      const n = Number(tokens[0]), queens = [];
      let answers = 0, askedPlacement = false;
      const canPlace = (row, col) => queens.every((placed, r) => placed !== col && Math.abs(placed - col) !== row - r);
      function show(message, marker, pick) {
        const cells = matrix(n, n, '·');
        const colors = cells.map((row, r) => row.map((_, c) => (r + c) % 2 ? '#72889e' : '#e2ecf7'));
        queens.forEach((c, r) => { cells[r][c] = 'Q'; colors[r][c] = accent; });
        record(message, {'놓은 열':queens.map(c => c + 1), '완성한 배치':answers}, board(cells, colors), marker, pick);
      }
      function dfs(row) {
        if (row === n) { answers++; show('N개를 모두 놓았습니다. 배치 한 가지를 셉니다.', 'return 1'); return; }
        for (let col = 0; col < n; col++) {
          if (!canPlace(row, col)) continue;
          let pick;
          if (row === 1 && !askedPlacement) {
            askedPlacement = true;
            const ids = Array.from({length:n}, (_, c) => 'cell-1-' + c);
            const allowed = new Set(ids.filter((_, c) => canPlace(row, c)));
            pick = {
              ask:'두 번째 행을 왼쪽부터 살펴보세요. 퀸을 놓을 수 있는 첫 칸은 어디인가요?',
              ids, ans:ids[col], focusScene:true,
              extra:ids.map(id => id + ':label'), map:id => id.replace(/:label$/, ''),
              names:Object.fromEntries(ids.map((id, i) => [id, '2행 ' + (i + 1) + '열'])),
              why:'같은 열과 대각선을 건너뛰면 ' + (col + 1) + '열이 첫 번째로 가능한 칸이에요.',
              miss:id => allowed.has(id) ? '그 칸도 가능하지만 더 왼쪽에 가능한 칸이 있어요.' : '먼저 놓인 퀸과 같은 열 또는 대각선이에요.',
            };
          }
          queens.push(col);
          show((row + 1) + '행 ' + (col + 1) + '열에 퀸을 놓습니다.', 'cols[row] = col', pick);
          dfs(row + 1);
          queens.pop();
          show((row + 1) + '행의 퀸을 지우고 다른 열을 시험합니다.', 'cols[row] = -1');
        }
      }
      show('빈 체스판의 첫 행부터 시작합니다.', 'cols =');
      dfs(0);
      return answers;
    }
  }),
  defineLesson({
    id: "folder-size",
    title: "폴더 크기",
    stage: "search",
    tags: ["재귀","트리"],
    time: "O(N)",
    space: "O(N)",
    level: "보통",
    statement: "1번이 최상위 폴더입니다. 각 폴더에 들어 있는 파일의 크기 합과 하위 폴더 관계가 주어질 때 1번 폴더 전체의 크기를 구하세요.",
    input: "첫 줄 N, 다음 줄에 각 폴더의 파일 크기 합 N개가 주어집니다. 다음 N−1줄은 부모 번호와 자식 번호입니다. (1 ≤ N ≤ 10, 파일 크기 합 0~100)",
    output: "1번 폴더의 전체 크기를 출력합니다.",
    ex: [["5\n2 4 6 3 5\n1 2\n1 3\n2 4\n2 5","20"],["1\n17","17"]],
    approach: ["부모 폴더의 전체 크기를 알려면?",["자식 폴더 전체 크기를 구한다","자식의 개수만 센다"],0,"부모의 파일 크기에 각 자식 폴더의 전체 크기를 더합니다."],
    decision: ["하위 폴더가 없는 경우 무엇을 돌려줄까요?",["0","자기 폴더의 파일 크기 합"],1,"아래에서 더할 항목이 없어 자기 크기가 전체 크기입니다."],
    hints: ["부모마다 자식 목록을 만드세요.","자식 폴더의 함수가 먼저 끝납니다.","돌아온 크기를 부모에 누적하세요."],
    pseudo: `
부모 번호마다 자식 목록을 만든다
함수 size(u)는 u의 파일 크기를 가져온다
자식마다 size(child)의 값을 더한다
size(1)을 출력한다
`,
    keys: ["파일 크기 합으로 시작","자식들의 반환값을 더한다","루트에서 한 번 시작한다"],
    python: `
n = int(input())
sizes = list(map(int, input().split()))
children = [[] for _ in range(n)]
for _ in range(n - 1):
    p, c = map(int, input().split())
    children[p - 1].append(c - 1)

def size(node):
    total = sizes[node]
    for child in children[node]:
        total += size(child)
    return total

print(size(0))
`,
    java: `
import java.util.*;
public class Main {
    static int size(int node, int[] bytes, int[] head, int[] next) {
        int total = bytes[node];
        for (int child = head[node]; child != -1; child = next[child])
            total += size(child, bytes, head, next);
        return total;
    }
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        int[] bytes = new int[n];
        for (int i = 0; i < n; i++) bytes[i] = s.nextInt();
        int[] head = new int[n], next = new int[n];
        Arrays.fill(head, -1);
        for (int i = 1; i < n; i++) {
            int p = s.nextInt() - 1, c = s.nextInt() - 1;
            next[c] = head[p];
            head[p] = c;
        }
        System.out.println(size(0, bytes, head, next));
    }
}
`,
    trace: function(tokens,record){
 const n=+tokens[0], sizes=tokens.slice(1,n+1).map(Number), edges=[];
 const children=Array.from({length:n},()=>[]);
 for(let i=n+1;i<tokens.length;i+=2){const p=+tokens[i]-1,c=+tokens[i+1]-1;children[p].push(c);edges.push([p,c]);}
 const totals=Array(n).fill('-');
 function show(node,msg,marker){record(msg,{'폴더':node+1,'전체 크기':totals},graphItems(sizes.map((s,i)=>(i+1)+': '+(totals[i]==='-'?s:totals[i])),edges,node,true),marker);}
 function size(node){let total=sizes[node];show(node,(node+1)+'번 폴더를 엽니다.','total = sizes');
   for(const child of children[node]){total+=size(child);totals[node]=total;show(node,(child+1)+'번의 크기를 '+(node+1)+'번에 더합니다.','total +=');}
   totals[node]=total;show(node,(node+1)+'번의 전체 크기는 '+total+'입니다.','return total');return total;}
 show(0,'1번이 최상위 폴더입니다.','children =');return size(0);
}
  }),
  defineLesson({
    id: "grid-paths",
    title: "격자 경로",
    stage: "dp",
    tags: ["동적 계획법","격자"],
    time: "O(RC)",
    space: "O(RC)",
    level: "보통",
    statement: "격자의 왼쪽 위에서 오른쪽 아래까지 오른쪽 또는 아래로만 이동합니다. 막힌 칸을 피해 도착하는 경로 수를 구하세요.",
    input: "첫 줄에 행 R, 열 C (1~7). 다음 R줄에 C글자의 격자가 주어집니다. .은 빈 칸, #은 벽입니다. 출발과 도착은 빈 칸입니다.",
    output: "경로의 수를 출력합니다.",
    ex: [["3 4\n....\n.#..\n....","4"],["2 2\n.#\n#.","0"],["1 1\n.","1"]],
    approach: ["이동 규칙상 현재 칸 바로 전에 올 수 있는 칸은?",["위와 왼쪽","아래와 오른쪽"],0,"아래 또는 오른쪽으로 움직이므로 현재 칸에 들어올 수 있는 것은 위와 왼쪽입니다."],
    decision: ["벽에 닿는 경로는 표에 얼마로 기록할까요?",["0","1"],0,"벽은 들어갈 수 없는 칸입니다."],
    hints: ["출발 칸에 1을 놓으세요.","벽은 0을 유지하세요.","빈 칸에는 위와 왼쪽을 더하세요."],
    pseudo: `
출발 칸의 경로 수를 1로 둔다
왼쪽 위부터 각 빈 칸을 방문한다
위와 왼쪽에 기록된 경로 수를 더한다
오른쪽 아래 값을 출력한다
`,
    keys: ["출발 1","벽 0","위와 왼쪽의 합"],
    python: `
r, c = map(int, input().split())
grid = [input().strip() for _ in range(r)]
dp = [[0] * c for _ in range(r)]
dp[0][0] = 1
for i in range(r):
    for j in range(c):
        if grid[i][j] == '#' or (i == 0 and j == 0):
            continue
        dp[i][j] = (dp[i-1][j] if i else 0) + (dp[i][j-1] if j else 0)
print(dp[-1][-1])
`,
    java: `
import java.util.*;
public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int r = s.nextInt(), c = s.nextInt();
        int[][] dp = new int[r][c];
        dp[0][0] = 1;
        for (int i = 0; i < r; i++) {
            String row = s.next();
            for (int j = 0; j < c; j++) {
                if (row.charAt(j) == '#' || (i == 0 && j == 0)) continue;
                dp[i][j] = (i > 0 ? dp[i-1][j] : 0) + (j > 0 ? dp[i][j-1] : 0);
            }
        }
        System.out.println(dp[r-1][c-1]);
    }
}
`,
    trace: function(tokens,record){
 const {rows,cols,grid}=gridInput(tokens),dp=matrix(rows,cols,0);
 const show=(r,c,msg,marker)=>{const cells=grid.map((row,i)=>row.map((v,j)=>v==='#'?'벽':dp[i][j]));
 const colors=grid.map((row,i)=>row.map((v,j)=>i===r&&j===c?active:v==='#'?blocked:dp[i][j]?visited:undefined));
 record(msg,{'행':r+1,'열':c+1,'경로 수':dp[r][c]},board(cells,colors),marker);};
 dp[0][0]=1;show(0,0,'출발 칸으로 오는 경로는 한 가지입니다.','dp[0][0]');
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
   if((!r&&!c)||grid[r][c]==='#')continue;
   const up=r?dp[r-1][c]:0,left=c?dp[r][c-1]:0;dp[r][c]=up+left;
   show(r,c,'위 '+up+'와 왼쪽 '+left+'를 더합니다.','dp[i][j] =');
 }
 show(rows-1,cols-1,'오른쪽 아래에 적힌 경로 수를 확인합니다.','print(');return dp[rows-1][cols-1];
}
  }),
  defineLesson({
    id: "snack-bag",
    title: "간식 가방",
    stage: "dp",
    tags: ["0/1 배낭","동적 계획법"],
    time: "O(NW)",
    space: "O(W)",
    level: "보통",
    statement: "무게와 만족도가 서로 다른 간식이 N개 있습니다. 가방의 한도를 넘기지 않고 각 간식을 최대 한 번 골라 만족도 합을 최대화하세요.",
    input: "첫 줄에 N W가 주어집니다. (1 ≤ N ≤ 8, 1 ≤ W ≤ 15) 다음 N줄에 무게(1~15)와 만족도(1~30)가 주어집니다.",
    output: "가능한 최대 만족도를 출력합니다.",
    ex: [["3 5\n2 4\n3 5\n4 8","9"],["2 3\n4 10\n2 7","7"],["1 5\n2 4","4"]],
    approach: ["이 물건을 이미 넣은 결과를 다시 써도 될까요?",["된다","안 된다"],1,"같은 간식은 한 번만 고를 수 있습니다."],
    decision: ["용량 배열을 무거운 칸부터 갱신하는 이유는?",["같은 간식의 중복 선택을 막기 위해","배열을 정렬하기 위해"],0,"작은 용량에는 아직 이번 간식이 반영되지 않았습니다."],
    hints: ["dp[w]의 뜻은 용량 w 이하에서 가능한 최대 만족도입니다.","무거운 칸부터 가벼운 칸 순서로 갱신하세요.","넣는 경우와 빼는 경우 중 큰 값을 기록하세요."],
    pseudo: `
용량별 만족도 표를 0으로 초기화한다
각 간식마다 용량을 큰 쪽부터 탐색한다
넣었을 때와 넣지 않았을 때를 비교한다
한도 W에 기록된 값을 출력한다
`,
    keys: ["간식은 한 번씩","용량 역순","최댓값만 남긴다"],
    python: `
n, limit = map(int, input().split())
dp = [0] * (limit + 1)
for _ in range(n):
    weight, value = map(int, input().split())
    for capacity in range(limit, weight - 1, -1):
        dp[capacity] = max(dp[capacity], dp[capacity - weight] + value)
print(dp[limit])
`,
    java: `
import java.util.*;
public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), limit = s.nextInt();
        int[] dp = new int[limit + 1];
        for (int i = 0; i < n; i++) {
            int w = s.nextInt(), v = s.nextInt();
            for (int c = limit; c >= w; c--)
                dp[c] = Math.max(dp[c], dp[c - w] + v);
        }
        System.out.println(dp[limit]);
    }
}
`,
    trace: function(tokens,record){
 const n=+tokens[0],w=+tokens[1],dp=Array(w+1).fill(0);
 function show(item,c,msg,marker){const middle=Math.ceil(dp.length/2);
 const rows=[dp.slice(0,middle),dp.slice(middle)].filter(r=>r.length);
 const colors=rows.map((row,r)=>row.map((_,i)=>i+r*middle===c?active:undefined));
 record(msg,{'간식 번호':item,'용량':c,'최대 만족도 표':dp},board(rows,colors),marker);}
 show(0,w,'아직 아무 간식도 고르지 않았습니다.','dp =');
 for(let i=0;i<n;i++){
   const size=+tokens[2+i*2],value=+tokens[3+i*2];
   for(let c=w;c>=size;c--){const skip=dp[c],take=dp[c-size]+value;dp[c]=Math.max(skip,take);
   show(i+1,c,'용량 '+c+': 유지 '+skip+'와 담기 '+take+'를 비교합니다.','max(');}
 }
 show(n,w,'가방의 최대 용량에 해당하는 값을 확인합니다.','print(');return dp[w];
}
  })
];
