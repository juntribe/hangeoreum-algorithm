import { books } from './dbIndex.js';

export const httpExamples = [
  { id: 'read', label: '등록된 책 조회', method: 'GET', path: '/books/72' },
  { id: 'missing', label: '없는 책 조회', method: 'GET', path: '/books/50' },
  { id: 'create', label: '새 책 등록', method: 'POST', path: '/books', body: { title: '웹의 동작 방식' } },
];

export const statusNames = {
  200: 'OK', 201: 'Created', 304: 'Not Modified', 404: 'Not Found',
};

export const labHost = 'library.example';

export function simulateHttpRequest(example) {
  const { method, path, body } = example;
  const requestHeaders = { Host: labHost, Accept: 'application/json' };
  const responseHeaders = { 'Content-Type': 'application/json' };
  if (method === 'POST') {
    requestHeaders['Content-Type'] = 'application/json';
    const id = Math.max(...books.map(book => book.id)) + 1;
    responseHeaders.Location = '/books/' + id;
    return {
      request: { method, path, headers: requestHeaders, body },
      response: { status: 201, headers: responseHeaders, body: { id, title: body.title } },
    };
  }
  const id = Number(path.split('/').at(-1));
  const book = books.find(item => item.id === id);
  return {
    request: { method, path, headers: requestHeaders },
    response: {
      status: book ? 200 : 404, headers: responseHeaders,
      body: book ?? { message: '책을 찾을 수 없습니다.' },
    },
  };
}

export function formatMessage(startLine, headers, body) {
  const lines = [startLine, ...Object.entries(headers).map(([name, value]) => name + ': ' + value)];
  if (body === undefined) return lines.join('\n');
  const text = JSON.stringify(body, null, 2);
  return [...lines, 'Content-Length: ' + new TextEncoder().encode(text).length, '', text].join('\n');
}

export const cacheVisits = [
  { time: 0, revision: 1 }, { time: 2, revision: 1 }, { time: 6, revision: 1 },
  { time: 8, revision: 2 }, { time: 12, revision: 2 },
];

export function simulateCache(visits, maxAge) {
  let cached = null;
  let serverRequests = 0;
  let bodies = 0;
  return visits.map(({ time, revision }) => {
    const before = cached;
    const fresh = cached && time < cached.expires;
    let status = null;
    let ifNoneMatch;
    if (!fresh) {
      serverRequests += 1;
      ifNoneMatch = cached?.etag;
      const etag = '"v' + revision + '"';
      status = ifNoneMatch === etag ? 304 : 200;
      if (status === 200) bodies += 1;
      cached = status === 304 ? { ...cached, expires: time + maxAge } : { revision, etag, expires: time + maxAge };
    }
    return { time, revision, before, served: cached.revision, expires: cached.expires, status, ifNoneMatch, serverRequests, bodies };
  });
}
