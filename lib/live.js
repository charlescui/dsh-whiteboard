/**
 * Process-local "live classroom" state for one conversation.
 *
 * The board itself is durable; this feed is deliberately ephemeral. It carries
 * the teacher's visible plan, short narration, live reasoning/reply tail and
 * tool state so the browser can show what is happening while a turn is still
 * running. Nothing here is part of the session log or the persisted board.
 */

const MAX_STEPS = 14;
const MAX_STEP_TITLE = 80;
const MAX_SAY = 500;
const MAX_THOUGHT = 2200;
const MAX_REPLY = 1400;
const MAX_USER_MESSAGE = 280;
const MAX_TOOL_DETAIL = 160;
const DEFAULT_WAIT_MS = 20000;
const THROTTLE_MS = 120;

const KINDS = new Set(['think', 'draw', 'explain', 'done']);
const DRAW_ACTIONS = new Set(['add', 'update', 'replace', 'delete', 'clear']);

function cleanText(value, max) {
  if (typeof value !== 'string') return '';
  return value.replace(/\r\n/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
}

function keepTail(value, max) {
  if (value.length <= max) return value;
  return value.slice(value.length - max);
}

function sessionIdOf(agent) {
  const id = agent?.session?.id ?? agent?.id;
  return typeof id === 'string' && id.length > 0 ? id : null;
}

function messageText(message) {
  const content = message?.content;
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content
    .filter(block => block && block.type === 'text' && typeof block.text === 'string')
    .map(block => block.text)
    .join('\n');
}

function emptyLive(sessionId) {
  return {
    sessionId,
    revision: 0,
    running: false,
    paused: false,
    phase: 'idle',
    steps: [],
    step: null,
    say: '',
    thought: '',
    reply: '',
    tool: null,
    lastUserMessage: '',
    updatedAt: 0,
  };
}

function cloneLive(state) {
  return {
    ...state,
    steps: state.steps.map(item => ({ ...item })),
    step: state.step ? { ...state.step } : null,
    tool: state.tool ? { ...state.tool } : null,
  };
}

function normalizePlan(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const out = [];
  for (const item of value) {
    const title = cleanText(item, MAX_STEP_TITLE);
    if (!title || seen.has(title)) continue;
    seen.add(title);
    out.push({ title, status: 'pending' });
    if (out.length >= MAX_STEPS) break;
  }
  return out;
}

function activateStep(state, rawTitle) {
  const title = cleanText(rawTitle, MAX_STEP_TITLE);
  if (!title) return false;
  let index = state.steps.findIndex(item => item.title === title);
  if (index < 0) {
    if (state.steps.length >= MAX_STEPS) state.steps.shift();
    state.steps.push({ title, status: 'pending' });
    index = state.steps.length - 1;
  }
  state.steps.forEach((item, i) => {
    if (i < index) item.status = 'done';
    else if (i === index) item.status = 'active';
    else item.status = 'pending';
  });
  state.step = { index: index + 1, total: state.steps.length, title };
  return true;
}

function completeActiveStep(state) {
  const active = state.steps.find(item => item.status === 'active');
  if (active) active.status = 'done';
  if (state.step && state.step.title === active?.title) {
    state.step = { ...state.step, total: state.steps.length };
  }
}

function phaseForKind(kind) {
  switch (kind) {
    case 'think': return 'thinking';
    case 'draw': return 'drawing';
    case 'explain': return 'explaining';
    case 'done': return 'done';
    default: return undefined;
  }
}

function fallbackSay(action, detail) {
  switch (action) {
    case 'add': return detail ? `正在画：${detail}` : '正在画…';
    case 'update': return detail ? `正在调整：${detail}` : '正在调整白板…';
    case 'replace': return '正在替换旧内容…';
    case 'delete': return detail ? `正在删除：${detail}` : '正在删除…';
    case 'clear': return '正在清空白板…';
    default: return '';
  }
}

/** Create one ephemeral live-feed controller shared by RPC, events and the whiteboard tool. */
export function createLiveController(options = {}) {
  const now = options.now ?? (() => Date.now());
  const waitMs = options.waitMs ?? DEFAULT_WAIT_MS;
  const throttleMs = options.throttleMs ?? THROTTLE_MS;
  const logger = options.logger ?? console;
  const states = new Map();
  const waiters = new Map();
  const timers = new Map();
  let disposed = false;
  let activeWaits = 0;

  function ensure(sessionId) {
    let state = states.get(sessionId);
    if (!state) {
      state = emptyLive(sessionId);
      states.set(sessionId, state);
    }
    return state;
  }

  function wake(sessionId) {
    const set = waiters.get(sessionId);
    if (!set) return;
    const state = states.get(sessionId);
    if (!state) return;
    for (const entry of [...set]) {
      if (state.revision > entry.since) entry.finish(cloneLive(state));
    }
  }

  function bump(sessionId) {
    const state = ensure(sessionId);
    state.revision += 1;
    state.updatedAt = now();
    wake(sessionId);
  }

  function flush(sessionId) {
    const timer = timers.get(sessionId);
    if (timer !== undefined) {
      clearTimeout(timer);
      timers.delete(sessionId);
    }
    bump(sessionId);
  }

  function schedule(sessionId) {
    if (disposed || timers.has(sessionId)) return;
    const timer = setTimeout(() => {
      timers.delete(sessionId);
      if (!disposed) bump(sessionId);
    }, throttleMs);
    timer.unref?.();
    timers.set(sessionId, timer);
  }

  function get(sessionId) {
    if (typeof sessionId !== 'string' || sessionId.length === 0) return emptyLive('');
    const existing = states.get(sessionId);
    return existing ? cloneLive(existing) : emptyLive(sessionId);
  }

  function wait(sessionId, since, signal) {
    return new Promise(resolve => {
      if (disposed) return resolve(get(sessionId));
      const state = ensure(sessionId);
      if (!Number.isInteger(since) || state.revision > since) return resolve(cloneLive(state));
      let set = waiters.get(sessionId);
      if (!set) {
        set = new Set();
        waiters.set(sessionId, set);
      }
      if (set.size >= 12 || activeWaits >= 240) return resolve(cloneLive(state));
      activeWaits += 1;
      let settled = false;
      let timer;
      const entry = {
        since,
        finish(value) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          signal?.removeEventListener?.('abort', onAbort);
          set.delete(entry);
          if (set.size === 0) waiters.delete(sessionId);
          activeWaits -= 1;
          resolve(value);
        },
      };
      const onAbort = () => entry.finish(get(sessionId));
      set.add(entry);
      timer = setTimeout(() => entry.finish(get(sessionId)), waitMs);
      timer.unref?.();
      signal?.addEventListener?.('abort', onAbort, { once: true });
      if (signal?.aborted) onAbort();
    });
  }

  /** A new user message entered the live inbox (ordinary prompt, steer or queued input). */
  function onUserMessage(sessionId, text) {
    const clean = cleanText(text, MAX_USER_MESSAGE);
    if (!clean) return;
    const state = ensure(sessionId);
    state.lastUserMessage = clean;
    flush(sessionId);
  }

  /** Register a short visible step / narration supplied by the teaching Agent. */
  function cue(sessionId, input = {}) {
    const state = ensure(sessionId);
    let changed = false;

    if (Array.isArray(input.plan)) {
      const plan = normalizePlan(input.plan);
      if (plan.length > 0) {
        state.steps = plan;
        state.step = null;
        changed = true;
      }
    }
    if (typeof input.step === 'string' && input.step.trim()) {
      changed = activateStep(state, input.step) || changed;
    }
    const incomingSay = typeof input.say === 'string' ? cleanText(input.say, MAX_SAY) : '';
    if (incomingSay && incomingSay !== state.say) {
      state.say = incomingSay;
      changed = true;
    }

    const action = typeof input.action === 'string' ? input.action : 'cue';
    const detail = cleanText(input.detail, MAX_TOOL_DETAIL);
    let phase = KINDS.has(input.kind) ? phaseForKind(input.kind) : undefined;
    if (!phase) {
      if (DRAW_ACTIONS.has(action)) phase = 'drawing';
      else if (action === 'cue' && input.say) phase = 'thinking';
    }
    if (phase === 'done') completeActiveStep(state);
    if (phase) {
      state.phase = phase;
      state.paused = false;
      changed = true;
    }

    if (DRAW_ACTIONS.has(action)) {
      state.tool = { name: 'whiteboard', action, detail };
      if (!incomingSay) {
        state.say = fallbackSay(action, detail);
        changed = true;
      }
      state.paused = false;
      changed = true;
    } else if (action === 'cue' || action === 'get' || action === 'layout' || action === 'set_title') {
      if (action === 'cue') {
        state.tool = null;
        changed = true;
      }
    }

    if (changed) flush(sessionId);
    return get(sessionId);
  }

  /** Mirror the Agent lifecycle. */
  function onAgentStatus(sessionId, running) {
    const state = ensure(sessionId);
    if (running) {
      if (!state.running) {
        // A fresh turn: reset the previous lesson's transient process, but keep
        // the latest user message so the live panel can show what was asked.
        state.running = true;
        state.paused = false;
        state.phase = 'thinking';
        state.steps = [];
        state.step = null;
        state.say = '';
        state.thought = '';
        state.reply = '';
        state.tool = null;
      }
    } else {
      state.running = false;
      state.tool = null;
      if (state.phase === 'paused') {
        // The interrupt RPC already set the user-facing paused state.
      } else if (state.phase === 'thinking' || state.phase === 'drawing' || state.phase === 'explaining') {
        completeActiveStep(state);
        state.phase = 'done';
      } else if (state.phase === 'idle') {
        state.phase = 'idle';
      }
    }
    flush(sessionId);
  }

  /** Mirror model streaming: keep bounded tails of reasoning and visible reply. */
  function onAssistantStream(sessionId, frame) {
    if (!frame || typeof frame !== 'object') return;
    const state = ensure(sessionId);
    if (frame.type === 'start') {
      state.thought = '';
      state.reply = '';
      if (state.paused) state.paused = false;
      if (!state.running) state.running = true;
      if (state.phase === 'idle' || state.phase === 'done' || state.phase === 'paused') state.phase = 'thinking';
      schedule(sessionId);
      return;
    }
    if (frame.type === 'chunk' && frame.chunk && typeof frame.chunk === 'object') {
      const chunk = frame.chunk;
      if (chunk.type === 'reasoning-delta' && typeof chunk.text === 'string') {
        state.thought = keepTail(state.thought + chunk.text, MAX_THOUGHT);
        schedule(sessionId);
      } else if (chunk.type === 'text-delta' && typeof chunk.text === 'string') {
        state.reply = keepTail(state.reply + chunk.text, MAX_REPLY);
        if (state.reply.trim()) {
          state.phase = 'explaining';
          state.paused = false;
        }
        schedule(sessionId);
      } else if (chunk.type === 'tool-call-delta' && typeof chunk.name === 'string' && chunk.name.trim()) {
        state.tool = { name: chunk.name.trim().slice(0, 60), action: 'preparing', detail: '' };
        if (state.phase !== 'paused') state.phase = 'thinking';
        schedule(sessionId);
      }
      return;
    }
    if (frame.type === 'end') {
      schedule(sessionId);
    }
  }

  /** The user pressed Pause/Interrupt: record it immediately for the UI. */
  function noteInterrupt(sessionId) {
    const state = ensure(sessionId);
    state.running = false;
    state.paused = true;
    state.phase = 'paused';
    state.tool = null;
    state.say = '';
    flush(sessionId);
    return get(sessionId);
  }

  /** Clear transient state when the user explicitly starts a new lesson. */
  function reset(sessionId) {
    const state = ensure(sessionId);
    const previous = cloneLive(state);
    state.running = false;
    state.paused = false;
    state.phase = 'idle';
    state.steps = [];
    state.step = null;
    state.say = '';
    state.thought = '';
    state.reply = '';
    state.tool = null;
    state.lastUserMessage = '';
    flush(sessionId);
    return previous;
  }

  function dispose() {
    disposed = true;
    for (const timer of timers.values()) clearTimeout(timer);
    timers.clear();
    for (const [sessionId, set] of [...waiters.entries()]) {
      for (const entry of [...set]) entry.finish(get(sessionId));
    }
    waiters.clear();
    states.clear();
  }

  return {
    get,
    wait,
    cue,
    onAgentStatus,
    onAssistantStream,
    onUserMessage,
    noteInterrupt,
    reset,
    dispose,
    // Helpers exposed for tests and Host wiring.
    _messageText: messageText,
    _sessionIdOf: sessionIdOf,
  };
}
