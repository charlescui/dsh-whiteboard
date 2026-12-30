import assert from 'node:assert/strict';
import test from 'node:test';
import { WhiteboardClient } from '../client/src/runtime.js';

test('the dock only marks unseen Agent edits and clears its badge on open', async t => {
  const updates = [];
  const client = new WhiteboardClient({
    sessionId: 'dock-test',
    rpcCall(endpoint, payload, signal) {
      if (endpoint === 'live.watch') return { ok: true, value: null };
      return new Promise(resolve => {
        signal.addEventListener('abort', () => resolve({ ok: true }), { once: true });
        if (endpoint === 'state' || endpoint === 'wait') updates.push(resolve);
      });
    },
  });
  const receive = async (revision, lastActor = 'agent') => {
    const next = updates.shift();
    assert.ok(next, 'expected an active state or wait request');
    const updated = new Promise(resolve => {
      const unsubscribe = client.subscribe(() => { unsubscribe(); resolve(); });
    });
    next({ ok: true, value: { revision, lastActor, elements: [] } });
    await updated;
    return client.getSnapshot().agentUnread;
  };

  client.retain();
  t.after(() => client.release());
  assert.equal(await receive(3), false, 'restored history');
  assert.equal(await receive(4), true, 'new Agent drawing');
  client.setOpen(true);
  assert.equal(client.getSnapshot().agentUnread, false);
  assert.equal(await receive(5), false, 'already viewing the edit');
  client.setOpen(false);
  assert.equal(client.getSnapshot().agentUnread, false);
  assert.equal(await receive(6), true);
  assert.equal(await receive(7, 'user'), false, 'a later user edit');
});
