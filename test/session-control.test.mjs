import assert from 'node:assert/strict';
import test from 'node:test';
import { createSessionPromptSender } from '../client/src/session-control.js';

function fakeRuntime({ promptResult = { ok: true, value: { accepted: true } }, throwPrompt = null } = {}) {
  const calls = { begin: [], prompt: [], abandon: 0 };
  const session = {
    beginSubmission(input) {
      calls.begin.push(input);
      return {
        requestId: 'req-1',
        abandon() { calls.abandon += 1; },
      };
    },
    async prompt(content, mode, signal, requestId) {
      calls.prompt.push({ content, mode, requestId, hasSignal: signal !== undefined });
      if (throwPrompt) throw throwPrompt;
      return promptResult;
    },
  };
  const sessions = { binding: id => (id === 'session-1' ? { session } : undefined) };
  return { calls, sessions };
}

test('session sender uses steer while a turn is running and links the submission echo', async () => {
  const { calls, sessions } = fakeRuntime();
  const send = createSessionPromptSender(sessions, 'session-1');
  const result = await send('  老师，为什么不是半圆？  ', 'steer');
  assert.deepEqual(result, { ok: true, mode: 'steer' });
  assert.deepEqual(calls.begin, [{ mode: 'steer', text: '老师，为什么不是半圆？', attachments: [] }]);
  assert.deepEqual(calls.prompt, [{
    content: [{ type: 'text', text: '老师，为什么不是半圆？' }],
    mode: 'steer',
    requestId: 'req-1',
    hasSignal: false,
  }]);
  assert.equal(calls.abandon, 0);

  const queued = await send('继续', 'queue');
  assert.deepEqual(queued, { ok: true, mode: 'queue' });
  assert.equal(calls.begin[1].mode, 'queue');
  assert.equal(calls.prompt[1].mode, 'queue');
});

test('session sender retires the echo on rejection or exception and never sends blanks', async () => {
  const rejected = fakeRuntime({ promptResult: { ok: false, error: { code: 'session/busy', message: '当前无法接收插话' } } });
  const sendRejected = createSessionPromptSender(rejected.sessions, 'session-1');
  assert.deepEqual(await sendRejected('插话内容', 'steer'), { ok: false, error: '当前无法接收插话' });
  assert.equal(rejected.calls.abandon, 1);

  const thrown = fakeRuntime({ throwPrompt: new Error('network down') });
  const sendThrown = createSessionPromptSender(thrown.sessions, 'session-1');
  assert.deepEqual(await sendThrown('插话内容', 'steer'), { ok: false, error: 'network down' });
  assert.equal(thrown.calls.abandon, 1);

  const missing = fakeRuntime();
  const sendMissing = createSessionPromptSender(missing.sessions, 'unknown');
  const result = await sendMissing('你好', 'queue');
  assert.equal(result.ok, false);
  assert.match(result.error, /准备中/);
  assert.equal(missing.calls.begin.length, 0);

  const blank = await createSessionPromptSender(missing.sessions, 'session-1')('   ', 'steer');
  assert.equal(blank.ok, false);
  assert.match(blank.error, /空白/);
});

test('steering a board generation cancels before admission, sends one native image, and preserves text', async () => {
  const { calls, sessions } = fakeRuntime();
  const session = sessions.binding('session-1').session;
  let cancels = 0;
  session.cancel = async () => {
    cancels++;
    assert.equal(calls.prompt.length, 0);
    return { ok: true };
  };
  const image = { previewUrl: 'data:image/png;base64,dGVzdA==', name: 'whiteboard-r3.png', width: 120, height: 90 };
  const send = createSessionPromptSender(sessions, 'session-1');
  await send('看我的圈', 'steer', image, true);
  assert.equal(cancels, 1);
  assert.deepEqual(calls.begin[0].attachments, [{ type: 'image', value: image }]);
  assert.deepEqual(calls.prompt[0].content, [
    { type: 'image', mediaType: 'image/png', name: image.name, data: 'dGVzdA==' },
    { type: 'text', text: '看我的圈' },
  ]);
  await send('继续', 'steer');
  assert.equal(cancels, 1);
  assert.equal(calls.prompt.length, 2);
});
