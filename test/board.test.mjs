import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import {
  applyOps, blankAreas, boardPromptContext, contentBounds, createBoardService, emptyBoard,
  layoutReport, makeElement, nextBlankArea, sanitizeBoard, WORLD_MAX,
} from '../lib/board.js';

test('makeElement allows continuous-canvas coordinates and normalizes connector endpoints', () => {
  const text = makeElement({ type: 'text', text: '想法', x: 1500, y: 980, w: 400, h: 200, color: 'purple' }, 'agent', 1000, 0);
  assert.equal(text.type, 'text');
  assert.equal(text.color, 'purple');
  assert.equal(text.x, 1500);
  assert.equal(text.y, 980);
  assert.equal(text.w, 400);
  assert.equal(text.h, 200);
  assert.equal(text.createdAt, 1000);

  const farElement = makeElement({ type: 'text', text: '远处内容', x: 1800, y: -120, w: 320, h: 80 }, 'agent', 1000, 1);
  assert.equal(farElement.x, 1800);
  assert.equal(farElement.y, -120);

  const far = makeElement({ type: 'rect', x: WORLD_MAX + 500, y: -50, w: 200, h: 100 }, 'agent', 1000, 2);
  assert.equal(far.x, WORLD_MAX - 200);
  assert.equal(far.y, -50);

  const arrow = makeElement({ type: 'arrow', from: { x: 100, y: 400 }, to: { x: 500, y: 200 }, color: 'green' }, 'agent', 1000, 3);
  assert.equal(arrow.x, 100);
  assert.equal(arrow.y, 200);
  assert.equal(arrow.w, 400);
  assert.equal(arrow.h, 200);
  assert.deepEqual(arrow.points, [0, 1, 1, 0]);
});

test('blankAreas and nextBlankArea suggest empty space around content', () => {
  const state = applyOps(emptyBoard('s-blank'), [{
    type: 'add',
    elements: [
      { type: 'text', text: '第一处', x: 100, y: 100 },
      { type: 'text', text: '第二处', x: 1800, y: 120, w: 320, h: 80 },
    ],
  }], 'agent', 10);
  assert.deepEqual(contentBounds(state), { x: 100, y: 100, w: 2020, h: 120 });
  const next = nextBlankArea(state);
  assert.equal(next.id, 'right');
  assert.equal(next.x, 2360);
  assert.equal(next.y, 100);
  assert.equal(next.w, 1200);
  assert.equal(next.h, 800);
  const areas = blankAreas(state);
  assert.deepEqual(areas.map(area => area.id), ['right', 'below', 'left', 'above']);
  assert.equal(areas[1].x, 100);
  assert.equal(areas[1].y, 460);
  const report = layoutReport(state);
  assert.deepEqual(report.byActor, { agent: 2, user: 0, system: 0 });
  assert.deepEqual(report.duplicates, []);
});

test('prompt context exposes continuous-canvas bounds, blank space and the user viewport', () => {
  const state = applyOps(emptyBoard('s-canvas-prompt'), [{
    type: 'add',
    elements: [
      { type: 'text', text: '第一处内容', x: 100, y: 100 },
      { type: 'text', text: '第二处内容', x: 1800, y: 120, w: 320, h: 80 },
    ],
  }], 'user', 10);
  const context = boardPromptContext(state, 6500, 1, { cx: 900, cy: 500, width: 1200, height: 800, scale: 0.5 });
  assert.match(context, /ONE continuous infinite whiteboard/);
  assert.match(context, /Content bounds: x 100\.\.2120, y 100\.\.220 \(2020×120\)/);
  assert.match(context, /Next blank area: x=2360, y=100, size 1200×800/);
  assert.match(context, /User viewport: center \(900, 500\), visible about 1200×800 world units/);
  assert.match(context, /Revision workflow/);
  assert.match(context, /by=user/);
  assert.match(context, /第一处内容/);
  assert.match(context, /第二处内容/);
});

