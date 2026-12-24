// 배우기 왼쪽 메뉴의 묶음. 자료구조 하나는 '왜 → 실험실 → 속 만들기' 세 화면을 차례로 지난다. 주소는 예전 그대로다.
import { implementationHref, labHref, whyHref } from '../routes.js';
import { advancedLessons } from './implementation/advancedLessons.js';
import { STRUCTURES, structureOf, structureOfCourse } from './structures.js';
import { WHY } from './why/why.js';

export const STRUCTURE_STEPS = [
  { id: 'why', label: '왜 쓸까?', href: structure => whyHref(structure.id) },
  { id: 'lab', label: '실험실에서 해 보기', href: structure => labHref(structure.id) },
  { id: 'course', label: '속을 코드로 만들기', href: structure => implementationHref(structure.course) },
];

// 지금 주소가 자료구조 화면이면 { id, step }. id는 '왜'·실험실 주소와 같고, 기법(누적 합)은 '왜' 화면만 있다.
export function structurePlace({ sub, id }) {
  if (sub === 'why') return { id: WHY.some(item => item.id === id) ? id : WHY[0].id, step: 'why' };
  if (sub === 'lab') return { id: structureOf(id) ? id : STRUCTURES[0].id, step: 'lab' };
  if (sub !== 'implementation') return null;
  const structure = structureOfCourse(id === 'java' ? null : id); // #/learn/implementation/java는 동적 배열의 구현 칸
  return structure && { id: structure.id, step: 'course' };
}

// 다른 자료구조를 고르면 보던 화면(왜·실험실·속 만들기)에 그대로 머문다.
export function structureMenu(step = 'why') {
  const { href } = STRUCTURE_STEPS.find(item => item.id === step);
  return [
    ...STRUCTURES.map(item => ({ id: item.id, name: item.name, href: href(item) })),
    ...WHY.filter(item => item.kind === 'technique').map(item => ({ id: item.id, name: item.name + ' (기법)', href: whyHref(item.id) })),
  ];
}

// 자료구조가 아닌 구현 단원. 자료구조 단원은 위의 '속을 코드로 만들기'로 들어간다.
export const ALGORITHMS = [
  { id: 'binary-search', name: '이분 탐색' },
  { id: 'insertion-sort', name: '삽입 정렬' },
  { id: 'merge-sort', name: '병합 정렬' },
  { id: 'quick-sort', name: '퀵 정렬' },
  ...advancedLessons.filter(lesson => !structureOfCourse(lesson.id)).map(({ id, name }) => ({ id, name })),
];
export const algorithmName = id => ALGORITHMS.find(item => item.id === id).name;

// 도구 도감의 도구 → 더 배울 화면
const TOOL_STRUCTURE = { bfs: 'graph', dfs: 'graph' };
export function toolLessons(tool) {
  const structure = structureOf(TOOL_STRUCTURE[tool] ?? tool);
  if (structure) return STRUCTURE_STEPS.map(step => ({ href: step.href(structure), label: `${structure.name}: ${step.label}` }));
  if (tool === 'binary-search') return [{ href: implementationHref(tool), label: '이분 탐색 구현해 보기' }];
  return WHY.filter(item => item.id === tool).map(item => ({ href: whyHref(tool), label: `${item.name}, 왜 쓸까?` }));
}
