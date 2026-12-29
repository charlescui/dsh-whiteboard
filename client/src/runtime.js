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
      live: null,
      liveError: null,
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
          const freshAgentChange = board.lastActor === 'agent'
            && (!current || board.revision > current.revision);
          this._set({
            board, loading: false, error: null,
            ...(freshAgentChange ? { agentUnread: true } : {}),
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

  async mutate(ops, { lenient = false } = {}) {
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

  /** Poll the ephemeral live-classroom feed: current step, narration, thought and reply tails. */
  async _liveLoop(signal, token) {
    let since = null;
    while (!signal.aborted && this.loopToken === token) {
      try {
        const endpoint = since === null ? 'live.get' : 'live.wait';
        const payload = since === null ? { sessionId: this.sessionId } : { sessionId: this.sessionId, since };
        const live = await this._call(endpoint, payload, signal);
        if (signal.aborted || this.loopToken !== token) break;
        if (!live || !Number.isInteger(live.revision)) throw new Error(this.fallbackError);
        // This feed is ephemeral and its revision restarts at 0 after a Host or
        // plugin reload. Requests here are strictly serial, so always adopt the
        // response; otherwise a fresh Host could never clear the cached lesson.
        this._set({ live, liveError: null });
        const advanced = since === null || live.revision !== since;
        since = live.revision;
        if (!advanced) await delay(160, signal);
      } catch (error) {
        if (signal.aborted || this.loopToken !== token) break;
        this._set({ liveError: errorMessage(error) });
        since = null;
        await delay(1200, signal);
      }
    }
  }

  /**
   * Send text through the same Session input path as the main composer.
   * `steer` interrupts the running turn at its next step boundary; `queue`
   * starts or appends a normal turn when the Agent is idle.
   */
  async sendMessage(text, mode = 'queue') {
    if (typeof this.sendPrompt !== 'function') throw new Error('当前会话尚未准备好，请稍后重试');
    return await this.sendPrompt(text, mode);
  }

  /** Ask the Host to cancel the running turn while keeping pending inbox input. */
  async interrupt() {
    if (this.state.interrupting) return this.state.live;
    this._set({ interrupting: true });
    try {
      const live = await this._call('interrupt', { sessionId: this.sessionId });
      if (live && Number.isInteger(live.revision)) {
        const current = this.state.live;
        if (!current || live.revision >= current.revision) this._set({ live });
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
    this._set(open === true ? { open: true, agentUnread: false } : { open: false });
  }

  clearLastError() {
    if (this.state.lastError !== null) this._set({ lastError: null });
  }
}