test('makeElement converts absolute freehand points to relative geometry', () => {
  const stroke = makeElement({ type: 'draw', points: [100, 100, 200, 220, 300, 140], color: 'red' }, 'user', 2000, 2);
  assert.equal(stroke.x, 100);
  assert.equal(stroke.y, 100);
  assert.equal(stroke.w, 200);
  assert.equal(stroke.h, 120);
  assert.deepEqual(stroke.points, [0, 0, 0.5, 1, 1, 0.3333]);
});

test('applyOps adds, updates, deletes, retitles and clears immutably', () => {
  const initial = emptyBoard('s1');
  const added = applyOps(initial, [{
    type: 'add',
    elements: [
      { type: 'sticky', text: '一', x: 100, y: 100 },
      { type: 'rect', text: '二', x: 400, y: 100 },
    ],
  }], 'agent', 100);
  assert.equal(initial.elements.length, 0);
  assert.equal(added.revision, 1);
  assert.equal(added.elements.length, 2);
  assert.equal(added.lastActor, 'agent');
  const [first, second] = added.elements;

  const updated = applyOps(added, [
    { type: 'update', id: first.id, patch: { text: '新文字', color: 'green' } },
    { type: 'update', id: second.id, patch: { x: 420, y: 120, w: 260 } },
    { type: 'set_title', title: '  架构草图  ' },
  ], 'user', 200);
  assert.equal(updated.revision, 2);
  assert.equal(updated.title, '架构草图');
  assert.equal(updated.elements[0].text, '新文字');
  assert.equal(updated.elements[0].color, 'green');
  assert.equal(updated.elements[1].x, 420);
  assert.equal(added.elements[0].text, '一');

  const removed = applyOps(updated, [{ type: 'delete', ids: [first.id] }], 'user', 300);
  assert.equal(removed.elements.length, 1);
  assert.equal(removed.elements[0].id, second.id);

  const cleared = applyOps(removed, [{ type: 'clear' }], 'agent', 400);
  assert.equal(cleared.elements.length, 0);
  const unchanged = applyOps(cleared, [{ type: 'clear' }], 'agent', 500);
  assert.equal(unchanged, cleared);
});

test('lenient undo skips stale targets while strict mutations reject them', () => {
  const state = applyOps(emptyBoard('s2'), [{ type: 'add', elements: [{ type: 'text', text: 'A' }] }], 'user', 10);
  const id = state.elements[0].id;
  const removed = applyOps(state, [{ type: 'delete', ids: [id] }], 'user', 20);
  assert.throws(() => applyOps(removed, [{ type: 'update', id, patch: { text: 'B' } }], 'user', 30), /找不到要修改的元素/);
  const lenient = applyOps(removed, [
    { type: 'update', id, patch: { text: 'B' } },
    { type: 'delete', ids: [id] },
  ], 'user', 30, { lenient: true });
  assert.equal(lenient, removed);

  const restored = applyOps(removed, [{ type: 'restore', elements: state.elements }], 'user', 40, { lenient: true });
  assert.equal(restored.elements.length, 1);
  assert.equal(restored.elements[0].id, id);
});

test('prompt context carries a live, bounded snapshot', () => {
  let state = emptyBoard('s3');
  assert.equal(boardPromptContext(state), '');
  state = applyOps(state, [{
    type: 'add',
    elements: [
      { type: 'text', text: '用户刚写的问题' },
      { type: 'arrow', from: { x: 100, y: 300 }, to: { x: 500, y: 200 } },
    ],
  }], 'user', 1234);
  const context = boardPromptContext(state);
  assert.match(context, /Shared whiteboard \(live\)/);
  assert.match(context, /last changed by: user/);
  assert.match(context, /working memory of the canvas/);
  assert.match(context, /用户刚写的问题/);
  assert.match(context, /arrow/);
  assert.ok(context.length <= 6500);
  const turnOne = boardPromptContext(state, 6500, 1);
  const turnTwo = boardPromptContext(state, 6500, 2);
  assert.notEqual(turnOne, turnTwo);
  assert.match(turnOne, /session turn: 1/);
  assert.match(turnOne, /Never say you cannot see the whiteboard/);
});

