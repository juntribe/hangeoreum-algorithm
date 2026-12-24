export const cacheProblemId = 'webtoon-cache';

export const cacheExamples = [
  { id: 'favorite', label: '자주 보는 글이 있을 때', requests: ['A', 'B', 'C', 'A', 'D', 'A', 'E', 'A', 'B'] },
  { id: 'loop', label: '모든 글을 차례로 되풀이할 때', requests: ['A', 'B', 'C', 'D', 'A', 'B', 'C', 'D'] },
];

// 캐시는 버릴 차례가 빠른 것부터 담는다. FIFO와 LRU는 적중했을 때 순서를 바꾸는지만 다르다.
export function simulateEviction(requests, capacity, policy) {
  let cache = [];
  let hits = 0;
  return requests.map(key => {
    const before = cache;
    const hit = before.includes(key);
    let evicted = null;
    if (hit) {
      hits += 1;
      if (policy === 'lru') cache = [...before.filter(item => item !== key), key];
    } else {
      if (before.length === capacity) evicted = before[0];
      cache = [...(evicted === null ? before : before.slice(1)), key];
    }
    return { key, before, cache, hit, evicted, hits };
  });
}

// LRU가 처음으로 글을 버리는 순간과, 두 방식이 처음으로 서로 다른 글을 버리는 순간에 묻는다.
export function evictionQuestions(fifo, lru) {
  const first = lru.findIndex(step => step.evicted !== null);
  const different = lru.findIndex((step, i) => step.evicted !== null && step.evicted !== fifo[i].evicted);
  return new Set([first, different].filter(index => index >= 0));
}
