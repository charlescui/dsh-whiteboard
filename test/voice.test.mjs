import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { EventEmitter } from 'node:events';
import { OmniTranscriptionSession, buildRealtimeUrl, createVoiceController, pcm16ToWav } from '../lib/voice.js';

test('PCM16 samples are wrapped in a canonical 16 kHz mono WAV container', () => {
  const wav = pcm16ToWav(Buffer.from([0, 0, 1, 0, 2, 0]), 16000);
  assert.equal(wav.subarray(0, 4).toString('ascii'), 'RIFF');
  assert.equal(wav.subarray(8, 12).toString('ascii'), 'WAVE');
  assert.equal(wav.readUInt32LE(4), 36 + 6);
  assert.equal(wav.readUInt16LE(20), 1);
  assert.equal(wav.readUInt16LE(22), 1);
  assert.equal(wav.readUInt32LE(24), 16000);
  assert.equal(wav.readUInt32LE(28), 32000);
  assert.equal(wav.readUInt16LE(34), 16);
  assert.equal(wav.readUInt32LE(40), 6);
  assert.equal(wav.length, 50);
});

test('buildRealtimeUrl targets the workspace-scoped Qwen Omni endpoint', () => {
  const url = buildRealtimeUrl({ model: 'qwen3.8-omni-flash-realtime', region: 'cn-beijing', workspaceId: 'ws_demo', endpoint: '' });
  assert.equal(url, 'wss://ws_demo.cn-beijing.maas.aliyuncs.com/api-ws/v1/realtime?model=qwen3.8-omni-flash-realtime');
  const custom = buildRealtimeUrl({ model: 'qwen3.8-omni-flash-realtime', workspaceId: 'ws_demo', endpoint: 'wss://example.test/realtime' });
  assert.equal(custom, 'wss://example.test/realtime?model=qwen3.8-omni-flash-realtime');
  assert.throws(() => buildRealtimeUrl({ model: 'qwen3.8-omni-flash-realtime', workspaceId: '', endpoint: '' }), /业务空间 ID/);
  assert.throws(() => buildRealtimeUrl({ model: 'qwen3.8-omni-flash-realtime', workspaceId: 'ws', endpoint: 'https://example.test/realtime' }), /wss/);
});

test('voice controller stores non-secret settings and reports key state', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-whiteboard-voice-'));
  const previous = process.env.DASHSCOPE_API_KEY;
  delete process.env.DASHSCOPE_API_KEY;
  try {
    const controller = createVoiceController({
      ctx: {},
      config: {},
      dataDir: directory,
      logger: { warn() {} },
    });
    const initial = await controller.getPublicConfig();
    assert.equal(initial.model, 'qwen3.8-omni-flash-realtime');
    assert.equal(initial.transcription, 'deepseek');
    assert.equal(initial.deepseekSttReady, false);
    assert.equal(initial.hasApiKey, false);
    assert.equal(initial.endpointPreview, '');

    const saved = await controller.setConfig({
      workspaceId: 'workspace_123',
      autoSpeak: false,
      model: 'qwen3.8-omni-flash-realtime',
    });
    assert.equal(saved.workspaceId, 'workspace_123');
    assert.equal(saved.autoSpeak, false);
    assert.match(saved.endpointPreview, /^wss:\/\/workspace_123\.cn-beijing\.maas\.aliyuncs\.com\/api-ws\/v1\/realtime\?model=/);
    await assert.rejects(() => controller.setConfig({ model: 'bad model with spaces' }), /模型 ID/);
    await assert.rejects(() => controller.setApiKey(''), /不能为空/);
    assert.equal(controller._stripMarkdownForSpeech('## 标题\n**重点** [链接](https://example.com)'), '标题 重点 链接');
    assert.deepEqual(controller._splitForSpeech('第一句话。第二句话。', 6), ['第一句话。', '第二句话。']);
    controller.dispose();
  } finally {
    if (previous === undefined) delete process.env.DASHSCOPE_API_KEY;
    else process.env.DASHSCOPE_API_KEY = previous;
    await rm(directory, { recursive: true, force: true });
  }
});

