import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { apply } from '../index.js';

test('Host plugin streams live teaching state and interrupts the active Agent', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-whiteboard-live-host-'));
  const previousHome = process.env.DSH_HOME;
  process.env.DSH_HOME = directory;
  try {
    const tools = [];
    const listeners = new Map();
    const disposers = [];
    let rpcHandler;
    let model = { provider: 'test', model: 'algebra' };
    const agent = {
      model: { current: () => model, select: value => { model = value; } },
      id: 'live-host-session',
      session: { id: 'live-host-session' },
      status: 'idle',
      canceled: [],
      cancel(cause, options) {
        this.canceled.push({ cause, options });
      },
    };
    const ctx = {
      logger: { warn() {}, info() {}, error() {}, debug() {} },
      effect(callback) {
        const disposer = callback();
        if (typeof disposer === 'function') disposers.push(disposer);
        return () => {};
      },
      tools: {
        register(tool) {
          tools.push(tool);
          return () => {};
        },
      },
      systemPrompt: { context() { return () => {}; } },
      on(name, listener) {
        const list = listeners.get(name) ?? [];
        list.push(listener);
        listeners.set(name, list);
        return () => {
          const current = listeners.get(name) ?? [];
          listeners.set(name, current.filter(item => item !== listener));
        };
      },
      agents: {
        list: () => [agent],
        get: id => (id === agent.id ? agent : undefined),
      },
      connection: {
        rpc: {
          handle(channel, handler) {
            assert.equal(channel, '/whiteboard');
            rpcHandler = handler;
            return async () => {};
          },
        },
      },
      webServer: {
        registerUpgrade() { return () => {}; },
      },
      get(service) {
        if (service === 'llm') return {
          resolveModelInfo: async () => ({ reasoning: { efforts: [{ id: 'low' }, { id: 'high' }] } }),
        };
      },
    };

    apply(ctx, {});
    assert.equal(tools.length, 1);
    const emit = (name, payload) => {
      for (const listener of listeners.get(name) ?? []) listener(payload);
    };
    const owner = { principal: { kind: 'owner' } };
    const signal = new AbortController().signal;

    const request = { sessionId: agent.id, ...model };
    const info = await rpcHandler('effort.get', request, signal, owner);
    assert.deepEqual(info.value.choices, ['low', 'high']);
    assert.equal(model.reasoningEffort, undefined);
    const set = (effort, extra, peer = owner) => rpcHandler('effort.set', { ...request, effort, ...extra }, signal, peer);
    assert.equal((await set('off')).ok, false);
    assert.equal((await set('low', { model: 'stale' })).ok, false);
    assert.equal((await set('low', {}, { principal: { kind: 'viewer' } })).ok, false);
    assert.equal(model.reasoningEffort, undefined);
    assert.equal((await set('low')).ok, true);
    assert.deepEqual(model, { provider: 'test', model: 'algebra', reasoningEffort: 'low' });
    assert.equal((await set('')).ok, true);
    assert.equal(model.reasoningEffort, undefined);

    emit('agent/status', { agent, status: 'running' });
    agent.status = 'running';
    emit('agent/assistant-stream', {
      agent,
      frame: { type: 'start', attemptId: 'a1', revision: 1, turn: 1, step: 1 },
    });
    emit('agent/assistant-stream', {
      agent,
      frame: {
        type: 'chunk', attemptId: 'a1', revision: 1, index: 0, time: 1,
        chunk: { type: 'reasoning-delta', index: 0, text: '先看被积函数，认出它是一段圆弧。' },
      },
    });
    emit('agent/assistant-stream', {
      agent,
      frame: {
        type: 'chunk', attemptId: 'a1', revision: 1, index: 1, time: 2,
        chunk: { type: 'text-delta', index: 1, text: '先画图。' },
      },
    });
    await new Promise(resolve => setTimeout(resolve, 140));

    const exec = { agent: { id: agent.id, session: agent.session } };
    await tools[0].execute({
      action: 'cue',
      plan: ['画图', '算面积'],
      step: '画图',
      say: '先画第一象限的四分之一圆。',
      kind: 'think',
    }, exec);
    await tools[0].execute({
      action: 'add',
      step: '画图',
      say: '先落笔：画坐标轴。',
      elements: [{ type: 'line', from: { x: 300, y: 300 }, to: { x: 500, y: 300 } }],
    }, exec);

    let result = await rpcHandler('live.get', { sessionId: agent.id }, signal, owner);
    assert.equal(result.ok, true);
    assert.equal(result.value.running, true);
    assert.equal('thought' in result.value, false);
    assert.match(result.value.reply, /先画图/);
    assert.equal(result.value.phase, 'drawing');
    assert.deepEqual(result.value.step, { index: 1, total: 2, title: '画图' });
    assert.equal(result.value.say, '先落笔：画坐标轴。');

    emit('agent/inbox/inserted', {
      agent,
      message: {
        role: 'user',
        source: { kind: 'user' },
        content: [{ type: 'text', text: '老师，为什么不是半圆？' }],
      },
    });
    result = await rpcHandler('live.get', { sessionId: agent.id }, signal, owner);
    assert.equal(result.value.lastUserMessage, '老师，为什么不是半圆？');

    result = await rpcHandler('interrupt', { sessionId: agent.id }, signal, owner);
    assert.equal(result.ok, true);
    assert.equal(result.value.phase, 'paused');
    assert.equal(result.value.running, false);
    assert.equal(agent.canceled.length, 1);
    assert.deepEqual(agent.canceled[0].cause, { kind: 'user' });
    assert.deepEqual(agent.canceled[0].options, { keepInbox: true });

    result = await rpcHandler('live.get', { sessionId: '' }, signal, owner);
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'whiteboard/invalid-session');

    for (const dispose of [...disposers].reverse()) {
      if (typeof dispose === 'function') await dispose();
    }
  } finally {
    if (previousHome === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = previousHome;
    await rm(directory, { recursive: true, force: true });
  }
});
