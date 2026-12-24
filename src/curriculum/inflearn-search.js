import { defineLesson, board, active } from './lesson.js';


export default [
  defineLesson({
    id: "course-membership",
    title: "목록에 있는 수 확인",
    stage: "sort",
    tags: ["이분 탐색","검색"],
    time: "O((N+M) log N)",
    space: "O(N)",
    statement: "등록된 수의 목록을 받습니다. 각 질문의 수가 목록에 들어 있는지 확인하세요.",
    input: "첫 줄 N (1~12), 다음 줄에 등록 값 N개, 다음 줄 M (1~6), 마지막 줄에 질문 M개. 수는 −30~30.",
    output: "있으면 1, 없으면 0을 질문마다 한 줄씩 출력합니다.",
    ex: [["5\n4 2 -1 2 9\n3\n2 3 -1","1\n0\n1"],["1\n7\n2\n6 7","0\n1"]],
    approach: ["가운데 값이 질문보다 작으면?",["오른쪽을 계속 본다","왼쪽을 계속 본다"],0,"정렬된 목록에서 왼쪽은 가운데보다 클 수 없습니다."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["오른쪽을 계속 본다","왼쪽을 계속 본다"],0,"정렬된 목록에서 왼쪽은 가운데보다 클 수 없습니다."],
    hints: ["목록을 정렬한다.","가운데 값을 보고 절반을 제외한다.","값을 찾았으면 1, 끝까지 없으면 0을 기록한다."],
    keys: ["목록을 정렬한다.","가운데 값을 보고 절반을 제외한다.","값을 찾았으면 1, 끝까지 없으면 0을 기록한다."],
    pseudo: `
목록을 정렬한다.
가운데 값을 보고 절반을 제외한다.
값을 찾았으면 1, 끝까지 없으면 0을 기록한다.
`,
    python: `
from bisect import bisect_left
n = int(input())
a = sorted(map(int, input().split()))
m = int(input())
for target in map(int, input().split()):
    i = bisect_left(a, target)
    print(int(i < n and a[i] == target))
`,
    java: `
import java.util.*;

public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = s.nextInt();
        Arrays.sort(a);
        int m = s.nextInt();
        for (int j = 0; j < m; j++) {
            int target = s.nextInt(), lo = 0, hi = n;
            while (lo < hi) {
                int mid = (lo + hi) / 2;
                if (a[mid] < target) lo = mid + 1;
                else hi = mid;
            }
            System.out.println(lo < n && a[lo] == target ? 1 : 0);
        }
    }
}
`,
    trace: function(t,record){const n=+t[0],a=t.slice(1,n+1).map(Number).sort((x,y)=>x-y),out=[];record('목록을 작은 수부터 정렬합니다.',{},board([a]),'sorted');for(const target of t.slice(n+2).map(Number)){let lo=0,hi=n;while(lo<hi){const mid=(lo+hi)>>1;record('가운데 값 '+a[mid]+'과 '+target+'를 비교합니다.',{하한:lo,상한:hi,질문:target},board([a],[a.map((_,i)=>i===mid?active:undefined)]),'bisect_left(');if(a[mid]<target)lo=mid+1;else hi=mid;}out.push(Number(a[lo]===target));}return out.join('\n');}
  }),
  defineLesson({
    id: "course-palindrome",
    title: "한 글자를 빼서 회문 만들기",
    stage: "sort",
    tags: ["투 포인터","문자열"],
    time: "O(N)",
    space: "O(1)",
    statement: "문자열이 회문이면 0을, 한 글자를 빼면 회문이 될 수 있으면 1을, 둘 다 아니면 2를 출력하세요. 회문은 앞과 뒤에서 읽는 순서가 같은 문자열입니다.",
    input: "첫 줄 Q (1~5), 다음 Q줄에 길이 1~12 영어 소문자 문자열.",
    output: "입력 순서대로 판정 결과를 한 줄씩 출력합니다.",
    ex: [["3\nradar\nabca\nabcd","0\n1\n2"],["2\naaab\nx","1\n0"]],
    approach: ["양쪽 글자가 처음으로 다르면?",["왼쪽을 뺀 경우와 오른쪽을 뺀 경우를 확인한다","둘 다 뺀다"],0,"글자는 최대 한 개만 제거합니다."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["왼쪽을 뺀 경우와 오른쪽을 뺀 경우를 확인한다","둘 다 뺀다"],0,"글자는 최대 한 개만 제거합니다."],
    hints: ["양끝의 같은 글자를 줄인다.","처음 불일치에서 왼쪽 또는 오른쪽을 한 번 건너뛴다.","두 구간 중 하나라도 회문인지 검사한다."],
    keys: ["양끝의 같은 글자를 줄인다.","처음 불일치에서 왼쪽 또는 오른쪽을 한 번 건너뛴다.","두 구간 중 하나라도 회문인지 검사한다."],
    pseudo: `
양끝의 같은 글자를 줄인다.
처음 불일치에서 왼쪽 또는 오른쪽을 한 번 건너뛴다.
두 구간 중 하나라도 회문인지 검사한다.
`,
    python: `
def same(s, l, r):
    while l < r:
        if s[l] != s[r]:
            return False
        l, r = l+1, r-1
    return True

for _ in range(int(input())):
    s = input().strip()
    l, r = 0, len(s)-1
    while l < r and s[l] == s[r]:
        l, r = l+1,r-1
    print(0 if l >= r else 1 if same(s,l+1,r) or same(s,l,r-1) else 2)
`,
    java: `
import java.util.*;

public class Main {
    static boolean same(String x, int l, int r) {
        while (l < r) {
            if (x.charAt(l) != x.charAt(r)) return false;
            l++;
            r--;
        }
        return true;
    }

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int q = s.nextInt();
        for (int i = 0; i < q; i++) {
            String x = s.next();
            int l = 0, r = x.length() - 1;
            while (l < r && x.charAt(l) == x.charAt(r)) {
                l++;
                r--;
            }
            System.out.println(l >= r ? 0 : (same(x, l + 1, r) || same(x, l, r - 1) ? 1 : 2));
        }
    }
}
`,
    trace: function(t,record){const out=[];function same(s,l,r){while(l<r){if(s[l]!==s[r])return false;l++;r--;}return true;}for(const s of t.slice(1)){let l=0,r=s.length-1;const show=(text,marker)=>record(text,{왼쪽:l,오른쪽:r},board([[...s]],[[...s].map((_,i)=>i===l||i===r?active:undefined)]),marker);show('양쪽 끝에서 비교합니다.','l, r = 0');while(l<r&&s[l]===s[r]){l++;r--;}const ans=l>=r?0:same(s,l+1,r)||same(s,l,r-1)?1:2;out.push(ans);show('판정 결과는 '+ans+'입니다.','print');}return out.join('\n');}
  }),
  defineLesson({
    id: "course-queues",
    title: "두 줄의 합을 같게",
    stage: "graph",
    tags: ["큐","투 포인터"],
    time: "O(N)",
    space: "O(N)",
    statement: "두 줄의 맨 앞 수를 꺼내 다른 줄의 맨 뒤에 붙이는 동작을 할 수 있어요. 두 줄 합을 같게 만드는 최소 동작 수를 구하세요.",
    input: "첫 줄 N (1~6). 다음 두 줄에 1~15인 수 N개씩.",
    output: "최소 동작 수, 불가능하면 −1.",
    ex: [["3\n1 2 3\n1 1 2","1"],["2\n1 2\n1 5","-1"]],
    approach: ["지금 두 줄의 합이 다르면 먼저 어느 줄을 움직일까요?",["합이 큰 줄","합이 작은 줄"],0,"양수만 있으므로 큰 합을 줄이는 방향으로 옮깁니다."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["합이 큰 줄","합이 작은 줄"],0,"양수만 있으므로 큰 합을 줄이는 방향으로 옮깁니다."],
    hints: ["전체가 홀수이면 바로 불가능하다.","합이 큰 줄의 맨 앞을 다른 줄의 뒤로 옮긴다.","포인터가 원래 순서를 한 바퀴씩 지나면 더 볼 상태가 없다."],
    keys: ["전체가 홀수이면 바로 불가능하다.","합이 큰 줄의 맨 앞을 다른 줄의 뒤로 옮긴다.","포인터가 원래 순서를 한 바퀴씩 지나면 더 볼 상태가 없다."],
    pseudo: `
전체가 홀수이면 바로 불가능하다.
합이 큰 줄의 맨 앞을 다른 줄의 뒤로 옮긴다.
포인터가 원래 순서를 한 바퀴씩 지나면 더 볼 상태가 없다.
`,
    python: `
n = int(input())
a = list(map(int, input().split()))
b = list(map(int, input().split()))
values = a+b
total = sum(values)
target = total//2
current = sum(a)
left, right = 0, n
answer = -1
if total % 2 == 0:
    while left < 2*n and right < 3*n:
        if current == target:
            answer = left+right-n
            break
        if current > target:
            current -= values[left%(2*n)]
            left += 1
        else:
            current += values[right%(2*n)]
            right += 1
print(answer)
`,
    java: `
import java.util.*;

public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int n = s.nextInt();
        int[] a = new int[2 * n];
        int total = 0, current = 0;
        for (int i = 0; i < 2 * n; i++) {
            a[i] = s.nextInt();
            total += a[i];
            if (i < n) current += a[i];
        }
        int left = 0, right = n, answer = -1, target = total / 2;
        if (total % 2 == 0)
            while (left < 2 * n && right < 3 * n) {
                if (current == target) {
                    answer = left + right - n;
                    break;
                }
                if (current > target) {
                    current -= a[left % (2 * n)];
                    left++;
                } else {
                    current += a[right % (2 * n)];
                    right++;
                }
            }
        System.out.println(answer);
    }
}
`,
    trace: function(t,record){const n=+t[0],values=t.slice(1).map(Number),total=values.reduce((x,y)=>x+y,0),target=total/2;let current=values.slice(0,n).reduce((x,y)=>x+y,0),l=0,r=n;function show(msg,marker){const row=(from,to)=>Array.from({length:Math.max(0,to-from)},(_,i)=>values[(from+i)%(2*n)]);record(msg,{'왼쪽 합':current,'오른쪽 합':total-current},board([row(l,r),row(r,l+2*n)]),marker);}show('두 줄의 합을 비교합니다.','current =');if(total%2===0)while(l<2*n&&r<3*n){if(current===target){show('두 합이 같아졌습니다.','answer =');return l+r-n;}if(current>target){current-=values[l%(2*n)];l++;}else{current+=values[r%(2*n)];r++;}show('합이 큰 줄에서 수 하나를 옮깁니다.','current > target');}show('두 합을 같게 만들 수 없습니다.','print');return -1;}
  }),
  defineLesson({
    id: "course-baseball",
    title: "세 자리 숫자 단서 맞추기",
    stage: "search",
    tags: ["완전탐색","숫자 야구"],
    time: "O(Q·5³)",
    space: "O(Q)",
    statement: "비밀 숫자는 1~5 중 서로 다른 세 자리입니다. 시도마다 자리까지 맞은 개수와, 숫자는 맞고 자리가 다른 개수가 주어집니다. 모든 단서를 만족하는 비밀 숫자의 수를 구하세요.",
    input: "첫 줄 Q (1~5), 다음 Q줄에 서로 다른 1~5로 된 세 자리 시도와 두 개수.",
    output: "조건을 만족하는 후보의 수.",
    ex: [["1\n123 3 0","1"],["1\n123 2 1","0"]],
    approach: ["자리는 다르지만 같은 숫자가 있다면?",["두 번째 개수에 포함한다","자리까지 맞은 개수에도 포함한다"],0,"자리까지 맞는 개수와 위치만 다른 개수는 따로 셉니다."],
    decision: ["이 알고리즘에서 어떤 규칙을 적용할까요?",["두 번째 개수에 포함한다","자리까지 맞은 개수에도 포함한다"],0,"자리까지 맞는 개수와 위치만 다른 개수는 따로 셉니다."],
    hints: ["서로 다른 세 자리 후보를 만든다.","각 단서에서 자리까지 맞은 개수를 센다.","공통 숫자 수에서 자리까지 맞은 개수를 빼고 단서와 비교한다."],
    keys: ["서로 다른 세 자리 후보를 만든다.","각 단서에서 자리까지 맞은 개수를 센다.","공통 숫자 수에서 자리까지 맞은 개수를 빼고 단서와 비교한다."],
    pseudo: `
서로 다른 세 자리 후보를 만든다.
각 단서에서 자리까지 맞은 개수를 센다.
공통 숫자 수에서 자리까지 맞은 개수를 빼고 단서와 비교한다.
`,
    python: `
from itertools import permutations
q = int(input())
clues = []
for _ in range(q):
    guess, exact, misplaced = input().split()
    clues.append((guess,int(exact),int(misplaced)))
candidates = list(map(''.join, permutations('12345',3)))
for guess, exact, misplaced in clues:
    candidates = [p for p in candidates if sum(a==b for a,b in zip(p,guess)) == exact and sum(x in guess for x in p) == exact+misplaced]
print(len(candidates))
`,
    java: `
import java.util.*;

public class Main {

    public static void main(String[] args) {
        Scanner s = new Scanner(System.in);
        int q = s.nextInt();
        String[] guess = new String[q];
        int[] exact = new int[q], misplaced = new int[q];
        for (int i = 0; i < q; i++) {
            guess[i] = s.next();
            exact[i] = s.nextInt();
            misplaced[i] = s.nextInt();
        }
        int count = 0;
        for (int a = 1; a <= 5; a++)
            for (int b = 1; b <= 5; b++)
                for (int c = 1; c <= 5; c++) {
                    if (a == b || a == c || b == c) continue;
                    String p = "" + a + b + c;
                    boolean ok = true;
                    for (int i = 0; i < q; i++) {
                        int x = 0, y = 0;
                        for (int j = 0; j < 3; j++) {
                            if (p.charAt(j) == guess[i].charAt(j)) x++;
                            for (int k = 0; k < 3; k++) if (p.charAt(j) == guess[i].charAt(k)) y++;
                        }
                        if (x != exact[i] || y != exact[i] + misplaced[i]) {
                            ok = false;
                            break;
                        }
                    }
                    if (ok) count++;
                }
        System.out.println(count);
    }
}
`,
    trace: function(t,record){let pool=[];for(let a=1;a<=5;a++)for(let b=1;b<=5;b++)for(let c=1;c<=5;c++)if(a!==b&&a!==c&&b!==c)pool.push(''+a+b+c);record('서로 다른 세 자리 후보를 준비합니다.',{후보수:pool.length},board([pool.slice(0,8)]),'permutations');for(let i=1;i<t.length;i+=3){const guess=t[i],x=+t[i+1],y=+t[i+2];pool=pool.filter(p=>[...p].filter((v,j)=>v===guess[j]).length===x&&[...p].filter(v=>guess.includes(v)).length===x+y);record(guess+' 단서를 적용한 뒤 남은 후보를 셉니다.',{후보수:pool.length},board([pool.slice(0,8)]),'candidates = [p');}return pool.length;}
  })
];
