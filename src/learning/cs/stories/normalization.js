import { ask, table, text } from './story.js';

// 한 행 = 주문 하나에 담긴 상품 하나. 모든 단계의 표를 이 행들에서 뽑아 내므로 내용이 어긋나지 않는다.
export const orderRows = [
  { 주문: 1, 회원: '민지', 도시: '서울', 상품: '연필', 가격: 500, 수량: 2 },
  { 주문: 1, 회원: '민지', 도시: '서울', 상품: '공책', 가격: 1500, 수량: 1 },
  { 주문: 2, 회원: '하준', 도시: '부산', 상품: '연필', 가격: 500, 수량: 5 },
  { 주문: 3, 회원: '민지', 도시: '서울', 상품: '지우개', 가격: 300, 수량: 1 },
];

export function project(rows, columns) {
  const seen = new Map();
  for (const row of rows) {
    const cells = columns.map(column => row[column]);
    seen.set(JSON.stringify(cells), cells);
  }
  return [...seen.values()];
}

const view = (title, columns, note, mark = () => undefined, rows = orderRows) => table(title, columns,
  project(rows, columns).map(cells => ({ cells, state: mark(Object.fromEntries(columns.map((column, i) => [column, cells[i]]))) })), note);

const ALL = ['주문', '상품', '회원', '도시', '가격', '수량'];
const lines = columns => view('주문상품', columns, '키: 주문 + 상품');
const products = (mark, rows) => view('상품', ['상품', '가격'], '키: 상품', mark, rows);
const orders = columns => view('주문', columns, '키: 주문');
const members = (mark, rows) => view('회원', ['회원', '도시'], '키: 회원', mark, rows);

function stepsStory() {
  const raw = table('주문 (정리 전)', ['주문', '회원', '도시', '산 것'], [1, 2, 3].map(id => {
    const rows = orderRows.filter(row => row.주문 === id);
    return { cells: [id, rows[0].회원, rows[0].도시, rows.map(row => `${row.상품} ${row.가격}원 ${row.수량}개`).join(', ')], state: rows.length > 1 ? 'bad' : undefined };
  }));
  return [
    { say: '주문 표 하나에 모두 적었어요. 1번 주문은 "산 것" 한 칸에 두 가지가 들어 있어요.', panels: [raw],
      question: ask('이대로 "공책을 산 주문"을 찾으려면?', ['칸 안의 글자를 쪼개 봐야 한다', '상품 칸만 비교하면 된다'], '칸 안의 글자를 쪼개 봐야 한다', '한 칸에 여러 값이 있으면 찾기도 고치기도 어려워요. 한 칸에 한 값만 두는 것이 제1정규형이에요.', '상품 이름만 따로 적힌 칸이 있나요?') },
    { say: '제1정규형. 한 칸에 값 하나만 적었어요. 이제 주문과 상품을 함께 알아야 한 행이 정해져요.', panels: [view('주문상품', ALL, '키: 주문 + 상품', row => row.상품 === '연필' ? 'now' : undefined)],
      question: ask('가격을 정하는 것은 무엇일까요?', ['주문 + 상품', '상품만', '회원'], '상품만', '키의 일부인 상품만 알면 가격을 알아요. 그래서 연필 500원이 주문마다 되풀이돼요.', '연필의 가격이 주문마다 다른가요?') },
    { say: '제2정규형. 키의 일부에만 딸린 값을 떼어 냈어요. 가격은 상품 표로, 회원과 도시는 주문 표로 갔어요.', panels: [lines(['주문', '상품', '수량']), products(), view('주문', ['주문', '회원', '도시'], '키: 주문', row => row.회원 === '민지' ? 'now' : undefined)],
      question: ask('주문 표에서 도시를 정하는 것은 무엇일까요?', ['주문', '회원'], '회원', '주문을 알면 회원을 알고, 회원을 알면 도시를 알아요. 한 다리 건너 정해지는 값이라 민지의 서울이 되풀이돼요.', '민지의 주문 두 개를 보세요. 도시는 누구를 따라가나요?') },
    { say: '제3정규형. 한 다리 건너 정해지는 도시를 회원 표로 옮겼어요. 이제 사실 하나가 한 곳에만 있어요.', panels: [lines(['주문', '상품', '수량']), products(), orders(['주문', '회원']), members()] },
    { say: '나눈 표는 JOIN으로 다시 이어서 봐요.', panels: [text('다시 합치기', 'SELECT o.주문, o.회원, m.도시,\n       l.상품, p.가격, l.수량\nFROM 주문 o\nJOIN 회원 m ON m.회원 = o.회원\nJOIN 주문상품 l ON l.주문 = o.주문\nJOIN 상품 p ON p.상품 = l.상품;'), view('결과', ALL)],
      result: '정규화는 같은 사실을 한 곳에만 적는 일이에요. 대신 볼 때 JOIN이 필요해서, 읽기가 아주 많으면 일부러 다시 합쳐 두기도 해요(반정규화).' },
  ];
}

const one = (mark, rows) => view('주문상품 (한 표)', ALL, '키: 주문 + 상품', mark, rows);

