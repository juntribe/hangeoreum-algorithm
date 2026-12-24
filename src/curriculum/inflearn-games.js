import { defineLesson, board, active } from './lesson.js';

function show(record, message, values, line) {
  const row = values.length ? values : ['없음'];
  const rows = Array.from({length:Math.ceil(row.length/7)}, (_,i)=>row.slice(i*7,i*7+7));
  record(message, {'상태':row}, board(rows), line);
}
export default [
  defineLesson({
    id: "course-archery",
    title: "양궁 점수 뒤집기",
    stage: "search",
    tags: ["완전탐색"],
    time: "O(2⁴)",
    space: "O(4)",
    statement: "4점부터 0점까지 다섯 과녁에 화살을 쏩니다. 각 과녁에서 상대보다 더 많이 맞히면 그 점수를 얻고, 상대에게 화살이 한 발이라도 있고 내 화살 수가 더 많지 않으면 상대가 그 점수를 얻습니다. 점수 차를 최대로 만들고, 동점이면 낮은 점수 과녁의 화살 수부터 비교해 더 많은 쪽을 고르세요.",
    input: "첫 줄에 화살 수 N(1~12), 다음 줄에 상대가 4점부터 0점에 맞힌 개수 다섯 개가 주어집니다. 상대 개수의 합도 N입니다.",
    output: "이길 수 있으면 과녁별 화살 수 다섯 개를 4점부터 출력합니다. 이길 수 없으면 -1을 출력합니다.",
    ex: [["4\n1 1 1 1 0","2 2 0 0 0"],["1\n1 0 0 0 0","-1"]],
    approach: ["특정 과녁을 이기려면 몇 발을 쏠까요?",["상대보다 1발 더","상대와 같은 수"],0,"상대보다 많아야 내가 점수를 받아요."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["상대보다 1발 더","상대와 같은 수"],0,"상대보다 많아야 내가 점수를 받아요."],
    hints: ["4점에서 1점까지 가져갈 과녁 조합을 비교한다.","남은 화살은 0점에 배치하고 점수 차를 비교한다."],
    keys: ["4점에서 1점까지 가져갈 과녁 조합을 비교한다.","남은 화살은 0점에 배치하고 점수 차를 비교한다."],
    pseudo: `
4점에서 1점까지 가져갈 과녁 조합을 비교한다.
남은 화살은 0점에 배치하고 점수 차를 비교한다.
`,
    python: `
n=int(input())
other=list(map(int,input().split()))
best=0
plan=[]
for mask in range(16):
    mine=[0]*5
    score=0
    for i in range(4):
        if mask & (1<<i):
            mine[i]=other[i]+1
            score+=4-i
        elif other[i]:
            score-=4-i
    mine[4]=n-sum(mine)
    if mine[4]>=0 and score>0 and (score>best or score==best and mine[::-1]>plan[::-1]):
        best=score
        plan=mine
print(" ".join(map(str,plan)) if plan else -1)
`,
    java: `
import java.util.*;

public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), best = 0;
        int[] other = new int[5], plan = new int[5];
        for (int i = 0; i < 5; i++) other[i] = s.nextInt();
        for (int mask = 0; mask < 16; mask++) {
            int[] mine = new int[5];
            int remain = n, score = 0;
            for (int i = 0; i < 4; i++) {
                if ((mask & (1 << i)) != 0) {
                    mine[i] = other[i] + 1;
                    remain -= mine[i];
                    score += 4 - i;
                } else if (other[i] > 0) score -= 4 - i;
            }
            mine[4] = remain;
            boolean low = false;
            for (int i = 4; i >= 0; i--)
                if (mine[i] != plan[i]) {
                    low = mine[i] > plan[i];
                    break;
                }
            if (remain >= 0 && score > 0 && (score > best || score == best && low)) {
                best = score;
                plan = mine;
            }
        }
        if (best == 0) System.out.println(-1);
        else for (int i = 0; i < 5; i++) System.out.print((i == 0 ? "" : " ") + plan[i]);
    }
}
`,
    trace: function(tokens,record){
 const [n,...other]=tokens.map(Number); let best=0,plan=[];
 show(record,'4점부터 0점까지 상대의 화살 수를 확인해요.',other,'other=');
 for(let mask=0;mask<16;mask++){
  const mine=Array(5).fill(0);let score=0;
  for(let i=0;i<4;i++) if(mask&(1<<i)){mine[i]=other[i]+1;score+=4-i;}else if(other[i])score-=4-i;
  mine[4]=n-mine.reduce((sum,x)=>sum+x,0);
  if(mine[4]<0)continue;
  const tieIndex=[4,3,2,1,0].find(i=>mine[i]!==plan[i]);
  if(score>0&&(score>best||score===best&&mine[tieIndex]>plan[tieIndex])){best=score;plan=mine;}
  show(record,'화살 배치의 점수 차는 '+score+'점이에요.',mine,'mine[4]=');
 }
 return plan.length?plan.join(' '):-1;
}
  }),
  defineLesson({
    id: "course-sheep-wolf",
    title: "늑대 숲에서 양 모으기",
    stage: "search",
    tags: ["상태 탐색"],
    time: "O(N·2ᴺ)",
    space: "O(2ᴺ)",
    statement: "뿌리에서 출발해 이미 방문한 노드의 자식 중 하나를 골라 방문합니다. 방문한 동물은 각각 한 번 셉니다. 방문하는 동안 양의 수가 늑대 수보다 항상 많아야 합니다. 모을 수 있는 최대 양 수를 구하세요.",
    input: "첫 줄에 노드 수 N(1~8). 두 번째 줄에 각 노드의 동물(양 S, 늑대 W)이 주어지고, 루트 0은 양입니다. 이어서 N-1줄에 부모와 자식 번호가 주어집니다.",
    output: "최대 양 수를 출력합니다.",
    ex: [["5\nS W S S S\n0 1\n0 2\n1 3\n1 4","4"],["3\nS W S\n0 1\n1 2","1"]],
    approach: ["다음에 어디로 갈 수 있나요?",["이미 방문한 모든 노드의 미방문 자식","마지막으로 방문한 노드의 자식만"],0,"이전에 지나온 갈림길도 후보가 돼요."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["이미 방문한 모든 노드의 미방문 자식","마지막으로 방문한 노드의 자식만"],0,"이전에 지나온 갈림길도 후보가 돼요."],
    hints: ["방문 집합으로 양과 늑대의 수를 계산한다.","늑대가 양 이상이 되는 후보는 건너뛴다."],
    keys: ["방문 집합으로 양과 늑대의 수를 계산한다.","늑대가 양 이상이 되는 후보는 건너뛴다."],
    pseudo: `
방문 집합으로 양과 늑대의 수를 계산한다.
늑대가 양 이상이 되는 후보는 건너뛴다.
`,
    python: `
n=int(input())
animals=input().split()
edges=[list(map(int,input().split())) for _ in range(n-1)]
seen=set()
def walk(mask,sheep,wolf):
    if mask in seen:
        return 0
    seen.add(mask)
    best=sheep
    for a,b in edges:
        if mask & (1<<a) and not mask & (1<<b):
            gain=int(animals[b]=="S")
            if sheep+gain>wolf+1-gain:
                best=max(best,walk(mask | (1<<b),sheep+gain,wolf+1-gain))
    return best
print(walk(1,1,0))
`,
    java: `
import java.util.*;

public class Main {
    static int walk(int mask, int sheep, int wolf, String[] animals, int[][] edges, boolean[] seen) {
        if (seen[mask]) return 0;
        seen[mask] = true;
        int best = sheep;
        for (int i = 0; i < edges.length; i++) {
            int a = edges[i][0], b = edges[i][1];
            if ((mask & (1 << a)) != 0 && (mask & (1 << b)) == 0) {
                int gain = animals[b].equals("S") ? 1 : 0;
                if (sheep + gain > wolf + 1 - gain) {
                    int got = walk(mask | (1 << b), sheep + gain, wolf + 1 - gain, animals, edges, seen);
                    best = Math.max(best, got);
                }
            }
        }
        return best;
    }

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        String[] animals = new String[n];
        int[][] edges = new int[n - 1][2];
        for (int i = 0; i < n; i++) animals[i] = s.next();
        for (int i = 0; i < n - 1; i++) {
            edges[i][0] = s.nextInt();
            edges[i][1] = s.nextInt();
        }
        System.out.println(walk(1, 1, 0, animals, edges, new boolean[1 << n]));
    }
}
`,
    trace: function(tokens,record){
 const n=Number(tokens[0]),animals=tokens.slice(1,n+1),edges=[];for(let j=n+1;j<tokens.length;j+=2)edges.push(tokens.slice(j,j+2).map(Number));
 const seen=new Set();
 show(record,'루트 0에서 출발해요.',animals,'edges=');
 function walk(mask,sheep,wolf){
  if(seen.has(mask))return 0;seen.add(mask);
  const colors=animals.map((_,i)=>mask&(1<<i)?active:null);
  record('양 '+sheep+'마리, 늑대 '+wolf+'마리',{'양':sheep,'늑대':wolf},board([animals.map((a,i)=>i+' '+a)],[colors]),'best=sheep');
  let best=sheep;
  for(const [a,b] of edges)if(mask&(1<<a)&&!(mask&(1<<b))){const gain=Number(animals[b]==='S');if(sheep+gain>wolf+1-gain)best=Math.max(best,walk(mask|(1<<b),sheep+gain,wolf+1-gain));}
  return best;
 }
 return walk(1,1,0);
}
  })
];
