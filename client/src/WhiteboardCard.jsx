import {
  Component, useEffect, useRef, useSyncExternalStore, createElement as h,
} from 'react';
import { Tooltip } from '@deepseek-ai/dsh-client-ui-primitives/client';
import { Icon } from './icons.jsx';
import { MiniPreview } from './MiniPreview.jsx';
import { WhiteboardOverlay } from './WhiteboardOverlay.jsx';
import styles from './styles.css';

class WhiteboardUiBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[dsh-whiteboard] UI render failed', error, info?.componentStack);
  }

  render() {
    if (this.state.error) {
      const detail = String(this.state.error?.stack || this.state.error);
      const t = this.props.t ?? (key => key);
      return (
        <div data-dsh-wb-error-report="" className="dsh-wb-error-report" role="alert">
          <div className="dsh-wb-error-report-head">
            <strong>{t('ui.error.title')}</strong>
            <button type="button" onClick={() => this.setState({ error: null })}>{t('ui.error.retry')}</button>
          </div>
          <p>{t('ui.error.body')}</p>
          <details>
            <summary>{t('ui.error.details')}</summary>
            <pre>{detail}</pre>
          </details>
        </div>
      );
    }
    return this.props.children;
  }
}

export function WhiteboardCard({ sessionId, client, t, inputActions, useInput, useSession, fileActions }) {
  const snapshot = useSyncExternalStore(client.subscribe, client.getSnapshot, client.getSnapshot);
  const draft = useInput(state => state.draft);
  const phase = useInput(state => state.phase);
  const useSessionHook = typeof useSession === 'function' ? useSession : selector => undefined;
  const sessionRunning = useSessionHook(state => state?.running);
  const running = Boolean(sessionRunning || snapshot.live?.running) && !snapshot.live?.paused;
  const triggerRef = useRef(null);
  const submitTranscriptRef = useRef(null);
  const pendingVoiceRef = useRef([]);
  const draftRef = useRef(draft ?? '');
  draftRef.current = draft ?? '';
  const runningRef = useRef(running);
  runningRef.current = running;

  useEffect(() => {
    client.retain();
    return () => client.release();
  }, [client]);

  useEffect(() => {
    client.observeSession(sessionRunning);
  }, [client, sessionRunning]);

  useEffect(() => {
    if (phase !== 'plain' || pendingVoiceRef.current.length === 0 || !inputActions) return;
    const combined = pendingVoiceRef.current.splice(0).join('\n');
    const current = draftRef.current;
    inputActions.setDraft(current.trim() ? `${current.replace(/\s+$/, '')}\n${combined}` : combined);
  }, [phase, draft, inputActions]);

  submitTranscriptRef.current = async text => {
    const clean = String(text ?? '').trim();
    if (!clean) return 'empty';
    if (phase && phase !== 'plain') {
      pendingVoiceRef.current = [...pendingVoiceRef.current.slice(-4), clean];
      return 'locked';
    }
    if (typeof client.sendMessage === 'function' && typeof client.sendPrompt === 'function') {
      try {
        const mode = runningRef.current ? 'steer' : 'queue';
        const result = await client.sendMessage(clean, mode);
        if (!result?.ok) return 'error';
        return mode === 'steer' ? 'steered' : 'sent';
      } catch {
        return 'error';
      }
    }
    if (!inputActions) return 'locked';
    const current = draft ?? '';
    if (current.trim() === '') {
      inputActions.setDraft(clean);
      inputActions.submit();
      return 'sent';
    }
    inputActions.setDraft(`${current.replace(/\s+$/, '')}\n${clean}`);
    return 'drafted';
  };

  const board = snapshot.board;
  const count = board?.elements?.length ?? 0;
  const loading = snapshot.loading && !board;
  const offline = Boolean(snapshot.error);
  const connectionError = offline && !board;
  const syncing = snapshot.syncing;
  const agentUpdated = Boolean(snapshot.agentUnread) && !offline && !syncing;
  let subtitle;
  if (loading) subtitle = t('card.loading');
  else if (connectionError) subtitle = t('card.error');
  else if (offline) subtitle = t('card.subtitle.offline');
  else if (syncing) subtitle = t('card.subtitle.syncing');
  else if (agentUpdated) subtitle = t('card.subtitle.agent').replace('{count}', String(count));
  else if (count > 0) subtitle = t('card.subtitle.count').replace('{count}', String(count));
  else subtitle = t('card.subtitle.blank');

  const action = connectionError ? t('board.retry') : t('card.open');
  const title = board?.title && board.title !== '共享白板' ? board.title : t('board.aria');
  const hint = (
    <span className="dsh-wb-card-hint">
      {count > 0 && <MiniPreview board={board} />}
      <strong>{title}</strong>
      <span>{subtitle}</span>
      {connectionError && <span>{snapshot.error}</span>}
    </span>
  );

  const open = () => {
    if (loading) return;
    if (connectionError) {
      client.retry();
      return;
    }
    client.setOpen(true);
  };

  const close = () => {
    client.setOpen(false);
    triggerRef.current?.focus?.({ preventScroll: true });
  };

  return (
    <WhiteboardUiBoundary t={t}>
      <style>{styles}</style>
      <div className="dsh-wb-card-wrap" data-dsh-whiteboard-card="">
        <Tooltip
          label={hint} side="top" portal delayMs={320} focusDelayMs={320}
          maxWidth={264} disabled={snapshot.open}
        >
          <button
            ref={triggerRef}
            type="button"
            className={`dsh-wb-card ${agentUpdated ? 'has-agent-update' : ''} ${offline ? 'has-error' : ''}`}
            onClick={open}
            aria-disabled={loading}
            aria-busy={loading || syncing}
            aria-haspopup={connectionError ? undefined : 'dialog'}
            aria-expanded={connectionError ? undefined : snapshot.open}
            aria-label={`${action} · ${title} · ${subtitle}`}
          >
            <span className="dsh-wb-card-mark" aria-hidden="true">
              <Icon name="board" size={16} strokeWidth={1.9} />
            </span>
            <span>{t('card.title')}</span>
            {offline ? (
              <span className="dsh-wb-card-status">{connectionError ? action : t('card.offline')}</span>
            ) : count > 0 && <span className="dsh-wb-card-count">{count}</span>}
          </button>
        </Tooltip>
      </div>
      {snapshot.open && board && (
        <WhiteboardOverlay
          client={client}
          fileActions={fileActions}
          board={board}
          live={snapshot.live}
          running={running}
          t={t}
          onClose={close}
          transcriptSubmitRef={submitTranscriptRef}
          inputActions={inputActions}
          useInput={useInput}
        />
      )}
    </WhiteboardUiBoundary>
  );
}
