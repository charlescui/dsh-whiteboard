import assert from 'node:assert/strict';
import test from 'node:test';
import { createSilenceGate } from '../client/src/audio-gate.js';

const chunk = (amplitude, samples = 1600) => Float32Array.from({ length: samples }, (_value, index) => (
  amplitude * Math.sin((index / 16000) * Math.PI * 2 * 220)
));

test('silence gate skips leading silence, keeps speech, and releases after hangover', () => {
  const gate = createSilenceGate({ hangoverMs: 900 });
  assert.equal(gate.process(chunk(0.0005)), false);
  assert.equal(gate.process(chunk(0.02)), true);
  // 800 ms of silence stays inside the utterance hangover.
  for (let index = 0; index < 8; index += 1) assert.equal(gate.process(chunk(0.0005)), true);
  // The next 100 ms silence reaches 900 ms and closes the gate; later silence is skipped.
  assert.equal(gate.process(chunk(0.0005)), true);
  assert.equal(gate.process(chunk(0.0005)), false);
  // New speech reopens the gate immediately.
  assert.equal(gate.process(chunk(0.02)), true);
});

test('silence gate never sends an all-silent recording', () => {
  const gate = createSilenceGate();
  for (let index = 0; index < 20; index += 1) assert.equal(gate.process(chunk(0.0002)), false);
  assert.equal(gate.active, false);
});
