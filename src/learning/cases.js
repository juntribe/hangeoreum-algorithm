// Cases within the published input constraints, verified by the reference solutions.
const boundaryCases = {
  "add-two": [
    "9 9",
    "18",
    "두 수가 최댓값"
  ],
  "apple-split": [
    "2 5",
    "0 2",
    "바구니보다 사과가 적음"
  ],
  "receipt": [
    "1\npear 9000 5",
    "pear 45000\nTOTAL 45000",
    "물건 하나와 최대 단가·수량"
  ],
  "even-odd-light": [
    "4\n0 20 19 0",
    "GGRG",
    "0과 범위 끝의 홀짝"
  ],
  "piggy-bank": [
    "4 10\n1 2 3 4",
    "4",
    "마지막 날에 목표와 정확히 같음"
  ],
  "block-pyramid": [
    "6",
    "     *\n    ***\n   *****\n  *******\n *********\n***********",
    "최대 높이와 왼쪽 정렬 공백"
  ],
  "handshake": [
    "7",
    "21",
    "최대 인원"
  ],
  "sum-race": [
    "1000000000",
    "500000000500000000",
    "최대 입력과 큰 정수"
  ],
  "pass-check": [
    "10000\n1\nN^2",
    "PASS",
    "연산 수가 제한과 정확히 같음"
  ],
  "tallest": [
    "4\n20 20 20 20",
    "20 1",
    "최댓값이 전부 동률"
  ],
  "reverse-train": [
    "4\n3 3 2 3",
    "3 2 3 3",
    "짝수 길이와 중복값"
  ],
  "seat-rotate": [
    "1\n99",
    "99",
    "한 칸 회전"
  ],
  "palindrome": [
    "abba",
    "YES",
    "짝수 길이 회문"
  ],
  "caesar": [
    "az\n25",
    "zy",
    "알파벳 경계 순환"
  ],
  "compress": [
    "aaaaaaaaaaaa",
    "a12",
    "연속 횟수가 두 자리"
  ],
  "robot-cmd": [
    "2\nULDRR",
    "2 2",
    "여러 방향에서 격자 밖 명령"
  ],
  "snail": [
    "1",
    "1",
    "한 칸 달팽이"
  ],
  "block-drop": [
    "5 1\n#\n.\n#\n.\n#",
    ".\n.\n#\n#\n#",
    "한 열에서 블록 순서 유지"
  ],
  "plate-stack": [
    "4\npop\npush 9\npop\npop",
    "EMPTY\n9\nEMPTY",
    "빈 스택을 두 번 꺼냄"
  ],
  "bracket": [
    "[]][",
    "NO",
    "짝 수와 종류는 같지만 빈 스택에서 닫힘"
  ],
  "warmer-day": [
    "4\n-20 -20 -19 -19",
    "2 1 0 0",
    "같은 기온은 더 따뜻한 날에서 제외"
  ],
  "ride-queue": [
    "2 4\n1 3",
    "1 2\n2\n2",
    "남은 손님이 좌석 수보다 적음"
  ],
  "circle-out": [
    "4 1",
    "1 2 3 4",
    "한 칸씩 제거"
  ],
  "sushi-rail": [
    "5 3\n3 6 4 2 1",
    "L 0\n3 6 4 2 1",
    "목표 접시가 처음부터 맨 앞"
  ],
  "window-peak": [
    "5 5\n4 4 -20 4 4",
    "4",
    "K가 N과 같고 최고 기온이 여러 번 나옴"
  ],
  "webtoon-cache": [
    "1 5\n7 7 8 8 7",
    "3\n7",
    "한 화만 저장할 수 있고 같은 화를 이어서 엶"
  ],
  "attendance": [
    "5\na\nb\na\na\nb",
    "a\nb",
    "세 번 등장한 이름을 한 번만 출력"
  ],
  "fruit-stock": [
    "3\nin pear 20\nout pear 20\nin apple 1",
    "apple 1\npear 0",
    "재고 0과 이름 정렬"
  ],
  "anagram": [
    "4\na\nb\na\nb",
    "a a\nb b",
    "완전히 같은 단어도 모두 보존"
  ],
  "bubble-sort": [
    "4\n9 3 9 3",
    "3 3 9 9",
    "중복 키 보존"
  ],
  "insertion-cards": [
    "4\n9 9 9 9",
    "9 9 9 9\n0",
    "동일한 카드는 이동하지 않음"
  ],
  "report-sort": [
    "3\nzoe 0\nada 0\nbea 0",
    "ada 0\nbea 0\nzoe 0",
    "점수가 같으면 이름순"
  ],
  "updown": [
    "4 4",
    "2 3 4\n3",
    "목표가 탐색 범위의 오른쪽 끝"
  ],
  "locker-search": [
    "3 7\n7 7 7",
    "0",
    "중복된 번호 중 첫 위치"
  ],
  "lamp-radius": [
    "20 1\n0",
    "20",
    "가로등 하나가 거리 한쪽 끝에 있음"
  ],
  "two-boxes": [
    "3 8\n4 4 9",
    "4 4",
    "무게가 같은 서로 다른 두 상자"
  ],
  "visit-window": [
    "4 4\n1 0 2 20",
    "23",
    "창 길이가 전체 길이와 같음"
  ],
  "shortest-sum": [
    "4 200\n20 20 20 20",
    "0",
    "전부 더해도 목표에 미달"
  ],
  "rain-sum": [
    "1\n0\n2\n1 1\n1 1",
    "0\n0",
    "한 날짜와 반복 질의"
  ],
  "fast-queries": [
    "1 2\n9\n1 1\n1 1",
    "9\n9",
    "한 원소와 반복 질의"
  ],
  "farm-sum": [
    "1 3\n0 9 1\n2\n1 2 1 2\n1 2 1 3",
    "9\n10",
    "한 행과 한 칸 구역"
  ],
  "matryoshka": [
    "3 4",
    "40",
    "분기 수와 깊이가 모두 최대"
  ],
  "hanoi": [
    "1",
    "1\n1 3",
    "원판 한 개"
  ],
  "folder-size": [
    "4\n4 2 1 0\n4 3\n1 4\n3 2",
    "7",
    "부모 번호가 자식보다 크고 입력도 부모 순서가 아님"
  ],
  "mural-tiles": [
    "8\n00000000\n00000000\n00000000\n00000000\n00000000\n00000000\n00000000\n00000001",
    "10 1",
    "마지막 한 칸만 색이 다름"
  ],
  "all-lights": [
    "3",
    "000\n001\n010\n011\n100\n101\n110\n111",
    "뒤쪽 전등을 정한 뒤 앞 전등으로 되돌아옴"
  ],
  "outfit": [
    "4 4",
    "1 2 3 4",
    "전부 선택하는 한 가지 조합"
  ],
  "lock-code": [
    "2",
    "1 2\n2 1",
    "두 자리의 사전 순서"
  ],
  "queens": [
    "5",
    "10",
    "최대 체스판"
  ],
  "coin-change": [
    "3000",
    "6",
    "최대 금액"
  ],
  "booth-select": [
    "4\n6 8\n0 2\n2 6\n1 8",
    "3",
    "끝 시각과 다음 시작 시각이 같음"
  ],
  "biggest-number": [
    "4\n1 10 100 11",
    "11110100",
    "한 숫자가 다른 숫자의 접두사"
  ],
  "fuel-stops": [
    "2\n20\n20 1",
    "400",
    "도시 둘, 마지막 도시가 가장 싸도 쓰지 않음"
  ],
  "min-brackets": [
    "999",
    "999",
    "기호 없이 수 하나"
  ],
  "clay-merge": [
    "1\n7",
    "0",
    "덩어리가 하나뿐"
  ],
  "maze-bfs": [
    "2 2\n.#\n#.",
    "-1",
    "출발·도착만 열려 대각선으로 막힘"
  ],
  "island-count": [
    "1 5\n10101",
    "3",
    "한 행에서 떨어진 땅"
  ],
  "fire-maze": [
    "3 3\n#F#\n.J.\n#F#",
    "2",
    "불이 두 지점에서 시작해도 앞서 나가면 생존"
  ],
  "button-bfs": [
    "30 29 30",
    "1",
    "최댓값 바로 아래에서 시작"
  ],
  "leaf-count": [
    "2\n1",
    "1",
    "마디가 둘뿐"
  ],
  "er-heap": [
    "5\n9 0 9 0 9",
    "2 4 1 3 5",
    "최상·최하 등급의 동률을 각각 FIFO 처리"
  ],
  "org-depth": [
    "5\n3 4 5 1",
    "4",
    "직속 상사가 더 큰 번호인 일자형 조직"
  ],
  "running-median": [
    "4\n-30 30 -30 30",
    "-30\n-30\n-30\n-30",
    "범위 양 끝과 중복 중앙값"
  ],
  "one-transfer": [
    "1 5\n2\n3",
    "5",
    "갈아타는 시간이 바로 가는 시간과 같음"
  ],
  "subway-dijkstra": [
    "4 5 1 4\n1 2 10\n1 2 2\n2 3 1\n1 3 9\n3 4 1",
    "4",
    "같은 역의 평행 간선과 낡은 거리 후보"
  ],
  "delivery-town": [
    "4 3 6\n1 2 3\n2 3 3\n3 4 1",
    "3",
    "제한과 정확히 같은 마을 포함"
  ],
  "wall-break": [
    "2 4\n0110\n0010",
    "4",
    "벽을 먼저 부순 상태와 기회를 남긴 상태를 구분"
  ],
  "find-leader": [
    "1\n1\n2\n1 1",
    "1\n1",
    "혼자인 사람이 스스로 대장"
  ],
  "friend-groups": [
    "4 3\n1 2\n2 1\n2 2",
    "3",
    "중복 관계와 자신을 잇는 관계"
  ],
  "same-group": [
    "3 5\n1 1 1\n0 2 3\n1 1 3\n0 1 3\n1 1 2",
    "YES\nNO\nYES",
    "자기 자신과 합치기 전후 질의"
  ],
  "build-order": [
    "4 4\n2 1\n2 1\n4 3\n3 2",
    "4 3 2 1",
    "같은 조건이 두 번 들어와 기다리는 개수가 2인 작업"
  ],
  "bridge-cost": [
    "3 4\n1 2 6\n1 2 1\n2 3 3\n1 3 12",
    "4",
    "평행 다리 중 싼 비용 선택"
  ],
  "stairs": [
    "10",
    "89",
    "최대 계단"
  ],
  "grid-paths": [
    "1 5\n..#..",
    "0",
    "한 행의 중간 벽"
  ],
  "snack-bag": [
    "3 4\n2 5\n2 6\n5 30",
    "11",
    "같은 무게의 서로 다른 물건과 한도 초과"
  ],
  "typo-fix": [
    "a\nbcdefa",
    "5",
    "앞쪽에 글자를 넣기만 해야 함"
  ],
  "park-day": [
    "4\n0 2 4\n2 4 3\n0 4 8\n4 5 1",
    "9",
    "앞 행사와 정확히 이어지는 일정"
  ],
  "truck-capacity": [
    "4 2\n10 1 1 10",
    "11",
    "목표 용량 바로 아래가 불가능"
  ],
  "power-restore": [
    "3 0\n3 1 5",
    "9",
    "송전선이 없어 각 마을에 발전기 필요"
  ],
  "course-fibonacci": [
    "12",
    "144",
    "연습 범위의 마지막 항"
  ],
  "course-cantor": [
    "3",
    "- -   - -         - -   - -",
    "재귀 깊이 3"
  ],
  "course-password": [
    "4 4\nz a b c",
    "abcz",
    "후보 글자를 전부 골라야 함"
  ],
  "course-points": [
    "3\n-20 1\n-20 -20\n-20 1",
    "-20 -20\n-20 1\n-20 1",
    "같은 가로 값과 중복 점"
  ],
  "course-subset": [
    "1 0\n2",
    "0",
    "공집합은 답에 포함하지 않음"
  ],
  "course-treasure": [
    "3\n2 2 2\n9 0 1",
    "20",
    "한 수열의 값이 모두 같음"
  ],
  "course-rgb": [
    "2\n5 5 5\n5 5 5",
    "10",
    "색 비용이 모두 동률"
  ],
  "course-lis": [
    "4\n2 2 2 2",
    "1",
    "같은 수로는 길이가 늘지 않음"
  ],
  "course-lcs": [
    "ABC\nXYZ",
    "0",
    "두 문자열에 같은 글자가 없음"
  ],
  "course-kadane": [
    "4\n-9 -4 -7 -2",
    "-2",
    "모든 원소가 음수"
  ],
  "course-membership": [
    "2\n-30 30\n3\n-30 0 30",
    "1\n0\n1",
    "양쪽 끝 값과 가운데의 없는 값"
  ],
  "course-palindrome": [
    "1\nabccbxa",
    "1",
    "처음 불일치에서 오른쪽을 건너뛰어야 함"
  ],
  "course-queues": [
    "1\n4\n4",
    "0",
    "처음부터 같은 합"
  ],
  "course-baseball": [
    "2\n123 3 0\n321 3 0",
    "0",
    "서로 모순되는 단서"
  ],
  "course-lucky": [
    "aaa",
    "0",
    "같은 글자만 있음"
  ],
  "course-library": [
    "4 3\n2 4 5 8",
    "12",
    "한 방향에만 놓인 책"
  ],
  "course-chess-paint": [
    "3 3 3\nWWW\nWWW\nWWW",
    "4",
    "홀수 한 변과 동일한 색"
  ],
  "course-candy": [
    "2\nAA\nAA",
    "2",
    "교환하지 않아도 최댓값"
  ],
  "course-alphabet-path": [
    "2 2\nAA\nAA",
    "1",
    "출발 뒤 모두 같은 글자"
  ],
  "course-sudoku-four": [
    "1 2 3 4\n3 4 1 2\n2 1 4 3\n4 3 2 1",
    "1 2 3 4\n3 4 1 2\n2 1 4 3\n4 3 2 1",
    "이미 완성된 보드"
  ],
  "course-bitonic": [
    "4\n2 2 2 2",
    "1",
    "중복값은 양쪽에서 모두 제외"
  ],
  "course-tile-three": [
    "10",
    "571",
    "여러 폭의 추가 배치 누적"
  ],
  "course-cave": [
    "2 5\n1\n1",
    "0 3",
    "중앙의 세 높이가 모두 안전"
  ],
  "course-router": [
    "4 4\n1\n2\n7\n12",
    "1",
    "모든 집에 설치해야 함"
  ],
  "course-graph-orders": [
    "5 3 3\n3 2\n3 1\n1 2",
    "3 1 2\n3 1 2",
    "번호 순서와 연결되지 않은 점"
  ],
  "course-free-jump": [
    "10 8 3",
    "5",
    "목표가 뒤쪽이면 걷기만 필요"
  ],
  "course-party": [
    "3 4 1\n1 2 1\n2 1 10\n2 3 1\n3 1 1",
    "3",
    "돌아오는 길이 직접 경로보다 짧음"
  ],
  "course-lotto-rank": [
    "0 0 0 0 0 0\n11 12 13 14 15 16",
    "1 6",
    "모든 번호가 가려짐"
  ],
  "course-base-primes": [
    "1 2",
    "0",
    "1은 소수가 아님"
  ],
  "course-parking": [
    "10 5 4 2 40\n1 1\n29 1 IN",
    "7",
    "미출차 차량 기본시간 1분 초과"
  ],
  "course-personality": [
    "1\nHG 4",
    "ACEG",
    "중립 선택과 동점"
  ],
  "course-gifts": [
    "3 1\n1 2",
    "2",
    "직접 기록이 없는 쌍도 지수로 비교"
  ],
  "course-archery": [
    "3\n1 1 1 0 0",
    "-1"
  ],
  "course-sheep-wolf": [
    "1\nS",
    "1"
  ],
  "course-vanishing-tiles": [
    "1 1\n1\n0 0 0 0",
    "0"
  ],
  "course-card-rounds": [
    "6 0\n1 2 3 4 5 6",
    "1"
  ]
};

const alignedProblems = new Set(['block-pyramid', 'course-cantor']);

export function extraCases(problemId) {
  const entry = boundaryCases[problemId];
  if (!entry) return [];
  const [input, expected, description] = entry;
  return [{ input, expected, label: '경계 사례', description, aligned: alignedProblems.has(problemId) }];
}

export function problemCases(problem) {
  return [
    ...problem.ex.map(([input, expected], i) => ({ input, expected, label: '예제 ' + (i + 1), aligned: alignedProblems.has(problem.id) })),
    ...extraCases(problem.id),
  ];
}
