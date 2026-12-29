import assert from 'node:assert/strict';
import test from 'node:test';
import { planBoardSend } from '../client/src/composer.js';

test('board composer sends an empty-draft message through the Session composer', () => {
  const plan = planBoardSend('', '  请把第三行改成蓝色  ', 'plain');
  assert.deepEqual(plan, { kind: 'send', draft: '请把第三行改成蓝色' });
});

test('board composer preserves an existing chat draft by appending', () => {
  const plan = planBoardSend('我原本写了一半', '再把图例移到右下角', 'plain');
  assert.deepEqual(plan, { kind: 'append', draft: '我原本写了一半\n再把图例移到右下角' });
});

test('board composer never sends empty text or while a submission is in flight', () => {
  assert.deepEqual(planBoardSend('', '   ', 'plain'), { kind: 'empty' });
  assert.deepEqual(planBoardSend('', '继续', 'sending'), { kind: 'busy' });
  assert.deepEqual(planBoardSend('草稿', '继续', 'submitting'), { kind: 'busy' });
});
