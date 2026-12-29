import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';

const REGIONS = ['cn-beijing', 'ap-southeast-1'];
const LANGUAGES = ['zh', 'en', 'auto'];
const TRANSCRIPTION_PROVIDERS = ['deepseek', 'bailian'];
const RECORD_KEY = 'dsh-whiteboard/bailian';
const RECORD_ID = 'bailian';
const MODEL_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$/;
const WORKSPACE_PATTERN = /^[A-Za-z0-9_-]{1,80}$/;
const DEFAULT_MODEL = 'qwen3.8-omni-flash-realtime';
const SAMPLE_RATE = 16000;
const MAX_NATIVE_PCM_BYTES = SAMPLE_RATE * 2 * 31;
const DEEPSEEK_STT_PROVIDER = 'deepseek-asr';

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stringValue(value, fallback = '') {
  return typeof value === 'string' ? value.trim() : fallback;
}

function resolveDataDir() {
  const home = process.env.DSH_HOME && process.env.DSH_HOME.trim() ? process.env.DSH_HOME.trim() : join(homedir(), '.dsh');
  return join(home, 'whiteboard');
}

/** Build the Bailian realtime WebSocket URL. Exported for tests. */
export function buildRealtimeUrl(settings) {
  const model = stringValue(settings.model, DEFAULT_MODEL);
  if (!MODEL_PATTERN.test(model)) throw new Error('语音模型 ID 格式无效');
  const workspaceId = stringValue(settings.workspaceId);
  const endpoint = stringValue(settings.endpoint);
  if (endpoint.length > 0) {
    if (/\s/.test(endpoint)) throw new Error('自定义地址不能包含空白字符');
    let raw = endpoint.replaceAll('{workspaceId}', workspaceId);
    let url;
    try {
      url = new URL(raw);
    } catch {
      throw new Error('自定义地址不是有效的 WebSocket URL');
    }
    if (url.protocol !== 'wss:' && url.protocol !== 'ws:') throw new Error('自定义地址必须以 wss:// 或 ws:// 开头');
    if (url.username || url.password) throw new Error('自定义地址不能包含用户名或密码');
    if (!url.searchParams.has('model')) url.searchParams.set('model', model);
    return url.toString();
  }
  if (!WORKSPACE_PATTERN.test(workspaceId)) {
    throw new Error('请先在语音设置中填写百炼业务空间 ID（Workspace ID），或填写自定义 WebSocket 地址');
  }
  const region = REGIONS.includes(settings.region) ? settings.region : REGIONS[0];
  const url = new URL(`wss://${workspaceId}.${region}.maas.aliyuncs.com/api-ws/v1/realtime`);
  url.searchParams.set('model', model);
  return url.toString();
}

/** Wrap raw PCM16 mono little-endian samples in a canonical RIFF/WAVE container. */
export function pcm16ToWav(pcm, sampleRate = SAMPLE_RATE) {
  const input = Buffer.isBuffer(pcm) ? pcm : Buffer.from(pcm ?? []);
  const bytes = input.length - (input.length % 2);
  const header = Buffer.alloc(44);
  const dataSize = bytes;
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(dataSize, 40);
  return Buffer.concat([header, input.subarray(0, bytes)]);
}

function normalizeSettings(input, base = {}) {
  const merged = { ...base, ...(isRecord(input) ? input : {}) };
  const model = stringValue(merged.model, DEFAULT_MODEL) || DEFAULT_MODEL;
  if (!MODEL_PATTERN.test(model)) throw new Error('语音模型 ID 只能包含字母、数字、点、冒号、下划线和连字符');
  const region = REGIONS.includes(merged.region) ? merged.region : REGIONS[0];
  const workspaceId = stringValue(merged.workspaceId);
  if (workspaceId && !WORKSPACE_PATTERN.test(workspaceId)) throw new Error('业务空间 ID 只能包含字母、数字、下划线和连字符');
  const endpoint = stringValue(merged.endpoint);
  if (endpoint) {
    // Validate the URL shape up front; workspace placeholders are allowed.
    const url = new URL(endpoint.replaceAll('{workspaceId}', workspaceId || 'workspace'));
    if (url.protocol !== 'wss:' && url.protocol !== 'ws:') throw new Error('自定义地址必须以 wss:// 或 ws:// 开头');
  }
  const autoSpeak = typeof merged.autoSpeak === 'boolean' ? merged.autoSpeak : true;
  const language = LANGUAGES.includes(merged.language) ? merged.language : 'zh';
  const transcription = TRANSCRIPTION_PROVIDERS.includes(merged.transcription) ? merged.transcription : 'deepseek';
  return { transcription, model, region, workspaceId, endpoint, autoSpeak, language };
}

