import { useEffect, useRef, useState, createElement as h } from 'react';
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

function EffortSelect({ t, client, running }) {
  const [model, setModel] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const abort = new AbortController();
    client.call('effort.get', { sessionId: client.sessionId }, abort.signal)
      .then(value => { if (!abort.signal.aborted) setModel(value); })
      .catch(() => {}); // Older Hosts do not expose selectable reasoning effort.
    return () => abort.abort();
  }, [client]);
  if (!model?.choices?.includes('low')) return null;
  const change = async event => {
    if (event.target.value === 'once') {
      client.setQuickStart(model);
      return;
    }
    client.setQuickStart(null);
    setBusy(true);
    setError('');
    try {
      setModel(await client.call('effort.set', {
        sessionId: client.sessionId, provider: model.provider, model: model.model, effort: event.target.value,
      }));
    } catch (error) {
      setError(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <label className="dsh-wb-effort" title={t('live.effortHint')}>
      <select value={client.state.quickStart || (client.state.fastTurn && running) ? 'once' : model.effort} onChange={change} disabled={busy || (client.state.fastTurn && running)} aria-label={t('live.effortHint')}>
        {model.choices.includes('off') && <option value="once" disabled={running && !client.canPreempt()}>{t('live.once')}</option>}
        <option value="">{t('live.default')}</option>
        {model.choices.map(choice => (
          <option key={choice} value={choice}>
            {['low', 'high', 'off', 'max'].includes(choice) ? t(`live.${choice}`) : choice}
          </option>
        ))}
      </select>
      {error && <span role="alert">{error}</span>}
    </label>
  );
}

export function LiveTeacher({
  t, client, live, preview, running, expanded, onToggle, onInterrupt, interrupting, error, onAdvance, advancing, progress,
}) {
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
  const currentTitle = preview?.lesson ? preview.text.split('\n')[0] : live?.step?.title;
  const say = preview?.lesson ? preview.text.split('\n')[1] || t('live.writing') : String(live?.say ?? '').trim();
  const reply = String(live?.reply ?? '').trim();
  const ticker = live?.draftSay || (phase === 'paused' && t('live.pausedHint'))
    || (phase === 'explaining' && compactLine(reply))
    || say || compactLine(reply)
    || (phase === 'thinking' && compactLine(live?.lastUserMessage, 85))
    || t(HINT_KEYS[phase] || HINT_KEYS.idle);
  const statusText = progress ? t('activity.' + progress) : live?.draftSay ? t('live.status.explaining') : live?.question ? t('live.yourTurn') : preview ? t('live.preview') : t(STATUS_KEYS[phase]);
  const stepStatusLabel = (status, paused) => {
    if (paused && status === 'active') return t('live.stepPaused');
    if (status === 'done') return t('live.stepDone');
    if (status === 'active') return t('live.stepActive');
    return t('live.stepPending');
  };

  useEffect(() => {
    if (!expanded || !scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [expanded, say, reply, phase]);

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
            {working && !live?.question && <span className="dsh-wb-live-pulse" aria-hidden="true" />}
            {stepIndex && !preview && <span className="dsh-wb-live-count">{t('live.step').replace('{index}', String(stepIndex))}</span>}
            {client.state.firstInkMs != null && <span className="dsh-wb-live-count">{t('live.inkTime')} {(client.state.firstInkMs / 1000).toFixed(2)} s</span>}
            {currentTitle && <span className="dsh-wb-live-step">{currentTitle}</span>}
          </div>
          <div className="dsh-wb-live-say" aria-live="polite" title={ticker}>{ticker}</div>
        </div>
        <div className="dsh-wb-live-actions">
          <label className="dsh-wb-effort" title={t('live.imageHint')}>
            <select value={client.state.imageMode} onChange={e => client.setImageMode(e.target.value)} aria-label={t('live.imageHint')}>
              <option value="auto">{t('live.autoImage')}</option>
              <option value="always">{t('live.alwaysImage')}</option>
              <option value="off">{t('live.noImage')}</option>
            </select>
          </label>
          <EffortSelect t={t} client={client} running={working} />
          {onAdvance && (
            <button type="button" className="dsh-wb-live-toggle is-next" disabled={advancing} onClick={onAdvance}>
              {t('live.next')}
            </button>
          )}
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
                <span>{t('live.reason')}</span>
                {working && !live?.question && <span className="dsh-wb-live-live-tag">{t('live.liveTag')}</span>}
              </div>
              <div className="dsh-wb-live-stream" ref={scrollRef}>
                {say ? (
                  <p className="dsh-wb-live-thought">{say}</p>
                ) : (
                  <p className="dsh-wb-live-empty">{t('live.reasonHint')}</p>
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
