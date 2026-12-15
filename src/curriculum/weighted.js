import { defineLesson, board, graphItems } from './lesson.js';

function minHeap(compare) {
  const values = [];
  function push(value) {
    let i = values.length;
    values.push(value);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (compare(values[p], value) <= 0) break;
      values[i] = values[p];
      i = p;
    }
    values[i] = value;
  }
  function pop() {
    const first = values[0], last = values.pop();
    if (!values.length) return first;
    let i = 0;
    while (2*i+1 < values.length) {
      let c = 2*i+1;
      if (c+1 < values.length && compare(values[c+1], values[c]) < 0) c++;
      if (compare(last, values[c]) <= 0) break;
      values[i] = values[c];
      i = c;
    }
    values[i] = last;
    return first;
  }
  return {values, push, pop};
}

function rowsOf(rows) {
  return board(rows.flatMap(row => row.length ? Array.from({length:Math.ceil(row.length/6)}, (_,i)=>row.slice(i*6,i*6+6)) : [['비어 있음']]));
}

function shortest(tokens, record, delivery) {
  const values = tokens.map(Number), [n,m] = values;
  const start = delivery ? 1 : values[2], target = delivery ? values[2] : values[3];
  const graph = Array.from({length:n+1},()=>[]), edges = [], dist = Array(n+1).fill(Infinity);
  for (let i=0, k=delivery?3:4; i<m; i++, k+=3) {
    const [a,b,w] = values.slice(k,k+3);
    graph[a].push([b,w]);graph[b].push([a,w]);edges.push([a-1,b-1,w]);
  }
  function show(u,msg,mark,pick) {
    const labels=dist.slice(1).map((d,i)=>(i+1)+': '+(d===Infinity?'∞':d));
    record(msg,{'현재 위치':u,'최단 시간 후보':labels},graphItems(labels,edges,u-1),mark,pick);
  }
  const heap=minHeap((a,b)=>a[0]-b[0]||a[1]-b[1]);
  dist[start]=0;heap.push([0,start]);show(start,'출발 지점의 거리는 0입니다.','dist[start]');
  const settled = new Set();
  let askedStation = false;
  while(heap.values.length) {
    const [d,u]=heap.pop();
    if(d!==dist[u])continue;
    const candidates = !delivery && !askedStation
      ? dist.flatMap((distance, station) => station > 0 && Number.isFinite(distance) && !settled.has(station) ? [station] : [])
      : [];
    let pick;
    if (candidates.length > 1) {
      askedStation = true;
      const stationId = station => 'vertex-' + (station - 1);
      pick = {
        ask:'아직 확정하지 않은 역 중 다음에 꺼낼 역을 골라 보세요. 거리가 같으면 번호가 작은 역부터 골라요.',
        ids:candidates.map(stationId), ans:stationId(u), focusScene:true,
        names:Object.fromEntries(candidates.map(station => [stationId(station), station + '번 역 (' + dist[station] + '분)'])),
        why:u + '번 역이 현재 가장 먼저 확정할 후보예요. 출발역에서 ' + d + '분 걸려요.',
      };
    }
    settled.add(u);
    show(u,u+'번의 현재 최단 시간 '+d+'를 확정합니다.','heappop',pick);
    for(const [v,w] of graph[u])if(d+w<dist[v]){
      dist[v]=d+w;heap.push([d+w,v]);show(v,v+'번까지의 후보를 '+(d+w)+'로 줄입니다.','dist[v] =');
    }
  }
  return delivery ? dist.slice(1).filter(d=>d<=target).length : dist[target]===Infinity?-1:dist[target];
}