let wsModuleCache = null;

/** Resolve `ws` from the running DSH installation, so the bundle needs no runtime dependency. */
function loadWsModule() {
  if (wsModuleCache !== null) return wsModuleCache;
  const anchors = [process.env.DSH_INSTALL_DIR, process.cwd(), join(process.env.DSH_HOME || join(homedir(), '.dsh'), 'profiles', process.env.DSH_PROFILE || 'desktop')].filter(Boolean);
  for (const anchor of anchors) {
    try {
      const requireFromAnchor = createRequire(join(anchor, 'package.json'));
      wsModuleCache = requireFromAnchor('ws');
      return wsModuleCache;
    } catch {
      // Try the next anchor or the plugin's own resolution.
    }
  }
  try {
    wsModuleCache = createRequire(import.meta.url)('ws');
    return wsModuleCache;
  } catch {
    throw new Error('当前 DSH 运行环境未提供 ws 模块，无法连接阿里云百炼实时语音服务');
  }
}

function stripMarkdownForSpeech(input) {
  let text = String(input ?? '');
  text = text.replace(/```[\s\S]*?```/g, ' （代码块略） ');
  text = text.replace(/`([^`]+)`/g, '$1');
  text = text.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1');
  text = text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
  text = text.replace(/^\s{0,3}#{1,6}\s+/gm, '');
  text = text.replace(/^\s{0,3}>\s?/gm, '');
  text = text.replace(/^\s*[-*+]\s+/gm, '');
  text = text.replace(/(\*\*|__)(.*?)\1/g, '$2');
  text = text.replace(/(\*|_)([^*_]+)\1/g, '$2');
  text = text.replace(/~~(.*?)~~/g, '$1');
  text = text.replace(/\|/g, '，');
  text = text.replace(/\s+/g, ' ').trim();
  if (text.length > 1500) {
    const cut = text.slice(0, 1500);
    const end = Math.max(cut.lastIndexOf('。'), cut.lastIndexOf('！'), cut.lastIndexOf('？'), cut.lastIndexOf('.'), cut.lastIndexOf('!'), cut.lastIndexOf('?'));
    text = end > 600 ? cut.slice(0, end + 1) : `${cut}…`;
  }
  return text;
}

function splitForSpeech(text, target = 240) {
  if (text.length <= target) return text ? [text] : [];
  const chunks = [];
  let rest = text;
  while (rest.length > target) {
    const window = rest.slice(0, target + 1);
    let cut = -1;
    for (let index = window.length - 1; index >= Math.floor(target * 0.5); index -= 1) {
      if ('。！？；!?;\n，,'.includes(window[index])) {
        cut = index + 1;
        break;
      }
    }
    if (cut < 0) cut = rest.lastIndexOf(' ', target);
    if (cut < Math.floor(target * 0.5)) cut = target;
    chunks.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) chunks.push(rest);
  return chunks.filter(Boolean);
}

/**
 * One upstream Qwen-Omni-Realtime session used as the speech front end. Audio is
 * transcribed by the session's built-in realtime ASR while DSH remains the only
 * reasoning Agent and whiteboard tool owner.
 */
export class OmniTranscriptionSession {
  constructor({ WebSocketClass, url, apiKey, onPartial }) {
    this.WebSocketClass = WebSocketClass;
    this.url = url;
    this.apiKey = apiKey;
    this.onPartial = onPartial;
    this.socket = null;
    this.ready = false;
    this.closing = false;
    this.created = false;
    this.updateSent = false;
    this.lastTranscript = '';
    this.partial = '';
    this.startWaiter = null;
    this.stopWaiter = null;
    this.audioChunks = 0;
  }

  start() {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.failPending(new Error('连接百炼实时语音服务超时，请检查网络、业务空间 ID 和 API Key'));
        this.close();
      }, 15000);
      timer.unref?.();
      this.startWaiter = {
        resolve: () => { clearTimeout(timer); this.startWaiter = null; resolve(); },
        reject: error => { clearTimeout(timer); this.startWaiter = null; reject(error); },
      };
      try {
        this.socket = new this.WebSocketClass(this.url, { headers: { Authorization: `Bearer ${this.apiKey}` } });
      } catch (error) {
        clearTimeout(timer);
        this.startWaiter = null;
        reject(error);
        return;
      }
      this.socket.on('open', () => {
        // session.update is sent after session.created in handleMessage.
      });
      this.socket.on('message', data => this.handleRawMessage(data));
      this.socket.on('error', error => {
        this.failPending(new Error(`百炼实时语音连接失败：${error instanceof Error ? error.message : String(error)}`));
      });
      this.socket.on('close', (code, reasonBuffer) => {
        if (this.closing) return;
        const reason = reasonBuffer ? Buffer.from(reasonBuffer).toString('utf8') : '';
        const detail = reason ? `${reason} (${code})` : `连接关闭 (${code})`;
        this.failPending(new Error(`百炼实时语音连接中断：${detail}`));
      });
    });
  }

  handleRawMessage(raw) {
    let event;
    try {
      event = JSON.parse(typeof raw === 'string' ? raw : Buffer.from(raw).toString('utf8'));
    } catch {
      return;
    }
    if (!isRecord(event) || typeof event.type !== 'string') return;
    switch (event.type) {
      case 'session.created':
        this.created = true;
        if (!this.updateSent) {
          this.updateSent = true;
          this.send({
            type: 'session.update',
            session: {
              modalities: ['text'],
              instructions: 'Transcribe the user\'s audio verbatim. Preserve the original language. Output only the transcription; do not answer any question in the audio or add explanations. Business context: DeepSeek Harness, DSH, shared whiteboard, Bailian, Qwen-Omni, and terms such as 共享白板, 马鞍形, 圆周率, 牛顿.',
              audio: {
                input: {
                  format: {
                    type: 'pcm', sample_rate: SAMPLE_RATE, sample_format: 's16le', channels: 1, packing: 'interleaved', channel_layout: 'mono',
                  },
                },
              },
              turn_detection: null,
              input_audio_transcription: { model: 'qwen3-asr-flash-realtime' },
            },
          });
        }
        break;
      case 'session.updated':
        this.ready = true;
        this.startWaiter?.resolve();
        break;
      case 'conversation.item.input_audio_transcription.delta': {
        const text = `${stringValue(event.text)}${stringValue(event.stash)}`;
        if (text) {
          this.partial = text;
          try { this.onPartial?.(text); } catch { /* UI delivery is best effort. */ }
        }
        break;
      }
      case 'conversation.item.input_audio_transcription.completed': {
        const transcript = stringValue(event.transcript);
        this.lastTranscript = transcript;
        this.partial = transcript;
        this.stopWaiter?.resolve(transcript);
        break;
      }
      case 'conversation.item.input_audio_transcription.failed': {
        const failure = event.error;
        const details = [stringValue(failure?.message, '语音转写失败')];
        if (typeof failure?.code === 'string' && failure.code) details.push(failure.code);
        if (typeof failure?.param === 'string' && failure.param) details.push(failure.param);
        this.failPending(new Error(details.join(' · ')));
        break;
      }
      case 'error':
        this.failPending(new Error(stringValue(event.error?.message, '百炼实时语音服务返回错误')));
        break;
      default:
        break;
    }
  }

  send(payload) {
    if (!this.socket || this.socket.readyState !== 1) throw new Error('百炼实时语音连接尚未就绪');
    this.socket.send(JSON.stringify(payload));
  }

  append(base64) {
    if (!this.ready) throw new Error('百炼实时语音会话尚未就绪');
    if (typeof base64 !== 'string' || base64.length === 0) throw new Error('音频数据为空');
    if (base64.length > 2_000_000) throw new Error('单个音频分片过大');
    this.send({ type: 'input_audio_buffer.append', audio: base64 });
    this.audioChunks += 1;
  }

  stop() {
    if (!this.ready) return Promise.reject(new Error('语音会话尚未开始录音'));
    if (this.audioChunks === 0) return Promise.reject(new Error('没有收到音频，请重新录音'));
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.stopWaiter = null;
        reject(new Error('语音转写超时，请重试'));
      }, 30000);
      timer.unref?.();
      this.stopWaiter = {
        resolve: transcript => { clearTimeout(timer); this.stopWaiter = null; resolve(transcript); },
        reject: error => { clearTimeout(timer); this.stopWaiter = null; reject(error); },
      };
      try {
        this.send({ type: 'input_audio_buffer.commit' });
      } catch (error) {
        clearTimeout(timer);
        this.stopWaiter = null;
        reject(error);
      }
    });
  }

  failPending(error) {
    this.startWaiter?.reject(error);
    this.stopWaiter?.reject(error);
  }

  close() {
    if (this.closing) return;
    this.closing = true;
    const socket = this.socket;
    this.socket = null;
    this.ready = false;
    this.failPending(new Error('语音会话已取消'));
    try { socket?.close(); } catch { /* Socket was already closed. */ }
  }
}

function errorPayload(error, code = 'voice/error') {
  return { type: 'error', code: typeof error?.code === 'string' ? error.code : code, message: error instanceof Error ? error.message : String(error) };
}

/**
 * Voice controller: stores non-secret settings, resolves the API key from DSH
 * credentials, bridges browser WebSockets to Bailian, and reads finalized DSH
 * replies aloud through the Host's configured TTS provider (or browser fallback).
 */
export function createVoiceController({ ctx, config = {}, dataDir, logger = console, WebSocketClass: injectedWebSocketClass, createServer } = {}) {
  const directory = dataDir ?? resolveDataDir();
  const settingsPath = join(directory, 'voice.json');
  const clients = new Map();
  const pendingReplies = new Map();
  const speaking = new Map();
  let settingsCache = null;
  let loading = null;
  let server = null;
  let upgradeHandler = null;
  let disposed = false;
  const cleanups = [];

  const defaults = () => normalizeSettings({
    transcription: config.voiceTranscription ?? config.transcription ?? 'deepseek',
    model: config.voiceModel ?? config.model ?? DEFAULT_MODEL,
    region: config.voiceRegion ?? config.region ?? REGIONS[0],
    workspaceId: config.voiceWorkspaceId ?? config.workspaceId ?? '',
    endpoint: config.voiceEndpoint ?? config.endpoint ?? '',
    autoSpeak: config.voiceAutoSpeak ?? config.autoSpeak ?? true,
    language: config.voiceLanguage ?? config.language ?? 'zh',
  });

  async function loadSettings() {
    if (settingsCache) return settingsCache;
    if (loading) return await loading;
    loading = (async () => {
      let base = defaults();
      try {
        const raw = JSON.parse(await readFile(settingsPath, 'utf8'));
        base = normalizeSettings(raw, base);
      } catch (error) {
        if (error?.code !== 'ENOENT') logger.warn?.(`whiteboard voice: could not read settings: ${error instanceof Error ? error.message : String(error)}`);
      }
      settingsCache = base;
      return base;
    })();
    try { return await loading; } finally { loading = null; }
  }

  async function saveSettings(next) {
    await mkdir(directory, { recursive: true, mode: 0o700 });
    const target = settingsPath;
    const temporary = `${target}.${process.pid}.${randomUUID().slice(0, 8)}.tmp`;
    await writeFile(temporary, `${JSON.stringify(next, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 });
    await rename(temporary, target);
    settingsCache = next;
  }

  async function keyState() {
    const credentials = ctx?.get?.('credentials');
    if (credentials?.readRecord) {
      try {
        const record = await credentials.readRecord(RECORD_KEY);
        if (record?.kind === 'grant' && isRecord(record.payload) && typeof record.payload.apiKey === 'string' && record.payload.apiKey.trim()) {
          return { hasStoredKey: true, apiKey: record.payload.apiKey.trim(), source: 'stored' };
        }
      } catch (error) {
        logger.warn?.(`whiteboard voice: could not read credential record: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    const ambient = typeof process.env.DASHSCOPE_API_KEY === 'string' ? process.env.DASHSCOPE_API_KEY.trim() : '';
    if (ambient) return { hasStoredKey: false, apiKey: ambient, source: 'env' };
    return { hasStoredKey: false, apiKey: '', source: 'none' };
  }

  function ttsState() {
    const tts = ctx?.get?.('textToSpeech');
    if (!tts) return { ttsReady: false, tts: undefined, provider: undefined };
    try {
      const snapshot = tts.snapshot();
      const provider = snapshot?.providers?.find(item => item.id === snapshot.selected);
      return { ttsReady: provider?.availability?.phase === 'ready', tts, provider };
    } catch {
      return { ttsReady: false, tts, provider: undefined };
    }
  }

  function sttState() {
    const stt = ctx?.get?.('speechToText');
    if (!stt) return { ready: false, stt: undefined, provider: undefined, message: 'DSH 未提供内置语音识别服务（speechToText）' };
    try {
      const snapshot = stt.snapshot();
      const provider = snapshot?.providers?.find(item => item.id === DEEPSEEK_STT_PROVIDER);
      if (!provider) return { ready: false, stt, provider: undefined, message: '未找到 DeepSeek 语音识别提供方（deepseek-asr）' };
      const phase = provider.preparation?.phase;
      if (phase === 'unavailable') {
        return { ready: false, stt, provider, message: 'DeepSeek 语音识别需要先登录 DeepSeek 或配置 DEEPSEEK_API_KEY' };
      }
      if (phase === 'failed') {
        return { ready: false, stt, provider, message: provider.preparation?.message || 'DeepSeek 语音识别初始化失败' };
      }
      return { ready: true, stt, provider };
    } catch (error) {
      return { ready: false, stt, provider: undefined, message: error instanceof Error ? error.message : String(error) };
    }
  }

  async function publicConfig(settings) {
    const resolvedSettings = settings ?? await loadSettings();
    const keys = await keyState();
    const tts = ttsState();
    const stt = sttState();
    let endpointPreview = '';
    try { endpointPreview = buildRealtimeUrl(resolvedSettings); } catch { /* Not configured yet. */ }
    return {
      ...resolvedSettings,
      deepseekSttReady: stt.ready,
      deepseekSttMessage: stt.message ?? '',
      hasApiKey: keys.source !== 'none',
      apiKeySource: keys.source,
      hasStoredKey: keys.hasStoredKey,
      ttsReady: tts.ttsReady,
      endpointPreview,
    };
  }

  async function setConfig(patch) {
    const current = await loadSettings();
    const next = normalizeSettings(patch, current);
    await saveSettings(next);
    return await publicConfig(next);
  }

  async function setApiKey(value) {
    if (typeof value !== 'string') throw new Error('API Key 必须是字符串');
    const key = value.trim();
    if (!key) throw new Error('API Key 不能为空');
    if (/[\r\n]/.test(key) || key.length > 512) throw new Error('API Key 格式无效');
    const credentials = ctx?.get?.('credentials');
    if (!credentials?.modifyRecord) throw new Error('当前 DSH 配置没有可用的凭据服务，请设置 DASHSCOPE_API_KEY 环境变量');
    await credentials.modifyRecord(RECORD_KEY, async () => ({ kind: 'grant', payload: { apiKey: key } }));
    return await publicConfig();
  }

  async function clearApiKey() {
    const credentials = ctx?.get?.('credentials');
    if (credentials?.deleteRecord) await credentials.deleteRecord(RECORD_KEY);
    return await publicConfig();
  }

  function send(conn, payload) {
    try {
      if (conn.ws.readyState === 1) conn.ws.send(JSON.stringify(payload));
    } catch {
      // The browser connection went away; close cleanup handles the rest.
    }
  }

  function broadcast(sessionId, payload) {
    for (const conn of clients.get(sessionId) ?? []) send(conn, payload);
  }

  function registerClient(conn, sessionId, autoSpeak) {
    if (conn.sessionId && conn.sessionId !== sessionId) {
      const previous = clients.get(conn.sessionId);
      previous?.delete(conn);
      if (previous?.size === 0) clients.delete(conn.sessionId);
    }
    conn.sessionId = sessionId;
    conn.autoSpeak = autoSpeak === true;
    let set = clients.get(sessionId);
    if (!set) {
      set = new Set();
      clients.set(sessionId, set);
    }
    set.add(conn);
  }

  function removeClient(conn) {
    if (conn.sessionId) {
      const set = clients.get(conn.sessionId);
      set?.delete(conn);
      if (set?.size === 0) clients.delete(conn.sessionId);
    }
    conn.sessionId = null;
  }

  function closeUpstream(conn) {
    const upstream = conn.upstream;
    conn.upstream = null;
    conn.token += 1;
    try { upstream?.close(); } catch { /* Already closed. */ }
  }

  function closeNative(conn) {
    const controller = conn.nativeAbort;
    conn.nativeAbort = null;
    conn.native = null;
    conn.token += 1;
    try { controller?.abort(); } catch { /* Already aborted. */ }
  }

  async function handleClientMessage(conn, raw) {
    let message;
    try {
      message = JSON.parse(typeof raw === 'string' ? raw : Buffer.from(raw).toString('utf8'));
    } catch {
      send(conn, errorPayload(new Error('语音消息格式无效'), 'voice/bad-message'));
      return;
    }
    if (!isRecord(message) || typeof message.type !== 'string') return;
    switch (message.type) {
      case 'hello': {
        if (typeof message.sessionId !== 'string' || message.sessionId.length === 0) {
          send(conn, errorPayload(new Error('语音连接缺少会话 ID'), 'voice/no-session'));
          return;
        }
        registerClient(conn, message.sessionId, message.autoSpeak);
        send(conn, { type: 'hello_ack', ttsReady: ttsState().ttsReady });
        break;
      }
      case 'preference': {
        if (typeof message.autoSpeak === 'boolean') conn.autoSpeak = message.autoSpeak;
        break;
      }
      case 'open': {
        if (!conn.sessionId) {
          send(conn, errorPayload(new Error('语音连接尚未绑定会话'), 'voice/no-session'));
          return;
        }
        closeUpstream(conn);
        closeNative(conn);
        const token = conn.token;
        try {
          const settings = await loadSettings();
          if (settings.transcription !== 'bailian') {
            const stt = sttState();
            if (!stt.ready || !stt.stt) throw new Error(stt.message || 'DeepSeek 语音识别当前不可用');
            conn.native = { chunks: [], bytes: 0, token };
            if (conn.ws.readyState === 1) {
              send(conn, { type: 'ready', model: DEEPSEEK_STT_PROVIDER, sampleRate: SAMPLE_RATE, provider: 'deepseek' });
            }
            break;
          }
          const keys = await keyState();
          if (!keys.apiKey) throw new Error('尚未配置百炼 API Key。请点语音面板的设置按钮填写，或设置 DASHSCOPE_API_KEY 环境变量。');
          const url = buildRealtimeUrl(settings);
          const wsModule = injectedWebSocketClass ? null : loadWsModule();
          const SocketClass = injectedWebSocketClass ?? wsModule.WebSocket ?? wsModule;
          const upstream = new OmniTranscriptionSession({
            WebSocketClass: SocketClass,
            url,
            apiKey: keys.apiKey,
            onPartial: text => { if (conn.token === token) send(conn, { type: 'partial', text }); },
          });
          conn.upstream = upstream;
          await upstream.start();
          if (conn.token !== token || conn.ws.readyState !== 1) {
            upstream.close();
            return;
          }
          send(conn, { type: 'ready', model: settings.model, sampleRate: SAMPLE_RATE });
        } catch (error) {
          if (conn.token === token) {
            send(conn, errorPayload(error, 'voice/open-failed'));
            closeUpstream(conn);
            closeNative(conn);
          }
        }
        break;
      }
      case 'audio': {
        if (conn.native) {
          if (typeof message.audio !== 'string' || message.audio.length === 0) {
            send(conn, errorPayload(new Error('音频数据为空'), 'voice/empty-audio'));
            return;
          }
          let chunk;
          try {
            chunk = Buffer.from(message.audio, 'base64');
          } catch {
            send(conn, errorPayload(new Error('音频数据格式无效'), 'voice/bad-audio'));
            return;
          }
          if (conn.native.bytes + chunk.length > MAX_NATIVE_PCM_BYTES) {
            send(conn, errorPayload(new Error('录音过长，请控制在 30 秒以内'), 'voice/too-long'));
            closeNative(conn);
            return;
          }
          conn.native.chunks.push(chunk);
          conn.native.bytes += chunk.length;
          return;
        }
        const upstream = conn.upstream;
        if (!upstream) {
          send(conn, errorPayload(new Error('语音会话尚未就绪'), 'voice/not-ready'));
          return;
        }
        try {
          upstream.append(message.audio);
        } catch (error) {
          send(conn, errorPayload(error, 'voice/audio-failed'));
        }
        break;
      }
      case 'stop': {
        if (conn.native) {
          const session = conn.native;
          conn.native = null;
          conn.token += 1;
          const token = conn.token;
          if (session.bytes < 2) {
            send(conn, errorPayload(new Error('没有录到有效语音'), 'voice/empty-audio'));
            return;
          }
          const stt = sttState();
          if (!stt.ready || !stt.stt) {
            send(conn, errorPayload(new Error(stt.message || 'DeepSeek 语音识别当前不可用'), 'voice/transcribe-failed'));
            return;
          }
          const controller = new AbortController();
          conn.nativeAbort = controller;
          try {
            const wav = pcm16ToWav(Buffer.concat(session.chunks), SAMPLE_RATE);
            const spec = stt.stt.resolve({
              audio: new Uint8Array(wav.buffer, wav.byteOffset, wav.byteLength),
              providerId: DEEPSEEK_STT_PROVIDER,
              language: 'auto',
            });
            const transcript = await stt.stt.transcribe(spec, controller.signal);
            if (conn.token !== token) return;
            send(conn, { type: 'transcript', text: typeof transcript?.text === 'string' ? transcript.text : '' });
          } catch (error) {
            if (conn.token === token) send(conn, errorPayload(error, 'voice/transcribe-failed'));
          } finally {
            if (conn.nativeAbort === controller) conn.nativeAbort = null;
          }
          return;
        }
        const upstream = conn.upstream;
        const token = conn.token;
        if (!upstream) {
          send(conn, errorPayload(new Error('语音会话尚未就绪'), 'voice/not-ready'));
          return;
        }
        try {
          const text = await upstream.stop();
          if (conn.token !== token) return;
          send(conn, { type: 'transcript', text });
          closeUpstream(conn);
        } catch (error) {
          if (conn.token === token) {
            send(conn, errorPayload(error, 'voice/transcribe-failed'));
            closeUpstream(conn);
          }
        }
        break;
      }
      case 'cancel': {
        closeUpstream(conn);
        closeNative(conn);
        break;
      }
      case 'interrupt': {
        const controller = conn.sessionId ? speaking.get(conn.sessionId) : undefined;
        controller?.abort();
        if (conn.sessionId) broadcast(conn.sessionId, { type: 'speak_stop' });
        break;
      }
      default:
        break;
    }
  }

  function onConnection(ws) {
    const conn = { ws, sessionId: null, autoSpeak: false, upstream: null, native: null, nativeAbort: null, token: 0 };
    ws.on('message', data => {
      handleClientMessage(conn, data).catch(error => send(conn, errorPayload(error)));
    });
    ws.on('close', () => {
      closeUpstream(conn);
      closeNative(conn);
      removeClient(conn);
    });
    ws.on('error', () => {
      closeUpstream(conn);
      closeNative(conn);
      removeClient(conn);
    });
  }

  function handleUpgrade(req, socket, head, peer) {
    if (disposed) {
      socket.destroy();
      return;
    }
    if (peer?.principal?.kind !== 'owner') {
      socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
      socket.destroy();
      return;
    }
    if (!server) {
      const wsModule = injectedWebSocketClass ? null : loadWsModule();
      const ServerClass = createServer ?? wsModule?.WebSocketServer ?? wsModule?.Server;
      if (!ServerClass) throw new Error('当前 DSH 环境不支持语音 WebSocket 服务');
      server = new ServerClass({ noServer: true, maxPayload: 2 * 1024 * 1024 });
      server.on('connection', onConnection);
      server.on('error', error => logger.warn?.(`whiteboard voice: server error: ${error instanceof Error ? error.message : String(error)}`));
    }
    server.handleUpgrade(req, socket, head, ws => server.emit('connection', ws, req));
  }

  async function speakForSession(sessionId, rawText) {
    const text = stripMarkdownForSpeech(rawText);
    const listeners = [...(clients.get(sessionId) ?? [])].filter(conn => conn.ws.readyState === 1);
    if (!text || listeners.length === 0) return;
    // Reply text is always delivered so the whiteboard voice console can keep
    // the last exchange visible even when spoken playback is turned off.
    for (const conn of listeners) send(conn, { type: 'reply', text });
    const targets = listeners.filter(conn => conn.autoSpeak);
    if (targets.length === 0) return;
    const previous = speaking.get(sessionId);
    previous?.abort();
    const controller = new AbortController();
    speaking.set(sessionId, controller);
    const activeTargets = () => targets.filter(conn => clients.get(sessionId)?.has(conn) && conn.autoSpeak && conn.ws.readyState === 1);
    const stopIfCurrent = () => { if (speaking.get(sessionId) === controller) speaking.delete(sessionId); };
    try {
      const state = ttsState();
      if (!state.tts || !state.provider) {
        for (const conn of activeTargets()) send(conn, { type: 'speak_fallback', text });
        return;
      }
      const sampleRate = state.provider?.audio?.sampleRate ?? 24000;
      const maxCharacters = Math.max(40, Math.min(state.provider?.maxCharacters ?? 240, 260));
      const chunks = splitForSpeech(text, maxCharacters);
      let started = false;
      try {
        for (const chunk of chunks) {
          if (controller.signal.aborted) break;
          const spec = state.tts.resolve({ text: chunk });
          if (!started) {
            started = true;
            for (const conn of activeTargets()) send(conn, { type: 'speak_start', text, sampleRate });
          }
          for await (const frame of state.tts.synthesize(spec, controller.signal)) {
            if (controller.signal.aborted) break;
            const pcm = Buffer.from(frame.buffer, frame.byteOffset, frame.byteLength).toString('base64');
            for (const conn of activeTargets()) send(conn, { type: 'speak_audio', pcm, sampleRate });
          }
        }
        if (!controller.signal.aborted) {
          for (const conn of activeTargets()) send(conn, { type: 'speak_end' });
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        logger.warn?.(`whiteboard voice: Host TTS failed, falling back to browser speech: ${error instanceof Error ? error.message : String(error)}`);
        for (const conn of activeTargets()) send(conn, { type: 'speak_fallback', text });
      }
    } finally {
      stopIfCurrent();
    }
  }

  const onSessionEvent = (session, event) => {
    const sessionId = session?.id;
    if (!sessionId || !clients.has(sessionId)) return;
    if (event?.type === 'turn/start') {
      pendingReplies.delete(sessionId);
      return;
    }
    if (event?.type === 'assistant/message') {
      const content = event.data?.message?.content;
      const text = Array.isArray(content)
        ? content.filter(block => block?.type === 'text' && typeof block.text === 'string').map(block => block.text).join('\n').trim()
        : '';
      if (text) pendingReplies.set(sessionId, text);
      return;
    }
    if (event?.type === 'turn/end') {
      const text = pendingReplies.get(sessionId);
      pendingReplies.delete(sessionId);
      if (text) speakForSession(sessionId, text).catch(error => logger.warn?.(`whiteboard voice: speak failed: ${error instanceof Error ? error.message : String(error)}`));
    }
  };
  if (ctx?.on) {
    const off = ctx.on('session/event', onSessionEvent);
    if (typeof off === 'function') cleanups.push(off);
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const controller of speaking.values()) controller.abort();
    speaking.clear();
    pendingReplies.clear();
    for (const conn of [...clients.values()].flatMap(set => [...set])) {
      closeUpstream(conn);
      removeClient(conn);
      try { conn.ws.close(); } catch { /* Already closed. */ }
    }
    clients.clear();
    for (const cleanup of cleanups.splice(0)) {
      try { cleanup(); } catch { /* Disposer already ran. */ }
    }
    try { server?.close(); } catch { /* Server was never started. */ }
    server = null;
  }

  return {
    handleUpgrade,
    getPublicConfig: publicConfig,
    setConfig,
    setApiKey,
    clearApiKey,
    dispose,
    _speakForSession: speakForSession,
    _stripMarkdownForSpeech: stripMarkdownForSpeech,
    _splitForSpeech: splitForSpeech,
  };
}

export const VOICE_DEFAULTS = Object.freeze({
  model: DEFAULT_MODEL,
  region: REGIONS[0],
  workspaceId: '',
  endpoint: '',
  autoSpeak: true,
  language: 'zh',
});
