import { useEffect, useRef, useState, createElement as h } from 'react';
import { createSilenceGate } from './audio-gate.js';
import { BoardComposer } from './BoardComposer.jsx';
import { Icon } from './icons.jsx';

function floatToPcm16Base64(samples) {
  const bytes = new Uint8Array(samples.length * 2);
  const view = new DataView(bytes.buffer);
  for (let index = 0; index < samples.length; index += 1) {
    const value = Math.max(-1, Math.min(1, samples[index]));
    view.setInt16(index * 2, value < 0 ? value * 0x8000 : value * 0x7fff, true);
  }
  let binary = '';
  const step = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += step) {
    binary += String.fromCharCode(...bytes.subarray(offset, Math.min(bytes.length, offset + step)));
  }
  return btoa(binary);
}

function pcm16Base64ToFloat32(base64) {
  const binary = atob(base64);
  const length = Math.floor(binary.length / 2);
  const samples = new Float32Array(length);
  for (let index = 0; index < length; index += 1) {
    const low = binary.charCodeAt(index * 2);
    const high = binary.charCodeAt(index * 2 + 1);
    let value = low | (high << 8);
    if (value >= 0x8000) value -= 0x10000;
    samples[index] = value / 0x8000;
  }
  return samples;
}

function createResampler(inputRate, targetRate) {
  let carry = new Float32Array(0);
  let position = 0;
  const ratio = inputRate / targetRate;
  return input => {
    const combined = new Float32Array(carry.length + input.length);
    combined.set(carry);
    combined.set(input, carry.length);
    const output = [];
    let cursor = position;
    while (Math.floor(cursor) + 1 < combined.length) {
      const index = Math.floor(cursor);
      const fraction = cursor - index;
      output.push(combined[index] * (1 - fraction) + combined[index + 1] * fraction);
      cursor += ratio;
    }
    const consumed = Math.min(Math.floor(cursor), combined.length);
    carry = combined.slice(consumed);
    position = Math.max(0, cursor - consumed);
    return Float32Array.from(output);
  };
}

