// Problem identifiers from the public Inflearn syllabus, in lesson order.
export const courseTitle = "세계 대회 진출자가 알려주는 코딩테스트 A to Z";
export const courseURL = "https://www.inflearn.com/course/%EC%84%B8%EA%B3%84%EB%8C%80%ED%9A%8C-%EC%BD%94%EB%94%A9%ED%85%8C%EC%8A%A4%ED%8A%B8-%ED%8C%8C%EC%9D%B4%EC%8D%AC?cid=333850";

export const courseGroups = [
  { label: "2. 기본 알고리즘", entries: [
    {"platform":"BOJ","number":10870,"title":"피보나치 수 5","topic":"피보나치","practice":"course-fibonacci","lectureId":224480},
    {"platform":"BOJ","number":4779,"title":"칸토어 집합","topic":"재귀","practice":"course-cantor","lectureId":224481},
    {"platform":"BOJ","number":6603,"title":"로또","topic":"조합","practice":"outfit","lectureId":224483},
    {"platform":"BOJ","number":1759,"title":"암호 만들기","topic":"조합","practice":"course-password","lectureId":224484},
    {"platform":"BOJ","number":10974,"title":"모든 순열","topic":"순열","practice":"lock-code","lectureId":224486},
  ] },
  { label: "3. 필수 알고리즘 1", entries: [
    {"platform":"BOJ","number":11650,"title":"좌표 정렬하기","topic":"정렬","practice":"course-points","lectureId":224490},
    {"platform":"BOJ","number":23246,"title":"Sport Climbing Combined","topic":"다중 기준 정렬","practice":"report-sort","lectureId":224491},
    {"platform":"BOJ","number":2503,"title":"숫자 야구","topic":"완전탐색","practice":"course-baseball","lectureId":224493},
    {"platform":"BOJ","number":1182,"title":"부분수열의 합","topic":"완전탐색","practice":"course-subset","lectureId":224494},
    {"platform":"BOJ","number":1342,"practice":"course-lucky","title":"행운의 문자열","topic":"백트래킹","lectureId":224495},
    {"platform":"BOJ","number":5585,"title":"거스름돈","topic":"그리디","practice":"coin-change","lectureId":224497},
    {"platform":"BOJ","number":1026,"title":"보물","topic":"그리디","practice":"course-treasure","lectureId":224498},
    {"platform":"BOJ","number":1461,"practice":"course-library","title":"도서관","topic":"그리디","lectureId":224499},
    {"platform":"BOJ","number":1149,"title":"RGB거리","topic":"동적 계획법","practice":"course-rgb","lectureId":224502},
    {"platform":"BOJ","number":11053,"title":"가장 긴 증가하는 부분 수열","topic":"동적 계획법","practice":"course-lis","lectureId":224503},
    {"platform":"BOJ","number":9251,"title":"LCS","topic":"동적 계획법","practice":"course-lcs","lectureId":224504},
    {"platform":"BOJ","number":12865,"title":"평범한 배낭","topic":"배낭 문제","practice":"snack-bag","lectureId":224505},
  ] },
  { label: "4. 실전 문제풀이 1", entries: [
    {"platform":"BOJ","number":1018,"practice":"course-chess-paint","title":"체스판 다시 칠하기","topic":"완전탐색","lectureId":224509},
    {"platform":"BOJ","number":3085,"practice":"course-candy","title":"사탕 게임","topic":"완전탐색","lectureId":224510},
    {"platform":"BOJ","number":1912,"title":"연속합","topic":"동적 계획법","practice":"course-kadane","lectureId":224511},
    {"platform":"BOJ","number":11726,"title":"2×n 타일링","topic":"동적 계획법","practice":"stairs","lectureId":224512},
    {"platform":"BOJ","number":1987,"practice":"course-alphabet-path","title":"알파벳","topic":"백트래킹","lectureId":224513},
    {"platform":"BOJ","number":2580,"practice":"course-sudoku-four","title":"스도쿠","topic":"백트래킹","lectureId":224514},
    {"platform":"BOJ","number":11054,"practice":"course-bitonic","title":"가장 긴 바이토닉 부분 수열","topic":"동적 계획법","lectureId":224515},
    {"platform":"BOJ","number":7579,"title":"앱","topic":"배낭 문제","practice":"snack-bag","lectureId":224516},
    {"platform":"BOJ","number":1931,"title":"회의실 배정","topic":"그리디","practice":"booth-select","lectureId":224517},
    {"platform":"BOJ","number":2133,"practice":"course-tile-three","title":"타일 채우기","topic":"동적 계획법","lectureId":224518},
  ] },
  { label: "5. 필수 알고리즘 2", entries: [
    {"platform":"BOJ","number":1920,"title":"수 찾기","topic":"이분 탐색","practice":"course-membership","lectureId":224522},
    {"platform":"BOJ","number":3020,"practice":"course-cave","title":"개똥벌레","topic":"이분 탐색","lectureId":224523},
    {"platform":"BOJ","number":2110,"practice":"course-router","title":"공유기 설치","topic":"매개변수 탐색","lectureId":224525},
    {"platform":"BOJ","number":13397,"title":"구간 나누기 2","topic":"매개변수 탐색","practice":"truck-capacity","lectureId":224526},
    {"platform":"BOJ","number":1806,"title":"부분합","topic":"투 포인터","practice":"shortest-sum","lectureId":224528},
    {"platform":"BOJ","number":17609,"title":"회문","topic":"투 포인터","practice":"course-palindrome","lectureId":224529},
  ] },
  { label: "6. 그래프 알고리즘", entries: [
    {"platform":"BOJ","number":1260,"practice":"course-graph-orders","title":"DFS와 BFS","topic":"그래프 순회","lectureId":224534},
    {"platform":"BOJ","number":2606,"title":"바이러스","topic":"그래프 순회","practice":"friend-groups","lectureId":224604},
    {"platform":"BOJ","number":2178,"title":"미로 탐색","topic":"BFS","practice":"maze-bfs","lectureId":224605},
    {"platform":"BOJ","number":1697,"title":"숨바꼭질","topic":"BFS","practice":"button-bfs","lectureId":224535},
    {"platform":"BOJ","number":2468,"title":"안전 영역","topic":"BFS","practice":"island-count","lectureId":224606},
    {"platform":"BOJ","number":7576,"title":"토마토","topic":"다중 시작점 BFS","practice":"fire-maze","lectureId":224607},
    {"platform":"BOJ","number":1753,"title":"최단경로","topic":"다익스트라","practice":"subway-dijkstra","lectureId":224537},
    {"platform":"BOJ","number":1504,"title":"특정한 최단 경로","topic":"다익스트라","practice":"subway-dijkstra","lectureId":224608},
    {"platform":"BOJ","number":13549,"practice":"course-free-jump","title":"숨바꼭질 3","topic":"0-1 BFS","lectureId":224609},
    {"platform":"BOJ","number":1238,"practice":"course-party","title":"파티","topic":"다익스트라","lectureId":224610},
  ] },
  { label: "7. 실전 문제풀이 2", entries: [
    {"platform":"프로그래머스","number":77484,"practice":"course-lotto-rank","title":"로또의 최고 순위와 최저 순위","topic":"구현","lectureId":226870},
    {"platform":"프로그래머스","number":77485,"title":"행렬 테두리 회전하기","topic":"격자 회전","practice":"seat-rotate","lectureId":226871},
    {"platform":"프로그래머스","number":77486,"title":"다단계 칫솔 판매","topic":"트리","practice":"folder-size","lectureId":226872},
    {"platform":"프로그래머스","number":92334,"title":"신고 결과 받기","topic":"집합","practice":"attendance","lectureId":226873},
    {"platform":"프로그래머스","number":92335,"practice":"course-base-primes","title":"k진수에서 소수 개수 구하기","topic":"진법·소수","lectureId":226874},
    {"platform":"프로그래머스","number":92341,"practice":"course-parking","title":"주차 요금 계산","topic":"시뮬레이션","lectureId":226875},
    {"platform":"프로그래머스","number":92342,"practice":"course-archery","title":"양궁대회","topic":"완전탐색","lectureId":226876},
    {"platform":"프로그래머스","number":92343,"practice":"course-sheep-wolf","title":"양과 늑대","topic":"백트래킹","lectureId":226877},
    {"platform":"프로그래머스","number":92344,"title":"파괴되지 않은 건물","topic":"2차원 누적합","practice":"farm-sum","lectureId":226886},
    {"platform":"프로그래머스","number":92345,"practice":"course-vanishing-tiles","title":"사라지는 발판","topic":"게임 탐색","lectureId":226887},
    {"platform":"프로그래머스","number":118666,"practice":"course-personality","title":"성격 유형 검사하기","topic":"구현","lectureId":226888},
    {"platform":"프로그래머스","number":118667,"title":"두 큐 합 같게 만들기","topic":"큐·투 포인터","practice":"course-queues","lectureId":226889},
    {"platform":"프로그래머스","number":118668,"title":"코딩 테스트 공부","topic":"동적 계획법","practice":"snack-bag","lectureId":226890},
    {"platform":"프로그래머스","number":118669,"title":"등산코스 정하기","topic":"그래프 최단 경로","practice":"subway-dijkstra","lectureId":226891},
    {"platform":"프로그래머스","number":118670,"title":"행렬과 연산","topic":"덱","practice":"sushi-rail","lectureId":226892},
    {"platform":"프로그래머스","number":258712,"practice":"course-gifts","title":"가장 많이 받은 선물","topic":"해시","lectureId":226893},
    {"platform":"프로그래머스","number":258711,"title":"도넛과 막대 그래프","topic":"그래프","practice":"friend-groups","lectureId":226894},
    {"platform":"프로그래머스","number":258709,"title":"주사위 고르기","topic":"조합·이분 탐색","practice":"outfit","lectureId":226895},
    {"platform":"프로그래머스","number":258707,"practice":"course-card-rounds","title":"n + 1 카드게임","topic":"그리디","lectureId":226896},
    {"platform":"프로그래머스","number":258705,"title":"산 모양 타일링","topic":"동적 계획법","practice":"stairs","lectureId":226897},
  ] },
];

export const courseReferences = new Map();
for (const { label, entries } of courseGroups) {
  for (const { practice, ...entry } of entries) {
    const reference = { ...entry, section: label, related: !practice.startsWith('course-') };
    const references = courseReferences.get(practice);
    if (references) references.push(reference);
    else courseReferences.set(practice, [reference]);
  }
}

export function originalProblemURL({ platform, number }) {
  return platform === 'BOJ'
    ? 'https://acmicpc.net/problem/' + number
    : 'https://school.programmers.co.kr/learn/courses/30/lessons/' + number;
}
