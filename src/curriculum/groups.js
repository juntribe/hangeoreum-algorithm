import { defineLesson, graphItems, groups } from './lesson.js';

function groupLabels(components, n) {
  return Array.from({length:n},(_,i)=>(i+1)+': '+components.find(i+1));
}

function network(tokens, record, power) {
  const [n,m]=tokens.map(Number), components=groups(n+1), edges=[], chosen=[];
  let k=2,total=0;
  if(power)for(let v=1;v<=n;v++)edges.push([+tokens[k++],0,v]);
  for(let i=0;i<m;i++,k+=3)edges.push([+tokens[k+2],+tokens[k],+tokens[k+1]]);
  edges.sort(([w,a,b],[x,c,d])=>w-x||a-c||b-d);
  const shift=power?0:1;
  const labels=()=>power?['전원',...groupLabels(components,n)]:groupLabels(components,n);
  function show(a,w,msg,mark) {
    record(msg,{'검토 비용':w,'선택한 간선':chosen.length,'비용 합':total},graphItems(labels(),chosen,a-shift),mark);
  }
  show(shift,'-','비용이 작은 간선부터 검토합니다.','edges.sort');
  for(const [w,a,b] of edges) {
    if(components.join(a,b)){total+=w;chosen.push([a-shift,b-shift,w]);show(a,w,a+'–'+b+'를 비용 '+w+'로 연결합니다.','total += w');}
    else show(a,w,a+'–'+b+'는 이미 이어져 있어 건너뜁니다.','if join');
  }
  show(shift,'-','선택한 간선 수와 비용을 확인합니다.','print(');
  return chosen.length===(power?n:n-1)?total:-1;
}