export default [
  defineLesson({
    id: "er-heap",
    title: "응급실 힙",
    stage: "graph",
    tags: ["우선순위 큐","힙"],
    time: "O(N log N)",
    space: "O(N)",
    level: "보통",
    statement: "환자들은 번호 순서대로 도착합니다. 응급 등급이 낮은 숫자일수록 우선이고, 같은 등급이면 먼저 도착한 환자가 먼저 진료를 받습니다. 진료 순서를 출력하세요.",
    input: "첫 줄에 환자 수 N (1~12), 다음 줄에 환자 1번부터 N번까지의 응급 등급 (0~9)이 주어집니다.",
    output: "진료 순서대로 환자 번호를 공백으로 구분해 출력합니다.",
    ex: [["5\n3 1 1 0 3","4 2 3 1 5"],["3\n2 2 2","1 2 3"],["1\n0","1"]],
    approach: ["최우선 환자 한 명을 계속 꺼내려면?",["스택","최소 힙"],1,"최소 힙은 가장 작은 우선순위의 환자를 먼저 꺼냅니다."],
    decision: ["응급 등급이 같은 두 환자는 무엇을 비교할까요?",["환자 번호가 작은 쪽","환자 번호가 큰 쪽"],0,"번호가 도착 순서이므로 작은 번호가 먼저입니다."],
    hints: ["힙의 정렬 키는 (등급, 번호)입니다.","앞의 키가 같으면 뒤의 키를 비교하세요.","힙이 빌 때까지 한 명씩 꺼내세요."],
    pseudo: `
각 환자를 (등급, 번호)로 힙에 넣는다
힙이 빌 때까지 최솟값을 꺼낸다
꺼낸 번호를 순서대로 출력한다
`,
    keys: ["등급 먼저","동률은 도착 순서","최소 힙 사용"],
    python: `
import heapq
n = int(input())
levels = list(map(int, input().split()))
heap = []
for i, level in enumerate(levels, 1):
    heapq.heappush(heap, (level, i))
order = []
while heap:
    order.append(heapq.heappop(heap)[1])
print(*order)
`,
    java: `
import java.util.*;
public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        for (int i = 1; i <= n; i++) heap.add(s.nextInt()*100+i);
        StringBuilder out = new StringBuilder();
        while (!heap.isEmpty()) {
            if (out.length() > 0) out.append(" ");
            out.append(heap.poll()%100);
        }
        System.out.println(out.toString());
    }
}
`,
    trace: function(tokens,record){
 const priorities=tokens.slice(1).map(Number),heap=minHeap((a,b)=>a[0]-b[0]||a[1]-b[1]),order=[];
 function show(msg,mark){const waiting=heap.values.map(([p,i])=>i+'번 ('+p+')');
 record(msg,{'힙':waiting,'진료 순서':order},rowsOf([waiting,order.map(i=>i+'번')]),mark);}
 show('아직 힙에 환자가 없습니다.','heap =');
 priorities.forEach((p,i)=>{heap.push([p,i+1]);show((i+1)+'번을 등급 '+p+'로 힙에 넣습니다.','heappush');});
 while(heap.values.length){const [p,i]=heap.pop();order.push(i);show(i+'번이 등급 '+p+'로 먼저 진료를 받습니다.','heappop');}
 return order.join(' ');
}
  }),
  defineLesson({
    id: "running-median",
    title: "실시간 중앙값",
    stage: "graph",
    tags: ["두 힙","자료구조"],
    time: "O(N log N)",
    space: "O(N)",
    level: "도전",
    statement: "정수가 하나씩 들어옵니다. 입력을 하나 받을 때마다 지금까지 정렬했을 때의 중앙값을 출력하세요. 원소가 짝수 개면 가운데 두 수 중 작은 값입니다.",
    input: "첫 줄 N (1~12). 다음 줄에 정수 N개 (−30 이상 30 이하)가 입력 순서대로 주어집니다.",
    output: "수마다 중앙값을 한 줄씩 출력합니다.",
    ex: [["6\n5 1 5 2 7 0","5\n1\n5\n2\n5\n2"],["3\n-1 -4 -2","-1\n-4\n-2"]],
    approach: ["작은 절반에서 중앙값 후보는 어떤 값인가요?",["가장 작은 값","가장 큰 값"],1,"작은 절반의 최대가 전체에서 왼쪽 중앙값입니다."],
    decision: ["입력 수가 홀수일 때 두 힙의 크기는?",["작은 절반 힙이 하나 더 크다","큰 절반 힙이 하나 더 크다"],0,"홀수일 때도 작은 절반의 최대가 중앙값이 되게 유지합니다."],
    hints: ["작은 절반에는 최대 힙, 큰 절반에는 최소 힙을 쓰세요.","크기가 두 칸 이상 벌어지기 전에 꼭대기를 옮기세요.","작은 절반의 꼭대기를 출력하세요."],
    pseudo: `
값을 중앙값 후보와 비교해 알맞은 힙에 넣는다
작은 절반이 같거나 한 원소 더 많도록 조정한다
작은 절반의 최대값을 출력한다
`,
    keys: ["작은 절반은 최대 힙","힙 크기 균형","짝수면 왼쪽 중앙값"],
    python: `
import heapq
n = int(input())
lower, upper = [], []
for x in map(int, input().split()):
    if not lower or x <= -lower[0]:
        heapq.heappush(lower, -x)
    else:
        heapq.heappush(upper, x)
    if len(lower) < len(upper):
        heapq.heappush(lower, -heapq.heappop(upper))
    elif len(lower) > len(upper) + 1:
        heapq.heappush(upper, -heapq.heappop(lower))
    print(-lower[0])
`,
    java: `
import java.util.*;
public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        PriorityQueue<Integer> lower = new PriorityQueue<>(), upper = new PriorityQueue<>();
        for (int i = 0; i < n; i++) {
            int x = s.nextInt();
            if (lower.isEmpty() || x <= -lower.peek()) lower.add(-x);
            else upper.add(x);
            if (lower.size() < upper.size()) lower.add(-upper.poll());
            if (lower.size() > upper.size()+1) upper.add(-lower.poll());
            System.out.println(-lower.peek());
        }
    }
}
`,
    trace: function(tokens,record){
 const lower=minHeap((a,b)=>b-a),upper=minHeap((a,b)=>a-b),out=[];
 function show(x,msg,mark){record(msg,{'입력':x,'작은 절반 힙':lower.values,'큰 절반 힙':upper.values,'출력':out},rowsOf([lower.values,upper.values]),mark);}
 show('·','작은 절반과 큰 절반을 담을 힙을 만듭니다.','lower, upper');
 for(const x of tokens.slice(1).map(Number)){
 if(!lower.values.length||x<=lower.values[0])lower.push(x);else upper.push(x);
 if(lower.values.length<upper.values.length)lower.push(upper.pop());
 if(lower.values.length>upper.values.length+1)upper.push(lower.pop());
 out.push(lower.values[0]);show(x,x+'를 넣고 균형을 맞추면 왼쪽 중앙값은 '+lower.values[0]+'입니다.','print(-lower');
 }
 return out.join('\n');
}
  }),
  defineLesson({
    id: "subway-dijkstra",
    title: "지하철 다익스트라",
    stage: "graph",
    tags: ["다익스트라","가중치 그래프"],
    time: "O((N+M) log (N+M))",
    space: "O(N+M)",
    level: "도전",
    statement: "역 사이 구간마다 다른 이동 시간이 걸립니다. 양방향 구간을 이용해 S역에서 T역까지 걸리는 최소 시간을 구하세요.",
    input: "첫 줄에 N M S T. (1 ≤ N ≤ 7, 0 ≤ M ≤ 12, 1 ≤ S,T ≤ N) 다음 M줄에 두 역 번호와 이동 시간(1~20)이 주어집니다.",
    output: "최소 이동 시간을 출력합니다. 갈 수 없으면 -1입니다.",
    ex: [["5 6 1 5\n1 2 2\n2 5 9\n1 3 4\n3 4 1\n4 5 2\n2 3 1","6"],["3 1 1 3\n1 2 4","-1"],["1 0 1 1","0"]],
    approach: ["구간 수가 적은 길이 항상 더 빠른가요?",["그렇다","아니다"],1,"구간별 시간이 달라 총 시간을 비교해야 합니다."],
    hand: "아직 확정하지 않은 역에 적힌 거리를 보고 다음 역을 골라 보세요.",
    decision: ["힙에서 꺼낸 거리가 이미 저장된 거리보다 크다면?",["건너뛴다","저장된 거리를 더 큰 값으로 바꾼다"],0,"같은 정점이 더 짧은 거리로 다시 들어왔을 수 있습니다."],
    hints: ["출발 역을 거리 0으로 넣으세요.","가장 짧은 후보부터 꺼내세요.","기존 거리보다 짧을 때만 갱신하세요."],
    pseudo: `
출발 시간을 0으로 하고 나머지는 무한대로 둔다
힙에서 현재 가장 짧은 역을 꺼낸다
이웃까지 시간이 줄면 거리를 고치고 힙에 넣는다
목적지 시간 또는 -1을 출력한다
`,
    keys: ["양방향 간선","시간으로 우선순위","더 긴 후보는 무시"],
    python: `
import heapq
n, m, start, target = map(int, input().split())
graph = [[] for _ in range(n+1)]
for _ in range(m):
    a, b, w = map(int, input().split())
    graph[a].append((b,w))
    graph[b].append((a,w))
dist = [10000] * (n+1)
dist[start] = 0
heap = [(0,start)]
while heap:
    d, u = heapq.heappop(heap)
    if d != dist[u]:
        continue
    for v, w in graph[u]:
        if d+w < dist[v]:
            dist[v] = d+w
            heapq.heappush(heap,(d+w,v))
print(dist[target] if dist[target] != 10000 else -1)
`,
    java: `
import java.util.*;
public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), m = s.nextInt();
        int start = s.nextInt(), target = s.nextInt();
        int[] head = new int[n+1], to = new int[2*m], weight = new int[2*m], next = new int[2*m];
        Arrays.fill(head, -1);
        for (int i = 0; i < 2*m; i+=2) {
            int a = s.nextInt(), b = s.nextInt(), w = s.nextInt();
            to[i] = b; weight[i] = w; next[i] = head[a]; head[a] = i;
            to[i+1] = a; weight[i+1] = w; next[i+1] = head[b]; head[b] = i+1;
        }
        int[] dist = new int[n+1];
        Arrays.fill(dist, 10000);
        dist[start] = 0;
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        heap.add(start);
        while (!heap.isEmpty()) {
            int entry = heap.poll(), d = entry/100, u = entry%100;
            if (d != dist[u]) continue;
            for (int e = head[u]; e != -1; e = next[e]) {
                int v = to[e], total = d + weight[e];
                if (total < dist[v]) {
                    dist[v] = total;
                    heap.add(total*100+v);
                }
            }
        }
        System.out.println(dist[target] == 10000 ? -1 : dist[target]);
    }
}
`,
    trace: function(tokens,record){return shortest(tokens,record,false);}
  }),
  defineLesson({
    id: "delivery-town",
    title: "배달 마을",
    stage: "graph",
    tags: ["다익스트라","거리 집계"],
    time: "O((N+M) log (N+M))",
    space: "O(N+M)",
    level: "도전",
    statement: "1번 마을의 가게에서 출발해 배달합니다. 각 마을로 가는 최단 시간이 제한 K 이하인 마을이 몇 개인지 구하세요. 1번 마을도 셉니다.",
    input: "첫 줄 N M K. (1 ≤ N ≤ 7, 0 ≤ M ≤ 12, 0 ≤ K ≤ 80) 다음 M줄에 두 마을과 양방향 도로 시간(1~20)이 주어집니다.",
    output: "배달할 수 있는 마을 수를 출력합니다.",
    ex: [["5 5 4\n1 2 3\n2 3 2\n1 4 1\n4 3 3\n3 5 2","4"],["4 1 10\n1 3 8","2"],["1 0 0","1"]],
    approach: ["도로 한 개의 시간만 K와 비교하면 충분할까요?",["충분하다","출발지에서 마을까지의 총 시간을 비교한다"],1,"도로를 여러 개 지나 갈 수 있으므로 최단 시간부터 구합니다."],
    decision: ["정확히 K분 걸리는 마을도 배달할 수 있나요?",["그렇다","아니다"],0,"조건은 K 이하이므로 K도 포함합니다."],
    hints: ["배달 방향은 1번에서 각 마을입니다.","모든 마을의 최단 시간을 구하세요.","K 이하인 시간만 세세요."],
    pseudo: `
1번에서 다익스트라를 실행한다
도달한 마을의 최단 시간을 기록한다
K 이하인 마을 수를 센다
그 수를 출력한다
`,
    keys: ["1번 거리 0","도달하지 못한 마을 제외","K도 포함"],
    python: `
import heapq
n, m, limit = map(int, input().split())
graph = [[] for _ in range(n+1)]
for _ in range(m):
    a, b, w = map(int, input().split())
    graph[a].append((b,w))
    graph[b].append((a,w))
start = 1
dist = [10000] * (n+1)
dist[start] = 0
heap = [(0,start)]
while heap:
    d, u = heapq.heappop(heap)
    if d != dist[u]:
        continue
    for v, w in graph[u]:
        if d+w < dist[v]:
            dist[v] = d+w
            heapq.heappush(heap,(d+w,v))
print(sum(1 for d in dist[1:] if d <= limit))
`,
    java: `
import java.util.*;
public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), m = s.nextInt();
        int limit = s.nextInt(), start = 1;
        int[] head = new int[n+1], to = new int[2*m], weight = new int[2*m], next = new int[2*m];
        Arrays.fill(head, -1);
        for (int i = 0; i < 2*m; i+=2) {
            int a = s.nextInt(), b = s.nextInt(), w = s.nextInt();
            to[i] = b; weight[i] = w; next[i] = head[a]; head[a] = i;
            to[i+1] = a; weight[i+1] = w; next[i+1] = head[b]; head[b] = i+1;
        }
        int[] dist = new int[n+1];
        Arrays.fill(dist, 10000);
        dist[start] = 0;
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        heap.add(start);
        while (!heap.isEmpty()) {
            int entry = heap.poll(), d = entry/100, u = entry%100;
            if (d != dist[u]) continue;
            for (int e = head[u]; e != -1; e = next[e]) {
                int v = to[e], total = d + weight[e];
                if (total < dist[v]) {
                    dist[v] = total;
                    heap.add(total*100+v);
                }
            }
        }
        int count = 0;
        for (int u = 1; u <= n; u++) if (dist[u] <= limit) count++;
        System.out.println(count);
    }
}
`,
    trace: function(tokens,record){return shortest(tokens,record,true);}
  })
];
