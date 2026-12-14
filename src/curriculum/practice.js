import { defineLesson, board, active } from './lesson.js';

export default [
  defineLesson({
    id: "park-day",
    title: "놀이공원 하루 일정",
    stage: "practice",
    tags: ["가중치 구간 선택","정렬","동적 계획법"],
    time: "O(N log N)",
    space: "O(N)",
    level: "도전",
    statement: "놀이공원 행사마다 시작 시각·끝 시각·즐거움 점수가 있습니다. 시간이 겹치지 않는 행사를 선택해 점수 합을 최대화하세요. 앞 행사의 종료 시각과 뒤 행사의 시작 시각이 같으면 이어서 볼 수 있습니다.",
    input: "첫 줄 N (1~8). 다음 N줄에 시작 S, 끝 E, 점수 V. (0 ≤ S < E ≤ 20, 1 ≤ V ≤ 30)",
    output: "가능한 최대 즐거움 점수를 출력합니다.",
    ex: [["4\n0 2 4\n2 5 4\n0 5 10\n5 7 5","15"],["3\n1 3 4\n3 5 5\n4 6 3","9"],["1\n0 20 25","25"]],
    approach: ["가장 빨리 끝나는 행사부터 선택하면 항상 최고 점수인가요?",["항상 그렇다","점수가 다른 경우 실패할 수 있다"],1,"행사 개수의 최댓값과 점수 합의 최댓값은 다릅니다."],
    decision: ["현재 행사를 선택했을 때 어느 DP 값과 더할까요?",["현재 시작 전에 끝나는 행사까지만 포함한 값","바로 전 행사까지의 값"],0,"바로 전 행사는 현재 행사와 시간이 겹칠 수 있습니다."],
    hints: ["끝나는 시각으로 정렬하세요.","현재 시작까지 끝난 마지막 행사를 이분 탐색하세요.","선택할 때와 건너뛸 때의 점수를 비교하세요."],
    pseudo: `
끝 시각 순으로 행사를 정렬한다
현재 시작 시각까지 끝난 앞 행사 개수 j를 찾는다
앞 i−1개 최적값과 dp[j]+현재 점수를 비교한다
전체 행사까지의 최적값을 출력한다
`,
    keys: ["종료 시각 기준 정렬","겹치지 않는 마지막 행사","선택과 건너뛰기"],
    python: `
from bisect import bisect_right
n = int(input())
events = []
for _ in range(n):
    start, end, value = map(int, input().split())
    events.append((end, start, value))
events.sort()
ends = [end for end, _, _ in events]
dp = [0] * (n + 1)
for i, (end, start, value) in enumerate(events):
    j = bisect_right(ends, start, 0, i)
    dp[i+1] = max(dp[i], dp[j] + value)
print(dp[n])
`,
    java: `
import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        int[] events = new int[n], dp = new int[n+1];
        for (int i = 0; i < n; i++) {
            int start = s.nextInt(), end = s.nextInt(), value = s.nextInt();
            events[i] = end*10000 + start*100 + value;
        }
        Arrays.sort(events);
        for (int i = 0; i < n; i++) {
            int start = events[i]/100%100, value = events[i]%100;
            int lo = 0, hi = i;
            while (lo < hi) {
                int j = (lo + hi)/2;
                if (events[j]/10000 <= start) lo = j+1;
                else hi = j;
            }
            dp[i+1] = Math.max(dp[i], dp[lo]+value);
        }
        System.out.println(dp[n]);
    }
}
`,
    trace: function(tokens,record){
 const n=+tokens[0],events=Array.from({length:n},(_,i)=>tokens.slice(1+3*i,4+3*i).map(Number)).sort((a,b)=>a[1]-b[1]||a[0]-b[0]||a[2]-b[2]),dp=Array(n+1).fill(0);
 function show(i,msg,marker){record(msg,{'검토한 행사 수':i,'점수 표':dp},board([events.map(([s,e,v])=>s+'–'+e+' ('+v+')'),dp.slice(1)],[events.map((_,j)=>j===i-1?active:undefined)]),marker);}
 show(0,'행사를 끝나는 시각 순서로 놓습니다.','events.sort');
 for(let i=0;i<n;i++){
 const [s,e,v]=events[i];let lo=0,hi=i;
 while(lo<hi){const mid=(lo+hi)>>1;if(events[mid][1]<=s)lo=mid+1;else hi=mid;}
 const take=dp[lo]+v;dp[i+1]=Math.max(take,dp[i]);show(i+1,s+'–'+e+' 행사: 고르면 '+take+', 건너뛰면 '+dp[i]+'입니다.','dp[i+1] =');
 }
 return dp[n];
}
  }),
  defineLesson({
    id: "truck-capacity",
    title: "트럭 용량",
    stage: "practice",
    tags: ["매개변수 탐색","그리디"],
    time: "O(N log S)",
    space: "O(N)",
    level: "도전",
    statement: "상자들을 주어진 순서대로 트럭에 싣습니다. 각 트럭은 연속한 상자 묶음만 실을 수 있고 모든 트럭의 용량은 같습니다. 트럭을 T대 이하로 써서 모든 상자를 옮길 수 있는 최소 용량을 구하세요.",
    input: "첫 줄 N T (1 ≤ T ≤ N ≤ 12). 다음 줄에 N개 상자의 무게(1~20)가 주어집니다.",
    output: "필요한 트럭의 최소 용량을 출력합니다.",
    ex: [["5 3\n2 3 5 2 4","6"],["4 1\n8 1 2 3","14"],["4 4\n5 1 4 3","5"]],
    approach: ["용량 C로 T대에 실을 수 있다면 용량 C+1은?",["역시 가능하다","불가능할 수 있다"],0,"같은 상자 묶음을 더 큰 트럭에 그대로 실을 수 있습니다."],
    decision: ["한 트럭에 다음 상자를 더 넣을 수 없으면?",["새 트럭을 한 대 쓴다","상자의 순서를 바꾼다"],0,"순서를 지키면서 가능한 만큼 싣는 것이 필요한 대수를 최소화합니다."],
    hints: ["가장 무거운 상자와 모든 상자 합이 탐색 경계입니다.","현재 용량으로 트럭을 몇 대 쓰는지 그리디로 계산하세요.","가능한 용량 중 가장 작은 값을 찾으세요."],
    pseudo: `
가장 무거운 상자부터 무게 총합까지를 탐색 범위로 둔다
중간 용량으로 트럭 대수를 센다
T대 이하면 오른쪽 범위를 줄인다
아니면 왼쪽 경계를 올린다
`,
    keys: ["용량이 커지면 가능 여부가 단조","상자 순서를 유지","가능한 최소값 찾기"],
    python: `
n, limit = map(int, input().split())
boxes = list(map(int, input().split()))
lo, hi = max(boxes), sum(boxes)
while lo < hi:
    cap = (lo + hi) // 2
    trucks = 1
    load = 0
    for w in boxes:
        if load + w > cap:
            trucks += 1
            load = 0
        load += w
    if trucks <= limit:
        hi = cap
    else:
        lo = cap + 1
print(lo)
`,
    java: `
import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), limit = s.nextInt();
        int[] boxes = new int[n];
        int lo = 0, hi = 0;
        for (int i = 0; i < n; i++) {
            boxes[i] = s.nextInt();
            lo = Math.max(lo, boxes[i]);
            hi += boxes[i];
        }
        while (lo < hi) {
            int cap = (lo+hi)/2, trucks = 1, load = 0;
            for (int w : boxes) {
                if (load+w > cap) { trucks++; load = 0; }
                load += w;
            }
            if (trucks <= limit) hi = cap;
            else lo = cap+1;
        }
        System.out.println(lo);
    }
}
`,
    trace: function(tokens,record){
 const limit=+tokens[1],boxes=tokens.slice(2).map(Number);
 let lo=Math.max(...boxes),hi=boxes.reduce((a,b)=>a+b,0);
 function show(msg,cap,loads,marker){record(msg,{'하한':lo,'상한':hi,'검토 용량':cap,'트럭 무게':loads},board([boxes.slice(0,6),boxes.slice(6),loads].filter(row=>row.length)),marker);}
 show('가장 무거운 상자와 무게 총합을 탐색 경계로 잡습니다.',lo,[],'lo, hi');
 while(lo<hi){const cap=(lo+hi)>>1,loads=[0];for(const w of boxes){if(loads.at(-1)+w>cap)loads.push(0);loads[loads.length-1]+=w;}
 if(loads.length<=limit)hi=cap;else lo=cap+1;
 show('용량 '+cap+'에서 '+loads.length+'대가 필요합니다.',cap,loads,'if trucks');}
 show('범위가 한 값으로 좁혀졌습니다.',lo,[],'print(');return lo;
}
  })
];
