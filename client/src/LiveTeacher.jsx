import { useEffect, useRef, createElement as h } from 'react';
import { Icon } from './icons.jsx';

const STATUS_KEYS = {
  idle: 'live.status.idle',
  thinking: 'live.status.thinking',
  drawing: 'live.status.drawing',
  explaining: 'live.status.explaining',
  done: 'live.status.done',
  paused: 'live.status.paused',
  error: 'live.status.error',
};

const HINT_KEYS = {
  idle: 'live.idleHint',
  thinking: 'live.thinkingHint',
  drawing: 'live.drawingHint',
  explaining: 'live.explainingHint',
  done: 'live.doneHint',
  paused: 'live.pausedHint',
  error: 'live.errorHint',
};

const WORKING_PHASES = new Set(['thinking', 'drawing', 'explaining']);

function compactLine(text, max = 180) {
  const line = String(text ?? '')
    .split('\n')
    .map(part => part.trim())
    .filter(Boolean)
    .pop() ?? '';
  if (line.length <= max) return line;
  return `${line.slice(0, max - 1)}…`;
}

function phaseIcon(phase) {
  if (phase === 'drawing') return 'pen';
  if (phase === 'explaining') return 'send';
  if (phase === 'paused') return 'stop';
  return 'sparkle';
}

/**
 * Always-visible "live classroom" strip. It tells the student whether the
 * teacher is thinking, drawing, or explaining; what step they are on; and how
 * much of the plan is complete. Expanding it reveals the streaming reasoning
 * and reply tails plus the step checklist. A Pause button gives the student
 * an explicit way to stop the teacher mid-turn.
 */
