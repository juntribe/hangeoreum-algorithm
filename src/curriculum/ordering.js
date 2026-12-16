import { defineLesson, graphItems } from './lesson.js';

// 위상 정렬: "A가 B보다 먼저" 관계로 전체 순서를 정한다. 실무의 패키지 설치·빌드 순서와 같은 모양.
export default [
  defineLesson({
    id: "build-order",
    title: "빌드 순서",
    stage: "graph",
    tags: ["위상 정렬","진입 차수","우선순위 큐"],
    time: "O((N+M) log N)",
    space: "O(N+M)",
    level: "보통",
    statement: "작업 N개를 모두 해야 합니다. \"A 작업을 B 작업보다 먼저 해야 한다\"는 조건이 M개 있습니다. 지금 할 수 있는 작업이 여럿이면 번호가 가장 작은 작업부터 합니다. 작업 순서를 구하세요.",
    input: "첫 줄 N M (1 ≤ N ≤ 8, 0 ≤ M ≤ 12). 다음 M줄에 A B가 주어지며 A 작업을 B 작업보다 먼저 해야 한다는 뜻입니다. 같은 조건이 두 번 주어질 수 있고, A와 B는 서로 다릅니다.",
    output: "작업 번호를 하는 순서대로 공백으로 구분해 출력합니다. 조건이 고리를 이루어 모든 작업을 할 수 없으면 -1을 출력합니다.",
    ex: [["5 4\n3 1\n3 2\n1 4\n2 4","3 1 2 4 5"],["3 3\n1 2\n2 3\n3 1","-1"],["3 0","1 2 3"]],
    approach: ["가장 먼저 할 수 있는 작업은 어떤 작업인가요?",["번호가 가장 작은 작업","먼저 해야 하는 작업이 남아 있지 않은 작업"],1,"먼저 할 작업이 남아 있으면 번호가 작아도 기다려야 합니다."],
    decision: ["3번 작업을 마치면 무엇이 바뀌나요?",["3번 뒤의 작업들이 기다리는 개수가 1씩 줄어든다","모든 작업의 기다리는 개수가 1씩 줄어든다"],0,"3번을 기다리던 작업만 기다림이 하나 줄어듭니다."],
    hints: ["작업마다 먼저 해야 하는 작업의 개수를 세세요.","개수가 0인 작업을 최소 힙에 넣고 작은 번호부터 꺼내세요.","꺼낸 작업 뒤의 개수를 줄이고, 0이 되면 힙에 넣으세요. 다 꺼내지 못하면 -1입니다."],
    pseudo: `
조건마다 A 뒤 목록에 B를 넣고 B의 기다리는 개수를 1 늘린다
기다리는 개수가 0인 작업을 모두 최소 힙에 넣는다
힙이 빌 때까지 가장 작은 작업을 꺼내 순서에 붙인다
꺼낸 작업 뒤의 작업마다 기다리는 개수를 1 줄이고 0이 되면 힙에 넣는다
순서의 길이가 N보다 짧으면 -1, 아니면 순서를 출력한다
`,
    keys: ["기다리는 개수(진입 차수)를 센다","0인 작업만 할 수 있다","작은 번호부터 고르려고 최소 힙","다 못 꺼내면 고리"],
    python: `
import heapq
n, m = map(int, input().split())
after = [[] for _ in range(n + 1)]
need = [0] * (n + 1)
for _ in range(m):
    a, b = map(int, input().split())
    after[a].append(b)
    need[b] += 1
ready = [v for v in range(1, n + 1) if need[v] == 0]
heapq.heapify(ready)
order = []
while ready:
    v = heapq.heappop(ready)
    order.append(v)
    for w in after[v]:
        need[w] -= 1
        if need[w] == 0:
            heapq.heappush(ready, w)
if len(order) < n:
    print(-1)
else:
    print(' '.join(map(str, order)))
`,
    java: `
import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), m = s.nextInt();
        int[] head = new int[n + 1], next = new int[m], to = new int[m], need = new int[n + 1];
        Arrays.fill(head, -1);
        for (int i = 0; i < m; i++) {
            int a = s.nextInt(), b = s.nextInt();
            to[i] = b;
            next[i] = head[a];
            head[a] = i;
            need[b]++;
        }
        PriorityQueue<Integer> ready = new PriorityQueue<>();
        for (int v = 1; v <= n; v++) if (need[v] == 0) ready.add(v);
        String order = "";
        int count = 0;
        while (!ready.isEmpty()) {
            int v = ready.poll();
            order = count == 0 ? "" + v : order + " " + v;
            count++;
            for (int e = head[v]; e >= 0; e = next[e]) {
                int w = to[e];
                need[w]--;
                if (need[w] == 0) ready.add(w);
            }
        }
        System.out.println(count < n ? "-1" : order);
    }
}
`,
    trace: function(tokens,record){
 const n=+tokens[0],m=+tokens[1],after=Array.from({length:n+1},()=>[]),need=Array(n+1).fill(0),edges=[];
 for(let i=0;i<m;i++){const a=+tokens[2+i*2],b=+tokens[3+i*2];after[a].push(b);need[b]++;edges.push([a-1,b-1]);}
 const order=[],ready=[];
 const label=()=>Array.from({length:n},(_,i)=>(i+1)+(order.includes(i+1)?' ✓':' ·'+need[i+1]));
 const show=(v,msg,marker)=>record(msg,{'할 수 있는 작업':[...ready].sort((a,b)=>a-b),'순서':order},graphItems(label(),edges,v-1,true),marker);
 for(let v=1;v<=n;v++)if(need[v]===0)ready.push(v);
 show(0,'작업마다 먼저 해야 하는 작업 수(·숫자)를 셉니다. 0인 작업 '+(ready.length?ready.join(', '):'없음')+'부터 할 수 있어요.','heapq.heapify');
 while(ready.length){ready.sort((a,b)=>a-b);const v=ready.shift();order.push(v);
  const freed=[];for(const w of after[v]){need[w]--;if(need[w]===0){ready.push(w);freed.push(w);}}
  show(v,v+'번 작업을 합니다.'+(freed.length?' 이제 '+freed.join(', ')+'번을 할 수 있어요.':''),'order.append');}
 const answer=order.length<n?'-1':order.join(' ');
 show(0,order.length<n?'남은 작업이 서로를 기다리는 고리라 모두 할 수 없어요.':'모든 작업의 순서가 정해졌어요.','if len(order)');
 return answer;
}
  }),
];
