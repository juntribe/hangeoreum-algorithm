import { defineLesson, board, matrix } from './lesson.js';

function show(record, message, values, line) {
  const row = values.length ? values : ['없음'];
  const rows = Array.from({length:Math.ceil(row.length/7)}, (_,i)=>row.slice(i*7,i*7+7));
  record(message, {'상태':row}, board(rows), line);
}
export default [
  defineLesson({
    id: "course-lotto-rank",
    title: "가려진 복권 번호의 순위",
    stage: "practice",
    tags: ["구현"],
    time: "O(N²)",
    space: "O(N)",
    statement: "복권의 0은 알아볼 수 없는 번호입니다. 6개 일치가 1위이고, 이후 한 개씩 덜 맞을 때 순위가 한 단계 내려갑니다. 1개 이하 일치는 6위입니다. 가능한 최고와 최저 순위를 구하세요.",
    input: "복권 번호 6개, 당첨 번호 6개를 두 줄에 입력합니다. 1~45이며 복권의 가려진 숫자만 0입니다. 각 줄의 0 이외 번호는 서로 다릅니다.",
    output: "최고 순위와 최저 순위.",
    ex: [["0 2 9 7 5 6\n1 2 3 4 5 6","3 4"],["1 2 3 4 5 6\n1 2 3 4 5 6","1 1"]],
    approach: ["최고 순위 계산에 0은 몇 개 반영하나요?",["모든 0을 일치로 센다","0을 전부 제외한다"],0,"최선의 경우 가려진 값은 남은 당첨 번호가 됩니다."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["모든 0을 일치로 센다","0을 전부 제외한다"],0,"최선의 경우 가려진 값은 남은 당첨 번호가 됩니다."],
    hints: ["확정된 일치를 센다.","가려진 값을 더한 최대 일치를 구한다.","최대와 최소 일치를 각각 순위로 바꾼다."],
    keys: ["확정된 일치를 센다.","가려진 값을 더한 최대 일치를 구한다.","최대와 최소 일치를 각각 순위로 바꾼다."],
    pseudo: `
확정된 일치를 센다.
가려진 값을 더한 최대 일치를 구한다.
최대와 최소 일치를 각각 순위로 바꾼다.
`,
    python: `
a=list(map(int,input().split()))
b=list(map(int,input().split()))
same=sum(x in b for x in a)
print(min(6,7-same-a.count(0)),min(6,7-same))
`,
    java: `
import java.util.*;

public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int[] a = new int[6], b = new int[6];
        int zero = 0, same = 0;
        for (int i = 0; i < 6; i++) {
            a[i] = s.nextInt();
            if (a[i] == 0) zero++;
        }
        for (int i = 0; i < 6; i++) b[i] = s.nextInt();
        for (int x : a) for (int y : b) if (x == y) same++;
        System.out.println(Math.min(6, 7 - same - zero) + " " + Math.min(6, 7 - same));
    }
}
`,
    trace: function(t,r){const a=t.slice(0,6).map(Number),b=t.slice(6).map(Number);show(r,"복권과 당첨 번호를 비교합니다.",a,"same");const same=a.filter(x=>b.includes(x)).length,zero=a.filter(x=>x===0).length;show(r,"확정 일치와 가려진 번호의 수를 따로 셉니다.",[same,zero],"print");return Math.min(6,7-same-zero)+" "+Math.min(6,7-same);}
  }),
  defineLesson({
    id: "course-base-primes",
    title: "진법 숫자 사이의 소수",
    stage: "practice",
    tags: ["진법·소수"],
    time: "O(log N·√P)",
    space: "O(log N)",
    statement: "N을 K진수로 바꾸어 0을 기준으로 숫자 덩어리를 나눕니다. 각 덩어리를 십진 정수로 읽고 소수인 횟수를 셉니다.",
    input: "첫 줄 N K (1 ≤ N ≤ 63, 2 ≤ K ≤ 9).",
    output: "소수 덩어리 수.",
    ex: [["13 2","1"],["22 3","1"]],
    approach: ["변환 뒤 나온 덩어리 11은 어떻게 읽나요?",["십진수 11","K진수 11"],0,"덩어리는 십진 정수로 해석해 소수인지 판단해요."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["십진수 11","K진수 11"],0,"덩어리는 십진 정수로 해석해 소수인지 판단해요."],
    hints: ["나머지로 진법 문자열을 만든다.","0 사이의 덩어리를 찾는다.","각 덩어리가 소수인지 검사한다."],
    keys: ["나머지로 진법 문자열을 만든다.","0 사이의 덩어리를 찾는다.","각 덩어리가 소수인지 검사한다."],
    pseudo: `
나머지로 진법 문자열을 만든다.
0 사이의 덩어리를 찾는다.
각 덩어리가 소수인지 검사한다.
`,
    python: `
n,k=map(int,input().split())
digits=''
while n:
    digits=str(n%k)+digits
    n//=k
def prime(x):
    if x<2: return False
    d=2
    while d*d<=x:
        if x%d==0: return False
        d+=1
    return True
print(sum(prime(int(p)) for p in digits.split('0') if p))
`,
    java: `
import java.util.*;

public class Main {
    static boolean prime(int x) {
        if (x < 2) return false;
        for (int i = 2; i * i <= x; i++) if (x % i == 0) return false;
        return true;
    }

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), k = s.nextInt(), answer = 0;
        String digits = "";
        while (n > 0) {
            digits = (n % k) + digits;
            n /= k;
        }
        int value = 0;
        for (int i = 0; i <= digits.length(); i++) {
            if (i == digits.length() || digits.charAt(i) == '0') {
                if (prime(value)) answer++;
                value = 0;
            } else value = value * 10 + digits.charAt(i) - '0';
        }
        System.out.println(answer);
    }
}
`,
    trace: function(t,r){const [n,k]=t.map(Number),s=n.toString(k);show(r,k+"진수로 바꿉니다.",[...s],"digits=");let count=0;for(const p of s.split("0").filter(Boolean)){const x=+p;let is=x>=2;for(let d=2;is&&d*d<=x;d++)if(x%d===0)is=false;if(is)count++;show(r,p+"를 십진 정수로 읽고 소수인지 검사합니다.",[x,is?"소수":"제외"],"prime");}return count;}
  }),
  defineLesson({
    id: "course-parking",
    title: "차량별 주차 시간과 요금",
    stage: "practice",
    tags: ["시뮬레이션"],
    time: "O(N+C)",
    space: "O(C)",
    statement: "각 차량의 하루 주차 시간을 합해 요금을 계산합니다. 출차 기록이 없으면 마감 분에 출차했다고 보고, 기본 시간을 넘긴 분량은 추가 단위로 올림합니다.",
    input: "첫 줄 기본시간 기본요금 추가단위 추가요금 마감분 (1~100). 다음 줄 차량 수 C와 기록 수 N (1≤C≤4, 1≤N≤10). 이후 시간(분), 차량번호(1~C), IN 또는 OUT이 시간순으로 주어집니다. 모든 차량은 한 번 이상 입차합니다.",
    output: "차량 번호 순으로 요금을 한 줄씩 출력합니다.",
    ex: [["10 5 4 2 40\n2 5\n0 1 IN\n4 2 IN\n8 1 OUT\n20 1 IN\n31 1 OUT","11\n19"],["10 5 4 2 40\n1 2\n0 1 IN\n10 1 OUT","5"]],
    approach: ["같은 차가 두 번 주차하면?",["시간을 먼저 합한다","각 기록에 기본요금을 따로 매긴다"],0,"기본요금은 하루 누적 시간에 한 번 적용해요."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["시간을 먼저 합한다","각 기록에 기본요금을 따로 매긴다"],0,"기본요금은 하루 누적 시간에 한 번 적용해요."],
    hints: ["입차 시각을 차량별로 저장한다.","출차나 마감 때 시간을 더한다.","초과 시간을 단위로 올림해 요금을 계산한다."],
    keys: ["입차 시각을 차량별로 저장한다.","출차나 마감 때 시간을 더한다.","초과 시간을 단위로 올림해 요금을 계산한다."],
    pseudo: `
입차 시각을 차량별로 저장한다.
출차나 마감 때 시간을 더한다.
초과 시간을 단위로 올림해 요금을 계산한다.
`,
    python: `
base,fee,unit,extra,end=map(int,input().split())
c,n=map(int,input().split())
start=[-1]*(c+1)
total=[0]*(c+1)
for _ in range(n):
    minute,car,op=input().split()
    minute,car=int(minute),int(car)
    if op=='IN': start[car]=minute
    else:
        total[car]+=minute-start[car]
        start[car]=-1
for car in range(1,c+1):
    if start[car]>=0: total[car]+=end-start[car]
    print(fee+(max(0,total[car]-base)+unit-1)//unit*extra)
`,
    java: `
import java.util.*;

public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int base = s.nextInt(), fee = s.nextInt(), unit = s.nextInt(), extra = s.nextInt();
        int end = s.nextInt(), c = s.nextInt(), n = s.nextInt();
        int[] start = new int[c + 1], total = new int[c + 1];
        Arrays.fill(start, -1);
        for (int i = 0; i < n; i++) {
            int time = s.nextInt(), car = s.nextInt();
            String op = s.next();
            if (op.equals("IN")) start[car] = time;
            else {
                total[car] += time - start[car];
                start[car] = -1;
            }
        }
        for (int car = 1; car <= c; car++) {
            if (start[car] >= 0) total[car] += end - start[car];
            System.out.println(fee + (Math.max(0, total[car] - base) + unit - 1) / unit * extra);
        }
    }
}
`,
    trace: function(t,r){const [base,fee,unit,extra,end,c,n]=t.map(Number),inside=Array(c+1).fill(-1),total=Array(c+1).fill(0);show(r,"차량별 주차 시간을 기록합니다.",total.slice(1),"start=");for(let i=0;i<n;i++){const [time,car,op]=t.slice(7+i*3,10+i*3);if(op==="IN")inside[car]=+time;else{total[car]+=+time-inside[car];inside[car]=-1;}show(r,car+"번 차량의 입출차를 처리합니다.",total.slice(1),"total[car]");}const out=[];for(let car=1;car<=c;car++){if(inside[car]>=0)total[car]+=end-inside[car];out.push(fee+Math.ceil(Math.max(0,total[car]-base)/unit)*extra);}show(r,"마감 뒤 차량별 요금을 계산합니다.",out,"print");return out.join("\n");}
  }),
  defineLesson({
    id: "course-personality",
    title: "선택지로 두 성향 비교",
    stage: "practice",
    tags: ["집계"],
    time: "O(N)",
    space: "O(1)",
    statement: "AB, CD, EF, GH 네 성향 쌍을 비교합니다. 선택 1~3은 질문 앞 글자에 4−선택 점수를, 5~7은 뒤 글자에 선택−4 점수를 줍니다. 4는 중립입니다. 동점은 알파벳이 앞선 글자를 고릅니다.",
    input: "첫 줄 N (1~8), 다음 N줄에 두 글자와 선택(1~7). 질문의 두 문자는 AB, CD, EF, GH 중 한 쌍이며 순서는 바뀔 수 있습니다.",
    output: "쌍 순서대로 선택된 네 글자.",
    ex: [["3\nBA 2\nCD 7\nHG 5","BDEG"],["2\nAB 1\nAB 7","ACEG"]],
    approach: ["표기가 BA이고 1을 선택하면?",["B에 3점","A에 3점"],0,"질문에 적힌 순서가 기준이에요."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["B에 3점","A에 3점"],0,"질문에 적힌 순서가 기준이에요."],
    hints: ["앞뒤 성향을 분리한다.","4에서 차이만큼 해당 성향에 더한다.","쌍마다 누적 점수를 비교한다."],
    keys: ["앞뒤 성향을 분리한다.","4에서 차이만큼 해당 성향에 더한다.","쌍마다 누적 점수를 비교한다."],
    pseudo: `
앞뒤 성향을 분리한다.
4에서 차이만큼 해당 성향에 더한다.
쌍마다 누적 점수를 비교한다.
`,
    python: `
points=[0]*8
for _ in range(int(input())):
    pair,raw=input().split()
    v=int(raw)-4
    if v: points[ord(pair[0 if v<0 else 1])-65]+=abs(v)
result=''
for i in range(0,8,2):
    win=i if points[i]>=points[i+1] else i+1
    result+=chr(65+win)
print(result)
`,
    java: `
import java.util.*;

public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        int[] a = new int[8];
        for (int i = 0; i < n; i++) {
            String p = s.next();
            int x = s.nextInt() - 4;
            if (x != 0) a[p.charAt(x < 0 ? 0 : 1) - 'A'] += Math.abs(x);
        }
        String out = "";
        for (int i = 0; i < 8; i += 2) out += (char) ('A' + (a[i] >= a[i + 1] ? i : i + 1));
        System.out.println(out);
    }
}
`,
    trace: function(t,r){const a=Array(8).fill(0);show(r,"모든 성향을 0점으로 시작합니다.",a,"points=");for(let i=1;i<t.length;i+=2){const x=+t[i+1]-4;if(x)a[t[i].charCodeAt(x<0?0:1)-65]+=Math.abs(x);show(r,t[i]+" 성향 쌍의 점수를 갱신합니다.",a,"points[ord");}return [0,2,4,6].map(i=>String.fromCharCode(65+(a[i]>=a[i+1]?i:i+1))).join("");}
  }),
  defineLesson({
    id: "course-gifts",
    title: "다음 달에 가장 많이 받을 선물",
    stage: "practice",
    tags: ["방향별 집계"],
    time: "O(N²+M)",
    space: "O(N²)",
    statement: "한 쌍 중 지난달 상대에게 더 많이 준 사람이 다음 달 선물 하나를 받습니다. 횟수가 같으면 전체에서 준 수에서 받은 수를 뺀 값이 큰 사람이 받고, 그 값까지 같으면 선물을 주고받지 않습니다.",
    input: "첫 줄 N M (2≤N≤5, 0≤M≤12), 다음 M줄에 준 사람 번호와 받은 사람 번호 (1~N, 서로 다름).",
    output: "다음 달 선물을 가장 많이 받는 사람의 개수.",
    ex: [["3 4\n1 2\n1 2\n2 3\n3 2","2"],["2 2\n1 2\n2 1","0"]],
    approach: ["서로 준 개수가 같으면 무엇을 비교하나요?",["전체에서 준 수 − 받은 수","두 사람 번호"],0,"전체 선물 지수가 더 큰 사람이 하나를 받아요."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["전체에서 준 수 − 받은 수","두 사람 번호"],0,"전체 선물 지수가 더 큰 사람이 하나를 받아요."],
    hints: ["두 사람 사이의 기록을 센다.","각자의 전체 선물 지수를 계산한다.","한 쌍씩 비교해 받는 수를 누적한다."],
    keys: ["두 사람 사이의 기록을 센다.","각자의 전체 선물 지수를 계산한다.","한 쌍씩 비교해 받는 수를 누적한다."],
    pseudo: `
두 사람 사이의 기록을 센다.
각자의 전체 선물 지수를 계산한다.
한 쌍씩 비교해 받는 수를 누적한다.
`,
    python: `
n,m=map(int,input().split())
g=[[0]*n for _ in range(n)]
index=[0]*n
for _ in range(m):
    a,b=map(int,input().split()); a-=1; b-=1
    g[a][b]+=1; index[a]+=1; index[b]-=1
out=[0]*n
for a in range(n):
    for b in range(a+1,n):
        diff=g[a][b]-g[b][a]
        if diff==0: diff=index[a]-index[b]
        if diff>0: out[a]+=1
        elif diff<0: out[b]+=1
print(max(out))
`,
    java: `
import java.util.*;

public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt(), m = s.nextInt();
        int[][] g = new int[n][n];
        int[] index = new int[n], out = new int[n];
        for (int i = 0; i < m; i++) {
            int a = s.nextInt() - 1, b = s.nextInt() - 1;
            g[a][b]++;
            index[a]++;
            index[b]--;
        }
        for (int a = 0; a < n; a++)
            for (int b = a + 1; b < n; b++) {
                int d = g[a][b] - g[b][a];
                if (d == 0) d = index[a] - index[b];
                if (d > 0) out[a]++;
                else if (d < 0) out[b]++;
            }
        int max = 0;
        for (int x : out) max = Math.max(max, x);
        System.out.println(max);
    }
}
`,
    trace: function(t,r){const [n,m]=t.map(Number),g=matrix(n,n,0),index=Array(n).fill(0),out=[...index];for(let i=0;i<m;i++){const a=+t[2+2*i]-1,b=+t[3+2*i]-1;g[a][b]++;index[a]++;index[b]--;}show(r,"한 달의 선물 지수를 계산합니다.",index,"index[b]-=1");for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){const d=(g[a][b]-g[b][a])||(index[a]-index[b]);if(d>0)out[a]++;if(d<0)out[b]++;show(r,(a+1)+"번과 "+(b+1)+"번을 비교한 결과입니다.",out,"diff=");}return Math.max(...out);}
  })
];
