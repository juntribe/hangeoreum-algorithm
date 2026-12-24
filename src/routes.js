// 주소(해시)로 화면을 고른다. 새 화면은 '#/'로 시작하고, 옛 문제 링크('#add-two')는 그대로 문제 화면으로 연다.
//   #/            홈
//   #/learn       배우기 (#/learn/step0, #/learn/complexity, #/learn/complexity/<순서>, #/learn/tools, #/learn/tools/<도구>, #/learn/why, #/learn/why/<도구>, #/learn/lab, #/learn/lab/<실험 id>, #/learn/cs/<예제 id>, #/learn/implementation)
//   #/problems    문제 목록
//   #/drill       빠른 판단 연습
//   #<문제 id>     문제 화면
export const MENU = [
  { page: 'home', href: '#/', label: '홈' },
  { page: 'learn', href: '#/learn', label: '배우기' },
  { page: 'problems', href: '#/problems', label: '문제' },
  { page: 'drill', href: '#/drill', label: '연습' },
];

const LEARN_SUBS = ['step0', 'complexity', 'tools', 'why', 'lab', 'cs', 'implementation'];

export function parseRoute(hash) {
  const raw = decodeURIComponent(hash.replace(/^#/, ''));
  if (raw === '' || raw === '/') return { page: 'home' };
  if (!raw.startsWith('/')) return { page: 'problem', id: raw };
  const [page, sub, id, view] = raw.slice(1).split('/');
  if (page === 'learn' && sub === 'implementation' && view) return { page, sub, id, view };
  if (page === 'learn' && sub === 'race') return { page, sub: 'why', id: null }; // 옛 '경주' 주소
  if (page === 'learn') return { page: 'learn', sub: LEARN_SUBS.includes(sub) ? sub : 'step0', id: id || null };
  if (page === 'problems' || page === 'drill') return { page };
  return { page: 'home' };
}

export const complexityHref = id => '#/learn/complexity' + (id ? '/' + encodeURIComponent(id) : '');
export const whyHref = tool => '#/learn/why' + (tool ? '/' + encodeURIComponent(tool) : '');
export const labHref = id => '#/learn/lab' + (id ? '/' + encodeURIComponent(id) : '');
export const csHref = id => '#/learn/cs' + (id ? '/' + encodeURIComponent(id) : '');
export const implementationHref = (id, view) => '#/learn/implementation' + (id ? '/' + encodeURIComponent(id) : '') + (id && view ? '/' + encodeURIComponent(view) : '');
export const toolHref = tool => '#/learn/tools' + (tool ? '/' + encodeURIComponent(tool) : '');

export function go(href) {
  if (window.location.hash !== href) window.location.hash = href;
  window.scrollTo(0, 0);
}
