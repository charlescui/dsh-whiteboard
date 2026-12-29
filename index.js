import { createBoardService } from './lib/board.js';
import { createWhiteboardTools } from './lib/tool.js';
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
  const live = createLiveController({ logger, waitMs: 1500 });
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
  listen('agent/status', ({ agent, status }) => {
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
          return ok(await live.wait(input.sessionId, input.since, signal));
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
