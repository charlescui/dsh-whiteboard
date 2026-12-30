import { createElement as h, useEffect, useState } from 'react';
import { activityPhase, elapsedLabel } from './activity.js';

// Only an unconfirmed send or missing live start gets a slow-connection hint.
// A long, confirmed model turn is normal and has no artificial deadline.
export function useActivityPhase(client, live, running, interrupting) {
  const { activity, liveError } = client.state;
  const [delayedId, setDelayedId] = useState(null);
  useEffect(() => {
    if (!activity || activity.stage === 'active') return;
    const ms = Math.max(0, activity.start + 30000 - performance.now());
    const timer = setTimeout(() => setDelayedId(activity.id), ms);
    return () => clearTimeout(timer);
  }, [activity]);
  return activityPhase(activity, live, running, liveError, interrupting, activity?.id === delayedId);
}

// Keep the one-second clock local. It must not repaint a large canvas.
export function BoardActivity({ activity, phase, t }) {
  const [now, setNow] = useState(() => performance.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(performance.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const elapsed = now - activity.start;
  return (
    <div className="dsh-wb-activity" data-phase={phase}>
      <span className="dsh-wb-activity-dots" aria-hidden="true"><i /><i /><i /></span>
      <strong>{t('activity.' + phase)}</strong>
      <span className="dsh-wb-activity-time" role="timer" aria-live="off">{elapsedLabel(elapsed)}</span>
      <span className="dsh-wb-activity-text" dir="auto">{activity.text}</span>
    </div>
  );
}
