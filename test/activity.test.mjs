import assert from 'node:assert/strict';
import test from 'node:test';
import { activityAfterLive, activityPhase, elapsedLabel } from '../client/src/activity.js';
import { WhiteboardClient } from '../client/src/runtime.js';
import { createLiveController } from '../lib/live.js';

const text = '肝糖元是怎么合成的，给我展示一下';
const old = { runId: 1, phase: 'done', running: false, lastUserMessage: '上一轮', question: '旧问题' };
const thinking = { runId: 2, phase: 'thinking', running: true, lastUserMessage: text };
const pending = { stage: 'waiting', mode: 'queue', text, runId: 1 };

test('activity starts synchronously even when a pending stroke delays submission', async () => {
  const write = Promise.withResolvers();
  const prompts = [];
  const client = new WhiteboardClient({ sendPrompt: async value => { prompts.push(value); return { ok: true }; } });
  client._set({ live: old, board: { revision: 9, elements: [{ id: 'ink' }] } });
  client.pendingWrites.add(write.promise);
  const question = client.sendMessage(text);
  const first = client.state.activity;
  assert.equal(first.text, text);
  assert.equal(activityPhase(first, old), 'sending');
  assert.deepEqual(prompts, []);
  write.resolve();
  await question;
  assert.deepEqual(prompts, [text]);
  assert.equal(client.state.activity.start, first.start);
  assert.equal(activityPhase(client.state.activity, old), 'waiting');
});

test('a live reply that beats prompt admission does not go back to waiting or restart after completion', async () => {
  const feed = createLiveController();
  const admission = Promise.withResolvers();
  const client = new WhiteboardClient({
    sessionId: 'board',
    sendPrompt: () => admission.promise,
    rpcCall: async (endpoint, { since }, signal) => ({
      ok: true, value: endpoint === 'live.get' ? feed.get('board') : await feed.wait('board', since, signal),
    }),
  });
  const controller = new AbortController();
  const token = {};
  client.loopToken = token;
  const loop = client._liveLoop(controller.signal, token);
  const settle = () => new Promise(resolve => setImmediate(resolve));
  try {
    await settle();
    const sent = client.sendMessage(text);
    feed.onUserMessage('board', text);
    feed.onAgentStatus('board', true);
    await settle();
    assert.equal(client.state.activity.stage, 'active');
    admission.resolve({ ok: true });
    await sent;
    assert.equal(client.state.activity.stage, 'active');
    feed.onAgentStatus('board', false);
    await settle();
    assert.equal(client.state.activity, null);
  } finally {
    controller.abort();
    feed.dispose();
    await loop;
  }
});

test('tool and text events drive progress, including silence between two drawing steps', () => {
  const feed = createLiveController();
  const active = { ...pending, stage: 'active' };
  const phase = () => activityPhase(active, feed.get('s'), true);
  try {
    feed.onAssistantStream('s', { type: 'start', attemptId: 'a' });
    assert.equal(feed.get('s').runId, 1);
    feed.onAssistantStream('s', { type: 'chunk', attemptId: 'a', chunk: { type: 'reasoning-delta', text: 'private' } });
    assert.equal(phase(), 'thinking');
    assert.ok(!JSON.stringify(feed.get('s')).includes('private'));
    feed.onAssistantStream('s', { type: 'chunk', attemptId: 'a', chunk: { type: 'tool-call-delta', name: 'whiteboard', id: '1' } });
    assert.equal(phase(), 'preparing');
    feed.cue('s', { action: 'figure' });
    assert.equal(phase(), 'drawing');
    feed.onAssistantStream('s', { type: 'start', attemptId: 'b' });
    assert.equal(feed.get('s').runId, 1);
    assert.equal(phase(), 'thinking');
    feed.onAssistantStream('s', { type: 'chunk', attemptId: 'b', chunk: { type: 'text-delta', text: '请看图' } });
    assert.equal(phase(), 'replying');
    feed.cue('s', { kind: 'done' });
    assert.equal(phase(), 'finishing');
  } finally {
    feed.dispose();
  }
});

test('an old answer cannot end a new question, including a repeated prompt or a steer', () => {
  assert.equal(activityAfterLive(pending, old, { ...old, lastUserMessage: text }), pending);
  assert.equal(activityAfterLive(pending, old, { ...old, runId: 2, lastUserMessage: text }), null);
  const steer = { ...pending, mode: 'steer' };
  const previous = { running: true, runId: 1, lastUserMessage: '上一轮' };
  assert.equal(activityAfterLive(steer, previous, { ...previous, phase: 'drawing' }), steer);
  assert.equal(activityAfterLive(steer, previous, old), steer);
  assert.equal(activityPhase(steer, previous, true), 'steered');
  assert.equal(activityAfterLive(steer, previous, { ...previous, lastUserMessage: text }).stage, 'active');
  const active = activityAfterLive(steer, old, thinking);
  assert.equal(active.stage, 'active');
  assert.equal(activityAfterLive(active, thinking, thinking), active);
  for (const patch of [{ question: '轮到你了' }, { paused: true }, { phase: 'error' }, { running: false }]) {
    assert.equal(activityAfterLive(active, thinking, { ...thinking, ...patch }), null);
  }
});

test('rejection, cancellation and missing events cannot leave a false active state', async () => {
  const first = Promise.withResolvers();
  const client = new WhiteboardClient({
    sendPrompt: value => value === 'old' ? first.promise : Promise.resolve({ ok: value === text }),
    rpcCall: async () => ({ ok: true, value: { revision: 5, paused: true } }),
  });
  await client.sendMessage('rejected');
  assert.equal(client.state.activity, null);
  const oldSend = client.sendMessage('old');
  await client.sendMessage(text);
  first.reject(new Error('old error'));
  await assert.rejects(oldSend, /old error/);
  assert.equal(client.state.activity.text, text);
  client.observeSession(true);
  client.observeSession(false);
  assert.equal(client.state.activity, null);
  await client.sendMessage(text);
  await client.interrupt();
  assert.equal(client.state.activity, null);
});

test('slow progress only warns before confirmation and elapsed time never guesses a percentage', () => {
  const active = { ...pending, stage: 'active' };
  assert.equal(activityPhase({ ...pending, stage: 'sending' }, old, false, null, false, true), 'slowSend');
  assert.equal(activityPhase(pending, old, false, null, false, true), 'slowWait');
  assert.equal(activityPhase(pending, old, true, null, false, true), 'thinking');
  assert.equal(activityPhase(active, thinking, true, null, false, true), 'thinking');
  assert.equal(activityPhase(active, thinking, true, 'offline'), 'reconnecting');
  assert.equal(activityPhase(active, thinking, true, null, true), 'pausing');
  assert.equal(activityPhase(null, old), null);
  assert.deepEqual([-5, 1099, 59999, 60000, 63002].map(elapsedLabel), ['0:00', '0:01', '0:59', '1:00', '1:03']);
});
