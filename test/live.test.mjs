import assert from 'node:assert/strict';
import test from 'node:test';
import { createLiveController } from '../lib/live.js';

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

test('live feed tracks steps, narration, reasoning, reply and finish', async () => {
  const live = createLiveController({ throttleMs: 1, waitMs: 500 });
  try {
    assert.equal(live.get('live-a').phase, 'idle');

    live.onAgentStatus('live-a', true);
    let state = live.get('live-a');
    assert.equal(state.running, true);
    assert.equal(state.phase, 'thinking');

    const pending = live.wait('live-a', state.revision, undefined);
    live.cue('live-a', {
      plan: ['画图', '算面积'],
      step: '画图',
      say: '先画出第一象限的圆弧。',
      action: 'cue',
      kind: 'think',
    });
    state = await pending;
    assert.equal(state.phase, 'thinking');
    assert.equal(state.steps.length, 2);
    assert.deepEqual(state.steps.map(item => item.status), ['active', 'pending']);
    assert.deepEqual(state.step, { index: 1, total: 2, title: '画图' });
    assert.equal(state.say, '先画出第一象限的圆弧。');

    live.cue('live-a', {
      step: '画图',
      say: '现在画坐标轴。',
      action: 'add',
      detail: '3 个元素',
    });
    state = live.get('live-a');
    assert.equal(state.phase, 'drawing');
    assert.deepEqual(state.tool, { name: 'whiteboard', action: 'add', detail: '3 个元素' });
    assert.equal(state.say, '现在画坐标轴。');

    live.onAssistantStream('live-a', { type: 'start', attemptId: 'a1', revision: 1, turn: 1, step: 2 });
    live.onAssistantStream('live-a', {
      type: 'chunk', attemptId: 'a1', revision: 1, index: 0, time: 1,
      chunk: { type: 'reasoning-delta', index: 0, text: '先认出这是圆。' },
    });
    live.onAssistantStream('live-a', {
      type: 'chunk', attemptId: 'a1', revision: 1, index: 1, time: 2,
      chunk: { type: 'text-delta', index: 1, text: '它是四分之一圆。' },
    });
    await sleep(12);
    state = live.get('live-a');
    assert.match(state.thought, /先认出这是圆/);
    assert.match(state.reply, /它是四分之一圆/);
    assert.equal(state.phase, 'explaining');

    live.cue('live-a', { step: '算面积', say: '再用圆面积。', action: 'cue', kind: 'think' });
    state = live.get('live-a');
    assert.deepEqual(state.steps.map(item => item.status), ['done', 'active']);
    assert.equal(state.step.index, 2);

    live.onAgentStatus('live-a', false);
    state = live.get('live-a');
    assert.equal(state.running, false);
    assert.equal(state.phase, 'done');
    assert.deepEqual(state.steps.map(item => item.status), ['done', 'done']);
    assert.equal(state.tool, null);
  } finally {
    live.dispose();
  }
});

test('live feed records user interjections, pause and a clean new run', async () => {
  const live = createLiveController({ throttleMs: 1, waitMs: 500 });
  try {
    live.onAgentStatus('live-b', true);
    live.cue('live-b', { plan: ['画图', '推导'], step: '画图', say: '先画图。' });
    live.onUserMessage('live-b', '老师，为什么不是半圆？');
    let state = live.get('live-b');
    assert.equal(state.lastUserMessage, '老师，为什么不是半圆？');
    assert.equal(state.steps[0].status, 'active');

    const paused = live.noteInterrupt('live-b');
    assert.equal(paused.phase, 'paused');
    assert.equal(paused.paused, true);
    assert.equal(paused.running, false);
    assert.equal(paused.tool, null);

    // A late idle event must not erase the paused state or lose the user's words.
    live.onAgentStatus('live-b', false);
    state = live.get('live-b');
    assert.equal(state.phase, 'paused');
    assert.equal(state.lastUserMessage, '老师，为什么不是半圆？');

    // The next turn resets transient process state and clears pause.
    live.onAgentStatus('live-b', true);
    state = live.get('live-b');
    assert.equal(state.phase, 'thinking');
    assert.equal(state.paused, false);
    assert.equal(state.steps.length, 0);
    assert.equal(state.say, '');
    assert.equal(state.lastUserMessage, '老师，为什么不是半圆？');
  } finally {
    live.dispose();
  }
});

test('live feed bounds streaming tails and interprets message text', async () => {
  const live = createLiveController({ throttleMs: 1, waitMs: 500 });
  try {
    live.onAgentStatus('live-c', true);
    live.onAssistantStream('live-c', { type: 'start', attemptId: 'a1', revision: 1, turn: 1, step: 1 });
    const long = '思'.repeat(3000);
    live.onAssistantStream('live-c', {
      type: 'chunk', attemptId: 'a1', revision: 1, index: 0, time: 1,
      chunk: { type: 'reasoning-delta', index: 0, text: long },
    });
    live.onAssistantStream('live-c', {
      type: 'chunk', attemptId: 'a1', revision: 1, index: 1, time: 2,
      chunk: { type: 'text-delta', index: 1, text: '回'.repeat(2000) },
    });
    await sleep(12);
    const state = live.get('live-c');
    assert.ok(state.thought.length <= 2200);
    assert.ok(state.reply.length <= 1400);
    assert.ok(state.thought.endsWith('思'));
    assert.ok(state.reply.endsWith('回'));
    assert.equal(
      live._messageText({ content: [{ type: 'text', text: '第一行' }, { type: 'image' }, { type: 'text', text: '第二行' }] }),
      '第一行\n第二行',
    );
    assert.equal(live._sessionIdOf({ id: 'agent-id', session: { id: 'session-id' } }), 'session-id');
    assert.equal(live._sessionIdOf({ id: 'agent-id' }), 'agent-id');
  } finally {
    live.dispose();
  }
});
