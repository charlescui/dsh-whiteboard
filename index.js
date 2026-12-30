import { createQuickStart } from './lib/quick-start.js';
import { createBoardService } from './lib/board.js';
import { createWhiteboardTools } from './lib/tool.js';
import { lessonPreview } from './lib/lesson.js';
import { createLiveController } from './lib/live.js';
import { createVoiceController } from './lib/voice.js';

export const inject = ['tools', 'connection', 'systemPrompt', 'webServer', 'agents'];

const ok = value => ({ ok: true, value });
const fail = (code, message) => ({ ok: false, error: { code, message, details: {} } });

/**
 * Shared whiteboard Host plugin. One board service owns state for both Agent
 * tools and the browser editor; a live snapshot is contributed to every model
 * step, and an optional WebSocket voice bridge connects to Bailian Qwen-Omni.
 */
export function apply(ctx, config = {}) {
  const logger = ctx.logger ?? console;
  const board = createBoardService({ logger });
  // Short long-poll ceiling so a Host/plugin reload (which resets the
  // ephemeral feed revision to 0) is noticed without waiting the default 20s.
  const live = createLiveController({
    waitMs: 1500,
    preview: (id, prefix) => lessonPreview(prefix, board.cached(id), board.getView(id)),
  });
  const quick = createQuickStart();
  ctx.effect(() => () => quick.dispose(), 'whiteboard: one-turn effort');
  const voice = createVoiceController({ ctx, config, logger });
  ctx.effect(() => () => board.dispose(), 'whiteboard: board service');
  ctx.effect(() => () => live.dispose(), 'whiteboard: live process feed');
  ctx.effect(() => () => voice.dispose(), 'whiteboard: voice service');

  for (const tool of createWhiteboardTools(board, live)) ctx.tools.register(tool);

  ctx.systemPrompt.context({
    name: 'whiteboard:shared-board',
    order: 950,
    required: false,
    interpolate: false,
    text: context => {
      const agent = context?.agent;
      const sessionId = agent?.session?.id ?? agent?.id;
      if (typeof sessionId !== 'string') return '';
      let turn = 0;
      if (agent?.session) {
        try { turn = ctx.agents.turnBoundaryOf(agent.session).lastTurn; } catch { /* Turn counter is optional context freshness. */ }
      }
      return board.promptContext(sessionId, turn);
    },
  });

  // Load persisted boards before the first model step of a resumed or new Session.
  const prefetch = agent => {
    const sessionId = agent?.session?.id ?? agent?.id;
    if (typeof sessionId !== 'string') return;
    board.get(sessionId).catch(error => logger.warn?.(`whiteboard: could not load board for ${sessionId}: ${error instanceof Error ? error.message : String(error)}`));
  };
  ctx.on('agent/created', ({ agent }) => { prefetch(agent); });
  try {
    for (const agent of ctx.agents?.list?.() ?? []) prefetch(agent);
  } catch {
    // Prefetch is an optimization; requests load the board lazily anyway.
  }

  const agentSessionId = agent => agent?.session?.id ?? agent?.id;
  const listen = (name, listener) => {
    const dispose = ctx.on(name, listener);
    if (typeof dispose === 'function') ctx.effect(() => dispose, `whiteboard: ${name}`);
  };
  listen('agent/inbox/claimed', ({ agent, message, turn }) => quick.claim(agent, message, live._messageText, turn));
  listen('agent/status', ({ agent, status }) => {
    if (status === 'idle') quick.restore(agent);
    const sessionId = agentSessionId(agent);
    if (typeof sessionId === 'string') live.onAgentStatus(sessionId, status === 'running');
  });
  listen('agent/assistant-stream', ({ agent, frame }) => {
    const sessionId = agentSessionId(agent);
    if (typeof sessionId === 'string') live.onAssistantStream(sessionId, frame);
  });
  listen('agent/inbox/inserted', ({ agent, message }) => {
    const sessionId = agentSessionId(agent);
    if (typeof sessionId !== 'string' || message?.role !== 'user' || message?.source?.kind !== 'user') return;
    live.onUserMessage(sessionId, live._messageText(message));
  });

  async function handleRpc(endpoint, payload, signal, peer) {
    try {
      if (peer?.principal?.kind !== 'owner') return fail('whiteboard/forbidden', '只有 DSH 所有者可以使用白板');
      const input = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
      switch (endpoint) {
        case 'state':
          return ok(await board.get(input.sessionId));
        case 'wait':
          return ok(await board.wait(input.sessionId, input.since, signal));
        case 'live.get':
          if (typeof input.sessionId !== 'string' || input.sessionId.length === 0) return fail('whiteboard/invalid-session', '缺少会话 ID');
          return ok(live.get(input.sessionId));
        case 'live.wait':
          if (typeof input.sessionId !== 'string' || input.sessionId.length === 0) return fail('whiteboard/invalid-session', '缺少会话 ID');
          if (input.open === true) live.watch(input.sessionId, true);
          return ok(await live.wait(input.sessionId, input.since, signal));
        case 'live.watch':
        case 'live.advance':
          if (typeof input.sessionId !== 'string' || !input.sessionId) return fail('whiteboard/invalid-session', '缺少会话 ID');
          if (endpoint === 'live.advance') return ok(live.advance(input.sessionId));
          live.watch(input.sessionId, input.open === true);
          if (!input.open) board.clearView(input.sessionId);
          return ok(null);
        case 'effort.disarm':
          quick.release(ctx.agents?.get?.(input.sessionId));
          return ok(null);
        case 'effort.once':
        case 'effort.get':
        case 'effort.set': {
          // Selection is session-persistent. Never change it just for opening the board.
          const agent = ctx.agents?.get?.(input.sessionId);
          const current = agent?.model?.current?.();
          const llm = ctx.get?.('llm');
          if (!current || !llm?.resolveModelInfo) return fail('whiteboard/no-model', '模型信息暂不可用');
          const { provider, model } = current;
          const info = await llm.resolveModelInfo(provider, model, signal);
          const choices = info?.reasoning?.efforts?.map(item => item.id) ?? [];
          if (endpoint === 'effort.once') {
            if (!choices.includes('off') || input.model !== model || input.provider !== provider
              || typeof input.text !== 'string' || !quick.arm(agent, input)) {
              return fail('whiteboard/not-idle', '当前会话或模型不支持本轮快画，请检查推理档位。');
            }
            return ok(null);
          }
          if (endpoint === 'effort.set') {
            const next = input.effort;
            const latest = agent.model.current();
            if (input.provider !== provider || input.model !== model || latest?.provider !== provider
              || latest?.model !== model || latest.reasoningEffort !== current.reasoningEffort
              || (next !== '' && !choices.includes(next))) {
              return fail('whiteboard/invalid-effort', '模型或推理档位已变化，请重新打开白板');
            }
            quick.release(agent);
            agent.model.select({ provider, model, ...(next ? { reasoningEffort: next } : {}) });
          }
          return ok({ provider, model, choices, effort: (quick.previous(agent) ?? agent.model.current())?.reasoningEffort ?? '' });
        }
        case 'interrupt': {
          if (typeof input.sessionId !== 'string' || input.sessionId.length === 0) return fail('whiteboard/invalid-session', '缺少会话 ID');
          const agent = ctx.agents?.get?.(input.sessionId);
          if (!agent) return fail('whiteboard/no-agent', '当前会话没有正在运行的老师');
          if (agent.status === 'running') {
            agent.cancel({ kind: 'user' }, { keepInbox: true });
            return ok(live.noteInterrupt(input.sessionId));
          }
          return ok(live.get(input.sessionId));
        }
        case 'mutate': {
          if (!Array.isArray(input.ops)) return fail('whiteboard/invalid-ops', 'ops 必须是数组');
          const actor = input.actor === 'agent' ? 'agent' : 'user';
          const result = await board.mutate(input.sessionId, input.ops, actor, { lenient: input.lenient === true });
          return ok(result.state);
        }
        case 'memory.get': {
          const agent = ctx.agents?.get?.(input.sessionId);
          let turn = 0;
          if (agent) {
            try { turn = ctx.agents.turnBoundaryOf(agent.session).lastTurn; } catch { /* Optional turn metadata. */ }
          }
          return ok(await board.memory(input.sessionId, turn));
        }
        case 'selection.set':
          if (typeof input.sessionId !== 'string' || !input.sessionId) return fail('whiteboard/invalid-session', '缺少会话 ID');
          board.setSelection(input.sessionId, input.ids);
          return ok(null);
        case 'view.set': {
          return ok(board.setView(input.sessionId, input));
        }
        case 'voice.config.get':
          return ok(await voice.getPublicConfig());
        case 'voice.config.set':
          return ok(await voice.setConfig(input.patch ?? input));
        case 'voice.key.set':
          await voice.setApiKey(input.apiKey);
          return ok(await voice.getPublicConfig());
        case 'voice.key.clear':
          return ok(await voice.clearApiKey());
        default:
          return fail('whiteboard/not-found', `未知的白板操作：${String(endpoint)}`);
      }
    } catch (error) {
      if (error?.name === 'AbortError' || signal?.aborted) return fail('whiteboard/aborted', '操作已取消');
      return fail(typeof error?.code === 'string' ? error.code : 'whiteboard/error', error instanceof Error ? error.message : String(error));
    }
  }

  ctx.effect(
    () => ctx.connection.rpc.handle('/whiteboard', handleRpc),
    'whiteboard: authenticated browser RPC',
  );
  ctx.effect(
    () => ctx.webServer.registerUpgrade({
      path: '/whiteboard/voice',
      auth: 'required',
      handler: voice.handleUpgrade,
    }),
    'whiteboard: authenticated voice WebSocket',
  );
}
