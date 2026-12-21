import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hashTableCases, hashTableExamples, hashTableSource, hashTableStarter, traceHashTable } from '../src/learning/implementation/hashTable.js';
import { gradeSubmission } from '../src/runtimes/judge.js';
import { runJava } from '../src/runtimes/java.js';

const model = `static int bucketOf(String key) {
    int sum = 0;
    for (int i = 0; i < key.length(); i++) sum += key.charAt(i);
    return sum % heads.length;
}

static boolean contains(String key) {
    int node = heads[bucketOf(key)];
    while (node != 0) {
        if (keys[node].equals(key)) return true;
        node = next[node];
    }
    return false;
}

static boolean add(String key) {
    int bucket = bucketOf(key);
    int prev = 0;
    int node = heads[bucket];
    while (node != 0) {
        if (keys[node].equals(key)) return false;
        prev = node;
        node = next[node];
    }
    int entry = makeNode(key);
    if (prev == 0) heads[bucket] = entry;
    else next[prev] = entry;
    return true;
}

static boolean remove(String key) {
    int bucket = bucketOf(key);
    int prev = 0;
    int node = heads[bucket];
    while (node != 0) {
        if (keys[node].equals(key)) {
            if (prev == 0) heads[bucket] = next[node];
            else next[prev] = next[node];
            return true;
        }
        prev = node;
        node = next[node];
    }
    return false;
}
`;

test('a collision scans a single bucket and appends an absent key without changing earlier frames', () => {
  const result = traceHashTable(hashTableExamples[0]);
  assert.equal(result.sum, 152);
  assert.equal(result.bucket, 5);
  assert.deepEqual(result.frames.slice(1, -1).map(frame => frame.candidate), ['AB', 'AI', 'AP']);
  assert.deepEqual(result.frames[0].buckets[5], ['AB', 'AI', 'AP']);
  assert.deepEqual(result.frames.at(-1).buckets[5], ['AB', 'AI', 'AP', 'AW']);
  assert.equal(result.frames.at(-1).comparisons, 3);
  assert.equal(result.listComparisons, 6);
});

test('looking for an existing key, an absent colliding key and an empty bucket counts only visited nodes', () => {
  const existing = traceHashTable(hashTableExamples[1]).frames.at(-1);
  const missed = traceHashTable({ ...hashTableExamples[1], key: 'AW' }).frames.at(-1);
  const empty = traceHashTable(hashTableExamples[2]);
  assert.deepEqual([existing.found, existing.comparisons], [true, 3]);
  assert.deepEqual([missed.found, missed.comparisons], [false, 3]);
  assert.equal(empty.bucket, 0);
  assert.deepEqual(empty.frames.map(frame => frame.kind), ['bucket', 'done']);
  assert.equal(empty.frames.at(-1).comparisons, 0);
});

test('removal reconnects a middle node and handles both ends of a bucket chain', () => {
  const example = hashTableExamples[3];
  const before = traceHashTable(example);
  assert.deepEqual([before.frames.at(-2).from, before.frames.at(-2).to], ['AB', 'AP']);
  assert.deepEqual(before.frames.at(-1).buckets[5], ['AB', 'AP']);
  const head = traceHashTable({ ...example, key: 'AB' }).frames;
  assert.deepEqual([head.at(-2).from, head.at(-2).to], [null, 'AI']);
  assert.deepEqual(head.at(-1).buckets[5], ['AI', 'AP']);
  const tail = traceHashTable({ ...example, key: 'AP' }).frames;
  assert.deepEqual([tail.at(-2).from, tail.at(-2).to], ['AI', null]);
  assert.deepEqual(tail.at(-1).buckets[5], ['AB', 'AI']);
});

test('Java grading catches treating a bucket match as a key match and losing the rest of a chain', () => {
  const evaluate = source => gradeSubmission(runJava, hashTableSource(source), hashTableCases[0].input, hashTableCases).results;
  const results = evaluate(model);
  assert.ok(results.every(result => result.ok), JSON.stringify(results));
  assert.ok(evaluate(hashTableStarter).every(result => !result.ok));
  assert.equal(evaluate(model.replace('if (keys[node].equals(key)) return true;', 'return true;'))[0].ok, false);
  assert.equal(evaluate(model.replace('else next[prev] = next[node];', 'else next[prev] = 0;'))[1].ok, false);
});
