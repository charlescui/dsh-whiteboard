import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import test from 'node:test';
import { applyOps, boardPromptContext, createBoardService, emptyBoard } from '../lib/board.js';
import { lessonPreview, planLesson } from '../lib/lesson.js';
import { createLiveController } from '../lib/live.js';
import { createWhiteboardTools } from '../lib/tool.js';

const id = 'student';
const lines = [
  { write: '2x + 3 = 11', why: '先让 2x 单独留在左边。' },
  { write: '2x = 8', why: '等式两边都减 3。' },
  { write: 'x = 4', why: '等式两边都除以 2。' },
];

async function classroom(t) {
  const dataDir = await mkdtemp(join(tmpdir(), 'dsh-wb-lesson-'));
  const board = createBoardService({ dataDir });
  await board.get(id);
  const live = createLiveController({
    preview: (session, prefix) => lessonPreview(prefix, board.cached(session), board.getView(session)),
    readMs: 10000,
  });
  t.after(async () => {
    live.dispose();
    board.dispose();
    await rm(dataDir, { recursive: true, force: true });
  });
  const [tool] = createWhiteboardTools(board, live);
  const exec = { agent: { id }, callId: 'tool-id' };
  const write = (rows, opts, signal) => tool.execute({ action: 'teach', lines: rows, ...opts }, { ...exec, signal });
  const stream = frame => live.onAssistantStream(id, { attemptId: 'A', ...frame });
  const fragment = (argumentsDelta, other) => stream({
    type: 'chunk', chunk: { type: 'tool-call-delta', id: 'tool-id', argumentsDelta, ...other },
  });
  live.onAgentStatus(id, true);
  stream({ type: 'start' });
  return { board, live, write, tool, stream, fragment, exec };
}

test('first complete row is visible before tool completion without persisting untrusted fragments', async t => {
  const { live, board, fragment, stream } = await classroom(t);
  const row = { write: 'f(x) = "}"', why: '这里的 } 是字符串。' };
  fragment('', { name: 'whiteboard' });
  fragment('{"action":"teach","lines":[');
  fragment(JSON.stringify(row), { id: 'unrelated', name: 'another' });
  for (const c of JSON.stringify(row).slice(0, -1)) fragment(c);
  assert.equal(live.get(id).preview.text, row.write);
  const next = live.wait(id, live.get(id).revision);
  fragment('}, {"write":');
  const draft = (await next).preview;
  assert.equal(draft.text, row.write + '\n' + row.why);
  assert.equal(draft.revision, 0);
  assert.equal((await board.get(id)).revision, 0);
  assert.equal((await board.memory(id)).persisted, false);
  assert.equal(live.get('different').preview, null);
  stream({ type: 'end', outcome: { kind: 'abandoned' } });
  assert.equal(live.get(id).preview, null);
  stream({ type: 'start', attemptId: 'B' });
  fragment(JSON.stringify({ action: 'teach', lines }), { name: 'whiteboard' });
  assert.equal(live.get(id).preview, null);
});

test('teach persists separate rows, preserves ids across edits, and removes obsolete work only within the revised problem', async t => {
  const { board, live, write, tool } = await classroom(t);
  const added = await write(lines);
  assert.equal(added.revision, 3);
  const initial = await board.get(id);
  const [first, second, third] = initial.elements;
  assert.ok(first.y + first.h < second.y);
  assert.ok(second.y + second.h < third.y);
  assert.equal(live.get(id).step.index, 3);
  const text = tool.output.render({ action: 'teach' }, added)[0].text;
  assert.ok(text.includes(third.id) && !text.includes('createdAt'));
  assert.deepEqual((await createBoardService({ dataDir: board.directory }).get(id)).elements[2].lesson, third.lesson);
  const note = await board.mutate(id, [{ type: 'add', elements: [{ type: 'sticky', text: '问题', x: -600 }] }]);
  const other = await write([lines[0]], { fresh: true });
  const result = await write([{ write: '2x = 11 − 3', why: '用减法抵消加法。' }], { fromId: second.id });
  const state = await board.get(id);
  assert.deepEqual(first, state.elements[0]);
  assert.equal(result.elements[0].id, second.id);
  assert.equal(state.elements.find(row => row.id === second.id).y, second.y);
  assert.equal(state.elements.some(row => row.id === third.id), false);
  assert.ok(state.elements.some(row => row.id === note.addedIds[0]));
  assert.ok(state.elements.some(row => row.id === other.elements[0].id));
  await board.mutate(id, [{ type: 'update', id: second.id, patch: { text: '我的方法' } }]);
  await assert.rejects(write(lines, { fromId: first.id }), /学生的修改/);
  assert.equal((await board.get(id)).elements.find(row => row.id === second.id).text, '我的方法');
  const more = await write([lines[2]]);
  assert.equal(more.elements[0].x, first.x);
  assert.equal((await board.get(id)).elements.at(-1).lesson.group, first.lesson.group);
});

