import { boardImagePlan, renderBoardImage } from './board-image.js';
import { activityAfterLive } from './activity.js';

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error ?? 'Error');
}

function delay(ms, signal) {
  return new Promise(resolve => {
    if (signal?.aborted) return resolve();
    const timer = setTimeout(done, ms);
    function done() {
      clearTimeout(timer);
      signal?.removeEventListener?.('abort', done);
      resolve();
    }
    signal?.addEventListener?.('abort', done, { once: true });
  });
}

/** Session-scoped client store: cached board, live wait-loop, mutations and voice socket. */
export class WhiteboardClient {
  constructor({ sessionId, rpcCall, openVoiceSocket, fallbackError, sendPrompt }) {
    this.sessionId = sessionId;
    this.rpcCall = rpcCall;
    this.openVoiceSocket = openVoiceSocket;
    this.sendPrompt = sendPrompt;
    this.fallbackError = fallbackError;
    this.state = {
      board: null,
      imageMode: 'auto',
      live: null,
      liveError: null,
      activity: null,
      loading: true,
      error: null,
      syncing: false,
      interrupting: false,
      open: false,
      agentUnread: false,
      lastError: null,
    };
    this.listeners = new Set();
    this.refs = 0;
    this.abort = null;
    this.loopPromise = null;
    this.livePromise = null;
    this.loopToken = null;
    this.pendingMutations = 0;
    this.pendingWrites = new Set();
    this.nextActivityId = 0;
    this.getSnapshot = this.getSnapshot.bind(this);
    this.subscribe = this.subscribe.bind(this);
  }

