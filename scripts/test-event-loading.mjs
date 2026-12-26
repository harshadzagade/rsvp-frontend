import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEventRequestLoader } from '../src/data/eventRequests.js';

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
