import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { loadPyodide } from 'pyodide';
import { STARTER_TOOLS } from '../src/learning/onboarding.js';
import { RACES, RACE_FRAMES, RACE_SIZES, growthQuestion, raceFrame, racesFor, verdict } from '../src/learning/race/races.js';

test('Each race belongs to a tool card and asks a prediction with exactly one right answer', () => {
  const tools = new Set(STARTER_TOOLS.map(item => item.tool));
  assert.equal(new Set(RACES.map(race => race.id)).size, RACES.length);
  for (const race of RACES) {
    assert.ok(tools.has(race.tool), race.id + ' should belong to a starter tool');
    assert.ok(racesFor(race.tool).includes(race));
    const question = growthQuestion(race);
    assert.equal(question.options.filter(option => option.ok).length, 1);
    assert.equal(question.options.find(option => option.ok).x, 100, race.id + ' grows about 100x when N grows 10x');
  }
});

test('The list side always takes more steps, and the gap grows with N', () => {
  for (const race of RACES) {
    let gap = 0;
    for (const n of RACE_SIZES) {
      const { list, ds } = race.run(n);
      assert.equal(ds, n, race.id + ' structure side takes one step per item');
      assert.ok(list > ds && list / ds > gap, race.id + ' at ' + n);
      gap = list / ds;
    }
  }
});

test('Race bars grow at the same pace and turn green when each side finishes', () => {
  const counts = { list: 1000, ds: 10 };
  const first = raceFrame(counts, 1).items;
  assert.equal(first.find(item => item.id === 'ds').color, '#00a862', 'the short side finishes early');
  assert.notEqual(first.find(item => item.id === 'list').color, '#00a862');
  const last = raceFrame(counts, RACE_FRAMES).items;
  assert.ok(last.every(item => item.color === '#00a862'));
  assert.ok(last.find(item => item.id === 'list').h > last.find(item => item.id === 'ds').h);
  assert.match(verdict(5e9), /시간 초과/);
  assert.match(verdict(5e9, 400), /아슬아슬 \(시간 기준\)/, 'a measured time wins over the step estimate');
  assert.match(verdict(1000), /여유/);
});

test('Both race codes print the expected answer through the real timing harness', async () => {
  const py = await loadPyodide();
  py.runPython(readFileSync(new URL('../src/runtimes/harness.py', import.meta.url), 'utf8'));
  const timed = py.globals.get('timed');
  for (const race of RACES) {
    for (const n of [10, 1000]) {
      const expected = race.run(n).answer;
      for (const source of [race.listCode, race.dsCode]) {
        const result = JSON.parse(timed(source, race.input(n)));
        assert.equal(result.err, null, race.id + ' ' + n);
        assert.equal(result.out.trim(), expected, race.id + ' ' + n);
        assert.ok(result.ms >= 0);
      }
    }
  }
  const broken = JSON.parse(timed('x = 1\nprint(y)', ''));
  assert.match(broken.err.msg, /NameError/);
  assert.equal(broken.err.line, 2);
});
