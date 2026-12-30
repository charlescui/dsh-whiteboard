/**
 * One opt-in board turn may use reasoning off. Harness takes its model
 * selection after inbox claim. Keep it consistent through all tool rounds:
 * switching back mid-turn can invalidate DeepSeek's tool continuation.
 */
export function createQuickStart() {
  const pending = new Map();
  function release(agent) {
    const entry = pending.get(agent);
    if (!entry) return;
    pending.delete(agent);
    clearTimeout(entry.timer);
    if (!entry.previous) return;
    const latest = agent.model.current();
    if (latest?.provider === entry.provider && latest?.model === entry.model && latest.reasoningEffort === 'off') {
      agent.model.select(entry.previous);
    }
  }

  function arm(agent, { provider, model, text, preempt }) {
    if (!text?.trim() || text.length > 12000 || (agent.status !== 'idle' && !preempt) || pending.has(agent)) return false;
    const timer = setTimeout(() => release(agent), 15000);
    timer.unref?.();
    pending.set(agent, { provider, model, text: text.trim(), timer });
    return true;
  }

  function claim(agent, message, extract, turn) {
    const entry = pending.get(agent);
    if (!entry) return;
    if (entry.previous) {
      if (turn !== entry.turn) release(agent);
      return;
    }
    if (message?.source?.kind !== 'user') return;
    const current = agent.model.current();
    if (current?.provider !== entry.provider || current.model !== entry.model || extract(message).trim() !== entry.text) {
      release(agent);
      return;
    }
    clearTimeout(entry.timer);
    entry.turn = turn;
    entry.previous = current;
    agent.model.select({ ...current, reasoningEffort: 'off' });
  }

  // The previous turn can end between arming a fast interjection and claiming
  // the new input. Only restore once that specific input has actually run.
  function restore(agent) {
    if (pending.get(agent)?.previous) release(agent);
  }
  return { arm, claim, restore, release, previous: agent => pending.get(agent)?.previous, dispose: () => { for (const agent of pending.keys()) release(agent); } };
}