test('board service persists, reloads and wakes waiters', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-whiteboard-test-'));
  try {
    const board = createBoardService({ dataDir: directory, logger: { warn() {} }, waitMs: 1000 });
    const initial = await board.get('session-a');
    assert.equal(initial.revision, 0);
    const pending = board.wait('session-a', 0, undefined);
    const result = await board.mutate('session-a', [{ type: 'add', elements: [{ type: 'sticky', text: '持久化' }] }], 'user');
    assert.equal(result.changed, true);
    const woken = await pending;
    assert.equal(woken.revision, 1);
    assert.equal((await board.wait('session-a', 0)).revision, 1);
    board.dispose();

    const reloaded = createBoardService({ dataDir: directory, logger: { warn() {} } });
    // After a Host/plugin reload, prompt assembly may run before the async prefetch.
    // The synchronous snapshot loader must still expose the persisted whiteboard.
    const coldContext = reloaded.promptContext('session-a');
    assert.match(coldContext, /Revision: 1/);
    assert.match(coldContext, /持久化/);
    const memory = await reloaded.memory('session-a', 3);
    assert.equal(memory.persisted, true);
    assert.equal(memory.elementCount, 1);
    assert.match(memory.storagePath, /\.json$/);
    assert.match(memory.snapshot, /session turn: 3/);
    assert.match(memory.snapshot, /持久化/);
    const state = await reloaded.get('session-a');
    assert.equal(state.revision, 1);
    assert.equal(state.elements[0].text, '持久化');
    reloaded.dispose();
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('board service preserves far and negative coordinates, blank areas and viewport', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-whiteboard-space-'));
  try {
    const board = createBoardService({ dataDir: directory, logger: { warn() {} } });
    await board.mutate('session-space', [{
      type: 'add',
      elements: [{ type: 'text', text: '远处内容', x: 1800, y: -120, w: 320, h: 80 }],
    }], 'agent');
    board.setView('session-space', { cx: 2000, cy: 300, width: 1200, height: 800, scale: 0.55 });
    assert.equal(board.getView('session-space').cx, 2000);
    const memory = await board.memory('session-space', 4);
    assert.deepEqual(memory.bounds, { x: 1800, y: -120, w: 320, h: 80 });
    assert.equal(memory.nextBlankArea.x, 2360);
    assert.equal(memory.nextBlankArea.y, -120);
    assert.equal(memory.blankAreas.length, 4);
    assert.equal(memory.view.cx, 2000);
    assert.match(memory.snapshot, /User viewport: center \(2000, 300\)/);
    assert.match(memory.snapshot, /by=agent/);
    board.dispose();

    const reloaded = createBoardService({ dataDir: directory, logger: { warn() {} } });
    const state = await reloaded.get('session-space');
    assert.equal(state.elements[0].x, 1800);
    assert.equal(state.elements[0].y, -120);
    const cold = reloaded.promptContext('session-space', 5);
    assert.match(cold, /Content bounds: x 1800\.\.2120, y -120\.\.-40/);
    assert.match(cold, /远处内容/);
    reloaded.dispose();
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('sanitizeBoard drops malformed elements without losing the board', () => {
  const state = sanitizeBoard({
    title: '恢复', revision: 9, lastActor: 'user',
    elements: [
      { id: 'ok', type: 'text', x: 10, y: 20, w: 300, h: 100, text: '保留', points: [] },
      { id: 'thin-arrow', type: 'arrow', x: 100, y: 199, w: 180, h: 2, points: [0, 0.5, 1, 0.5], color: 'blue' },
      { id: 'page-two', type: 'text', x: 1800, y: 120, w: 320, h: 80, text: '第二区保留', points: [] },
      { id: 'bad', type: 'unknown' },
      { id: 'ok', type: 'text', text: '重复 id' },
    ],
  }, 'session-r');
  assert.equal(state.revision, 9);
  assert.equal(state.elements.length, 3);
  assert.equal(state.elements[0].text, '保留');
  assert.equal(state.elements[1].h, 2);
  assert.equal(state.elements[2].x, 1800);
  assert.equal(state.elements[2].text, '第二区保留');
});
