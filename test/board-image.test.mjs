import assert from 'node:assert/strict';
import test from 'node:test';
import { boardImagePlan } from '../client/src/board-image.js';
import { WhiteboardClient } from '../client/src/runtime.js';
import { createQuickStart } from '../lib/quick-start.js';

test('automatic attachments include visible context, exclude offscreen material, and skip unchanged ink', () => {
  const view = { cx: 500, cy: 500, width: 1000, height: 1000 };
  const mark = { id: 'z', createdBy: 'user', x: 170, y: 80, w: 100, h: 180, updatedAt: 1 };
  const resistor = { ...mark, id: 'R', createdBy: 'agent', x: 40 };
  const other = { ...mark, id: 'hidden', x: -1000 };
  const board = { elements: [resistor, other] };
  assert.equal(boardImagePlan(board, view, 'auto'), null);
  board.elements.push(mark);
  const plan = boardImagePlan(board, view, 'auto');
  assert.ok(plan.width <= 1536 && plan.height <= 1536);
  assert.deepEqual(plan.elements, [resistor, mark]);
  assert.equal(boardImagePlan(board, view, 'auto', plan.signature), null);
  assert.ok(boardImagePlan(board, view, 'always', plan.signature));
  assert.equal(boardImagePlan(board, view, 'off'), null);
  mark.updatedAt++;
  assert.ok(boardImagePlan(board, view, 'auto', plan.signature));
});

test('only an in-flight response to a whiteboard submission is preempted', async () => {
  const sent = [];
  const client = new WhiteboardClient({ sendPrompt: async (...args) => { sent.push(args); return { ok: true }; } });
  await client.sendMessage('先画图');
  client._set({ live: { running: true, streaming: true, lastUserMessage: '先画图' } });
  await client.sendMessage('等等', 'steer');
  await client.sendMessage('其他工作', 'steer');
  assert.deepEqual(sent.map(args => args[3]), [false, true, false]);
});

test('one-turn effort is opt-in, bound to one message and never restores over a manual model change', () => {
  const quick = createQuickStart();
  const selected = { provider: 'dsh', model: 'm', reasoningEffort: 'max' };
  let value = selected;
  const agent = { status: 'idle', model: { current: () => value, select: v => { value = v; } } };
  const arm = () => quick.arm(agent, { ...selected, text: '电桥' });
  const claim = (text, turn = 1) => quick.claim(agent, { source: { kind: 'user' }, text }, message => message.text, turn);
  assert.ok(arm());
  claim('其他输入');
  assert.equal(value, selected);
  assert.ok(arm());
  claim('电桥');
  assert.equal(value.reasoningEffort, 'off');
  claim('本轮工具继续', 1);
  assert.equal(value.reasoningEffort, 'off');
  claim('新一轮', 2);
  assert.equal(value, selected);
  assert.ok(arm());
  claim('电桥');
  value = { ...selected, model: 'other' };
  quick.dispose();
  assert.equal(value.model, 'other');
  value = selected;
  agent.status = 'running';
  assert.equal(arm(), false);
  assert.ok(quick.arm(agent, { ...selected, text: '电桥', preempt: true }));
  quick.restore(agent); // the interrupted turn has stopped
  claim('电桥');
  assert.equal(value.reasoningEffort, 'off');
  quick.restore(agent);
  assert.equal(value, selected);
});
