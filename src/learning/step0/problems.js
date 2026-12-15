// 입문 0단계 '생각 기초': 코드 없이 순서, 값, 조건, 반복을 말로 생각해 보는 문제들.
// 문제 하나 = 객체 하나. 새 문제는 이 목록에 객체를 더하면 된다.
// type 마다 data 와 answer 모양이 정해져 있다 (grade.js, scenes.js 참고).
//   order    : data.cards [{id, text}], 채점은 rules(먼저 와야 하는 짝) 또는 sim(이동 흉내)
//   classify : data.bins [{id, text}], data.cards [{id, text, bin, why}]
//   pick     : data.items [{id, text, pick, values}], 고를 것은 pick:true
//   match    : data.pairs [{id, text, with, why}], data.options [{id, text}]

export const CHAPTERS = [
  { id: 1, title: '순서', learned: '일은 순서대로 일어나고, 순서가 바뀌면 결과도 달라져요. 프로그램도 위에서 아래로 한 줄씩 실행돼요.' },
  { id: 2, title: '값', learned: '프로그램은 값을 적어 두고 써요. 값에는 종류가 있고, 바뀌는 값(변수)과 안 바뀌는 값(상수)이 있고, 어떤 값은 다른 값에서 계산돼요.' },
];

export const STEP0 = [
  {
    id: 'cup-noodle',
    chapter: 1,
    title: '컵라면 만들기',
    story: '비트가 컵라면을 먹으려고 해요. 카드를 순서대로 놓아 주세요. 위에 있는 카드부터 비트가 해요.',
    type: 'order',
    data: {
      cards: [
        { id: 'eat', text: '젓가락으로 먹기' },
        { id: 'water', text: '뜨거운 물 붓기' },
        { id: 'open', text: '뚜껑 반쯤 열기' },
        { id: 'wait', text: '3분 기다리기' },
        { id: 'soup', text: '수프 넣기' },
      ],
    },
    // [먼저, 나중]: 앞의 카드가 뒤의 카드보다 먼저 와야 한다. 이 규칙만 지키면 어떤 순서든 정답이다.
    rules: [
      ['open', 'soup', '뚜껑을 열어야 수프를 넣을 수 있어요.'],
      ['open', 'water', '뚜껑을 열어야 물을 부을 수 있어요.'],
      ['water', 'wait', '물을 부은 다음에 기다려야 면이 익어요.'],
      ['wait', 'eat', '면이 익을 때까지 기다린 다음에 먹어요.'],
      ['soup', 'eat', '먹기 전에 수프를 넣어야 맛이 나요.'],
    ],
    hints: ['맨 처음에 무엇이 열려 있어야 다른 일을 할 수 있을까요?', '"먹기"는 언제 해야 할까요? 다른 일이 모두 끝난 뒤일까요?'],
    learned: '수프를 물보다 먼저 넣든 나중에 넣든 괜찮아요. 꼭 지켜야 하는 순서와 바꿔도 되는 순서가 따로 있어요.',
    scene: { preset: 'walk' },
  },
  {
    id: 'bit-to-flag',
    chapter: 1,
    title: '비트를 깃발까지',
    story: '비트는 0번 칸에 서 있어요. 2번 칸에는 웅덩이가 있고, 4번 칸에 깃발이 있어요. 동작 카드를 순서대로 놓아서 비트가 웅덩이에 빠지지 않고 깃발을 들게 해 주세요.',
    type: 'order',
    data: {
      cards: [
        { id: 'step1', text: '앞으로 한 칸', move: 1 },
        { id: 'jump', text: '웅덩이 뛰어넘기 (두 칸)', move: 2 },
        { id: 'flag', text: '깃발 들기', grab: true },
        { id: 'step2', text: '앞으로 한 칸', move: 1 },
      ],
    },
    sim: { kind: 'line-walk', start: 0, end: 4, hole: 2 },
    hints: ['뛰어넘기는 두 칸을 가요. 0번 칸에서 바로 뛰면 어디에 떨어질까요?', '웅덩이 바로 앞 칸(1번)에서 뛰어야 3번 칸에 떨어져요.'],
    learned: '같은 카드라도 언제 쓰느냐에 따라 결과가 달라져요. 비트는 카드가 놓인 순서 그대로만 움직여요.',
    scene: { preset: 'line' },
  },
  {
    id: 'value-kinds',
    chapter: 2,
    title: '무엇을 적어 두나',
    story: '비트가 친구 정보를 수첩에 적으려고 해요. 각 정보가 어떤 종류의 값인지 상자에 나눠 담아 주세요.',
    type: 'classify',
    data: {
      bins: [
        { id: 'num', text: '숫자 (계산에 써요)' },
        { id: 'text', text: '글자' },
        { id: 'bool', text: '예 / 아니오' },
      ],
      cards: [
        { id: 'age', text: '나이: 12', bin: 'num', why: '나이는 더하고 빼는 계산에 쓰는 숫자예요.' },
        { id: 'name', text: '이름: 하늘', bin: 'text', why: '이름은 계산하지 않는 글자예요.' },
        { id: 'pet', text: '강아지를 키우나요? 예', bin: 'bool', why: '"예" 아니면 "아니오" 둘 중 하나라서 예/아니오 값이에요.' },
        { id: 'height', text: '키: 148', bin: 'num', why: '키는 비교하고 계산할 수 있는 숫자예요.' },
        { id: 'phone', text: '전화번호: 010-1234-5678', bin: 'text', why: '숫자처럼 보여도 더하거나 빼지 않아요. 계산하지 않는 숫자는 글자로 적어요.' },
        { id: 'glasses', text: '안경을 쓰나요? 아니오', bin: 'bool', why: '"아니오"도 예/아니오 값이에요.' },
      ],
    },
    hints: ['"이 값으로 더하기나 비교를 할까?"를 먼저 물어보세요.', '전화번호끼리 더하는 일이 있을까요?'],
    learned: '값마다 종류가 있어요. 숫자는 계산하고, 글자는 그대로 보여 주고, 예/아니오는 갈림길에서 길을 고를 때 써요.',
    scene: { preset: 'bins' },
  },
  {
    id: 'const-var',
    chapter: 2,
    title: '바뀌는 것, 안 바뀌는 것',
    story: '비트가 하루 동안 버스를 세 번 타요. 버스를 탈 때마다 바뀌는 값을 모두 골라 주세요.',
    type: 'pick',
    data: {
      // values: 버스를 타기 전, 1번, 2번, 3번 탄 뒤의 값. 고르고 나면 3D에서 이 값대로 바뀐다.
      items: [
        { id: 'fare', text: '버스 한 번 요금', pick: false, values: ['1500원', '1500원', '1500원', '1500원'], why: '요금은 몇 번을 타도 그대로예요.' },
        { id: 'rides', text: '지금까지 탄 횟수', pick: true, values: ['0번', '1번', '2번', '3번'], why: '탈 때마다 하나씩 늘어요.' },
        { id: 'wallet', text: '교통카드에 남은 돈', pick: true, values: ['10000원', '8500원', '7000원', '5500원'], why: '탈 때마다 요금만큼 줄어요.' },
        { id: 'stop', text: '집 앞 정류장 이름', pick: false, values: ['한걸음역', '한걸음역', '한걸음역', '한걸음역'], why: '정류장 이름은 바뀌지 않아요.' },
        { id: 'spent', text: '오늘 쓴 교통비', pick: true, values: ['0원', '1500원', '3000원', '4500원'], why: '탈 때마다 요금만큼 늘어요.' },
      ],
    },
    hints: ['버스를 한 번 더 탄다고 상상해 보세요. 숫자가 달라지는 것은 무엇일까요?', '바뀌는 것은 세 개예요.'],
    learned: '계속 바뀌는 값을 변수, 처음 정하면 바뀌지 않는 값을 상수라고 불러요. 프로그램을 짤 때 가장 먼저 "무엇이 바뀌나?"를 찾아요.',
    scene: { preset: 'values', frames: ['타기 전', '1번 탄 뒤', '2번 탄 뒤', '3번 탄 뒤'] },
  },
  {
    id: 'depends',
    chapter: 2,
    title: '무엇이 무엇에 달려 있나',
    story: '어떤 값은 다른 값을 알아야 계산할 수 있어요. 왼쪽 값을 구하려면 무엇을 알아야 하는지 짝을 지어 주세요.',
    type: 'match',
    data: {
      pairs: [
        { id: 'change', text: '거스름돈', with: 'paid-price', why: '거스름돈 = 낸 돈 - 물건값' },
        { id: 'arrive', text: '도착 시각', with: 'leave-take', why: '도착 시각 = 출발 시각 + 걸린 시간' },
        { id: 'left', text: '남은 쿠키 수', with: 'start-eaten', why: '남은 쿠키 = 처음 쿠키 - 먹은 쿠키' },
        { id: 'cost', text: '오늘 쓴 교통비', with: 'fare-rides', why: '교통비 = 한 번 요금 × 탄 횟수' },
      ],
      options: [
        { id: 'fare-rides', text: '한 번 요금과 탄 횟수' },
        { id: 'start-eaten', text: '처음 쿠키 수와 먹은 쿠키 수' },
        { id: 'paid-price', text: '낸 돈과 물건값' },
        { id: 'leave-take', text: '출발 시각과 걸린 시간' },
      ],
    },
    hints: ['왼쪽 값을 계산하는 식을 말로 만들어 보세요. "거스름돈은 ○○에서 ○○를 빼요."'],
    learned: '한 값이 다른 값에 달려 있으면, 달려 있는 값을 먼저 알아야 해요. 그래서 계산하는 순서가 정해져요.',
    scene: { preset: 'links' },
  },
];

export const step0ById = new Map(STEP0.map(problem => [problem.id, problem]));
