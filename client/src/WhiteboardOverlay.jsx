import {
  Fragment, useCallback, useEffect, useRef, useState, createElement as h,
} from 'react';
import { createPortal } from 'react-dom';
import { BoardExport } from './BoardExport.jsx';
import { BoardActivity, useActivityPhase } from './BoardActivity.jsx';
import { COLOR_KEYS, PALETTE, TOOLS } from './constants.js';
import { Icon } from './icons.jsx';
import { WhiteboardCanvas } from './WhiteboardCanvas.jsx';
import { VoiceConsole } from './VoiceConsole.jsx';
import { VoiceSettings } from './VoiceSettings.jsx';
import { LiveTeacher } from './LiveTeacher.jsx';

const DEFAULT_VOICE_CONFIG = {
  transcription: 'deepseek',
  model: 'qwen3.8-omni-flash-realtime',
  region: 'cn-beijing',
  workspaceId: '',
  endpoint: '',
  autoSpeak: true,
  hasApiKey: false,
  apiKeySource: 'none',
  hasStoredKey: false,
  ttsReady: false,
  deepseekSttReady: false,
  deepseekSttMessage: '',
  endpointPreview: '',
};

export function WhiteboardOverlay({
  client, board, live, running, t, onClose, transcriptSubmitRef, inputActions, useInput, fileActions,
}) {
  const [tool, setTool] = useState('select');
  const [color, setColor] = useState('blue');
  const [selection, setSelection] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [, setHistoryTick] = useState(0);
  const [confirmClear, setConfirmClear] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(board?.title ?? '');
  const [zoomScale, setZoomScale] = useState(0.5);
  const [showSettings, setShowSettings] = useState(false);
  const [showMemory, setShowMemory] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenNotice, setFullscreenNotice] = useState('');
  const fullscreenPending = useRef(false);
  const [exportSnapshot, setExportSnapshot] = useState(null);
  const [liveExpanded, setLiveExpanded] = useState(false);
  const [interrupting, setInterrupting] = useState(false);
  const [liveActionError, setLiveActionError] = useState('');
  const interruptingRef = useRef(false);
  const [advancing, setAdvancing] = useState(false);
  const [memory, setMemory] = useState(null);
  const [memoryError, setMemoryError] = useState(null);
  const [memoryCopied, setMemoryCopied] = useState(false);
  const [voiceConfig, setVoiceConfig] = useState(null);
  const canvasRef = useRef(null);
  const dialogRef = useRef(null);
  const titleInputRef = useRef(null);
  const historyRef = useRef({ undo: [], redo: [] });
  const previousFocusRef = useRef(null);
  const clearTimerRef = useRef(null);
  const memoryCopyTimerRef = useRef(null);
  const viewReportTimerRef = useRef(null);
  const lastReportedViewRef = useRef({ region: -1, scale: 0 });

  // Only enter on a direct gesture. The browser also exits on its own
  // (Escape, changing tabs or removing the board from the document).
  useEffect(() => {
    const dialog = dialogRef.current;
    const sync = () => setFullscreen(document.fullscreenElement === dialog);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  useEffect(() => {
    if (!fullscreenNotice) return;
    const timer = setTimeout(() => setFullscreenNotice(''), 4200);
    return () => clearTimeout(timer);
  }, [fullscreenNotice]);

  const toggleFullscreen = async () => {
    const dialog = dialogRef.current;
    if (!dialog || fullscreenPending.current) return;
    const exiting = document.fullscreenElement === dialog;
    fullscreenPending.current = true;
    setFullscreenNotice('');
    try {
      if (exiting) await document.exitFullscreen();
      else await dialog.requestFullscreen({ navigationUI: 'hide' });
    } catch {
      setFullscreenNotice(exiting ? 'board.exitFullscreenHint' : 'board.fullscreenHint');
    } finally {
      fullscreenPending.current = false;
    }
  };

  const commit = useCallback(async (ops, undoOps, redoOps) => {
    try {
      await client.mutate(ops);
      if (Array.isArray(undoOps) && undoOps.length > 0) {
        historyRef.current.undo.push({ undo: undoOps, redo: Array.isArray(redoOps) ? redoOps : [] });
        historyRef.current.redo = [];
        setHistoryTick(value => value + 1);
      }
      return true;
    } catch {
      return false;
    }
  }, [client]);

  const undo = useCallback(async () => {
    const entry = historyRef.current.undo.pop();
    if (!entry) return;
    try {
      await client.mutate(entry.undo, { lenient: true });
      historyRef.current.redo.push(entry);
      setSelection([]);
      setEditingId(null);
      setHistoryTick(value => value + 1);
    } catch {
      historyRef.current.undo.push(entry);
    }
  }, [client]);

  const redo = useCallback(async () => {
    const entry = historyRef.current.redo.pop();
    if (!entry) return;
    try {
      await client.mutate(entry.redo, { lenient: true });
      historyRef.current.undo.push(entry);
      setSelection([]);
      setEditingId(null);
      setHistoryTick(value => value + 1);
    } catch {
      historyRef.current.redo.push(entry);
    }
  }, [client]);

  const deleteSelection = useCallback(async () => {
    if (selection.length === 0) return;
    const ids = [...selection];
    const wanted = new Set(ids);
    const removed = (board?.elements ?? []).filter(element => wanted.has(element.id));
    if (removed.length === 0) return;
    setSelection([]);
    if (editingId && wanted.has(editingId)) setEditingId(null);
    await commit(
      [{ type: 'delete', ids }],
      [{ type: 'restore', elements: removed }],
      [{ type: 'delete', ids }],
    );
  }, [board, commit, editingId, selection]);

  const refreshVoiceConfig = useCallback(async () => {
    try {
      const config = await client.call('voice.config.get', {});
      setVoiceConfig(config);
      return config;
    } catch {
      return null;
    }
  }, [client]);

  const refreshMemory = useCallback(async () => {
    try {
      const value = await client.call('memory.get', { sessionId: client.sessionId });
      setMemory(value);
      setMemoryError(null);
      return value;
    } catch (error) {
      setMemoryError(error instanceof Error ? error.message : String(error));
      return null;
    }
  }, [client]);

  const handleViewChange = useCallback(view => {
    if (!view || !Number.isFinite(view.cx) || !Number.isFinite(view.cy)) return;
    client.boardView = view;
    const last = lastReportedViewRef.current;
    if (viewReportTimerRef.current) clearTimeout(viewReportTimerRef.current);
    if (last
      && Math.abs((last.cx ?? 0) - view.cx) < 1
      && Math.abs((last.cy ?? 0) - view.cy) < 1
      && Math.abs((last.width ?? 0) - (view.width ?? 0)) < 1
      && Math.abs((last.height ?? 0) - (view.height ?? 0)) < 1) return;
    viewReportTimerRef.current = setTimeout(() => {
      viewReportTimerRef.current = null;
      lastReportedViewRef.current = view;
      void client.call('view.set', {
        sessionId: client.sessionId,
        cx: view.cx,
        cy: view.cy,
        width: view.width,
        height: view.height,
        scale: view.scale,
      }).catch(() => {});
    }, last.region === -1 ? 0 : 160);
  }, [client]);

  useEffect(() => {
    // Send references separately from the debounced viewport. A student can
    // point at a row and immediately ask "why here?" by text or voice.
    const frame = requestAnimationFrame(() => {
      void client.call('selection.set', { sessionId: client.sessionId, ids: selection.slice(0, 12) }).catch(() => {});
    });
    return () => cancelAnimationFrame(frame);
  }, [client, selection]);

  const focusBlank = useCallback(() => {
    canvasRef.current?.focusBlank?.();
  }, []);

  const advance = async (hint = false) => {
    if (advancing) return;
    setAdvancing(true);
    setLiveActionError('');
    try {
      if (live?.reading) {
        await client.call('live.advance', { sessionId: client.sessionId });
      } else {
        const result = await client.sendMessage(t(hint ? 'live.hintPrompt' : 'live.continuePrompt'), running ? 'steer' : 'queue');
        if (!result?.ok) throw new Error(result?.error || t('error.generic'));
      }
    } catch (error) {
      setLiveExpanded(true);
      setLiveActionError(error instanceof Error ? error.message : String(error));
    } finally {
      setAdvancing(false);
    }
  };

  const handleInterrupt = useCallback(async () => {
    if (interruptingRef.current) return;
    interruptingRef.current = true;
    setInterrupting(true);
    setLiveActionError('');
    try {
      await client.interrupt();
    } catch (error) {
      setLiveExpanded(true);
      setLiveActionError(
        t('live.interruptError').replace('{message}', error instanceof Error ? error.message : String(error)),
      );
    } finally {
      interruptingRef.current = false;
      setInterrupting(false);
    }
  }, [client, t]);

  useEffect(() => () => {
    if (viewReportTimerRef.current) clearTimeout(viewReportTimerRef.current);
  }, []);

  const closeVoiceSettings = () => {
    setShowSettings(false);
    requestAnimationFrame(() => {
      dialogRef.current?.querySelector('.dsh-wb-voice-settings-btn')?.focus?.({ preventScroll: true });
    });
  };

  const closeMemory = () => {
    setShowMemory(false);
    requestAnimationFrame(() => {
      dialogRef.current?.querySelector('.dsh-wb-memory-btn')?.focus?.({ preventScroll: true });
    });
  };

  const openMemory = () => {
    setShowSettings(false);
    setMemoryCopied(false);
    setShowMemory(true);
    void refreshMemory();
  };

  const copyMemoryPath = async () => {
    if (!memory?.storagePath) return;
    try {
      await navigator.clipboard.writeText(memory.storagePath);
      setMemoryCopied(true);
      if (memoryCopyTimerRef.current) clearTimeout(memoryCopyTimerRef.current);
      memoryCopyTimerRef.current = setTimeout(() => setMemoryCopied(false), 1800);
    } catch {
      // Clipboard permission is optional; the path stays selectable.
    }
  };

  useEffect(() => {
    previousFocusRef.current = document.activeElement;
    const dialog = dialogRef.current;
    dialog?.focus({ preventScroll: true });
    void refreshVoiceConfig();

    const onKeyDown = event => {
      if (event.key !== 'Tab' || !dialog || dialog.querySelector('dialog[open]')) return;
      const focusable = [...dialog.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        .filter(element => element.getClientRects().length > 0);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
      if (memoryCopyTimerRef.current) clearTimeout(memoryCopyTimerRef.current);
      try { previousFocusRef.current?.focus?.({ preventScroll: true }); } catch { /* Trigger unmounted. */ }
    };
  }, [refreshVoiceConfig]);

  useEffect(() => {
    const ids = new Set((board?.elements ?? []).map(element => element.id));
    setSelection(previous => {
      const next = previous.filter(id => ids.has(id));
      return next.length === previous.length ? previous : next;
    });
    if (editingId && !ids.has(editingId)) setEditingId(null);
  }, [board?.revision]);

  useEffect(() => {
    if (editingTitle) {
      const frame = requestAnimationFrame(() => {
        titleInputRef.current?.focus({ preventScroll: true });
        titleInputRef.current?.select();
      });
      return () => cancelAnimationFrame(frame);
    }
    return undefined;
  }, [editingTitle]);

  useEffect(() => {
    if (!confirmClear) return undefined;
    clearTimerRef.current = setTimeout(() => setConfirmClear(false), 3200);
    return () => clearTimeout(clearTimerRef.current);
  }, [confirmClear]);

  useEffect(() => {
    if (!showMemory) return undefined;
    void refreshMemory();
    const timer = setInterval(() => { void refreshMemory(); }, 3000);
    return () => clearInterval(timer);
  }, [showMemory, board?.revision, client.state.syncing, refreshMemory]);

  const handleToolChange = next => {
    if (next === tool) return;
    setTool(next);
    setEditingId(null);
    if (next !== 'select' && next !== 'hand') setSelection([]);
    if (next === 'text') setColor('ink');
    else if (next === 'sticky') setColor('amber');
    else if (['rect', 'ellipse', 'diamond', 'arrow', 'line', 'pen'].includes(next) && color === 'ink') setColor('blue');
  };

  const handleColorChange = async next => {
    setColor(next);
    if (selection.length === 0 || !board) return;
    const wanted = new Set(selection);
    const ops = [];
    const undos = [];
    const redos = [];
    for (const element of board.elements) {
      if (!wanted.has(element.id) || element.color === next || element.type === 'figure') continue;
      ops.push({ type: 'update', id: element.id, patch: { color: next } });
      undos.push({ type: 'update', id: element.id, patch: { color: element.color } });
      redos.push({ type: 'update', id: element.id, patch: { color: next } });
    }
    if (ops.length > 0) await commit(ops, undos, redos);
  };

  const handleClear = async () => {
    if (!board || board.elements.length === 0) return;
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    const removed = [...board.elements];
    setConfirmClear(false);
    setSelection([]);
    setEditingId(null);
    await commit(
      [{ type: 'clear' }],
      [{ type: 'restore', elements: removed }],
      [{ type: 'clear' }],
    );
  };

  const startTitleEdit = () => {
    setTitleDraft(board?.title ?? '');
    setEditingTitle(true);
  };

  const commitTitle = async () => {
    if (!editingTitle) return;
    const next = titleDraft.trim();
    const previous = board?.title ?? '';
    setEditingTitle(false);
    if (!next || next === previous) {
      setTitleDraft(previous);
      return;
    }
    await commit(
      [{ type: 'set_title', title: next }],
      [{ type: 'set_title', title: previous }],
      [{ type: 'set_title', title: next }],
    );
  };

  useEffect(() => {
    const onKeyDown = event => {
      if (exportSnapshot || event.defaultPrevented || event.isComposing) return;
      const target = event.target;
      if (showSettings && event.key === 'Escape') {
        event.preventDefault();
        closeVoiceSettings();
        return;
      }
      if (showMemory && event.key === 'Escape') {
        event.preventDefault();
        closeMemory();
        return;
      }
      if (event.key === 'Escape' && (fullscreen || event.repeat)) {
        event.preventDefault();
        if (!event.repeat && document.fullscreenElement === dialogRef.current) void toggleFullscreen();
        return;
      }
      if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (event.key === 'Escape') {
        if (confirmClear) { setConfirmClear(false); return; }
        if (showSettings) { closeVoiceSettings(); return; }
        if (showMemory) { closeMemory(); return; }
        if (selection.length > 0) { setSelection([]); return; }
        if (tool !== 'select') { handleToolChange('select'); return; }
        onClose();
        return;
      }
      const modifier = event.metaKey || event.ctrlKey;
      if (modifier && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        if (event.shiftKey) void redo();
        else void undo();
        return;
      }
      if (modifier && event.key.toLowerCase() === 'y') {
        event.preventDefault();
        void redo();
        return;
      }
      if (event.key === 'Delete' || event.key === 'Backspace') {
        if (selection.length > 0) {
          event.preventDefault();
          void deleteSelection();
        }
        return;
      }
      if (modifier || event.altKey) return;
      if (event.key.toLowerCase() === 'f' && !event.shiftKey) {
        event.preventDefault();
        if (!event.repeat) void toggleFullscreen();
        return;
      }
      const matched = TOOLS.find(item => item.key === event.key.toLowerCase());
      if (matched) {
        event.preventDefault();
        handleToolChange(matched.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const progress = useActivityPhase(client, live, running, interrupting);
  if (!board) return null;

  const { activity } = client.state;
  const pending = activity && activity.stage !== 'active';
  // An existing drawing often has a completed answer or a question in its
  // live feed. Hide that stale status as soon as the next submission starts.
  const visibleLive = pending ? { phase: 'thinking', lastUserMessage: activity.text } : live;
  const preview = visibleLive?.preview?.revision === board.revision ? visibleLive.preview : null;
  const isEmpty = board.elements.length === 0;
  const showNext = !pending && (live?.reading || (!running && client.sendPrompt && (live?.question || live?.paused || board.elements.at(-1)?.lesson)));
  const history = historyRef.current;
  const selectedColors = selection.length > 0
    ? [...new Set(board.elements.filter(element => selection.includes(element.id)).map(element => element.color))]
    : [];
  const activeColor = selectedColors.length === 1 ? selectedColors[0] : color;
  const autoSpeak = voiceConfig?.autoSpeak ?? true;
  const syncing = client.state.syncing;
  const syncError = client.state.lastError || client.state.error;
  const syncLabel = syncing ? t('board.sync.syncing') : syncError ? t('board.sync.error') : t('board.sync.synced');
  const errorText = client.state.lastError || client.state.error;
  const headerBadge = syncing ? t('board.sync.syncing') : syncError ? t('board.sync.error') : board.lastActor === 'agent' ? t('board.agentUpdated') : t('board.synced');
  const headerBadgeKind = syncError ? 'is-error' : (!syncing && board.lastActor === 'agent') ? 'is-agent' : '';
  let savedAtLabel = '';
  if (memory) {
    try {
      savedAtLabel = new Date(memory.savedAt || memory.updatedAt || Date.now()).toLocaleString(undefined, {
        month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
      });
    } catch {
      savedAtLabel = '';
    }
  }

  const fullscreenLabel = t(fullscreen ? 'board.exitFullscreen' : 'board.fullscreen');
  return createPortal(
    <div className="dsh-wb-overlay">
      <section
        ref={dialogRef}
        className="dsh-wb-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={t('board.aria')}
        tabIndex={-1}
      >
        <header className="dsh-wb-header">
          <div className="dsh-wb-heading">
            <span className="dsh-wb-brand-mark"><Icon name="board" size={18} strokeWidth={1.9} /></span>
            <div className="dsh-wb-heading-copy">
              {editingTitle ? (
                <input
                  ref={titleInputRef}
                  className="dsh-wb-title-input"
                  value={titleDraft}
                  maxLength={80}
                  aria-label={t('board.title.placeholder')}
                  onChange={event => setTitleDraft(event.target.value.slice(0, 80))}
                  onBlur={() => { void commitTitle(); }}
                  onKeyDown={event => {
                    event.stopPropagation();
                    if (event.key === 'Enter') { event.preventDefault(); titleInputRef.current?.blur(); }
                    if (event.key === 'Escape') { event.preventDefault(); setTitleDraft(board.title); setEditingTitle(false); }
                  }}
                />
              ) : (
                <button
                  type="button"
                  className="dsh-wb-title-btn"
                  onClick={startTitleEdit}
                  aria-label={t('board.title.aria')}
                  title={t('board.title.aria')}
                >
                  <span>{board.title || t('board.aria')}</span>
                  <Icon name="pen" size={13} />
                </button>
              )}
              <div className="dsh-wb-heading-meta">
                <span className={`dsh-wb-live-badge ${headerBadgeKind}`}>
                  {headerBadgeKind === 'is-agent' ? <Icon name="sparkle" size={12} /> : headerBadgeKind === 'is-error' ? <Icon name="close" size={12} /> : <span className="dsh-wb-dot" />}
                  {headerBadge}
                </span>
                <span className="dsh-wb-rev">{t('board.sync.rev').replace('{rev}', String(board.revision))}</span>
              </div>
            </div>
          </div>
          <div className="dsh-wb-header-actions">
            <button
              type="button"
              className="dsh-wb-header-btn dsh-wb-export-trigger"
              disabled={isEmpty || syncing}
              title={t('export.title')}
              aria-label={t('export.title')}
              aria-haspopup="dialog"
              onClick={() => setExportSnapshot({ board, selection, view: client.boardView })}
            >
              <Icon name="download" size={16} />
              <span>{t('export.open')}</span>
            </button>
            <button
              type="button"
              className={`dsh-wb-header-btn dsh-wb-memory-btn ${showMemory ? 'is-active' : ''}`}
              onClick={showMemory ? closeMemory : openMemory}
              aria-label={t('memory.open')}
              aria-expanded={showMemory}
              aria-controls="dsh-wb-memory-panel"
              title={t('memory.open')}
            >
              <Icon name="memory" size={15} />
              <span>{t('memory.title')}</span>
            </button>
            <div className="dsh-wb-history" role="group" aria-label={t('board.history')}>
              <button
                type="button"
                className="dsh-wb-icon-btn"
                onClick={() => { void undo(); }}
                disabled={history.undo.length === 0}
                aria-label={t('board.undo')}
                title={`${t('board.undo')} · ⌘Z`}
              >
                <Icon name="undo" size={18} />
              </button>
              <button
                type="button"
                className="dsh-wb-icon-btn"
                onClick={() => { void redo(); }}
                disabled={history.redo.length === 0}
                aria-label={t('board.redo')}
                title={`${t('board.redo')} · ⇧⌘Z`}
              >
                <Icon name="redo" size={18} />
              </button>
            </div>
            <button
              type="button"
              className="dsh-wb-header-btn dsh-wb-fullscreen-btn"
              onClick={toggleFullscreen}
              aria-label={fullscreenLabel}
              aria-keyshortcuts="F"
              title={`${fullscreenLabel} · F`}
            >
              <Icon name={fullscreen ? 'shrink' : 'expand'} size={16} />
              <span>{fullscreenLabel}</span>
            </button>
            <button type="button" className="dsh-wb-icon-btn dsh-wb-close-btn" onClick={onClose} aria-label={t('board.close')} title={t('board.close')}>
              <Icon name="close" size={19} />
            </button>
          </div>
        </header>

        <LiveTeacher
          t={t}
          live={visibleLive}
          progress={progress}
          client={client}
          preview={preview}
          onAdvance={showNext ? () => advance() : null}
          advancing={advancing}
          running={running}
          expanded={liveExpanded}
          onToggle={() => setLiveExpanded(value => !value)}
          onInterrupt={() => { void handleInterrupt(); }}
          interrupting={interrupting}
          error={liveActionError}
        />

        <div className="dsh-wb-body" onPointerDown={() => setLiveExpanded(false)}>
          {fullscreenNotice && <div className="dsh-wb-fullscreen-notice" role="status">{t(fullscreenNotice)}</div>}
          <aside className="dsh-wb-toolbar" role="toolbar" aria-label={t('board.toolbar.aria')} aria-orientation="vertical">
            <div className="dsh-wb-tool-list">
              {TOOLS.map(item => (
                <button
                  key={item.id}
                  type="button"
                  className={`dsh-wb-tool ${tool === item.id ? 'is-active' : ''}`}
                  aria-pressed={tool === item.id}
                  aria-label={`${t(item.labelKey)} (${item.key.toUpperCase()})`}
                  title={`${t(item.labelKey)} · ${item.key.toUpperCase()}`}
                  onClick={() => handleToolChange(item.id)}
                >
                  <Icon name={item.icon} size={18} />
                </button>
              ))}
            </div>
            <div className="dsh-wb-toolbar-divider" aria-hidden="true" />
            <div className="dsh-wb-colors" role="group" aria-label={t('board.colors.aria')}>
              {COLOR_KEYS.map(key => (
                <button
                  key={key}
                  type="button"
                  className={`dsh-wb-color ${activeColor === key ? 'is-active' : ''}`}
                  style={{ '--wb-swatch': PALETTE[key].hex }}
                  aria-pressed={activeColor === key}
                  aria-label={t(PALETTE[key].labelKey)}
                  title={t(PALETTE[key].labelKey)}
                  onClick={() => { void handleColorChange(key); }}
                >
                  <span />
                </button>
              ))}
            </div>
            <div className="dsh-wb-toolbar-divider" aria-hidden="true" />
            <div className="dsh-wb-toolbar-actions">
              <button
                type="button"
                className="dsh-wb-tool dsh-wb-tool-danger"
                onClick={() => { void deleteSelection(); }}
                disabled={selection.length === 0}
                aria-label={t('board.delete')}
                title={t('board.delete')}
              >
                <Icon name="trash" size={18} />
              </button>
              <button
                type="button"
                className={`dsh-wb-clear-btn ${confirmClear ? 'is-confirming' : ''}`}
                onClick={() => { void handleClear(); }}
                disabled={isEmpty}
                aria-label={confirmClear ? t('board.confirmClear') : t('board.clear')}
                title={t('board.clear')}
              >
                <Icon name="eraser" size={15} />
                <span>{confirmClear ? t('board.confirmClear') : t('board.clear')}</span>
              </button>
            </div>
          </aside>

          <WhiteboardCanvas
            ref={canvasRef}
            board={board}
            preview={preview}
            onInk={(element, draft) => client.painted(element, draft)}
            t={t}
            tool={tool}
            color={color}
            selection={selection}
            setSelection={setSelection}
            editingId={editingId}
            setEditingId={setEditingId}
            onCommit={commit}
            onToolChange={handleToolChange}
            onZoomChange={setZoomScale}
            onViewChange={handleViewChange}
          />

          {isEmpty && !preview && (
            <div className="dsh-wb-empty" aria-hidden="true">
              <div className="dsh-wb-empty-orb"><Icon name="sparkle" size={24} /></div>
              <h2>{progress ? t('activity.' + progress) : running ? t('live.prompt') : t('board.empty.title')}</h2>
              <p>{progress || running ? visibleLive?.lastUserMessage || t('live.thinkingHint') : t('board.empty.hint')}</p>
              {!progress && !running && <span className="dsh-wb-empty-kbd">{t('board.empty.kbd')}</span>}
            </div>
          )}

          {errorText && (
            <div className="dsh-wb-errorbar" role="alert">
              <span>{errorText}</span>
              <button
                type="button"
                onClick={() => {
                  if (client.state.error) client.retry();
                  else client.clearLastError();
                }}
              >
                {client.state.error ? t('board.retry') : t('board.dismiss')}
              </button>
            </div>
          )}

          <div className={`dsh-wb-sync-chip is-${syncing ? 'syncing' : syncError ? 'error' : 'synced'}`} title={errorText || ''}>
            <span className="dsh-wb-dot" />
            <span>{syncLabel}</span>
          </div>

          <div className="dsh-wb-blank-nav" role="group" aria-label={t('canvas.nav')}>
            {progress && <BoardActivity key={activity.id} activity={activity} phase={progress} t={t} />}
            <button
              type="button"
              className="dsh-wb-blank-btn"
              onClick={focusBlank}
              title={t('canvas.blankHint')}
            >
              <Icon name="plus" size={14} />
              <span>{t('canvas.blank')}</span>
            </button>
          </div>

          <div className="dsh-wb-zoomer" role="group" aria-label={t('board.fit')}>
            <button type="button" onClick={() => canvasRef.current?.zoomOut()} aria-label={t('board.zoomOut')} title={t('board.zoomOut')}>
              <Icon name="minus" size={15} />
            </button>
            <button type="button" className="dsh-wb-zoom-value" onClick={() => canvasRef.current?.fit()} aria-label={t('board.fit')} title={t('board.fit')}>
              {Math.round(zoomScale * 100)}%
            </button>
            <button type="button" onClick={() => canvasRef.current?.zoomIn()} aria-label={t('board.zoomIn')} title={t('board.zoomIn')}>
              <Icon name="plus" size={15} />
            </button>
            <span className="dsh-wb-zoomer-divider" aria-hidden="true" />
            <button type="button" onClick={() => canvasRef.current?.fit()} aria-label={t('board.fit')} title={t('board.fit')}>
              <Icon name="fit" size={15} />
            </button>
          </div>

          {showMemory && (
            <aside id="dsh-wb-memory-panel" className="dsh-wb-memory-panel" aria-label={t('memory.title')}>
              <div className="dsh-wb-settings-head">
                <div>
                  <div className="dsh-wb-settings-kicker">{t('memory.title')}</div>
                  <h2>{t('memory.snapshotTitle')}</h2>
                </div>
                <button type="button" className="dsh-wb-icon-btn" onClick={closeMemory} aria-label={t('memory.close')} title={t('memory.close')}>
                  <Icon name="close" size={17} />
                </button>
              </div>
              <div className="dsh-wb-memory-body">
                {memory ? (
                  <>
                    <div className={`dsh-wb-memory-save ${memory.persisted ? 'is-saved' : 'is-fresh'}`}>
                      <span className="dsh-wb-dot" />
                      <span>{memory.persisted ? t('memory.persisted') : t('memory.notPersisted')}</span>
                    </div>
                    <p className="dsh-wb-memory-intro">{t('memory.subtitle')}</p>
                    <div className="dsh-wb-memory-meta">
                      <span>{t('memory.meta').replace('{rev}', String(memory.revision)).replace('{count}', String(memory.elementCount)).replace('{time}', savedAtLabel)}</span>
                      <span>{t('memory.turn').replace('{turn}', String(memory.turn))}</span>
                    </div>
                    <div className="dsh-wb-memory-path">
                      <div className="dsh-wb-memory-label">{t('memory.path')}</div>
                      <div className="dsh-wb-memory-path-row">
                        <code>{memory.storagePath}</code>
                        <button
                          type="button"
                          onClick={() => { void copyMemoryPath(); }}
                          aria-label={memoryCopied ? t('memory.copied') : t('memory.copyPath')}
                          title={memoryCopied ? t('memory.copied') : t('memory.copyPath')}
                        >
                          <Icon name={memoryCopied ? 'check' : 'copy'} size={13} />
                          <span>{memoryCopied ? t('memory.copied') : t('memory.copyPath')}</span>
                        </button>
                      </div>
                    </div>
                    <p className="dsh-wb-memory-help">{t('memory.snapshotHelp')}</p>
                    <pre className="dsh-wb-memory-snapshot">{memory.snapshot || t('memory.emptySnapshot')}</pre>
                    <p className="dsh-wb-fineprint">{t('memory.sessionPersistenceNote')}</p>
                  </>
                ) : memoryError ? (
                  <div className="dsh-wb-notice is-error">{t('memory.error')}：{memoryError}</div>
                ) : (
                  <div className="dsh-wb-memory-loading">{t('memory.loading')}</div>
                )}
              </div>
            </aside>
          )}

          {showSettings && (
            <VoiceSettings
              t={t}
              client={client}
              config={voiceConfig || DEFAULT_VOICE_CONFIG}
              onConfig={setVoiceConfig}
              onClose={closeVoiceSettings}
            />
          )}
        </div>

        <footer onFocus={() => setLiveExpanded(false)} className="dsh-wb-dock" aria-label={t('composer.dock')}>
          {visibleLive?.question && !visibleLive.paused && (
            <div className="dsh-wb-question">
              <strong>{t('live.try')}</strong>
              <span role="status">{live.question}</span>
              {client.sendPrompt && (
                <button type="button" className="dsh-wb-live-toggle" disabled={advancing} onClick={() => advance(true)}>
                  {t('live.hint')}
                </button>
              )}
            </div>
          )}
          <VoiceConsole
            t={t}
            client={client}
            sessionId={client.sessionId}
            config={voiceConfig}
            setConfig={setVoiceConfig}
            autoSpeak={autoSpeak}
            running={running}
            submitTranscriptRef={transcriptSubmitRef}
            inputActions={inputActions}
            useInput={useInput}
            onOpenSettings={() => {
              setShowMemory(false);
              setShowSettings(true);
              if (!voiceConfig) void refreshVoiceConfig();
            }}
          />
        </footer>
        {exportSnapshot && (
          <BoardExport {...exportSnapshot} t={t} fileActions={fileActions} onClose={() => setExportSnapshot(null)} />
        )}
      </section>
    </div>,
    document.body,
  );
}