test('voice defaults to DSH built-in DeepSeek speech recognition without a third-party key', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-whiteboard-voice-deepseek-'));
  const previousKey = process.env.DASHSCOPE_API_KEY;
  delete process.env.DASHSCOPE_API_KEY;
  try {
    const stt = {
      snapshot: () => ({
        selected: 'deepseek-asr',
        providers: [{ id: 'deepseek-asr', name: 'DeepSeek ASR', location: 'cloud', preparation: { phase: 'ready' }, languages: ['auto'] }],
      }),
    };
    const controller = createVoiceController({
      ctx: { get: key => (key === 'speechToText' ? stt : undefined) },
      config: {},
      dataDir: directory,
      logger: { warn() {} },
    });
    const config = await controller.getPublicConfig();
    assert.equal(config.transcription, 'deepseek');
    assert.equal(config.deepseekSttReady, true);
    assert.equal(config.hasApiKey, false);
    const switched = await controller.setConfig({ transcription: 'bailian' });
    assert.equal(switched.transcription, 'bailian');
    controller.dispose();
  } finally {
    if (previousKey !== undefined) process.env.DASHSCOPE_API_KEY = previousKey;
    await rm(directory, { recursive: true, force: true });
  }
});

test('Omni realtime session configures input transcription and resolves transcripts', async () => {
  const upstream = new EventEmitter();
  upstream.sent = [];
  upstream.closed = false;
  upstream.readyState = 1;
  upstream.send = payload => upstream.sent.push(JSON.parse(payload));
  upstream.close = () => {
    upstream.closed = true;
    upstream.readyState = 3;
  };
  const partials = [];
  class FakeSocket extends EventEmitter {
    constructor(url, options) {
      super();
      upstream.url = url;
      upstream.options = options;
      upstream.connect = this;
      queueMicrotask(() => this.emit('message', JSON.stringify({ type: 'session.created', session: {} })));
    }
    send(payload) { upstream.send(payload); }
    close() { upstream.close(); }
    get readyState() { return upstream.readyState; }
  }
  const session = new OmniTranscriptionSession({
    WebSocketClass: FakeSocket,
    url: 'wss://example.test/realtime?model=qwen3.8-omni-flash-realtime',
    apiKey: 'test-key',
    onPartial: text => partials.push(text),
  });
  const started = session.start();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(upstream.options.headers.Authorization, 'Bearer test-key');
  assert.equal(upstream.sent[0].type, 'session.update');
  assert.deepEqual(upstream.sent[0].session.modalities, ['text']);
  assert.equal(upstream.sent[0].session.turn_detection, null);
  assert.equal(upstream.sent[0].session.input_audio_transcription.model, 'qwen3-asr-flash-realtime');
  assert.equal(upstream.sent[0].session.audio.input.format.sample_rate, 16000);
  assert.match(upstream.sent[0].session.instructions, /Transcribe the user's audio verbatim/);
  upstream.connect.emit('message', JSON.stringify({ type: 'session.updated', session: {} }));
  await started;
  assert.equal(session.ready, true);
  session.append('AAECAw==');
  assert.equal(upstream.sent[1].type, 'input_audio_buffer.append');
  const stopped = session.stop();
  assert.equal(upstream.sent[2].type, 'input_audio_buffer.commit');
  upstream.connect.emit('message', JSON.stringify({
    type: 'conversation.item.input_audio_transcription.delta', text: '你好', stash: '世界',
  }));
  upstream.connect.emit('message', JSON.stringify({
    type: 'conversation.item.input_audio_transcription.completed', transcript: '你好世界',
  }));
  assert.equal(await stopped, '你好世界');
  assert.deepEqual(partials, ['你好世界']);
  session.close();
  assert.equal(upstream.closed, true);
});

test('Omni realtime session reports upstream errors while starting', async () => {
  class FailingSocket extends EventEmitter {
    send() {}
    close() {}
    get readyState() { return 1; }
  }
  const session = new OmniTranscriptionSession({
    WebSocketClass: FailingSocket,
    url: 'wss://example.test/realtime',
    apiKey: 'test-key',
  });
  const started = session.start();
  session.handleRawMessage(JSON.stringify({ type: 'error', error: { message: 'invalid api key' } }));
  await assert.rejects(() => started, /invalid api key/);
  session.close();
});

test('input transcription failure events keep code and parameter details', async () => {
  class FakeSocket extends EventEmitter {
    send() {}
    close() {}
    get readyState() { return 1; }
  }
  const session = new OmniTranscriptionSession({
    WebSocketClass: FakeSocket,
    url: 'wss://example.test/realtime',
    apiKey: 'test-key',
  });
  const started = session.start();
  session.handleRawMessage(JSON.stringify({ type: 'session.created' }));
  session.handleRawMessage(JSON.stringify({ type: 'session.updated' }));
  await started;
  session.append('AAECAw==');
  const stopped = session.stop();
  session.handleRawMessage(JSON.stringify({
    type: 'conversation.item.input_audio_transcription.failed',
    error: { message: 'audio was rejected', code: 'invalid_audio', param: 'audio' },
  }));
  await assert.rejects(() => stopped, /audio was rejected · invalid_audio · audio/);
  session.close();
});
