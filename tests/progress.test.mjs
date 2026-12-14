import assert from 'node:assert/strict';
import test from 'node:test';
import { recordProgress } from '../src/learning/progress.js';

test('Visiting or editing a solved lesson keeps the passed status', () => {
  let progress = { lastId: null, records: {} };
  progress = recordProgress(progress, 'add-two', 'code', 'solved');
  progress = recordProgress(progress, 'add-two', 'think', 'working');
  assert.deepEqual(progress.records['add-two'], { status: 'solved', mode: 'think' });
});

test('Returning to a lesson preserves the last learning mode without reporting a solve', () => {
  let progress = { lastId: null, records: {} };
  progress = recordProgress(progress, 'queens', 'code', 'working');
  progress = recordProgress(progress, 'add-two', 'guide');
  progress = recordProgress(progress, 'queens');
  assert.equal(progress.lastId, 'queens');
  assert.deepEqual(progress.records.queens, { status: 'working', mode: 'code' });
  assert.equal(progress.records['add-two'].status, undefined);
});