  getSnapshot() {
    return this.state;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  _set(patch) {
    this.state = { ...this.state, ...patch };
    for (const listener of [...this.listeners]) {
      try { listener(); } catch { /* Listener errors stay local to their component. */ }
    }
  }

  async _call(endpoint, payload, signal) {
    const result = await this.rpcCall(endpoint, payload, signal);
    if (!result || result.ok !== true) {
      const error = new Error(result?.error?.message || this.fallbackError);
      error.code = result?.error?.code;
      throw error;
    }
    return result.value;
  }

  retain() {
    this.refs += 1;
    if (this.refs === 1) this.startSync();
  }

  release() {
    this.refs = Math.max(0, this.refs - 1);
    if (this.refs === 0) this.stopSync();
  }

  startSync() {
    if (this.loopPromise) return;
    const abort = new AbortController();
    const token = {};
    this.abort = abort;
    this.loopToken = token;
    this.loopPromise = this._loop(abort.signal, token).finally(() => {
      if (this.loopToken === token) {
        this.loopPromise = null;
        this.abort = null;
        this.loopToken = null;
      }
    });
    this.livePromise = this._liveLoop(abort.signal, token).finally(() => {
      if (this.loopToken === token) this.livePromise = null;
    });
  }

  stopSync() {
    this.loopToken = null;
    this.abort?.abort();
    this.abort = null;
    this.loopPromise = null;
    this.livePromise = null;
  }

  retry() {
    this.stopSync();
    this._set({ loading: this.state.board === null, error: null });
    this.startSync();
  }

  async _loop(signal, token) {
    let since = null;
    while (!signal.aborted && this.loopToken === token) {
      try {
        const endpoint = since === null ? 'state' : 'wait';
        const payload = since === null ? { sessionId: this.sessionId } : { sessionId: this.sessionId, since };
        const value = await this._call(endpoint, payload, signal);
        if (signal.aborted || this.loopToken !== token) break;
        const board = value?.board ?? value;
        if (!board || !Number.isInteger(board.revision)) throw new Error(this.fallbackError);
        const advanced = since === null || board.revision > since;
        const current = this.state.board;
        if (!current || board.revision >= current.revision) {
          // The first fetch restores history. Only flag changes that arrived
          // while this session's board was closed and had a known revision.
          const changed = current && board.revision > current.revision;
          this._set({
            board, loading: false, error: null,
            ...(changed ? { agentUnread: !this.state.open && board.lastActor === 'agent' } : {}),
          });
        }
        since = Math.max(board.revision, since ?? -1);
        if (!advanced) await delay(180, signal);
      } catch (error) {
        if (signal.aborted || this.loopToken !== token) break;
        this._set({ loading: false, error: errorMessage(error) });
        since = null;
        await delay(1200, signal);
      }
    }
  }

  mutate(ops, options) {
    const write = this._mutate(ops, options);
    this.pendingWrites.add(write);
    const remove = () => this.pendingWrites.delete(write);
    write.then(remove, remove);
    return write;
  }

  async _mutate(ops, { lenient = false } = {}) {
    this.pendingMutations += 1;
    this._set({ syncing: true, lastError: null });
    try {
      const board = await this._call('mutate', { sessionId: this.sessionId, ops, lenient });
      if (board && Number.isInteger(board.revision) && (!this.state.board || board.revision >= this.state.board.revision)) {
        this._set({
          board, loading: false, error: null,
          ...(board.lastActor === 'user' ? { agentUnread: false } : {}),
        });
      }
      return board;
    } catch (error) {
      this._set({ lastError: errorMessage(error) });
      throw error;
    } finally {
      this.pendingMutations = Math.max(0, this.pendingMutations - 1);
      this._set({ syncing: this.pendingMutations > 0 });
    }
  }

  /** Poll the ephemeral live-classroom feed: current step, narration, draft and public replies. */
  async _liveLoop(signal, token) {
    let since = null;
    while (!signal.aborted && this.loopToken === token) {
      try {
        const endpoint = since === null ? 'live.get' : 'live.wait';
        const payload = since === null ? { sessionId: this.sessionId } : { sessionId: this.sessionId, since };
        payload.open = this.state.open;
        const requestedAt = Date.now();
        const live = await this._call(endpoint, payload, signal);
        if (signal.aborted || this.loopToken !== token) break;
        if (!live || !Number.isInteger(live.revision)) throw new Error(this.fallbackError);
        // This feed is ephemeral and its revision restarts at 0 after a Host or
        // plugin reload. Requests here are strictly serial, so always adopt the
        // response; otherwise a fresh Host could never clear the cached lesson.
        const advanced = since === null || live.revision !== since;
        if (this.state.live?.running && !live.running) {
          this.boardPrompt = null;
          if (this.state.fastTurn) this._set({ fastTurn: false });
        }
        if (advanced || this.state.liveError) {
          const activity = activityAfterLive(this.state.activity, this.state.live, live);
          this._set({ live, liveError: null, activity });
        }
        since = live.revision;
        // Re-arm a normal long poll immediately. Back off only on fast empty responses.
        if (!advanced && Date.now() - requestedAt < 150) await delay(160, signal);
      } catch (error) {
        if (signal.aborted || this.loopToken !== token) break;
        this._set({ liveError: errorMessage(error) });
        since = null;
        await delay(1200, signal);
      }
    }
  }

  canPreempt() {
    const { live } = this.state;
    return Boolean(live?.running && live.streaming && this.boardPrompt && this.boardPrompt === live.lastUserMessage);
  }

  // The Session can finish before a disconnected live feed catches up.
  // A steer may first end the previous turn, so wait for its own live echo.
  observeSession(running) {
    const { activity, live, liveError } = this.state;
    if (running === true) {
      this.sessionActivityId = activity?.mode === 'queue' ? activity.id : null;
    } else if (running === false && this.sessionActivityId != null) {
      if (activity?.id === this.sessionActivityId && (!live?.running || liveError)) {
        this._set({ activity: null });
      }
      this.sessionActivityId = null;
    }
  }

  setQuickStart(model) {
    this._set({ quickStart: model });
  }

  setImageMode(imageMode) {
    this._set({ imageMode });
  }

  /**
   * Send text through the same Session input path as the main composer.
   * `steer` interrupts the running turn at its next step boundary; `queue`
   * starts or appends a normal turn when the Agent is idle.
   */
  async sendMessage(text, mode = 'queue') {
    if (typeof this.sendPrompt !== 'function') throw new Error('当前会话尚未准备好，请稍后重试');
    const timing = {
      start: performance.now(), revision: this.state.board?.revision,
      preview: this.state.live?.preview?.callId, previous: new Map(this.state.board?.elements.map(e => [e.id, e.updatedAt])),
    };
    this.timing = timing;
    const activity = {
      id: ++this.nextActivityId,
      start: timing.start, text: text.trim().replace(/\r\n/g, '\n').slice(0, 280),
      mode, stage: 'sending', runId: this.state.live?.runId,
    };
    this._set({ firstInkMs: null, activity });
    const failed = () => {
      if (this.timing === timing) this.timing = null;
      if (this.state.activity?.id === activity.id) this._set({ activity: null });
    };
    let armed = false;
    try {
      // A question can follow pointer-up before the last pen stroke is acknowledged.
      if (this.pendingWrites.size) await Promise.all(this.pendingWrites);
      const { board, imageMode } = this.state;
      const plan = boardImagePlan(board, this.boardView, imageMode, this.sentInk);
      // Give the sending indicator a paint before synchronous PNG encoding.
      // Hidden windows can suspend animation frames, so bound the wait.
      if (plan && typeof requestAnimationFrame === 'function') {
        await new Promise(resolve => {
          const fallback = setTimeout(resolve, 80);
          requestAnimationFrame(() => {
            clearTimeout(fallback);
            setTimeout(resolve, 0);
          });
        });
      }
      const image = plan ? renderBoardImage(plan, board.revision) : null;
      // Only interrupt generation we started in this board. Leave other session
      // work and active tools on Harness's ordinary next-step steering path.
      const preempt = mode === 'steer' && this.canPreempt();
      const quick = this.state.quickStart;
      if (quick && (mode === 'queue' || preempt)) {
        await this._call('effort.once', { sessionId: this.sessionId, provider: quick.provider, model: quick.model, text, preempt });
        armed = true;
      }
      const result = await this.sendPrompt(text, mode, image, preempt);
      if (result?.ok && quick) {
        armed = false;
        this._set({ quickStart: null, fastTurn: true });
      }
      if (result?.ok && this.state.activity?.id === activity.id) {
        this.boardPrompt = activity.text;
        // Do not regress to waiting if the live feed won the race.
        if (this.state.activity === activity) this._set({ activity: { ...activity, stage: 'waiting' } });
      }
      if (result?.ok && imageMode !== 'off') this.sentInk = plan?.signature ?? this.sentInk;
      if (!result?.ok) failed();
      return result;
    } catch (error) {
      failed();
      throw error;
    } finally {
      if (armed) await this._call('effort.disarm', { sessionId: this.sessionId }).catch(() => {});
    }
  }

  /** Measure on the rendering clock, excluding status changes and existing ink. */
  painted(element, draft) {
    const timing = this.timing;
    if (!timing || element.createdBy !== 'agent') return;
    if (draft ? this.state.live?.preview?.callId === timing.preview : this.state.board?.lastActor !== 'agent'
      || this.state.board.revision === timing.revision || timing.previous.get(element.id) === element.updatedAt) return;
    const firstInkMs = Math.round(performance.now() - timing.start);
    this.timing = null;
    this._set({ firstInkMs });
  }

  /** Ask the Host to cancel the running turn while keeping pending inbox input. */
  async interrupt() {
    if (this.state.interrupting) return this.state.live;
    this._set({ interrupting: true });
    try {
      const live = await this._call('interrupt', { sessionId: this.sessionId });
      if (live && Number.isInteger(live.revision)) {
        const current = this.state.live;
        if (!current || live.revision >= current.revision) this._set({ live, activity: null });
      }
      return live;
    } finally {
      this._set({ interrupting: false });
    }
  }

  async call(endpoint, payload, signal) {
    return await this._call(endpoint, payload, signal);
  }

  openVoice() {
    return this.openVoiceSocket();
  }

  setOpen(open) {
    if (!open) this.timing = null;
    void this._call('live.watch', { sessionId: this.sessionId, open }).catch(() => {});
    this._set(open === true ? { open: true, agentUnread: false } : { open: false });
  }

  clearLastError() {
    if (this.state.lastError !== null) this._set({ lastError: null });
  }
}
