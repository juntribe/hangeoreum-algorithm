import { coreLines } from '../../implementation/coreCode.js';
import { ask, items, table } from './story.js';

export const PAGE_SIZE = 1000;

// slots: 물리 메모리 칸. 빈칸이 없으면 FIFO는 먼저 들어온 페이지를, LRU는 가장 오래 안 쓴 페이지를 내보낸다.
export function simulatePaging(addresses, size, policy) {
  let slots = Array(size).fill(null), order = [], faults = 0;
  return addresses.map(address => {
    const page = Math.floor(address / PAGE_SIZE), offset = address % PAGE_SIZE;
    const hit = slots.includes(page);
    let evicted = null;
    if (!hit) {
      faults += 1;
      let slot = slots.indexOf(null);
      if (slot < 0) { evicted = order[0]; order = order.slice(1); slot = slots.indexOf(evicted); }
      slots = slots.with(slot, page);
      order = [...order, page];
    } else if (policy === 'lru') order = [...order.filter(item => item !== page), page];
    const frame = slots.indexOf(page);
    return { address, page, offset, hit, evicted, slots, faults, frame, physical: frame * PAGE_SIZE + offset };
  });
}

const number = value => value.toLocaleString('ko-KR');

function build(addresses, size, policy, translate) {
  const runs = simulatePaging(addresses, size, policy);
  const pages = [...new Set(runs.map(run => run.page))].sort((a, b) => a - b);
  const firstEviction = runs.findIndex(run => run.evicted !== null);
  return [null, ...runs].map((run, i) => {
    const slots = run?.slots ?? Array(size).fill(null);
    const next = runs[i];
    let say = '프로그램은 가상 주소만 알아요. 진짜 메모리의 어디인지는 페이지 표에서 찾아요.';
    if (run) {
      const where = translate ? `주소 ${number(run.address)} → ${run.page}번 페이지 안의 ${run.offset}번 위치. ` : `${run.page}번 페이지를 써요. `;
      say = where + (run.hit ? '이미 메모리에 있어요.' : `메모리에 없어서 페이지 폴트가 났어요. ${run.evicted === null ? '빈칸' : `${run.evicted}번 페이지를 내보내고 그 자리`}에 가져와요.`)
        + (translate ? ` 진짜 주소: ${number(run.physical)}` : '');
    }
    let question;
    if (translate && i === 0) question = ask(`페이지 크기가 1,000이면 주소 ${number(next.address)}은 몇 번 페이지일까요?`, [0, 2, 3], next.page,
      `1,000으로 나눈 몫이 페이지 번호(${next.page}), 나머지가 페이지 안의 위치(${next.offset})예요.`, '0번 페이지는 0~999, 1번 페이지는 1,000~1,999예요.');
    else if (!translate && i === firstEviction) question = ask(`${next.page}번 페이지가 필요한데 빈칸이 없어요. 몇 번을 내보낼까요?`, slots.toSorted((a, b) => a - b), next.evicted,
      policy === 'lru' ? '가장 오래전에 쓴 페이지를 내보내요.' : '쓴 때와 상관없이 가장 먼저 들어온 페이지를 내보내요.', policy === 'lru' ? '페이지마다 마지막으로 쓴 때를 찾아보세요.' : '페이지가 메모리에 처음 들어온 순서를 보세요.');
    return {
      say, question, at: !run ? [] : ['split', 'find', ...(run.hit ? [] : ['fault']), 'join'],
      track: { title: translate ? '접근할 가상 주소' : '접근할 페이지', list: runs.map(item => translate ? number(item.address) : item.page), index: i - 1 },
      panels: [
        table('페이지 표', ['페이지', '있는 곳'], pages.map(page => ({
          cells: [page + '번', slots.includes(page) ? `메모리 ${slots.indexOf(page)}번 칸` : '디스크'],
          state: page === run?.page ? 'now' : undefined,
        }))),
        items('물리 메모리', slots.map((page, slot) => ({ text: `${slot}번 칸 · ${page === null ? '비어 있음' : page + '번 페이지'}`, state: page !== null && page === run?.page ? 'now' : undefined })), `페이지 폴트 ${run?.faults ?? 0}번`),
      ],
      result: i !== runs.length ? undefined : translate ? '연속된 가상 주소라도 진짜 메모리에서는 흩어져 있어요. 프로그램은 몰라도 돼요. 페이지 표가 이어 주니까요.'
        : `접근 ${runs.length}번 중 페이지 폴트가 ${run.faults}번 났어요. ${policy === 'fifo' ? '메모리를 3칸과 4칸으로 바꿔 비교해 보세요. FIFO는 칸을 늘렸는데 폴트가 더 늘기도 해요(벨레이디의 모순).' : 'LRU는 칸을 늘려서 폴트가 더 늘어나는 일이 없어요.'}`,
    };
  });
}

export const addressExample = [2300, 340, 2999, 5120, 340, 1050];
export const pageExample = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5].map(page => page * PAGE_SIZE);

export const virtualMemory = {
  id: 'virtual-memory',
  label: '가상 메모리',
  situation: '프로그램마다 메모리를 혼자 쓰는 것처럼 보이는데, 실제로는 좁은 메모리를 나눠 써요. 모자라면 무엇을 내보낼까요?',
  pick: '예제',
  examples: [
    { id: 'translate', label: '주소를 진짜 위치로 바꾸기', build: () => build(addressExample, 3, 'lru', true) },
    {
      id: 'replace', label: '자리가 모자랄 때 바꾸기', variantLabel: '규칙과 크기',
      variants: ['fifo', 'lru'].flatMap(policy => [3, 4].map(size => ({ id: policy + size, label: `${policy.toUpperCase()} · ${size}칸` }))),
      build: variant => build(pageExample, Number(variant.at(-1)), variant.slice(0, -1), false),
    },
  ],
  core: {
    title: '주소 바꾸기 핵심 코드',
    java: coreLines(`
|int translate(int address) {
split|    int page = address / PAGE_SIZE;
split|    int offset = address % PAGE_SIZE;
find|    Integer frame = pageTable.get(page);
fault|    if (frame == null) {
fault|        frame = loadFromDisk(page);
|    }
join|    return frame * PAGE_SIZE + offset;
|}`),
    py: coreLines(`
|def translate(address):
split|    page = address // PAGE_SIZE
split|    offset = address % PAGE_SIZE
find|    frame = page_table.get(page)
fault|    if frame is None:
fault|        frame = load_from_disk(page)
join|    return frame * PAGE_SIZE + offset`),
  },
  notes: ['계산하기 쉽게 페이지 크기를 1,000으로 정했어요. 실제로는 4,096바이트가 흔하고, 하드웨어(MMU)가 주소를 바꾸며 자주 쓰는 결과를 TLB에 담아 둬요. 두 번째 예제의 칸 번호와 순서는 규칙을 비교하기 위한 모형이에요.'],
  links: [{ cs: 'lru-cache', label: 'LRU 캐시 실험하기' }, { cs: 'cpu-scheduling', label: 'CPU 스케줄링 실험하기' },
    { href: 'https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf', label: 'OSTEP 페이지 교체 정책 (영어)' }],
};
