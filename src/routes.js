// 주소(해시)로 화면을 고른다. 새 화면은 '#/'로 시작하고, 옛 문제 링크('#add-two')는 그대로 문제 화면으로 연다.
//   #/            홈
//   #/learn       배우기 (#/learn/step0, #/learn/race, #/learn/race/<경주 id>)
//   #/problems    문제 목록
//   #/drill       빠른 판단 연습
//   #<문제 id>     문제 화면
export const MENU = [
  { page: 'home', href: '#/', label: '홈' },
  { page: 'learn', href: '#/learn', label: '배우기' },
  { page: 'problems', href: '#/problems', label: '문제' },
  { page: 'drill', href: '#/drill', label: '연습' },
];

export const LEARN_TABS = [
  { sub: 'step0', href: '#/learn/step0', label: '0단계 생각 기초' },
  { sub: 'race', href: '#/learn/race', label: 'list로만 풀면? 경주' },
];

export function parseRoute(hash) {
  const raw = decodeURIComponent(hash.replace(/^#/, ''));
  if (raw === '' || raw === '/') return { page: 'home' };
  if (!raw.startsWith('/')) return { page: 'problem', id: raw };
  const [page, sub, id] = raw.slice(1).split('/');
  if (page === 'learn') return { page: 'learn', sub: sub === 'race' ? 'race' : 'step0', id: id || null };
  if (page === 'problems' || page === 'drill') return { page };
  return { page: 'home' };
}

export const raceHref = id => '#/learn/race/' + encodeURIComponent(id);

export function go(href) {
  if (window.location.hash !== href) window.location.hash = href;
  window.scrollTo(0, 0);
}
