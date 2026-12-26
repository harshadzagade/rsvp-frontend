import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEventRequestLoader } from '../src/data/eventRequests.js';
import { formatEventDateRange } from '../src/data/eventDates.js';

test('event ranges use IST across midnight, same-day events and month/year boundaries', () => {
  const range = formatEventDateRange('2026-12-31T20:00:00Z', '2027-01-02T06:30:00Z');
  assert.ok(range.includes('1 January 2027')); assert.ok(range.includes('2 January 2027')); assert.ok(range.includes('IST'));
  const sameDay = formatEventDateRange('2027-01-19T05:30:00Z', '2027-01-19T06:30:00Z');
  assert.ok(sameDay.includes('11:00')); assert.ok(sameDay.includes('12:00'));
  assert.equal(formatEventDateRange('2027-01-19T05:30:00Z', null), '19 January 2027');
});

test('concurrent requests for the same event share one network request', async () => {
  let calls = 0;
  let complete;
  const load = createEventRequestLoader(() => {
    calls++;
    return new Promise(resolve => { complete = resolve; });
  });
  const first = load('event-one');
  const second = load('event-one');
  await Promise.resolve();
  assert.equal(calls, 1);
  complete({ id: 1 });
  assert.deepEqual(await first, await second);
});

test('later visits fetch fresh data instead of caching activation and gateway settings', async () => {
  let active = true;
  let calls = 0;
  const load = createEventRequestLoader(async () => ({ isActive: active, call: ++calls }));
  assert.equal((await load('event-one')).isActive, true);
  active = false;
  assert.equal((await load('event-one')).isActive, false);
  assert.equal(calls, 2);
});

test('failed requests can be retried and different events are not mixed', async () => {
  let fails = true;
  const load = createEventRequestLoader(async slug => {
    if (fails) throw new Error('Unavailable');
    return { slug };
  });
  await assert.rejects(load('event-one'), /Unavailable/);
  fails = false;
  const [first, second] = await Promise.all([load('event-one'), load('event-two')]);
  assert.equal(first.slug, 'event-one');
  assert.equal(second.slug, 'event-two');
});