test('question ends the segment without blocking the tool or allowing a later call to reveal the answer', async t => {
  const { live, write, board, stream } = await classroom(t);
  await write([lines[0]], { question: '先减几？' });
  assert.equal(live.get(id).question, '先减几？');
  await assert.rejects(write([lines[1]]), /等学生回答/);
  live.onAgentStatus(id, false);
  assert.equal(live.get(id).question, '先减几？');
  live.onUserMessage(id, '减三');
  live.onAgentStatus(id, true);
  stream({ type: 'start', attemptId: 'new' });
  await write([lines[1]]);
  assert.equal(live.get(id).question, '');
  assert.equal(live.get(id).step.index, 2);
  assert.equal((await board.get(id)).elements.length, 2);
});

async function waitForReading(live) {
  let state = live.get(id);
  while (!state.reading) state = await live.wait(id, state.revision);
}

for (const stop of ['pause', 'steer', 'cancel', 'edit']) {
  test(`visible classroom releases a row on Next and stops pending writes on ${stop}`, async t => {
    const { live, write, board, stream } = await classroom(t);
    live.watch(id, true);
    const abort = new AbortController();
    const result = write(lines, {}, abort.signal);
    await waitForReading(live);
    assert.equal((await board.get(id)).elements.length, 1);
    live.advance(id);
    await waitForReading(live);
    assert.equal((await board.get(id)).elements.length, 2);
    if (stop === 'pause') live.noteInterrupt(id);
    if (stop === 'steer') live.onUserMessage(id, '为什么？');
    if (stop === 'cancel') abort.abort();
    if (stop === 'edit') {
      await board.mutate(id, [{ type: 'add', elements: [{ type: 'text', text: '我来试试' }] }]);
      live.advance(id);
    }
    await assert.rejects(result, stop === 'edit' ? { code: 'STALE_LESSON' } : { name: 'AbortError' });
    assert.equal((await board.get(id)).elements.filter(e => e.lesson).length, 2);
    assert.equal(live.get(id).reading, false);
    if (stop === 'pause' || stop === 'steer') {
      stream({ type: 'chunk', chunk: { type: 'text-delta', text: '旧内容' } });
      assert.equal(live.get(id).reply, '');
      assert.equal(live.get(id).paused, stop === 'pause');
    }
  });
}

test('invalid batches cannot partially commit, and a subsequent user change is not lost', async t => {
  const { write, board } = await classroom(t);
  await assert.rejects(write([...lines, lines[0]]), /1–3/);
  await assert.rejects(write([lines[0], { write: 'x=4' }]), /why/);
  await assert.rejects(write([{ write: 'a\nb', why: 'why' }]), /单行/);
  await assert.rejects(write(lines, { fromId: 'missing' }), /fromId/);
  assert.equal((await board.get(id)).revision, 0);
  const initial = applyOps(emptyBoard(id), [{ type: 'add', elements: [{ type: 'rect', x: 20, y: 20 }] }]);
  const { elements } = planLesson(initial, { lines }, { cx: 0, cy: 0 });
  assert.ok(elements[0].x > initial.elements[0].x + initial.elements[0].w);
});

test('bounded prompt prioritizes recent changes, including an open blank board', () => {
  const initial = emptyBoard(id);
  assert.match(boardPromptContext(initial, 1500, 1, { cx: 10, cy: 10 }), /teach/);
  const elements = Array.from({ length: 80 }, (_, i) => ({ type: 'text', text: 'row-' + i }));
  const board = applyOps(initial, [{ type: 'add', elements }], 'agent', 1);
  const edited = applyOps(board, [{ type: 'update', id: board.elements[1].id, patch: { text: '最新手写' } }], 'user', 2);
  const prompt = boardPromptContext(edited, 1350);
  assert.ok(prompt.length <= 1350);
  assert.match(prompt, /最新手写/);
  assert.match(prompt, /row-79/);
});

test('diagram narration is available before geometry and is discarded on interruption', async t => {
  const { live, board, fragment } = await classroom(t);
  fragment('{"action":"add","say":"先标出半径，因为它决定圆的大小。","elements":[', { name: 'whiteboard' });
  assert.equal(live.get(id).draftSay, '先标出半径，因为它决定圆的大小。');
  assert.equal((await board.get(id)).revision, 0);
  live.noteInterrupt(id);
  fragment('{"type":"ellipse"}]}');
  assert.equal(live.get(id).draftSay, '');
  assert.equal((await board.get(id)).revision, 0);
});

