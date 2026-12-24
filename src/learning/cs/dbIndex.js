export const bookPages = [
  { id: 'D1', books: [{ id: 4, title: '숫자와 배열' }, { id: 31, title: '정렬의 기초' }] },
  { id: 'D2', books: [{ id: 13, title: '리스트 다루기' }, { id: 55, title: '트리의 가지' }] },
  { id: 'D3', books: [{ id: 18, title: '큐와 작업 순서' }, { id: 42, title: '효율적인 탐색' }] },
  { id: 'D4', books: [{ id: 24, title: '스택과 기록' }, { id: 66, title: '그래프의 길' }] },
  { id: 'D5', books: [{ id: 36, title: '쪼개서 풀기' }, { id: 72, title: '알고리즘 산책' }] },
  { id: 'D6', books: [{ id: 48, title: '표로 푸는 문제' }, { id: 90, title: '자료구조 지도' }] },
];

export const books = bookPages.flatMap(page => page.books);

const entries = bookPages.flatMap(page => page.books.map(book => ({ key: book.id, dataPage: page.id })))
  .sort((a, b) => a.key - b.key);

export const indexLeaves = Array.from({ length: 3 }, (_, i) => ({
  id: 'I' + (i + 1), entries: entries.slice(i * 4, (i + 1) * 4),
}));

export const indexRoot = { id: 'I0', separators: indexLeaves.slice(1).map(leaf => leaf.entries[0].key) };

export const indexProblemId = 'locker-search';

export const dbExamples = [
  { id: 'point', label: '책 한 권 찾기', min: 72, max: 72, condition: 'id = 72' },
  { id: 'missing', label: '없는 번호 찾기', min: 50, max: 50, condition: 'id = 50' },
  { id: 'range', label: '넓은 범위에서 찾기', min: 31, max: 66, condition: 'id BETWEEN 31 AND 66' },
];

function leafFor(key) {
  return indexRoot.separators.filter(separator => key >= separator).length;
}

export function compareIndexScan({ min, max }) {
  const matches = id => min <= id && id <= max;
  const scan = bookPages.map(page => ({
    id: page.id, detail: `데이터 페이지 ${page.id}에서 조건에 맞는 행을 확인해요.`,
    found: page.books.filter(book => matches(book.id)),
  }));
  const first = leafFor(min);
  const last = leafFor(max);
  const leaves = indexLeaves.slice(first, last + 1);
  const matchingPages = new Set();
  const indexed = [
    { id: indexRoot.id, detail: '루트의 경계와 비교해 처음 읽을 리프를 골라요.', found: [] },
  ];
  for (const leaf of leaves) {
    const hits = leaf.entries.filter(entry => matches(entry.key));
    for (const entry of hits) matchingPages.add(entry.dataPage);
    const detail = hits.length
      ? `${leaf.id}에서 필요한 데이터 페이지를 찾았어요. ${[...new Set(hits.map(entry => entry.dataPage))].join(', ')}`
      : `${leaf.id}에 조건에 맞는 키가 없어요.`;
    indexed.push({ id: leaf.id, detail, found: [] });
  }
  for (const id of matchingPages) {
    const page = bookPages.find(item => item.id === id);
    indexed.push({ id, detail: `${id}에서 ID와 제목을 가져와요.`, found: page.books.filter(book => matches(book.id)) });
  }
  return { scan, indexed, firstLeaf: indexLeaves[first].id };
}
