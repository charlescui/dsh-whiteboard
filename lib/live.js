/**
 * Process-local "live classroom" state for one conversation.
 *
 * The board itself is durable; this feed is deliberately ephemeral. It carries
 * the teacher's visible plan, short narration, public reply tail and
 * tool state so the browser can show what is happening while a turn is still
 * running. Nothing here is part of the session log or the persisted board.
 */

const MAX_STEPS = 14;
const MAX_STEP_TITLE = 80;
const MAX_SAY = 500;
const MAX_REPLY = 1400;
const MAX_USER_MESSAGE = 280;
const MAX_TOOL_DETAIL = 160;
const DEFAULT_WAIT_MS = 20000;
const THROTTLE_MS = 70;

const KINDS = new Set(['think', 'draw', 'explain', 'done']);
const DRAW_ACTIONS = new Set(['add', 'update', 'replace', 'delete', 'clear', 'figure']);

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
    runId: 0,
    running: false,
    streaming: false,
    paused: false,
    phase: 'idle',
    steps: [],
    step: null,
    say: '',
    preview: null,
    draftSay: '',
    question: '',
    reading: false,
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
    preview: state.preview ? structuredClone(state.preview) : null,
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
    case 'figure':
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
  const attempts = new Map();
  const reading = new Map();
  const watching = new Map();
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

  // Only pace an open, connected classroom. Closed tabs and headless
  // calls must not slow down drawing, and a lost connection expires.
  function watch(sessionId, open) {
    if (open) watching.set(sessionId, now());
    else {
      watching.delete(sessionId);
      advance(sessionId);
    }
  }

  function advance(sessionId) {
    reading.get(sessionId)?.();
    return get(sessionId);
  }

  function readLine(sessionId, text, started, signal) {
    signal?.throwIfAborted();
    if (now() - (watching.get(sessionId) ?? -Infinity) > 5000) return;
    const duration = options.readMs ?? Math.min(1750, 720 + text.length * 25);
    const remaining = duration - (started == null ? 0 : Math.max(0, now() - started));
    if (remaining <= 0) return;
    return new Promise(resolve => {
      reading.get(sessionId)?.();
      const state = ensure(sessionId);
      function finish() {
        clearTimeout(timer);
        signal?.removeEventListener('abort', finish);
        reading.delete(sessionId);
        state.reading = false;
        flush(sessionId);
        resolve();
      }
      const timer = setTimeout(finish, remaining);
      reading.set(sessionId, finish);
      signal?.addEventListener('abort', finish, { once: true });
      state.reading = true;
      flush(sessionId);
    });
  }

  function stopAttempt(sessionId) {
    const attempt = attempts.get(sessionId);
    attempt?.controller.abort();
    if (attempt) attempt.buffer = '';
    const state = ensure(sessionId);
    state.streaming = false;
    state.preview = null;
    state.draftSay = '';
    reading.get(sessionId)?.();
  }

  function toolSignal(sessionId, signal) {
    const state = ensure(sessionId);
    if (disposed || state.paused || state.question) {
      throw new Error(state.question ? '已经给学生留了问题，请结束本轮，等学生回答。' : '白板已暂停');
    }
    if (!attempts.has(sessionId)) attempts.set(sessionId, { controller: new AbortController(), buffer: '' });
    const local = attempts.get(sessionId).controller.signal;
    return signal ? AbortSignal.any([local, signal]) : local;
  }

  function clearPreview(sessionId) {
    const state = ensure(sessionId);
    if (!state.preview && !state.draftSay) return;
    state.draftSay = '';
    state.preview = null;
    flush(sessionId);
  }

  /** A new user message entered the live inbox (ordinary prompt, steer or queued input). */
  function onUserMessage(sessionId, text) {
    const clean = cleanText(text, MAX_USER_MESSAGE);
    if (!clean) return;
    const state = ensure(sessionId);
    state.lastUserMessage = clean;
    state.question = '';
    if (state.running && attempts.has(sessionId)) {
      stopAttempt(sessionId);
      state.say = '';
      state.reply = '';
      state.phase = 'thinking';
      state.tool = null;
    }
    flush(sessionId);
  }

  /** Register a short visible step / narration supplied by the teaching Agent. */
  function cue(sessionId, input = {}) {
    const state = ensure(sessionId);
    if (state.paused) return get(sessionId);
    let changed = false;
    state.draftSay = '';
    if (input.action === 'teach') {
      state.preview = null;
      state.tool = null;
      state.reply = '';
    }
    if (input.question) {
      state.question = cleanText(input.question, MAX_SAY);
      changed = true;
    }

    if (Array.isArray(input.plan)) {
      const plan = normalizePlan(input.plan);
      if (plan.length > 0) {
        state.steps = plan;
        state.step = null;
        changed = true;
      }
    }
    if (input.action === 'teach' && input.history?.length) {
      state.steps = input.history.map(title => ({ title, status: 'done' }));
      state.steps.at(-1).status = 'active';
      state.step = { index: input.row, total: input.row, title: input.step };
      changed = true;
    } else if (typeof input.step === 'string' && input.step.trim()) {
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
        state.runId += 1;
        state.paused = false;
        state.phase = 'thinking';
        state.steps = [];
        state.step = null;
        state.say = '';
        stopAttempt(sessionId);
        attempts.delete(sessionId);
        state.question = '';
        state.reply = '';
        state.tool = null;
      }
    } else {
      state.running = false;
      stopAttempt(sessionId);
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

  /** Show student-facing text and a non-persistent first row, never a model scratchpad. */
  function onAssistantStream(sessionId, frame) {
    if (!frame || typeof frame !== 'object' || disposed) return;
    const state = ensure(sessionId);
    if (state.paused) return;
    if (frame.type === 'start') {
      if (!state.running) onAgentStatus(sessionId, true);
      stopAttempt(sessionId);
      attempts.set(sessionId, { id: frame.attemptId, controller: new AbortController(), buffer: '' });
      state.reply = '';
      state.running = true;
      state.streaming = true;
      // A fresh generation often follows a drawing tool. Don't keep showing
      // the previous tool as active while waiting for the next public event.
      state.tool = null;
      if (!state.question) state.phase = 'thinking';
      schedule(sessionId);
      return;
    }
    const attempt = attempts.get(sessionId);
    if (!attempt || attempt.id !== frame.attemptId || attempt.controller.signal.aborted) return;
    if (frame.type === 'end') {
      state.streaming = false;
      attempt.buffer = '';
      if (frame.outcome?.kind === 'abandoned' || frame.outcome?.eventType === 'assistant/attempt') {
        stopAttempt(sessionId);
      }
      flush(sessionId);
      return;
    }
    if (frame.type !== 'chunk' || state.question) return;
    const chunk = frame.chunk;
    if (chunk?.type === 'text-delta' && typeof chunk.text === 'string') {
      const first = !state.reply;
      state.reply = keepTail(state.reply + chunk.text, MAX_REPLY);
      if (state.reply.trim()) state.phase = 'explaining';
      if (first) flush(sessionId);
      else schedule(sessionId);
    } else if (chunk?.type === 'tool-call-delta') {
      if (chunk.name && chunk.name !== 'whiteboard' && state.streaming) {
        state.streaming = false;
        flush(sessionId);
      }
      if (chunk.name === 'whiteboard' && attempt.call === undefined) {
        attempt.call = chunk.id ?? chunk.index;
        state.tool = { name: 'whiteboard', action: 'preparing', detail: '' };
        schedule(sessionId);
      }
      if (!options.preview || state.preview?.text?.includes('\n') || attempt.call === undefined
        || attempt.call !== (chunk.id ?? chunk.index) || typeof chunk.argumentsDelta !== 'string'
        || attempt.buffer.length >= 16384) return;
      const previous = attempt.buffer.length;
      attempt.buffer += chunk.argumentsDelta.slice(0, 16384 - previous);
      // A delta can contain a fraction of a string or multiple complete rows.
      for (let i = previous; i < attempt.buffer.length; i++) {
        const end = attempt.buffer[i];
        if (end !== '}' && end !== '"') continue;
        if (end === '"' && (state.preview || state.draftSay || i > 1200)) continue;
        const prefix = attempt.buffer.slice(0, i + 1);
        // Narration and completed diagram objects can arrive in one chunk.
        if (end === '"' && prefix.includes('"say"')) {
          try {
            const input = JSON.parse(prefix + '}');
            if (DRAW_ACTIONS.has(input.action) && cleanText(input.say, MAX_SAY)) {
              state.draftSay = cleanText(input.say, MAX_SAY);
              flush(sessionId);
              continue;
            }
          } catch { /* An incomplete JSON prefix is expected while streaming. */ }
        }
        if (end === '"' && (state.preview || !prefix.includes('"write"'))) continue;
        const row = options.preview(sessionId, prefix);
        if (!row) continue;
        state.preview = { ...row, started: now(), callId: attempt.call };
        state.phase = 'drawing';
        flush(sessionId);
        if (!row.diagram && end === '}') break;
      }
    }
  }

  /** The user pressed Pause/Interrupt: record it immediately for the UI. */
  function noteInterrupt(sessionId) {
    const state = ensure(sessionId);
    state.running = false;
    state.paused = true;
    state.phase = 'paused';
    stopAttempt(sessionId);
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
    stopAttempt(sessionId);
    attempts.delete(sessionId);
    state.question = '';
    state.reply = '';
    state.tool = null;
    state.lastUserMessage = '';
    flush(sessionId);
    return previous;
  }

  function dispose() {
    disposed = true;
    for (const id of states.keys()) stopAttempt(id);
    attempts.clear();
    watching.clear();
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
    toolSignal,
    readLine,
    watch,
    advance,
    clearPreview,
    reset,
    dispose,
    // Helpers exposed for tests and Host wiring.
    _messageText: messageText,
    _sessionIdOf: sessionIdOf,
  };
}