/** Floating voice console: push-to-talk through Bailian Omni realtime, plus paced reply playback. */
export function VoiceConsole({
  t, client, sessionId, config, setConfig, autoSpeak, submitTranscriptRef, onOpenSettings, inputActions, useInput, running,
}) {
  const [status, setStatus] = useState('idle');
  const [partial, setPartial] = useState('');
  const [transcript, setTranscript] = useState('');
  const [replyText, setReplyText] = useState('');
  const [info, setInfo] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [seconds, setSeconds] = useState(0);
  const statusRef = useRef('idle');
  const tRef = useRef(t);
  tRef.current = t;
  const configRef = useRef(config);
  configRef.current = config;
  const autoSpeakRef = useRef(autoSpeak);
  autoSpeakRef.current = autoSpeak;
  const mountedRef = useRef(true);
  const socketRef = useRef(null);
  const socketPromiseRef = useRef(null);
  const pendingRef = useRef(null);
  const recordingRef = useRef(null);
  const suppressSpeechRef = useRef(false);
  const infoTimerRef = useRef(null);
  const playbackRef = useRef({ context: null, sampleRate: 24000, sources: new Set(), timers: new Set(), endAt: 0 });

  const updateStatus = next => {
    statusRef.current = next;
    if (mountedRef.current) setStatus(next);
  };

  const showInfo = text => {
    if (!mountedRef.current) return;
    setInfo(text);
    if (infoTimerRef.current) clearTimeout(infoTimerRef.current);
    infoTimerRef.current = setTimeout(() => {
      infoTimerRef.current = null;
      if (mountedRef.current) setInfo('');
    }, 4200);
  };

  function cleanupMic() {
    const recording = recordingRef.current;
    recordingRef.current = null;
    if (!recording) return;
    if (recording.timer) clearInterval(recording.timer);
    try { recording.processor.disconnect(); } catch { /* Node was already disconnected. */ }
    try { recording.source.disconnect(); } catch { /* Node was already disconnected. */ }
    try { recording.sink.disconnect(); } catch { /* Node was already disconnected. */ }
    try { recording.stream.getTracks().forEach(track => track.stop()); } catch { /* Tracks may already be stopped. */ }
    try { recording.context.close(); } catch { /* AudioContext may already be closed. */ }
  }

  function stopPlayback() {
    const playback = playbackRef.current;
    for (const source of [...playback.sources]) {
      try { source.stop(); } catch { /* Source already ended. */ }
    }
    playback.sources.clear();
    for (const timer of playback.timers) clearTimeout(timer);
    playback.timers.clear();
    playback.endAt = 0;
    try { window.speechSynthesis?.cancel(); } catch { /* Speech synthesis unavailable. */ }
  }

  function playbackContext(sampleRate) {
    const playback = playbackRef.current;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    if (!playback.context || playback.context.state === 'closed' || playback.sampleRate !== sampleRate) {
      try { playback.context?.close(); } catch { /* Context was already closed. */ }
      try {
        playback.context = new AudioCtor({ sampleRate });
      } catch {
        try { playback.context = new AudioCtor(); } catch { return null; }
      }
      playback.sampleRate = sampleRate;
      playback.sources = new Set();
      playback.timers = new Set();
      playback.endAt = 0;
    }
    if (playback.context.state === 'suspended') playback.context.resume().catch(() => {});
    return playback.context;
  }

  function speakStart(message) {
    if (['connecting', 'listening', 'processing'].includes(statusRef.current)) {
      suppressSpeechRef.current = true;
      return;
    }
    suppressSpeechRef.current = false;
    stopPlayback();
    if (mountedRef.current) setReplyText(String(message.text ?? ''));
    if (!autoSpeakRef.current) {
      updateStatus('idle');
      return;
    }
    updateStatus('speaking');
    const sampleRate = Number(message.sampleRate) || 24000;
    playbackContext(sampleRate);
  }

  function speakAudio(message) {
    if (suppressSpeechRef.current) return;
    if (statusRef.current !== 'speaking') return;
    const sampleRate = Number(message.sampleRate) || playbackRef.current.sampleRate || 24000;
    const context = playbackContext(sampleRate);
    if (!context) return;
    let samples;
    try { samples = pcm16Base64ToFloat32(String(message.pcm ?? '')); } catch { return; }
    if (samples.length === 0) return;
    const buffer = context.createBuffer(1, samples.length, sampleRate);
    buffer.copyToChannel(samples, 0);
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
    const playback = playbackRef.current;
    const startAt = Math.max(context.currentTime + 0.025, playback.endAt || 0);
    source.start(startAt);
    playback.endAt = startAt + buffer.duration;
    playback.sources.add(source);
    source.onended = () => playback.sources.delete(source);
  }

  function speakEnd() {
    if (suppressSpeechRef.current) return;
    const playback = playbackRef.current;
    const context = playback.context;
    if (!context) {
      if (statusRef.current === 'speaking') updateStatus('idle');
      return;
    }
    const delay = Math.max(0, (playback.endAt - context.currentTime) * 1000) + 120;
    const timer = setTimeout(() => {
      playback.timers.delete(timer);
      if (mountedRef.current && statusRef.current === 'speaking') updateStatus('idle');
    }, delay);
    playback.timers.add(timer);
  }

  function speakFallback(text) {
    if (suppressSpeechRef.current) return;
    stopPlayback();
    suppressSpeechRef.current = false;
    if (mountedRef.current) setReplyText(text);
    if (!autoSpeakRef.current) return;
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
    const Utterance = typeof SpeechSynthesisUtterance !== 'undefined' ? SpeechSynthesisUtterance : undefined;
    if (!synth || !Utterance) {
      if (statusRef.current === 'speaking') updateStatus('idle');
      return;
    }
    updateStatus('speaking');
    try {
      const utterance = new Utterance(text);
      utterance.lang = /[\u3400-\u9fff]/.test(text) ? 'zh-CN' : 'en-US';
      utterance.rate = 1.03;
      utterance.pitch = 1;
      utterance.onend = () => { if (statusRef.current === 'speaking') updateStatus('idle'); };
      utterance.onerror = () => { if (statusRef.current === 'speaking') updateStatus('idle'); };
      synth.speak(utterance);
    } catch {
      updateStatus('idle');
    }
  }

  function rejectPending(error) {
    const pending = pendingRef.current;
    pendingRef.current = null;
    pending?.reject(error);
  }

  function handleMessage(raw) {
    let message;
    try {
      message = JSON.parse(typeof raw === 'string' ? raw : String(raw));
    } catch {
      return;
    }
    if (!message || typeof message.type !== 'string') return;
    switch (message.type) {
      case 'ready':
        if (pendingRef.current?.kind === 'ready') pendingRef.current.resolve();
        break;
      case 'partial':
        if (mountedRef.current) setPartial(String(message.text ?? ''));
        break;
      case 'transcript':
        if (pendingRef.current?.kind === 'transcript') pendingRef.current.resolve(String(message.text ?? ''));
        break;
      case 'reply':
        if (mountedRef.current) setReplyText(String(message.text ?? ''));
        break;
      case 'error': {
        const error = new Error(message.message || tRef.current('error.generic'));
        if (pendingRef.current) {
          pendingRef.current.reject(error);
        } else {
          cleanupMic();
          if (['listening', 'connecting', 'processing'].includes(statusRef.current)) updateStatus('error');
          if (mountedRef.current) setErrorMsg(error.message);
        }
        break;
      }
      case 'speak_start':
        speakStart(message);
        break;
      case 'speak_audio':
        speakAudio(message);
        break;
      case 'speak_end':
        speakEnd();
        break;
      case 'speak_stop':
        stopPlayback();
        if (statusRef.current === 'speaking') updateStatus('idle');
        break;
      case 'speak_fallback':
        speakFallback(String(message.text ?? ''));
        break;
      default:
        break;
    }
  }

  function handleSocketClosed(ws) {
    if (socketRef.current === ws) socketRef.current = null;
    const error = new Error(tRef.current('voice.connectionFailed'));
    rejectPending(error);
    if (['listening', 'connecting', 'processing'].includes(statusRef.current)) {
      cleanupMic();
      updateStatus('error');
      if (mountedRef.current) setErrorMsg(error.message);
    }
  }

  function ensureSocket() {
    if (socketRef.current?.readyState === 1) return Promise.resolve(socketRef.current);
    if (socketPromiseRef.current) return socketPromiseRef.current;
    const promise = new Promise((resolve, reject) => {
      let ws;
      try {
        ws = client.openVoice();
      } catch {
        reject(new Error(tRef.current('voice.connectionFailed')));
        return;
      }
      socketRef.current = ws;
      let opened = false;
      const timer = setTimeout(() => {
        if (opened) return;
        opened = true;
        socketPromiseRef.current = null;
        try { ws.close(); } catch { /* Socket never opened. */ }
        reject(new Error(tRef.current('voice.timeout')));
      }, 9000);
      ws.addEventListener('open', () => {
        if (opened) return;
        opened = true;
        clearTimeout(timer);
        socketPromiseRef.current = null;
        try {
          ws.send(JSON.stringify({ type: 'hello', sessionId, autoSpeak: autoSpeakRef.current }));
        } catch {
          reject(new Error(tRef.current('voice.connectionFailed')));
          return;
        }
        resolve(ws);
      });
      ws.addEventListener('error', () => {
        if (opened) return;
        opened = true;
        clearTimeout(timer);
        socketPromiseRef.current = null;
        reject(new Error(tRef.current('voice.connectionFailed')));
      });
      ws.addEventListener('close', () => {
        if (!opened) {
          opened = true;
          clearTimeout(timer);
          socketPromiseRef.current = null;
          reject(new Error(tRef.current('voice.connectionFailed')));
        }
        handleSocketClosed(ws);
      });
      ws.addEventListener('message', event => handleMessage(event.data));
    });
    socketPromiseRef.current = promise;
    promise.catch(() => {}).finally(() => {
      if (socketPromiseRef.current === promise) socketPromiseRef.current = null;
    });
    return promise;
  }

  function waitFor(kind, timeoutMs) {
    return new Promise((resolve, reject) => {
      if (pendingRef.current) {
        const previous = pendingRef.current;
        pendingRef.current = null;
        previous.reject(new Error(tRef.current('voice.timeout')));
      }
      const timer = setTimeout(() => {
        if (pendingRef.current?.kind !== kind) return;
        pendingRef.current = null;
        reject(new Error(tRef.current('voice.timeout')));
      }, timeoutMs);
      pendingRef.current = {
        kind,
        resolve: value => {
          clearTimeout(timer);
          if (pendingRef.current?.kind === kind) pendingRef.current = null;
          resolve(value);
        },
        reject: error => {
          clearTimeout(timer);
          if (pendingRef.current?.kind === kind) pendingRef.current = null;
          reject(error);
        },
      };
    });
  }

  async function startRecording() {
    if (['connecting', 'processing'].includes(statusRef.current)) return;
    if (statusRef.current === 'listening') {
      await stopRecording();
      return;
    }
    if (socketRef.current?.readyState === 1) {
      try { socketRef.current.send(JSON.stringify({ type: 'interrupt' })); } catch { /* Best effort. */ }
    }
    stopPlayback();
    suppressSpeechRef.current = true;
    if (mountedRef.current) {
      setErrorMsg('');
      setInfo('');
      setTranscript('');
      setPartial('');
      setReplyText('');
      setSeconds(0);
    }
    const cfg = configRef.current;
    if (!cfg) {
      updateStatus('error');
      if (mountedRef.current) setErrorMsg(tRef.current('voice.needConfig'));
      onOpenSettings();
      return;
    }
    if (cfg.transcription === 'bailian') {
      if (!cfg.hasApiKey) {
        updateStatus('error');
        if (mountedRef.current) setErrorMsg(tRef.current('voice.needConfig'));
        onOpenSettings();
        return;
      }
    } else if (!cfg.deepseekSttReady) {
      updateStatus('error');
      if (mountedRef.current) setErrorMsg(cfg.deepseekSttMessage || tRef.current('voice.deepseekUnavailable'));
      onOpenSettings();
      return;
    }
    const mediaDevices = typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined;
    const AudioCtor = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : undefined;
    if (!mediaDevices?.getUserMedia || !AudioCtor) {
      updateStatus('error');
      if (mountedRef.current) setErrorMsg(tRef.current('voice.micUnsupported'));
      return;
    }
    updateStatus('connecting');
    let ws;
    try {
      ws = await ensureSocket();
    } catch (error) {
      if (!mountedRef.current) return;
      updateStatus('error');
      setErrorMsg(error.message);
      return;
    }
    if (!mountedRef.current) return;
    let ready;
    try {
      ready = waitFor('ready', 12000);
      ws.send(JSON.stringify({ type: 'open' }));
      await ready;
    } catch (error) {
      if (!mountedRef.current) return;
      updateStatus('error');
      setErrorMsg(error.message);
      return;
    }
    if (!mountedRef.current) return;
    let stream;
    try {
      stream = await mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    } catch {
      try { socketRef.current?.send(JSON.stringify({ type: 'cancel' })); } catch { /* Connection may be gone. */ }
      if (!mountedRef.current) return;
      updateStatus('error');
      setErrorMsg(tRef.current('voice.micDenied'));
      return;
    }
    if (!mountedRef.current) {
      try { stream.getTracks().forEach(track => track.stop()); } catch { /* Tracks already ended. */ }
      return;
    }
    let audioContext;
    try {
      audioContext = new AudioCtor({ sampleRate: 16000 });
      if (audioContext.state === 'suspended') await audioContext.resume().catch(() => {});
      const source = audioContext.createMediaStreamSource(stream);
      const processor = audioContext.createScriptProcessor(4096, 1, 1);
      const sink = audioContext.createGain();
      sink.gain.value = 0;
      const resample = Math.abs(audioContext.sampleRate - 16000) < 1 ? null : createResampler(audioContext.sampleRate, 16000);
      const gate = createSilenceGate({ sampleRate: audioContext.sampleRate });
      processor.onaudioprocess = event => {
        if (socketRef.current?.readyState !== 1) return;
        const raw = event.inputBuffer.getChannelData(0);
        if (raw.length === 0 || !gate.process(raw)) return;
        let samples = raw;
        if (resample) samples = resample(raw);
        if (samples.length === 0) return;
        try {
          socketRef.current.send(JSON.stringify({ type: 'audio', audio: floatToPcm16Base64(samples) }));
        } catch {
          // The close handler reports a lost connection.
        }
      };
      source.connect(processor);
      processor.connect(sink);
      sink.connect(audioContext.destination);
      const startAt = Date.now();
      const timer = setInterval(() => {
        const elapsed = Date.now() - startAt;
        if (mountedRef.current) setSeconds(Math.min(30, Math.floor(elapsed / 1000)));
        if (elapsed >= 30000) {
          showInfo(tRef.current('voice.recordingTooLong'));
          void stopRecording();
        }
      }, 250);
      recordingRef.current = { stream, source, processor, sink, context: audioContext, timer, sentStop: false };
      updateStatus('listening');
    } catch {
      try { audioContext?.close(); } catch { /* Context never opened. */ }
      try { stream.getTracks().forEach(track => track.stop()); } catch { /* Tracks already ended. */ }
      if (!mountedRef.current) return;
      updateStatus('error');
      setErrorMsg(tRef.current('voice.micUnsupported'));
    }
  }

  async function stopRecording() {
    const recording = recordingRef.current;
    if (!recording || recording.sentStop) return;
    recording.sentStop = true;
    cleanupMic();
    updateStatus('processing');
    let transcriptPromise;
    try {
      transcriptPromise = waitFor('transcript', 32000);
      socketRef.current?.send(JSON.stringify({ type: 'stop' }));
    } catch {
      if (!mountedRef.current) return;
      updateStatus('error');
      setErrorMsg(tRef.current('voice.connectionFailed'));
      return;
    }
    try {
      const text = String((await transcriptPromise) ?? '').trim();
      if (!mountedRef.current) return;
      setPartial('');
      if (!text) {
        updateStatus('error');
        setErrorMsg(tRef.current('voice.empty'));
        return;
      }
      setTranscript(text);
      updateStatus('idle');
      const submit = submitTranscriptRef?.current;
      const result = typeof submit === 'function' ? await submit(text) : 'locked';
      if (result === 'sent') showInfo(tRef.current('voice.sent'));
      else if (result === 'steered') showInfo(tRef.current('voice.steered'));
      else if (result === 'drafted') showInfo(tRef.current('voice.drafted'));
      else if (result === 'locked') showInfo(tRef.current('voice.locked'));
      else if (result === 'error') showInfo(tRef.current('voice.sendFailed'));
    } catch (error) {
      if (!mountedRef.current) return;
      updateStatus('error');
      setErrorMsg(error instanceof Error ? error.message : tRef.current('voice.connectionFailed'));
    }
  }

  const toggleAutoSpeak = async () => {
    const next = !autoSpeak;
    try {
      const saved = await client.call('voice.config.set', { patch: { autoSpeak: next } });
      setConfig(saved);
      if (!next) {
        stopPlayback();
        if (statusRef.current === 'speaking') updateStatus('idle');
      }
    } catch (error) {
      showInfo(t('voice.config.error').replace('{message}', error instanceof Error ? error.message : String(error)));
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    ensureSocket().catch(() => {});
    return () => {
      mountedRef.current = false;
      cleanupMic();
      stopPlayback();
      rejectPending(new Error('voice console closed'));
      if (infoTimerRef.current) clearTimeout(infoTimerRef.current);
      const ws = socketRef.current;
      socketRef.current = null;
      try { ws?.close(); } catch { /* Socket already closed. */ }
      try { playbackRef.current.context?.close(); } catch { /* Context already closed. */ }
      playbackRef.current.context = null;
    };
    // The console owns one socket for the lifetime of the open whiteboard overlay.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (socketRef.current?.readyState === 1) {
      try { socketRef.current.send(JSON.stringify({ type: 'preference', autoSpeak })); } catch { /* Reconnect on next use. */ }
    }
    if (!autoSpeak) {
      stopPlayback();
      if (statusRef.current === 'speaking') updateStatus('idle');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSpeak]);

  const busy = status === 'connecting' || status === 'processing';
  const listening = status === 'listening';
  const providerName = config?.transcription === 'bailian'
    ? (config.model || 'Qwen Omni')
    : t('voice.provider.deepseekShort');
  let liveText = '';
  if (status === 'error') liveText = errorMsg || t('error.generic');
  else if (status === 'listening') liveText = `${t('voice.listening')} · ${seconds}s · ${t('voice.stopHint')}`;
  else if (status === 'connecting') liveText = t('voice.connecting');
  else if (status === 'processing') liveText = t('voice.processing');
  else if (status === 'speaking') liveText = t('voice.speaking');
  else if (info) liveText = info;
  const liveDetail = partial || ((status === 'processing' || status === 'error') ? transcript : '');
  const showLive = Boolean(liveText);
  const autoSpeakLabel = `${t('voice.autoSpeak')} · ${autoSpeak ? t('voice.on') : t('voice.off')}`;

  return (
    <section className={`dsh-wb-interaction is-${status}`} aria-label={t('voice.console.aria')}>
      <div className="dsh-wb-interaction-row">
        <button
          type="button"
          className={`dsh-wb-mic ${listening ? 'is-listening' : ''} ${busy ? 'is-busy' : ''}`}
          onClick={() => { void startRecording(); }}
          disabled={busy}
          aria-label={listening ? t('voice.stop') : t('voice.start')}
          title={`${listening ? t('voice.stop') : t('voice.start')} · ${providerName}`}
        >
          {listening ? <Icon name="stop" size={19} strokeWidth={2} /> : <Icon name="mic" size={20} strokeWidth={1.9} />}
          {listening && <span className="dsh-wb-mic-ring" aria-hidden="true" />}
        </button>
        <BoardComposer t={t} client={client} running={running} inputActions={inputActions} useInput={useInput} />
        <div className="dsh-wb-dock-actions">
          <button
            type="button"
            className={`dsh-wb-icon-btn dsh-wb-autoread-btn ${autoSpeak ? 'is-on' : ''}`}
            onClick={() => { void toggleAutoSpeak(); }}
            aria-pressed={autoSpeak}
            aria-label={autoSpeakLabel}
            title={autoSpeakLabel}
          >
            <Icon name="volume" size={17} />
          </button>
          <button
            type="button"
            className="dsh-wb-icon-btn dsh-wb-voice-settings-btn"
            onClick={onOpenSettings}
            aria-label={t('voice.settings')}
            title={t('voice.settings')}
          >
            <Icon name="settings" size={17} />
          </button>
        </div>
      </div>
      {showLive && (
        <div className={`dsh-wb-voice-live is-${status}`} role="status" aria-live="polite">
          {listening && (
            <span className="dsh-wb-bars" aria-hidden="true">
              <i /><i /><i /><i /><i />
            </span>
          )}
          <span className="dsh-wb-voice-live-text">{liveText}</span>
          {liveDetail && <span className="dsh-wb-voice-live-detail">{liveDetail}</span>}
        </div>
      )}
    </section>
  );
}