function updateStory(variant) {
  if (variant === 'split') return [
    { say: '민지가 서울에서 대전으로 이사했어요.', panels: [orders(['주문', '회원']), members(row => row.회원 === '민지' ? 'now' : undefined)],
      question: ask('몇 개의 행을 고쳐야 할까요?', ['1개', '3개'], '1개', '도시는 회원 표에 한 번만 적혀 있어요.', '민지의 도시가 몇 군데에 적혀 있나요?') },
    { say: '한 행만 고쳤어요. 주문 표는 건드리지 않았어요.', panels: [orders(['주문', '회원']), members(row => row.회원 === '민지' ? 'now' : undefined, orderRows.map(row => row.회원 === '민지' ? { ...row, 도시: '대전' } : row))],
      result: '사실이 한 곳에만 있으니 어긋날 수가 없어요.' },
  ];
  const half = orderRows.map(row => row.주문 === 1 ? { ...row, 도시: '대전' } : row);
  return [
    { say: '민지가 서울에서 대전으로 이사했어요.', panels: [one(row => row.회원 === '민지' ? 'now' : undefined)],
      question: ask('몇 개의 행을 고쳐야 할까요?', ['1개', '3개'], '3개', '민지가 산 상품마다 도시가 적혀 있어서 세 곳을 모두 고쳐야 해요.', '민지의 도시가 몇 군데에 적혀 있나요?') },
    { say: '그런데 주문 1의 행만 고치고 주문 3을 빠뜨렸어요.', panels: [one(row => row.회원 === '민지' ? (row.도시 === '서울' ? 'bad' : 'now') : undefined, half)],
      result: '민지는 대전에 살까요, 서울에 살까요? 이렇게 어긋나는 것을 갱신 이상이라고 해요. "나눈 표"에서 다시 해 보세요.' },
  ];
}

function deleteStory(variant) {
  const split = variant === 'split', left = orderRows.filter(row => row.주문 !== 3);
  const before = split ? [view('주문상품', ['주문', '상품', '수량'], '키: 주문 + 상품', row => row.주문 === 3 ? 'now' : undefined), products()] : [one(row => row.주문 === 3 ? 'now' : undefined)];
  const after = split ? [view('주문상품', ['주문', '상품', '수량'], '키: 주문 + 상품', undefined, left), products(row => row.상품 === '지우개' ? 'now' : undefined)] : [one(undefined, left)];
  return [
    { say: '민지가 3번 주문을 취소해서 그 행을 지워요. 지우개를 산 주문은 이것뿐이에요.', panels: before,
      question: ask('지운 뒤에도 지우개 가격을 알 수 있을까요?', ['알 수 있다', '알 수 없다'], split ? '알 수 있다' : '알 수 없다', split ? '가격은 상품 표에 따로 있어서 남아요.' : '지우개 300원은 그 행에만 적혀 있었어요. 함께 사라져요.', '지우개의 가격이 어느 표에 적혀 있나요?') },
    { say: '3번 주문을 지웠어요.', panels: after, result: split ? '주문은 사라져도 상품은 그대로예요.' : '주문만 지우려 했는데 상품 정보까지 잃었어요. 이것을 삭제 이상이라고 해요.' },
  ];
}

function insertStory(variant) {
  const split = variant === 'split', fresh = { 상품: '자', 가격: 800 };
  return [
    { say: '새 상품 "자"를 800원에 팔기로 했어요. 아직 아무도 사지 않았어요.', panels: split ? [products()] : [one()],
      question: ask('지금 상품을 등록할 수 있을까요?', ['등록할 수 있다', '등록할 수 없다'], split ? '등록할 수 있다' : '등록할 수 없다', split ? '상품 표의 키는 상품이라서 주문이 없어도 돼요.' : '키가 주문 + 상품인데 주문 번호가 없어요. 키는 비워 둘 수 없어요.', '이 표의 키를 채울 수 있나요?') },
    split
      ? { say: '상품 표에 한 행을 넣었어요.', panels: [products(row => row.상품 === '자' ? 'now' : undefined, [...orderRows, fresh])], result: '상품과 주문이 서로 기다리지 않아요.' }
      : { say: '넣으려고 하면 DB가 거절해요.', panels: [text('INSERT 결과', '오류: "주문" 칸은 비워 둘 수 없어요')], result: '주문이 생길 때까지 상품을 등록하지 못해요. 이것을 삽입 이상이라고 해요.' },
  ];
}

const shapes = [{ id: 'one', label: '한 표에 모두' }, { id: 'split', label: '나눈 표 (제3정규형)' }];

export const normalization = {
  id: 'normalization',
  label: 'DB 정규화',
  situation: '쇼핑몰 주문을 표 하나에 모두 적으면 편해 보여요. 이사, 취소, 새 상품이 생길 때 어떤 일이 벌어질까요?',
  pick: '예제',
  examples: [
    { id: 'steps', label: '표를 단계별로 나누기', build: stepsStory },
    { id: 'update', label: '민지가 이사했을 때', variantLabel: '표 모양', variants: shapes, build: updateStory },
    { id: 'delete', label: '주문을 취소할 때', variantLabel: '표 모양', variants: shapes, build: deleteStory },
    { id: 'insert', label: '새 상품을 넣을 때', variantLabel: '표 모양', variants: shapes, build: insertStory },
  ],
  notes: ['보기 쉽게 회원 이름과 상품 이름을 키로 썼어요. 실제로는 이름이 겹치거나 바뀔 수 있어 회원 번호와 상품 번호를 써요. 주문 당시의 가격을 남겨야 하면 주문상품 표에도 따로 적어요.'],
  links: [{ cs: 'db-index', label: 'DB 인덱스 실험하기' }, { cs: 'transaction', label: '트랜잭션 실험하기' }],
};
