import { defineLesson, board, active } from './lesson.js';

function show(record, message, values, line) {
  const row = values.length ? values : ['없음'];
  const rows = Array.from({length:Math.ceil(row.length/7)}, (_,i)=>row.slice(i*7,i*7+7));
  record(message, {'상태':row}, board(rows), line);
}
export default [
  defineLesson({
    id: "course-vanishing-tiles",
    title: "사라지는 발판의 마지막 이동",
    stage: "search",
    tags: ["게임 탐색"],
    time: "O(4ᴷ)",
    space: "O(K)",
    statement: "두 사람이 번갈아 상하좌우의 남아 있는 발판으로 이동합니다. 이동하면 떠난 발판이 사라집니다. 자기 발판이 사라졌거나 이동할 곳이 없으면 집니다. 두 사람은 이길 수 있으면 가장 빨리 이기고, 질 수밖에 없으면 가장 늦게 집니다.",
    input: "첫 줄에 격자 크기 R C(1~3). 다음 R줄에 남은 발판(1)과 빈칸(0)을 붙여 적습니다. 마지막 줄에 두 사람의 시작 행과 열을 차례대로 0부터 적습니다. 시작점에는 모두 발판이 있습니다.",
    output: "게임이 끝날 때까지 이동한 횟수를 출력합니다.",
    ex: [["1 3\n111\n0 0 0 2","2"],["2 2\n11\n11\n0 0 0 0","1"]],
    approach: ["어떤 결과를 우선할까요?",["이길 수 있다면 가장 적은 이동으로 이기기","언제나 가장 많이 이동하기"],0,"이길 수 있는 수를 먼저 찾아요."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["이길 수 있다면 가장 적은 이동으로 이기기","언제나 가장 많이 이동하기"],0,"이길 수 있는 수를 먼저 찾아요."],
    hints: ["발판 집합과 두 사람의 위치로 상태를 나타낸다.","상대가 지는 수는 최소, 모두 상대가 이기는 수라면 최대를 고른다."],
    keys: ["발판 집합과 두 사람의 위치로 상태를 나타낸다.","상대가 지는 수는 최소, 모두 상대가 이기는 수라면 최대를 고른다."],
    pseudo: `
발판 집합과 두 사람의 위치로 상태를 나타낸다.
상대가 지는 수는 최소, 모두 상대가 이기는 수라면 최대를 고른다.
`,
    python: `
r,c=map(int,input().split())
rows=[input() for _ in range(r)]
a,b,d,e=map(int,input().split())
mask=0
for i in range(r*c):
    if rows[i//c][i%c]=="1":
        mask|=1<<i
def solve(mask,p,q):
    if not mask & (1<<p):
        return 0
    win=0
    lose=0
    x,y=divmod(p,c)
    for dx,dy in [(1,0),(-1,0),(0,1),(0,-1)]:
        u,v=x+dx,y+dy
        if 0<=u<r and 0<=v<c and mask & (1<<(u*c+v)):
            turns=1+solve(mask ^ (1<<p),q,u*c+v)
            if turns%2:
                win=min(win,turns) if win else turns
            else:
                lose=max(lose,turns)
    return win or lose
print(solve(mask,a*c+b,d*c+e))
`,
    java: `
import java.util.*;

public class Main {
    static int solve(int mask, int p, int q, int r, int c) {
        if ((mask & (1 << p)) == 0) return 0;
        int win = 0, lose = 0;
        int[] dx = {1, -1, 0, 0}, dy = {0, 0, 1, -1};
        for (int i = 0; i < 4; i++) {
            int x = p / c + dx[i], y = p % c + dy[i];
            if (x >= 0 && x < r && y >= 0 && y < c && (mask & (1 << (x * c + y))) != 0) {
                int turns = 1 + solve(mask ^ (1 << p), q, x * c + y, r, c);
                if (turns % 2 == 1) win = win == 0 ? turns : Math.min(win, turns);
                else lose = Math.max(lose, turns);
            }
        }
        return win == 0 ? lose : win;
    }

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int r = s.nextInt(), c = s.nextInt(), mask = 0;
        for (int i = 0; i < r; i++) {
            String row = s.next();
            for (int j = 0; j < c; j++) if (row.charAt(j) == '1') mask |= 1 << (i * c + j);
        }
        int p = s.nextInt() * c + s.nextInt(), q = s.nextInt() * c + s.nextInt();
        System.out.println(solve(mask, p, q, r, c));
    }
}
`,
    trace: function(tokens,record){
 const [r,c]=tokens.slice(0,2).map(Number),cells=tokens.slice(2,2+r).join('');
 const [a,b,d,e]=tokens.slice(2+r).map(Number);let mask=0;
 for(let i=0;i<cells.length;i++)if(cells[i]==='1')mask|=1<<i;
 function draw(bits,p,q,message){
  const rows=Array.from({length:r},(_,x)=>Array.from({length:c},(_,y)=>{const i=x*c+y;return !(bits&(1<<i))?'·':i===p&&i===q?'둘':i===p?'현재':i===q?'상대':'발판';}));
  record(message,{'현재 칸':p,'상대 칸':q},board(rows,rows.map(row=>row.map(cell=>cell==='현재'||cell==='둘'?active:null))),'def solve');
 }
 function solve(bits,p,q){
  if(!(bits&(1<<p)))return 0;
  let win=0,lose=0;
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const x=Math.floor(p/c)+dx,y=p%c+dy,next=x*c+y;
   if(x<0||x>=r||y<0||y>=c||!(bits&(1<<next)))continue;
   const left=bits^(1<<p);draw(left,q,next,'현재 칸을 떠나 발판을 지우고 차례를 바꿔요.');
   const turns=1+solve(left,q,next);if(turns%2)win=win?Math.min(win,turns):turns;else lose=Math.max(lose,turns);
  }
  return win||lose;
 }
 const p=a*c+b,q=d*c+e;draw(mask,p,q,'두 사람의 시작점과 발판을 확인해요.');
 const answer=solve(mask,p,q);draw(mask,p,q,'시작 상태에서 최선의 이동 횟수를 골랐어요.');return answer;
}
  }),
  defineLesson({
    id: "course-card-rounds",
    title: "짝 카드로 라운드 이어가기",
    stage: "practice",
    tags: ["그리디"],
    time: "O(N)",
    space: "O(N)",
    statement: "1~N이 한 번씩 나오는 카드 덱의 앞 N/3장을 손에 받습니다. 매 라운드 덱의 두 장을 공개하고 각 카드에 동전 하나를 써서 보관할 수 있습니다. 손에서 합이 N+1인 카드 두 장을 내면 다음 라운드에 진입합니다. 마지막 카드까지 썼으면 다음 라운드에 진입하고 즉시 끝납니다.",
    input: "첫 줄에 N과 동전 수 C가 주어집니다. N은 6 또는 12이며 C는 0~N입니다. 둘째 줄에 덱의 카드가 순서대로 주어집니다.",
    output: "진입할 수 있는 마지막 라운드 번호를 출력합니다. 시작은 1라운드입니다.",
    ex: [["6 1\n1 2 6 3 5 4","2"],["6 2\n1 6 2 3 5 4","3"]],
    approach: ["가능한 짝 중 무엇을 먼저 쓸까요?",["동전 지출이 가장 적은 짝","지금 새로 공개된 카드만 포함한 짝"],0,"카드마다 짝이 하나뿐이므로 싼 짝을 쓰면 동전을 남길 수 있어요."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["동전 지출이 가장 적은 짝","지금 새로 공개된 카드만 포함한 짝"],0,"카드마다 짝이 하나뿐이므로 싼 짝을 쓰면 동전을 남길 수 있어요."],
    hints: ["각 짝의 비용은 처음 손에 없었던 카드의 수다.","두 카드가 모두 공개되면 비용이 가장 낮은 짝 하나를 쓴다."],
    keys: ["각 짝의 비용은 처음 손에 없었던 카드의 수다.","두 카드가 모두 공개되면 비용이 가장 낮은 짝 하나를 쓴다."],
    pseudo: `
각 짝의 비용은 처음 손에 없었던 카드의 수다.
두 카드가 모두 공개되면 비용이 가장 낮은 짝 하나를 쓴다.
`,
    python: `
n,coin=map(int,input().split())
deck=list(map(int,input().split()))
position=[0]*(n+1)
for i,card in enumerate(deck):
    position[card]=i
ready=[0]*3
round_no=1
initial=n//3
for i in range(initial):
    if position[n+1-deck[i]]<i:
        ready[0]+=1
for start in range(initial,n,2):
    for i in range(start,start+2):
        other=position[n+1-deck[i]]
        if other<i:
            ready[1+int(other>=initial)]+=1
    cost=next((j for j in range(3) if ready[j]),3)
    if cost==3 or coin<cost:
        break
    coin-=cost
    ready[cost]-=1
    round_no+=1
print(round_no)
`,
    java: `
import java.util.*;

public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), coin = s.nextInt(), initial = n / 3;
        int[] deck = new int[n], positions = new int[n + 1], ready = new int[3];
        for (int i = 0; i < n; i++) {
            deck[i] = s.nextInt();
            positions[deck[i]] = i;
        }
        for (int i = 0; i < initial; i++) if (positions[n + 1 - deck[i]] < i) ready[0]++;
        int round = 1;
        for (int start = initial; start < n; start += 2) {
            for (int i = start; i < start + 2; i++) {
                int other = positions[n + 1 - deck[i]];
                if (other < i) ready[other < initial ? 1 : 2]++;
            }
            int cost = 0;
            while (cost < 3 && ready[cost] == 0) cost++;
            if (cost == 3 || coin < cost) break;
            coin -= cost;
            ready[cost]--;
            round++;
        }
        System.out.println(round);
    }
}
`,
    trace: function(tokens,record){
 const [n,m,...deck]=tokens.map(Number),initial=n/3,ready=[0,0,0],positions=[];
 let coin=m,round=1;deck.forEach((card,i)=>{positions[card]=i;});
 for(let i=0;i<initial;i++)if(positions[n+1-deck[i]]<i)ready[0]++;
 show(record,'처음 받은 카드예요.',deck.slice(0,initial),'deck=');
 for(let start=initial;start<n;start+=2){
  for(let i=start;i<start+2;i++){const other=positions[n+1-deck[i]];if(other<i)ready[other<initial?1:2]++;}
  const cost=ready.findIndex(count=>count>0);
  show(record,round+'라운드: 남은 동전 '+coin+'개',ready.map((count,i)=>i+'개 비용: '+count+'쌍'),'cost=');
  if(cost<0||coin<cost)break;coin-=cost;ready[cost]--;round++;
 }
 return round;
}
  })
];
