import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { apply } from '../index.js';

test('Host plugin wires the tool, RPC mutations, live prompt context and voice route', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-whiteboard-host-'));
  const previousHome = process.env.DSH_HOME;
  process.env.DSH_HOME = directory;
  const previousKey = process.env.DASHSCOPE_API_KEY;
  delete process.env.DASHSCOPE_API_KEY;
  try {
    const tools = [];
    const events = {};
    const disposers = [];
    let rpcHandler;
    let upgradeRoute;
    let promptContext;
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
      systemPrompt: {
        context(contribution) {
          promptContext = contribution;
          return () => {};
        },
      },
      on(name, listener) {
        events[name] = listener;
        return () => {};
      },
      agents: { list: () => [] },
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
        registerUpgrade(route) {
          upgradeRoute = route;
          return () => {};
        },
      },
      get() { return undefined; },
    };

    apply(ctx, {
      voiceModel: 'qwen3.8-omni-flash-realtime',
      voiceRegion: 'cn-beijing',
    });

    assert.equal(tools.length, 1);
    assert.equal(tools[0].name, 'whiteboard');
    assert.equal(upgradeRoute.path, '/whiteboard/voice');
    assert.equal(upgradeRoute.auth, 'required');
    assert.equal(typeof upgradeRoute.handler, 'function');
    assert.equal(typeof rpcHandler, 'function');
    assert.equal(typeof events['agent/created'], 'function');
    assert.equal(typeof events['session/event'], 'function');

    const owner = { principal: { kind: 'owner' } };
    const signal = new AbortController().signal;
    let result = await rpcHandler('mutate', {
      sessionId: 'host-session',
      ops: [{ type: 'add', elements: [{ type: 'sticky', text: '用户通过 RPC 写的' }] }],
    }, signal, owner);
    assert.equal(result.ok, true);
    assert.equal(result.value.revision, 1);
    assert.equal(result.value.lastActor, 'user');

    const toolResult = await tools[0].execute({
      action: 'add',
      elements: [{ type: 'arrow', from: { x: 100, y: 400 }, to: { x: 500, y: 400 }, color: 'blue' }],
    }, { agent: { id: 'host-session', session: { id: 'host-session' } } });
    assert.equal(toolResult.total, 2);
    assert.equal(toolResult.revision, 2);

    result = await rpcHandler('state', { sessionId: 'host-session' }, signal, owner);
    assert.equal(result.value.lastActor, 'agent');
    assert.equal(result.value.elements.length, 2);
    result = await rpcHandler('memory.get', { sessionId: 'host-session' }, signal, owner);
    assert.equal(result.ok, true);
    assert.equal(result.value.revision, 2);
    assert.equal(result.value.elementCount, 2);
    assert.match(result.value.storagePath, /\.json$/);
    assert.match(result.value.snapshot, /用户通过 RPC 写的/);
    result = await rpcHandler('view.set', {
      sessionId: 'host-session', cx: 900, cy: 500, width: 1200, height: 800, scale: 0.6,
    }, signal, owner);
    assert.equal(result.ok, true);
    assert.equal(result.value.cx, 900);
    assert.equal(result.value.cy, 500);
    result = await rpcHandler('memory.get', { sessionId: 'host-session' }, signal, owner);
    assert.equal(result.value.view.cx, 900);
    assert.match(result.value.snapshot, /User viewport: center \(900, 500\)/);
    assert.equal(result.value.bounds.x, 100);
    assert.equal(result.value.nextBlankArea.w, 1200);
    const readTool = await tools[0].execute({ action: 'get', limit: 1 }, { agent: { id: 'host-session', session: { id: 'host-session' } } });
    assert.equal(readTool.view.cx, 900);
    assert.equal(readTool.bounds.x, 100);
    assert.equal(readTool.nextBlankArea.w, 1200);
    const arrowId = toolResult.elements[0].id;
    await rpcHandler('selection.set', { sessionId: 'host-session', ids: [arrowId, 'nonexistent'] }, signal, owner);
    const contextText = promptContext.text({ agent: { id: 'host-session', session: { id: 'host-session' } } });
    assert.match(contextText, /Shared whiteboard \(live\)/);
    assert.match(contextText, /用户通过 RPC 写的/);
    assert.match(contextText, /arrow/);
    assert.ok(contextText.includes('“这里”）：' + arrowId));
    assert.doesNotMatch(contextText, /nonexistent/);
    assert.match(contextText, /User viewport: center \(900, 500\)/);
    assert.equal(promptContext.text({ agent: { id: 'another-session' } }), '');

    const sessionId = 'figure-session';
    const definition = { kind: 'plot', id: 'curve', range: [-3,3,-2,6], marks: [{ type: 'function', expr: 'x^2' }] };
    const chart = await tools[0].execute({ action: 'figure', figure: definition }, { agent: { id: sessionId } });
    assert.deepEqual(chart.elements[0].figure, definition);
    assert.equal(chart.elements[0].scene, undefined);
    const snapshot = await rpcHandler('state', { sessionId }, signal, owner);
    assert.ok(snapshot.value.elements[0].scene.parts.some(p => p.points?.length > 100));
    assert.match(promptContext.text({ agent: { id: sessionId } }), /curve.*plot.*x\^2/);
    const activity = await rpcHandler('live.get', { sessionId }, signal, owner);
    assert.equal(activity.value.tool.action, 'figure');

    result = await rpcHandler('state', { sessionId: 'host-session' }, signal, {
      principal: { kind: 'viewer' },
    });
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'whiteboard/forbidden');

    result = await rpcHandler('voice.config.get', {}, signal, owner);
    assert.equal(result.ok, true);
    assert.equal(result.value.model, 'qwen3.8-omni-flash-realtime');
    assert.equal(result.value.hasApiKey, false);
    result = await rpcHandler('voice.config.set', { patch: { workspaceId: 'ws_host_test' } }, signal, owner);
    assert.equal(result.ok, true);
    assert.match(result.value.endpointPreview, /ws_host_test\.cn-beijing\.maas\.aliyuncs\.com/);

    for (const dispose of disposers.reverse()) await dispose();
  } finally {
    if (previousKey !== undefined) process.env.DASHSCOPE_API_KEY = previousKey;
    if (previousHome === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = previousHome;
    await rm(directory, { recursive: true, force: true });
  }
});
