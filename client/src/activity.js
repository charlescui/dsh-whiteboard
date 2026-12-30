// Public events only. A submission may be acknowledged before or after the
// first live snapshot. In particular, steering may first stop an older turn.
export function activityAfterLive(activity, previous, live) {
  if (!activity) return null;
  const newTurn = activity.runId != null && live.runId != null && live.runId !== activity.runId;
  const stopped = live.paused || live.question || live.phase === 'error';
  if (activity.stage === 'active') {
    if (!live.running || stopped || newTurn) return null;
    return activity;
  }
  const echoed = live.lastUserMessage === activity.text;
  if (live.running && !stopped) {
    if (activity.mode === 'steer' && !newTurn && !echoed && previous?.running) return activity;
    return { ...activity, runId: live.runId, stage: 'active' };
  }
  // A very short turn can start and finish between two poll responses.
  if (newTurn && (stopped || live.phase === 'done')) return null;
  return activity;
}

// The timer only shows elapsed time. It never guesses what the Agent is doing.
export function activityPhase(activity, live, running, liveError, interrupting, delayed = false) {
  if (!activity) return null;
  if (interrupting) return 'pausing';
  if (activity.stage === 'sending') return delayed ? 'slowSend' : 'sending';
  if (liveError) return 'reconnecting';
  if (activity.stage === 'waiting') {
    if (running && activity.mode !== 'steer') return 'thinking';
    if (delayed) return 'slowWait';
    return activity.mode === 'steer' ? 'steered' : 'waiting';
  }
  if (live?.preview) return 'drawing';
  if (live?.tool?.action === 'preparing') return 'preparing';
  if (live?.draftSay || live?.phase === 'explaining') return 'replying';
  if (live?.phase === 'drawing') return 'drawing';
  if (live?.phase === 'done') return 'finishing';
  return 'thinking';
}

export function elapsedLabel(ms) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}