test('reading delay advances automatically, credits draft time and can be released by closing', async t => {
  const live = createLiveController({ readMs: 12 });
  t.after(() => live.dispose());
  assert.equal(live.readLine(id, 'work'), undefined);
  live.watch(id, true);
  assert.equal(live.readLine(id, 'work', Date.now() - 50), undefined);
  const first = live.readLine(id, 'work');
  assert.equal(live.get(id).reading, true);
  await first;
  assert.equal(live.get(id).reading, false);
  const next = live.readLine(id, 'work');
  live.watch(id, false);
  assert.equal(live.get(id).reading, false);
  await next;
});

test('draws only complete diagram elements, across deltas and beyond the first kilobyte', async t => {
  const { live, fragment, board, stream, tool, exec } = await classroom(t);
  const elements = Array.from({ length: 42 }, (_, i) =>
    ({ type: 'text', id: 'q' + i, text: 'test ] } " ' + i, x: i * 10, y: 0 }));
  const input = JSON.stringify({ action: 'add', say: '标出电势', elements });
  fragment(input.slice(0, 130), { name: 'whiteboard' });
  assert.equal(live.get(id).draftSay, '标出电势');
  assert.equal(live.get(id).preview.diagram.length, 1);
  fragment(input.slice(130));
  assert.equal(live.get(id).preview.diagram.length, 42);
  assert.equal(live.get(id).preview.diagram.at(-1).text, elements.at(-1).text);
  assert.equal((await board.get(id)).revision, 0);
  stream({ type: 'end', outcome: { kind: 'abandoned' } });
  assert.equal(live.get(id).preview, null);
  assert.equal(live.get(id).streaming, false);
  stream({ type: 'start' });
  await tool.execute(JSON.parse(input), exec);
  assert.equal((await board.get(id)).elements.length, 42);
});

test('a question can accompany drawing and an atomic change to existing labels', async t => {
  const { live, board, exec, tool } = await classroom(t);
  const add = { action: 'add', elements: [{ type: 'text', id: 'A', text: '8 V' }] };
  await tool.execute(add, exec);
  await assert.rejects(tool.execute({ ...add, updates: [{ id: 'A', text: '7 V' }], question: '为什么？' }, exec));
  assert.equal(live.get(id).question, '');
  assert.equal((await board.get(id)).elements[0].text, '8 V');
  const change = { action: 'add', elements: [{ type: 'arrow', points: [0, 0, 20, 0] }],
    updates: [{ id: 'A', text: '7 V' }], question: '为什么电势会变？' };
  const result = await tool.execute(change, exec);
  assert.equal(result.revision, 2);
  assert.equal((await board.get(id)).elements[0].text, '7 V');
  assert.equal(live.get(id).question, change.question);
  assert.match(tool.output.render(change, result)[0].text, /等待回应/);
});

test('whiteboard stays within the host tool JSON schema vocabulary', () => {
  const [tool] = createWhiteboardTools({});
  const keys = new Set(['type', 'properties', 'items', 'required', 'additionalProperties', 'enum', 'description', 'title']);
  function check(schema) {
    for (const key of Object.keys(schema)) assert.ok(keys.has(key), key);
    if (schema.items) check(schema.items);
    for (const field of Object.values(schema.properties ?? {})) check(field);
  }
  check(tool.parameters);
  check(tool.output.schema);
});

test('accepts a drawing call containing only changes without duplicating the diagram', async t => {
  const { live, board, exec, tool } = await classroom(t);
  await tool.execute({ action: 'add', elements: [{ id: 'ntc', type: 'rect' }] }, exec);
  await tool.execute({ action: 'add', updates: [{ id: 'ntc', color: 'amber' }], question: '哪里发生变化？' }, exec);
  assert.equal((await board.get(id)).elements.length, 1);
  assert.equal((await board.get(id)).elements[0].color, 'amber');
  assert.equal(live.get(id).question, '哪里发生变化？');
});

test('empty board operations omit null geometry rejected by Harness output validation', async t => {
  const { exec, tool } = await classroom(t);
  for (const action of ['set_title', 'get', 'layout', 'clear']) {
    const result = await tool.execute({ action, title: '测温电桥' }, exec);
    assert.equal(Object.hasOwn(result, 'bounds'), false);
    assert.ok(result.nextBlankArea);
  }
});
