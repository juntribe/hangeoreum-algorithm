import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareIndexScan, dbExamples } from '../src/learning/cs/dbIndex.js';
import { cacheVisits, formatMessage, httpExamples, simulateCache, simulateHttpRequest } from '../src/learning/cs/httpLab.js';
import { csHref, parseRoute } from '../src/routes.js';

const idsFound = frames => frames.flatMap(frame => frame.found).map(book => book.id).sort((a, b) => a - b);

test('point search reads the root, one leaf and one data page when the ID exists', () => {
  const result = compareIndexScan(dbExamples[0]);
  assert.deepEqual(result.indexed.map(frame => frame.id), ['I0', 'I3', 'D5']);
  assert.equal(result.scan.length, 6);
  assert.deepEqual(idsFound(result.indexed), idsFound(result.scan));
  assert.deepEqual(idsFound(result.indexed), [72]);
});

test('missing IDs do not read data pages and a broad range can cost more with an index', () => {
  const missing = compareIndexScan(dbExamples[1]);
  assert.deepEqual(missing.indexed.map(frame => frame.id), ['I0', 'I2']);
  assert.deepEqual(idsFound(missing.indexed), []);
  const range = compareIndexScan(dbExamples[2]);
  assert.equal(range.scan.length, 6);
  assert.equal(range.indexed.length, 9);
  assert.equal(new Set(range.indexed.map(frame => frame.id)).size, 9);
  assert.deepEqual(idsFound(range.indexed), [31, 36, 42, 48, 55, 66]);
  assert.deepEqual(idsFound(range.indexed), idsFound(range.scan));
});

test('HTTP examples use a status and headers appropriate for reading, missing and creating a resource', () => {
  const [found, missing, created] = httpExamples.map(simulateHttpRequest);
  assert.equal(found.response.status, 200);
  assert.equal(found.response.body.id, 72);
  assert.equal(missing.response.status, 404);
  assert.equal(created.response.status, 201);
  assert.equal(created.response.headers.Location, '/books/91');
  assert.equal(created.request.headers['Content-Type'], 'application/json');
  const [headers, body] = formatMessage('POST /books HTTP/1.1', created.request.headers, created.request.body).split('\n\n');
  assert.ok(headers.includes('Content-Length: ' + Buffer.byteLength(body, 'utf8')));
  assert.deepEqual(JSON.parse(body), created.request.body);
});

test('browser cache distinguishes local reuse, a 304 server request and a new response body', () => {
  const runs = simulateCache(cacheVisits, 5);
  assert.deepEqual(runs.map(run => run.status), [200, null, 304, null, 200]);
  assert.deepEqual(runs.map(run => run.served), [1, 1, 1, 1, 2]);
  assert.deepEqual(runs.map(run => run.serverRequests), [1, 1, 2, 2, 3]);
  assert.deepEqual(runs.map(run => run.bodies), [1, 1, 1, 1, 2]);
  assert.equal(runs[2].ifNoneMatch, '"v1"');
  assert.equal(runs[2].expires, 11);
});

test('at expiration a cached response revalidates and longer freshness can serve an older version', () => {
  const exact = simulateCache([{ time: 0, revision: 1 }, { time: 5, revision: 1 }], 5);
  assert.equal(exact[1].status, 304);
  assert.equal(simulateCache(cacheVisits, 0).at(-1).serverRequests, 5);
  assert.equal(simulateCache(cacheVisits, 10).at(-1).serverRequests, 2);
});

test('all new CS lab topics have direct routes and the original call stack example stays addressable', () => {
  for (const id of ['db-index', 'http', 'http-cache', 'return-address']) {
    assert.deepEqual(parseRoute(csHref(id)), { page: 'learn', sub: 'cs', id });
  }
});
