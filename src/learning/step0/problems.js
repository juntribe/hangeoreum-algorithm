// 입문 0단계 '생각 기초': 코드 없이 순서, 값, 조건, 반복을 말로 생각해 보는 문제들.
// 문제 하나 = 객체 하나. 새 문제는 이 목록에 객체를 더하면 된다.
// type 마다 data 와 answer 모양이 정해져 있다 (grade.js, scenes.js 참고).
//   order    : data.cards [{id, text}], 채점은 rules(먼저 와야 하는 짝) 또는 sim(이동 흉내)
//   classify : data.bins [{id, text}], data.cards [{id, text, bin, why}]
//   pick     : data.items [{id, text, pick, values}], 고를 것은 pick:true
//   match    : data.pairs [{id, text, with, why}], data.options [{id, text}], (선택) data.words 문구 바꾸기
//   rule     : data.sentence ['글', {slot}], data.slots {id: {label, options [{id, text, ...}]}}, accept [정답 조합]
//   table    : data.rows [{id, text, given, answer, why}], data.start, data.column
//   picks    : data.items [{id, text, value}], 남은 것 중 가장 작은 것을 차례로 고른다
// bridge     : (선택) {problemId, text} 이 생각이 이어지는 입문 경로 도구 체험 문제

export const CHAPTERS = [
  { id: 1, title: '순서', learned: '일은 순서대로 일어나고, 순서가 바뀌면 결과도 달라져요. 프로그램도 위에서 아래로 한 줄씩 실행돼요.' },
  { id: 2, title: '값', learned: '프로그램은 값을 적어 두고 써요. 값에는 종류가 있고, 바뀌는 값(변수)과 안 바뀌는 값(상수)이 있고, 어떤 값은 다른 값에서 계산돼요.' },
  { id: 3, title: '흐름', learned: '조건에 따라 길이 갈리고(만약), 같은 일은 묶어서 여러 번 하고(반복), 반복에는 꼭 멈추는 조건이 있어야 해요.' },
  { id: 4, title: '생각 도구', learned: '값을 하나씩 더해 가기(누산), 하나씩 보며 찾다가 멈추기(탐색), 가장 작은 것을 앞으로 보내기(정렬)는 많은 문제의 기본 재료예요.' },
  { id: 5, title: '졸업', learned: '말로 쓴 절차는 그대로 코드 모양이 돼요. 이제 도구 이름을 하나씩 만나 볼 차례예요.' },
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
  {
    id: 'umbrella',
    chapter: 3,
    title: '우산을 챙길까',
    story: '비트는 매일 아침 학교에 가요. 비가 오는 날도 있고 맑은 날도 있어요. 어떤 날이든 맞게 행동하도록 문장을 완성해 주세요.',
    type: 'rule',
    data: {
      sentence: ['만약 ', { slot: 'cond' }, ' 이면 ', { slot: 'then' }, ', 아니면 ', { slot: 'else' }, '.'],
      slots: {
        cond: { label: '조건', options: [
          { id: 'rain', text: '비가 오는 날', fact: 'rain' },
          { id: 'sunny', text: '맑은 날', fact: 'sunny' },
          { id: 'hungry', text: '배가 고픈 날', fact: 'hungry', why: '배가 고픈지는 우산과 상관이 없어요. 날씨를 봐야 해요.' },
        ] },
        then: { label: '그때 할 일', options: [{ id: 'umb', text: '우산 챙기기' }, { id: 'go', text: '그냥 나가기' }, { id: 'eat', text: '밥 먹기', why: '밥 먹기는 날씨와 상관없는 일이에요.' }] },
        else: { label: '아닐 때 할 일', options: [{ id: 'umb', text: '우산 챙기기' }, { id: 'go', text: '그냥 나가기' }, { id: 'eat', text: '밥 먹기', why: '밥 먹기는 날씨와 상관없는 일이에요.' }] },
      },
      cases: [
        { id: 'rainy', text: '비 오는 날', facts: { rain: true, sunny: false, hungry: false }, want: 'umb' },
        { id: 'clear', text: '맑은 날', facts: { rain: false, sunny: true, hungry: true }, want: 'go' },
      ],
    },
    accept: [{ cond: 'rain', then: 'umb', else: 'go' }, { cond: 'sunny', then: 'go', else: 'umb' }],
    hints: ['우산이 필요한지는 무엇을 보고 정할까요?', '"아니면"은 조건이 맞지 않을 때 하는 일이에요. 비가 안 오면 무엇을 할까요?'],
    learned: '"만약 ~이면 ~, 아니면 ~"은 조건문이에요. 조건 하나로 두 갈래 중 한 길만 가요. "맑으면 그냥 나가고, 아니면 우산"처럼 거꾸로 써도 똑같이 맞아요.',
    scene: { preset: 'branch' },
  },
  {
    id: 'stairs-loop',
    chapter: 3,
    title: '같은 말이 계속 나와요',
    story: '비트가 계단 세 칸을 올라가 꼭대기에서 깃발을 들어요. 처음 쓴 절차는 이래요: 오른발 올리기, 왼발 올리기, 오른발 올리기, 왼발 올리기, 오른발 올리기, 왼발 올리기, 깃발 들기. 되풀이되는 부분을 묶어서 짧게 다시 써 주세요.',
    type: 'rule',
    data: {
      sentence: [{ slot: 'block' }, ' 를 ', { slot: 'count' }, ' 반복하고, 그다음 ', { slot: 'after' }, '.'],
      slots: {
        block: { label: '되풀이되는 묶음', options: [
          { id: 'pair', text: '[오른발 올리기, 왼발 올리기]' },
          { id: 'right', text: '[오른발 올리기]', why: '오른발만 올리면 계단을 오를 수 없어요. 오른발과 왼발이 한 묶음이에요.' },
          { id: 'all', text: '[오른발, 왼발, 깃발 들기]', why: '깃발은 마지막에 한 번만 들어요. 되풀이되는 부분이 아니에요.' },
        ] },
        count: { label: '몇 번', options: [
          { id: 'two', text: '2번', n: 2 },
          { id: 'three', text: '3번', n: 3 },
          { id: 'six', text: '6번', n: 6, why: '발을 올리는 횟수는 6번이지만, 묶음(오른발+왼발)은 3번이에요.' },
        ] },
        after: { label: '그다음 할 일', options: [{ id: 'flag', text: '깃발 들기' }, { id: 'down', text: '계단 내려가기', why: '꼭대기에서 할 일은 깃발 들기예요.' }] },
      },
    },
    accept: [{ block: 'pair', count: 'three', after: 'flag' }],
    hints: ['처음 절차에서 똑같은 두 줄이 몇 번 나오는지 세어 보세요.', '깃발 들기는 몇 번 나오나요? 되풀이되는 부분일까요?'],
    learned: '같은 일을 여러 번 하면 "묶음을 N번 반복"으로 줄여 써요. 반복할 묶음과 횟수를 정확히 찾는 것이 반복문의 시작이에요.',
    scene: { preset: 'stairs', steps: 3 },
  },
  {
    id: 'when-stop',
    chapter: 3,
    title: '언제 멈출까',
    story: '컵에는 물이 다섯 칸 들어가요. 비트는 물을 한 칸씩 부어요. 컵을 가득 채우고 넘치지 않게 멈추도록 문장을 완성해 주세요.',
    type: 'rule',
    data: {
      sentence: [{ slot: 'act' }, ' 를 ', { slot: 'stop' }, ' 때까지 반복해요.'],
      slots: {
        act: { label: '반복할 일', options: [
          { id: 'pour', text: '물 한 칸 붓기' },
          { id: 'drink', text: '물 한 모금 마시기', why: '마시면 물이 줄어들어서 컵이 차지 않아요.' },
        ] },
        stop: { label: '멈추는 조건', options: [
          { id: 'full', text: '컵이 가득 찰', n: 5 },
          { id: 'once', text: '물을 한 번 부었을', n: 1, why: '한 번만 부으면 컵에 한 칸밖에 안 차요.' },
          { id: 'spill', text: '물이 넘칠', n: 6, why: '넘칠 때까지 부으면 이미 물이 넘친 뒤에 멈춰요. 넘치기 전에, 가득 차면 멈춰야 해요.' },
        ] },
      },
      capacity: 5,
    },
    accept: [{ act: 'pour', stop: 'full' }],
    hints: ['멈추는 조건을 "넘칠 때"로 하면, 멈추는 순간 컵은 어떤 상태일까요?'],
    learned: '"~할 때까지 반복"에는 멈추는 조건이 꼭 있어야 해요. 조건이 너무 이르면 일이 덜 끝나고, 너무 늦으면 넘쳐요. 조건을 잘못 쓰면 영원히 멈추지 않기도 해요.',
    scene: { preset: 'fill' },
  },
  {
    id: 'cart-total',
    chapter: 4,
    title: '장바구니 합계',
    story: '비트가 물건을 하나씩 장바구니에 담아요. 담을 때마다 지금까지의 합계를 적어 주세요. 처음 합계는 0원이에요.',
    type: 'table',
    data: {
      column: '지금까지 합계 (원)',
      start: 0,
      rows: [
        { id: 'milk', text: '우유 1200원', given: 1200, answer: 1200 },
        { id: 'bread', text: '빵 800원', given: 800, answer: 2000 },
        { id: 'apple', text: '사과 2500원', given: 2500, answer: 4500 },
        { id: 'gum', text: '껌 500원', given: 500, answer: 5000 },
      ],
    },
    hints: ['새 합계 = 바로 앞 합계 + 이번 물건 가격', '처음부터 다시 더하지 말고, 바로 위 칸의 합계에 이번 가격만 더해 보세요.'],
    learned: '앞에서 구한 합계에 새 값만 더해 가는 것을 누산이라고 해요. 합계 칸은 하나인데 값이 계속 바뀌니까 변수예요. 반복문 안에서 "합계 = 합계 + 가격"으로 써요.',
    scene: { preset: 'sum' },
    bridge: { problemId: 'sum-race', text: '하나씩 더하는 반복과 공식 한 줄을 3D로 비교해 봐요.' },
  },
  {
    id: 'locker-ball',
    chapter: 4,
    title: '사물함에서 공 찾기',
    story: '사물함 여섯 개 중 하나에 빨간 공이 있을 수도 있고, 아예 없을 수도 있어요. 어떤 경우에도 맞게 찾는 방법을 완성해 주세요.',
    type: 'rule',
    data: {
      sentence: [{ slot: 'how' }, ' 사물함을 열어 보고, ', { slot: 'stop' }, ' 멈춰요. 끝까지 없으면 ', { slot: 'none' }, '.'],
      slots: {
        how: { label: '여는 방법', options: [
          { id: 'inorder', text: '1번부터 차례대로' },
          { id: 'one', text: '아무거나 하나만', why: '하나만 열면 공이 다른 사물함에 있을 때 못 찾아요.' },
        ] },
        stop: { label: '멈추는 때', options: [
          { id: 'found', text: '빨간 공이 나오면' },
          { id: 'all', text: '여섯 개를 모두 연 뒤에', why: '공을 찾은 뒤에도 계속 열면 쓸데없는 일을 해요. 찾으면 바로 멈춰요.' },
        ] },
        none: { label: '없을 때', options: [
          { id: 'say', text: '"공이 없어요"라고 말해요' },
          { id: 'again', text: '처음부터 다시 열어요', why: '공이 없으면 다시 열어도 없어요. 영원히 멈추지 않아요.' },
        ] },
      },
      lockers: 6,
      cases: [{ id: 'has', text: '공이 4번에 있을 때', ball: 3 }, { id: 'none', text: '공이 없을 때', ball: -1 }],
    },
    accept: [{ how: 'inorder', stop: 'found', none: 'say' }],
    hints: ['공이 없는 경우도 생각해 보세요. 그때 멈출 수 있나요?'],
    learned: '하나씩 차례로 보며 찾다가, 찾으면 멈추고, 끝까지 없으면 없다고 하는 것이 탐색이에요. 찾는 일이 많아지면 더 빨리 찾는 도구(이진 탐색, 해시)를 꺼내요.',
    scene: { preset: 'search' },
    bridge: { problemId: 'attendance', text: '"이미 있나?"를 한 번에 확인하는 도구를 3D로 봐요.' },
  },
  {
    id: 'line-up',
    chapter: 4,
    title: '키 순서로 줄 세우기',
    story: '친구 다섯 명을 키가 작은 순서로 줄 세워요. 방법은 하나예요: 아직 줄을 안 선 친구 중 가장 작은 친구를 골라 다음 자리로 보내요. 차례대로 골라 주세요.',
    type: 'picks',
    data: {
      items: [
        { id: 'a', text: '하늘 140', value: 140 },
        { id: 'b', text: '바다 128', value: 128 },
        { id: 'c', text: '별 151', value: 151 },
        { id: 'd', text: '구름 122', value: 122 },
        { id: 'e', text: '산 135', value: 135 },
      ],
    },
    hints: ['남은 친구들의 키를 하나씩 비교해서 가장 작은 값을 찾아요.', '고른 친구는 다음 자리의 친구와 자리를 바꿔요.'],
    learned: '매번 남은 것 중 가장 작은 것을 찾아 앞으로 보내는 방법을 선택 정렬이라고 해요. 보기엔 쉽지만 매번 남은 것을 다 비교해야 해서 많으면 느려요.',
    scene: { preset: 'swap' },
  },
  {
    id: 'to-code',
    chapter: 5,
    title: '말로 쓴 절차를 코드 모양으로',
    story: '지금까지 말로 쓴 절차는 코드에서 정해진 모양으로 바뀌어요. 왼쪽 말과 같은 뜻의 코드 모양을 골라 주세요.',
    type: 'match',
    data: {
      pairs: [
        { id: 'seq', text: '카드를 위에서부터 차례로', with: 'lines', why: '코드는 위에서 아래로 한 줄씩 실행돼요.' },
        { id: 'if', text: '만약 비가 오면 우산, 아니면 그냥', with: 'ifelse', why: 'if 조건: … else: … 는 갈림길이에요.' },
        { id: 'for', text: '한 계단 오르기를 3번', with: 'for', why: 'for 는 정해진 횟수만큼 반복해요.' },
        { id: 'while', text: '컵이 가득 찰 때까지 붓기', with: 'while', why: 'while 은 조건이 맞는 동안 계속 반복해요.' },
        { id: 'acc', text: '합계에 이번 가격 더하기', with: 'acc', why: '합계 = 합계 + 가격 은 누산이에요.' },
      ],
      options: [
        { id: 'while', text: 'while 컵이 가득 차지 않음: 붓기' },
        { id: 'acc', text: '합계 = 합계 + 가격' },
        { id: 'ifelse', text: 'if 비: 우산 / else: 그냥' },
        { id: 'lines', text: '한 줄씩 위에서 아래로' },
        { id: 'for', text: 'for 3번: 한 계단 오르기' },
      ],
      words: { ask: '→ 코드로 쓰면', choose: '코드 모양 고르기', intro: '왼쪽 코드 모양이 오른쪽 말을 그대로 옮긴 거예요.', bad: '이 코드 모양은 뜻이 달라요.', done: '말로 쓴 절차가 모두 코드 모양과 이어졌어요!' },
    },
    hints: ['"~할 때까지"는 횟수가 아니라 조건으로 반복해요.'],
    learned: '순서, 조건, 반복, 누산을 말로 생각할 수 있으면 코드는 그 말을 정해진 모양으로 옮기는 일이에요. 다음은 도구를 만날 차례예요.',
    scene: { preset: 'links' },
  },
];

export const step0ById = new Map(STEP0.map(problem => [problem.id, problem]));