export function LiveTeacher({ t, live, running, expanded, onToggle, onInterrupt, interrupting, error }) {
  const scrollRef = useRef(null);
  const steps = Array.isArray(live?.steps) ? live.steps : [];
  let phase = live?.phase || 'idle';
  if (running && (phase === 'idle' || phase === 'done')) phase = 'thinking';
  if (!STATUS_KEYS[phase]) phase = 'idle';
  const working = WORKING_PHASES.has(phase) || (Boolean(running || live?.running) && phase !== 'paused');
  const canPause = Boolean(running || live?.running) && phase !== 'paused';

  const activeIndex = steps.findIndex(item => item.status === 'active');
  const doneCount = steps.filter(item => item.status === 'done').length;
  const stepIndex = live?.step?.index ?? (activeIndex >= 0 ? activeIndex + 1 : (steps.length > 0 && doneCount === steps.length ? steps.length : null));
  const stepTotal = live?.step?.total ?? steps.length;
  const currentTitle = live?.step?.title || (activeIndex >= 0 ? steps[activeIndex]?.title : '') || '';
  const stepLabel = stepIndex && stepTotal
    ? t('live.stepOf').replace('{index}', String(stepIndex)).replace('{total}', String(stepTotal))
    : '';
  const progress = steps.length === 0
    ? (phase === 'done' ? 100 : 0)
    : Math.round(((doneCount + (activeIndex >= 0 ? 0.5 : 0)) / steps.length) * 100);
  const meterWidth = steps.length === 0 && working ? 24 : progress;

  const say = String(live?.say ?? '').trim();
  const thought = String(live?.thought ?? '').trim();
  const reply = String(live?.reply ?? '').trim();
  const toolDetail = live?.tool?.detail ? String(live.tool.detail) : '';
  const ticker = say
    || (phase === 'drawing' && toolDetail ? t('live.drawingDetail').replace('{detail}', toolDetail) : '')
    || (phase === 'thinking' ? compactLine(thought) : '')
    || compactLine(reply)
    || t(HINT_KEYS[phase] || HINT_KEYS.idle);

  const statusText = t(STATUS_KEYS[phase]);
  const stepStatusLabel = (status, paused) => {
    if (paused && status === 'active') return t('live.stepPaused');
    if (status === 'done') return t('live.stepDone');
    if (status === 'active') return t('live.stepActive');
    return t('live.stepPending');
  };

  useEffect(() => {
    if (!expanded || !scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [expanded, thought, reply, phase]);

  const thoughtEmpty = working ? t('live.thinkingEmpty') : t('live.thoughtEmpty');

  return (
    <section
      className={`dsh-wb-live is-${phase} ${working ? 'is-working' : ''} ${expanded ? 'is-expanded' : ''}`}
      aria-label={t('live.aria')}
    >
      <div className="dsh-wb-live-bar">
        <span className="dsh-wb-live-orb" aria-hidden="true">
          <Icon name={phaseIcon(phase)} size={15} />
        </span>
        <div className="dsh-wb-live-copy">
          <div className="dsh-wb-live-meta">
            <strong className="dsh-wb-live-status" role="status" aria-live="polite">{statusText}</strong>
            {working && <span className="dsh-wb-live-pulse" aria-hidden="true" />}
            {stepLabel && <span className="dsh-wb-live-count">{stepLabel}</span>}
            {currentTitle && <span className="dsh-wb-live-step">{currentTitle}</span>}
          </div>
          <div className="dsh-wb-live-say" title={ticker}>{ticker}</div>
        </div>
        <div className="dsh-wb-live-actions">
          {canPause && (
            <button
              type="button"
              className="dsh-wb-live-stop"
              onClick={onInterrupt}
              disabled={Boolean(interrupting)}
              aria-label={interrupting ? t('live.pausing') : t('live.pause')}
              title={t('live.pauseHint')}
            >
              <Icon name="stop" size={13} />
              <span>{interrupting ? t('live.pausing') : t('live.pause')}</span>
            </button>
          )}
          <button
            type="button"
            className="dsh-wb-live-toggle"
            onClick={onToggle}
            aria-expanded={expanded}
            aria-controls="dsh-wb-live-panel"
            aria-label={expanded ? t('live.collapse') : t('live.expand')}
          >
            <span>{expanded ? t('live.collapse') : t('live.expand')}</span>
            <Icon name="chevron" size={13} />
          </button>
        </div>
      </div>
      <div className={`dsh-wb-live-meter ${working ? 'is-working' : ''}`} aria-hidden="true">
        <span style={{ width: `${Math.max(0, Math.min(100, meterWidth))}%` }} />
      </div>

      {expanded && (
        <div id="dsh-wb-live-panel" className="dsh-wb-live-panel">
          {error && <div className="dsh-wb-live-alert" role="alert">{error}</div>}
          {live?.lastUserMessage && (
            <div className="dsh-wb-live-user">
              <span className="dsh-wb-live-user-label">{t('live.youSaid')}</span>
              <p>{live.lastUserMessage}</p>
            </div>
          )}
          <div className="dsh-wb-live-grid">
            <div className="dsh-wb-live-steps-block">
              <div className="dsh-wb-live-label">{t('live.steps')}</div>
              {steps.length > 0 ? (
                <ol className="dsh-wb-live-steps">
                  {steps.map((item, index) => {
                    const status = item.status === 'active' && phase === 'paused' ? 'paused' : item.status;
                    return (
                      <li key={`${item.title}-${index}`} className={`is-${status}`}>
                        <span className="dsh-wb-live-step-marker" aria-hidden="true">
                          {item.status === 'done' ? <Icon name="check" size={11} /> : null}
                        </span>
                        <span>{item.title}</span>
                        <span className="dsh-wb-live-sr">{stepStatusLabel(item.status, phase === 'paused')}</span>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="dsh-wb-live-empty">{working ? t('live.planning') : t('live.noSteps')}</p>
              )}
            </div>

            <div className="dsh-wb-live-thought-block">
              <div className="dsh-wb-live-label">
                <span>{t('live.thought')}</span>
                {working && <span className="dsh-wb-live-live-tag">{t('live.liveTag')}</span>}
              </div>
              <div className="dsh-wb-live-stream" ref={scrollRef}>
                {thought ? (
                  <p className="dsh-wb-live-thought">{thought}</p>
                ) : (
                  <p className="dsh-wb-live-empty">{thoughtEmpty}</p>
                )}
                {reply && (
                  <div className="dsh-wb-live-reply-block">
                    <div className="dsh-wb-live-reply-label">{t('live.reply')}</div>
                    <p className="dsh-wb-live-reply">{reply}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          <p className="dsh-wb-live-note">{t('live.processNote')}</p>
        </div>
      )}
    </section>
  );
}