export default [
  defineLesson({
    id: "friend-groups",
    title: "친구 그룹",
    stage: "graph",
    tags: ["유니온 파인드","연결 요소"],
    time: "O((N+M) α(N))",
    space: "O(N)",
    level: "보통",
    statement: "친구 관계가 직접 또는 여러 사람을 거쳐 이어지면 같은 그룹입니다. 서로 다른 친구 그룹의 수를 구하세요. 친구가 없는 사람도 한 그룹입니다.",
    input: "첫 줄 N M. (1 ≤ N ≤ 8, 0 ≤ M ≤ 12) 다음 M줄에 친구인 두 사람 번호가 주어집니다. 1번부터 N번까지입니다.",
    output: "그룹의 수를 출력합니다.",
    ex: [["6 4\n1 2\n2 3\n4 5\n1 3","3"],["4 0","4"],["2 2\n1 2\n2 1","1"]],
    approach: ["친구 1–2, 2–3이 있으면 1번과 3번은?",["같은 그룹이다","직접 친구가 아니므로 다른 그룹이다"],0,"중간 사람을 통해서도 같은 그룹이 됩니다."],
    decision: ["이미 같은 그룹인 두 사람이 다시 연결되면?",["그룹 수는 유지된다","그룹 수는 1 줄어든다"],0,"두 그룹이 하나가 된 경우에만 그룹 수가 줄어듭니다."],
    hints: ["처음에는 N개의 그룹입니다.","대표를 확인하고 다르면 합치세요.","성공한 합치기마다 그룹 수를 하나 줄이세요."],
    pseudo: `
모든 사람을 각각 하나의 그룹으로 둔다
친구 쌍의 대표가 다르면 합친다
합치면 그룹 수를 1 줄인다
그룹 수를 출력한다
`,
    keys: ["대표로 그룹 비교","중복 합치기 무시","고립된 사람도 포함"],
    python: `
n, m = map(int, input().split())
parent = list(range(n+1))
size = [1] * (n+1)
def find(x):
    while x != parent[x]:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x
def join(a, b):
    a, b = find(a), find(b)
    if a == b:
        return False
    if size[a] < size[b]:
        a, b = b, a
    parent[b] = a
    size[a] += size[b]
    return True
count = n
for _ in range(m):
    a, b = map(int, input().split())
    if join(a,b):
        count -= 1
print(count)
`,
    java: `
import java.util.*;
public class Main {
    static int[] parent, size;
    static void init(int n) {
        parent = new int[n+1];
        size = new int[n+1];
        for (int i = 0; i <= n; i++) { parent[i] = i; size[i] = 1; }
    }
    static int find(int x) {
        while (x != parent[x]) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }
    static boolean join(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (size[a] < size[b]) { int temp = a; a = b; b = temp; }
        parent[b] = a;
        size[a] += size[b];
        return true;
    }
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), m = s.nextInt();
        init(n);
        int count = n;
        for (int i = 0; i < m; i++) if (join(s.nextInt(),s.nextInt())) count--;
        System.out.println(count);
    }
}
`,
    trace: function(tokens,record){
 const [n,m]=tokens.map(Number),components=groups(n+1),edges=[];let count=n;
 const show=(a,msg,marker)=>record(msg,{'남은 그룹':count},graphItems(groupLabels(components,n),edges,a-1),marker);
 show(1,'처음에는 사람마다 별도 그룹입니다.','count = n');
 for(let i=0;i<m;i++){const a=+tokens[2+i*2],b=+tokens[3+i*2],merged=components.join(a,b);
 if(merged){count--;edges.push([a-1,b-1]);}show(a,a+'번과 '+b+'번: '+(merged?'두 그룹을 합칩니다.':'이미 같은 그룹입니다.'),'if join');}
 show(1,'합치고 남은 그룹을 셉니다.','print(');return count;
}
  }),
  defineLesson({
    id: "same-group",
    title: "같은 그룹",
    stage: "graph",
    tags: ["유니온 파인드","온라인 질의"],
    time: "O((N+M) α(N))",
    space: "O(N)",
    level: "보통",
    statement: "사람마다 처음에는 서로 다른 그룹입니다. 두 그룹을 합치거나 두 사람이 같은 그룹인지 확인하는 요청을 순서대로 처리하세요.",
    input: "첫 줄 N M (1 ≤ N ≤ 8, 1 ≤ M ≤ 12). 다음 M줄에 명령 0 A B(합치기) 또는 1 A B(확인)가 주어집니다. 사람은 1번부터 N번까지이며 확인 명령이 하나 이상 있습니다.",
    output: "확인할 때마다 같은 그룹이면 YES, 다르면 NO를 한 줄에 출력합니다.",
    ex: [["4 5\n1 1 2\n0 1 3\n1 3 1\n0 2 3\n1 2 1","NO\nYES\nYES"],["2 3\n0 1 1\n1 1 1\n1 1 2","YES\nNO"]],
    approach: ["합치기는 어떤 구조를 바꾸나요?",["대표를 가리키는 부모 배열","명령 입력 순서"],0,"한 그룹의 대표가 다른 대표를 가리키도록 연결합니다."],
    decision: ["명령 1에서 비교하는 것은?",["두 번호 자체","두 번호를 따라가서 얻은 대표"],1,"다른 사람도 대표가 같으면 같은 그룹입니다."],
    hints: ["0은 합치기, 1은 확인입니다.","부모를 따라 루트까지 가세요.","확인 명령에서만 YES 또는 NO를 출력하세요."],
    pseudo: `
각 사람을 자신의 대표로 초기화한다
명령 0이면 대표끼리 연결한다
명령 1이면 두 대표가 같은지 비교해 출력한다
`,
    keys: ["질의 순서","루트 대표 비교","합치기와 출력 분리"],
    python: `
n, m = map(int, input().split())
parent = list(range(n+1))
size = [1] * (n+1)
def find(x):
    while x != parent[x]:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x
def join(a, b):
    a, b = find(a), find(b)
    if a == b:
        return False
    if size[a] < size[b]:
        a, b = b, a
    parent[b] = a
    size[a] += size[b]
    return True
for _ in range(m):
    op, a, b = map(int, input().split())
    if op == 0:
        join(a,b)
    else:
        print('YES' if find(a) == find(b) else 'NO')
`,
    java: `
import java.util.*;
public class Main {
    static int[] parent, size;
    static void init(int n) {
        parent = new int[n+1];
        size = new int[n+1];
        for (int i = 0; i <= n; i++) { parent[i] = i; size[i] = 1; }
    }
    static int find(int x) {
        while (x != parent[x]) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }
    static boolean join(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (size[a] < size[b]) { int temp = a; a = b; b = temp; }
        parent[b] = a;
        size[a] += size[b];
        return true;
    }
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), m = s.nextInt();
        init(n);
        for (int i = 0; i < m; i++) {
            int op = s.nextInt(), a = s.nextInt(), b = s.nextInt();
            if (op == 0) join(a,b);
            else System.out.println(find(a) == find(b) ? "YES" : "NO");
        }
    }
}
`,
    trace: function(tokens,record){
 const [n,m]=tokens.map(Number),components=groups(n+1),edges=[],out=[];
 const show=(a,msg,marker)=>record(msg,{'지금까지 출력':out},graphItems(groupLabels(components,n),edges,a-1),marker);
 show(1,'처음에는 대표가 각자의 번호입니다.','parent =');
 for(let i=0;i<m;i++){const op=+tokens[2+i*3],a=+tokens[3+i*3],b=+tokens[4+i*3];
 if(op===0){if(components.join(a,b))edges.push([a-1,b-1]);show(a,a+'번과 '+b+'번의 그룹을 합칩니다.','join(a,b)');}
 else{const result=components.find(a)===components.find(b)?'YES':'NO';out.push(result);show(a,a+'번과 '+b+'번의 대표를 비교합니다. '+result,'print(');}}
 return out.join('\n');
}
  }),
  defineLesson({
    id: "bridge-cost",
    title: "다리 비용",
    stage: "graph",
    tags: ["최소 신장 트리","크루스칼"],
    time: "O(N+M log M)",
    space: "O(N+M)",
    level: "도전",
    statement: "섬 사이에 놓을 수 있는 다리와 비용이 주어집니다. 모든 섬을 연결할 수 있는 다리 비용 합의 최솟값을 구하세요.",
    input: "첫 줄 N M (1 ≤ N ≤ 8, 0 ≤ M ≤ 12). 다음 M줄 A B W는 섬 A와 B를 잇는 비용 W (1~30)입니다.",
    output: "모든 섬을 이을 최소 비용을 출력합니다. 불가능하면 -1입니다.",
    ex: [["4 5\n1 2 1\n2 3 2\n1 3 3\n3 4 4\n2 4 6","7"],["3 1\n1 2 2","-1"],["1 0","0"]],
    approach: ["크루스칼에서 가장 먼저 검토할 다리는?",["비용이 가장 싼 다리","큰 섬과 연결된 다리"],0,"다리를 비용 오름차순으로 검토합니다."],
    decision: ["두 섬이 이미 연결되어 있다면 새 다리를 놓을까요?",["놓는다","건너뛴다"],1,"이미 연결된 두 섬을 다시 이으면 순환이 생깁니다."],
    hints: ["비용 오름차순으로 정렬하세요.","대표가 다를 때만 다리를 고르세요.","다리가 N−1개보다 적으면 한 그룹이 되지 못했습니다."],
    pseudo: `
다리를 비용 오름차순으로 정렬한다
대표가 다른 섬을 잇는 다리만 선택한다
선택한 다리의 개수가 N−1이면 비용 합을 출력한다
아니면 -1을 출력한다
`,
    keys: ["비용 정렬","순환 거르기","N−1개 확인"],
    python: `
n, m = map(int, input().split())
parent = list(range(n+1))
size = [1] * (n+1)
def find(x):
    while x != parent[x]:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x
def join(a, b):
    a, b = find(a), find(b)
    if a == b:
        return False
    if size[a] < size[b]:
        a, b = b, a
    parent[b] = a
    size[a] += size[b]
    return True
edges = []
for _ in range(m):
    a, b, w = map(int, input().split())
    edges.append((w, a, b))
edges.sort()
total = chosen = 0
for w, a, b in edges:
    if join(a,b):
        total += w
        chosen += 1
print(total if chosen == n-1 else -1)
`,
    java: `
import java.util.*;
public class Main {
    static int[] parent, size;
    static void init(int n) {
        parent = new int[n+1];
        size = new int[n+1];
        for (int i = 0; i <= n; i++) { parent[i] = i; size[i] = 1; }
    }
    static int find(int x) {
        while (x != parent[x]) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }
    static boolean join(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (size[a] < size[b]) { int temp = a; a = b; b = temp; }
        parent[b] = a;
        size[a] += size[b];
        return true;
    }
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), m = s.nextInt();
        init(n);
        int[] edges = new int[m];
        for (int i = 0; i < m; i++) {
            int a = s.nextInt(), b = s.nextInt(), w = s.nextInt();
            edges[i] = w*100+a*10+b;
        }
        Arrays.sort(edges);
        int total = 0, chosen = 0;
        for (int e : edges) {
            int a = (e/10)%10, b = e%10;
            if (join(a,b)) {
                total += e/100;
                chosen++;
            }
        }
        System.out.println(chosen == n-1 ? total : -1);
    }
}
`,
    trace: function(tokens,record){return network(tokens,record,false);}
  }),
  defineLesson({
    id: "power-restore",
    title: "전력 복구",
    stage: "practice",
    tags: ["가상 정점","최소 신장 트리"],
    time: "O((N+M) log (N+M))",
    space: "O(N+M)",
    level: "도전",
    statement: "정전된 마을마다 발전기를 설치하거나 마을 사이 송전선을 복구할 수 있습니다. 모든 마을이 발전기가 있는 곳과 연결되도록 하는 최소 비용을 구하세요.",
    input: "첫 줄에 N M (1 ≤ N ≤ 7, 0 ≤ M ≤ 12). 다음 줄에 N개 마을의 발전기 설치비(1~30). 다음 M줄에 A B W (1~30)가 주어집니다.",
    output: "모든 마을에 전원을 공급하는 최소 비용을 출력합니다.",
    ex: [["3 3\n6 4 8\n1 2 2\n2 3 3\n1 3 9","9"],["3 1\n2 7 3\n1 2 10","12"],["1 0\n5","5"]],
    approach: ["발전기 설치도 간선으로 표현할 수 있나요?",["가상 전원과 마을을 잇는 간선으로 표현한다","발전기 설치는 그래프로 표현할 수 없다"],0,"가상 전원을 전체 전기가 시작하는 한 정점으로 생각합니다."],
    decision: ["전원 정점을 추가하면 선택할 간선은 몇 개인가요?",["N−1개","N개"],1,"N개 마을과 가상 전원을 포함하면 정점이 N+1개입니다."],
    hints: ["0번을 가상 전원으로 만드세요.","설치비를 0번과 마을을 잇는 간선 비용으로 쓰세요.","설치와 복구 간선을 함께 정렬하세요."],
    pseudo: `
가상 전원 0번을 추가한다
발전기 설치를 0번과 마을을 잇는 간선으로 변환한다
모든 간선에서 크루스칼을 실행한다
선택한 N개 간선의 비용을 더한다
`,
    keys: ["가상 전원 0번","설치와 복구를 동일한 간선으로 모델링","N+1개의 정점 연결"],
    python: `
n, m = map(int, input().split())
parent = list(range(n+1))
size = [1] * (n+1)
def find(x):
    while x != parent[x]:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x
def join(a, b):
    a, b = find(a), find(b)
    if a == b:
        return False
    if size[a] < size[b]:
        a, b = b, a
    parent[b] = a
    size[a] += size[b]
    return True
edges = []
costs = list(map(int, input().split()))
for v, cost in enumerate(costs, 1):
    edges.append((cost, 0, v))
for _ in range(m):
    a, b, w = map(int, input().split())
    edges.append((w, a, b))
edges.sort()
total = chosen = 0
for w, a, b in edges:
    if join(a,b):
        total += w
        chosen += 1
print(total if chosen == n else -1)
`,
    java: `
import java.util.*;
public class Main {
    static int[] parent, size;
    static void init(int n) {
        parent = new int[n+1];
        size = new int[n+1];
        for (int i = 0; i <= n; i++) { parent[i] = i; size[i] = 1; }
    }
    static int find(int x) {
        while (x != parent[x]) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }
    static boolean join(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (size[a] < size[b]) { int temp = a; a = b; b = temp; }
        parent[b] = a;
        size[a] += size[b];
        return true;
    }
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), m = s.nextInt();
        init(n);
        int[] edges = new int[n+m];
        for (int i = 1; i <= n; i++) edges[i-1] = s.nextInt()*100+i;
        for (int i = 0; i < m; i++) {
            int a = s.nextInt(), b = s.nextInt(), w = s.nextInt();
            edges[n+i] = w*100+a*10+b;
        }
        Arrays.sort(edges);
        int total = 0, chosen = 0;
        for (int e : edges) {
            int a = (e/10)%10, b = e%10;
            if (join(a,b)) {
                total += e/100;
                chosen++;
            }
        }
        System.out.println(chosen == n ? total : -1);
    }
}
`,
    trace: function(tokens,record){return network(tokens,record,true);}
  })
];
