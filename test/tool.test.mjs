import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createBoardService } from '../lib/board.js';
import { createLiveController } from '../lib/live.js';
import { createWhiteboardTools } from '../lib/tool.js';

test('whiteboard tool adds, reads, updates, deletes and clears', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-whiteboard-tool-'));
  try {
    const board = createBoardService({ dataDir: directory, logger: { warn() {} } });
    const [tool] = createWhiteboardTools(board);
    const exec = { agent: { id: 'tool-session', session: { id: 'tool-session' } } };
    assert.equal(tool.name, 'whiteboard');
    assert.equal(tool.parameters.required.includes('action'), true);

    const added = await tool.execute({
      action: 'add',
      elements: [
        { type: 'sticky', text: '第一步', x: 100, y: 100 },
        { type: 'arrow', from: { x: 340, y: 200 }, to: { x: 520, y: 200 } },
        { type: 'diamond', text: '判断', x: 540, y: 140, w: 180, h: 120 },
      ],
    }, exec);
    assert.equal(added.total, 3);
    assert.equal(added.elements.length, 3);
    assert.equal(added.revision, 1);
    const stickyId = added.elements[0].id;
    const arrow = added.elements[1];
    assert.equal(arrow.x, 340);
    assert.equal(arrow.w, 180);
    assert.deepEqual(arrow.points, [0, 0.5, 1, 0.5]);

    const read = await tool.execute({ action: 'get', limit: 2 }, exec);
    assert.equal(read.truncated, true);
    assert.equal(read.elements.length, 2);
    const all = await tool.execute({ action: 'get' }, exec);
    assert.equal(all.elements.length, 3);

    const updated = await tool.execute({
      action: 'update',
      updates: [{ id: stickyId, text: '已更新', color: 'green' }],
    }, exec);
    assert.equal(updated.elements[0].text, '已更新');
    assert.equal(updated.elements[0].color, 'green');
    assert.equal(updated.revision, 2);

    const deleted = await tool.execute({ action: 'delete', ids: [arrow.id] }, exec);
    assert.equal(deleted.total, 2);
    assert.equal(deleted.message.includes('已删除 1 个元素'), true);

    const rendered = tool.output.render({}, read);
    assert.equal(rendered[0].type, 'text');
    assert.match(rendered[0].text, /"revision":1/);

    const cleared = await tool.execute({ action: 'clear' }, exec);
    assert.equal(cleared.total, 0);
    assert.equal(cleared.revision, 4);
    const empty = await tool.execute({ action: 'get' }, exec);
    assert.match(empty.message, /为空/);
    board.dispose();
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('whiteboard tool explains bad calls without mutating the board', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-whiteboard-tool-errors-'));
  try {
    const board = createBoardService({ dataDir: directory, logger: { warn() {} } });
    const [tool] = createWhiteboardTools(board);
    const exec = { agent: { id: 'tool-errors', session: { id: 'tool-errors' } } };
    await assert.rejects(() => tool.execute({ action: 'add', elements: [] }, exec), /非空/);
    await assert.rejects(() => tool.execute({ action: 'update', updates: [{ id: 'missing', text: 'x' }] }, exec), /找不到要修改的元素/);
    await assert.rejects(() => tool.execute({ action: 'set_title', title: '  ' }, exec), /非空 title/);
    assert.equal((await board.get('tool-errors')).revision, 0);
    board.dispose();
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('whiteboard tool finds blank space, revises old content and reports the viewport', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-whiteboard-tool-revise-'));
  try {
    const board = createBoardService({ dataDir: directory, logger: { warn() {} } });
    const [tool] = createWhiteboardTools(board);
    const exec = { agent: { id: 'tool-revise', session: { id: 'tool-revise' } } };
    const first = await tool.execute({
      action: 'add',
      elements: [{ type: 'text', text: '旧错误内容', x: 100, y: 100, w: 320, h: 80 }],
    }, exec);
    const oldId = first.elements[0].id;
    assert.equal(first.bounds.x, 100);
    assert.equal(first.nextBlankArea.x, 660);

    const layout = await tool.execute({ action: 'layout' }, exec);
    assert.equal(layout.total, 1);
    assert.equal(layout.blankAreas.length, 4);
    assert.deepEqual(layout.blankAreas.map(area => area.id), ['right', 'below', 'left', 'above']);
    assert.deepEqual(layout.duplicates, []);
    assert.match(layout.message, /agent 1 \/ user 0/);
    assert.match(layout.message, /空白候选/);

    const replaced = await tool.execute({
      action: 'replace',
      ids: [oldId],
      elements: [{ type: 'text', text: '修正后的内容', x: 100, y: 100, w: 320, h: 80 }],
    }, exec);
    assert.equal(replaced.total, 1);
    assert.equal(replaced.elements.length, 1);
    assert.equal(replaced.elements[0].text, '修正后的内容');
    assert.notEqual(replaced.elements[0].id, oldId);
    assert.match(replaced.message, /移除 1 个旧元素，添加 1 个修正元素/);
    const read = await tool.execute({ action: 'get' }, exec);
    assert.equal(read.elements.some(element => element.text === '旧错误内容'), false);
    assert.equal(read.elements[0].text, '修正后的内容');

    await tool.execute({
      action: 'add',
      elements: [{ type: 'text', text: '修正后的内容', x: 800, y: 100, w: 320, h: 80 }],
    }, exec);
    const duplicateLayout = await tool.execute({ action: 'layout' }, exec);
    assert.equal(duplicateLayout.duplicates.length, 1);
    assert.equal(duplicateLayout.duplicates[0].text, '修正后的内容');
    assert.match(duplicateLayout.message, /发现完全重复的文案/);

    board.setView('tool-revise', { cx: 1000, cy: 500, width: 1200, height: 800 });
    const secondLayout = await tool.execute({ action: 'layout' }, exec);
    assert.equal(secondLayout.view.cx, 1000);
    const rendered = tool.output.render({}, secondLayout);
    assert.match(rendered[0].text, /"bounds"/);
    assert.match(rendered[0].text, /"nextBlankArea"/);
    assert.match(rendered[0].text, /"blankAreas"/);
    assert.match(rendered[0].text, /"duplicates"/);
    assert.match(rendered[0].text, /"view"/);

    await assert.rejects(() => tool.execute({ action: 'replace', ids: [oldId], elements: [] }, exec), /修正后的 elements/);
    board.dispose();
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('whiteboard tool publishes live teaching steps, narration and drawing progress', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-whiteboard-tool-live-'));
  try {
    const board = createBoardService({ dataDir: directory, logger: { warn() {} } });
    const live = createLiveController({ throttleMs: 1, waitMs: 300 });
    const [tool] = createWhiteboardTools(board, live);
    const exec = { agent: { id: 'tool-live', session: { id: 'tool-live' } } };

    const cue = await tool.execute({
      action: 'cue',
      plan: ['① 画坐标轴', '② 画四分之一圆', '③ 算面积'],
      step: '① 画坐标轴',
      say: '先画坐标轴，标出原点 O 和半径 2。',
      kind: 'think',
    }, exec);
    assert.equal(cue.total, 0);
    assert.match(cue.message, /课堂直播已更新/);
    let state = live.get('tool-live');
    assert.equal(state.phase, 'thinking');
    assert.deepEqual(state.steps.map(item => item.title), ['① 画坐标轴', '② 画四分之一圆', '③ 算面积']);
    assert.equal(state.steps[0].status, 'active');
    assert.equal(state.say, '先画坐标轴，标出原点 O 和半径 2。');

    await tool.execute({
      action: 'add',
      step: '① 画坐标轴',
      say: '先落笔：一条 x 轴，一条 y 轴。',
      elements: [{ type: 'line', from: { x: 10, y: 10 }, to: { x: 200, y: 10 } }],
    }, exec);
    state = live.get('tool-live');
    assert.equal(state.phase, 'drawing');
    assert.equal(state.say, '先落笔：一条 x 轴，一条 y 轴。');
    assert.deepEqual(state.tool, { name: 'whiteboard', action: 'add', detail: '1 个元素' });

    await tool.execute({
      action: 'add',
      step: '② 画四分之一圆',
      say: '再画第一象限的四分之一圆弧。',
      elements: [{ type: 'draw', points: [0, 1, 0.5, 0.2, 1, 0], color: 'blue' }],
    }, exec);
    state = live.get('tool-live');
    assert.deepEqual(state.steps.map(item => item.status), ['done', 'active', 'pending']);
    assert.equal(state.step.index, 2);

    const before = await board.get('tool-live');
    const nextCue = await tool.execute({
      action: 'cue',
      step: '③ 算面积',
      say: '被积函数非负，积分就是四分之一圆的面积。',
      kind: 'think',
    }, exec);
    const after = await board.get('tool-live');
    assert.equal(after.revision, before.revision);
    assert.equal(nextCue.total, before.elements.length);
    state = live.get('tool-live');
    assert.deepEqual(state.steps.map(item => item.status), ['done', 'done', 'active']);

    await assert.rejects(
      () => tool.execute({ action: 'cue' }, exec),
      /step、say、plan 或 kind/,
    );
    board.dispose();
    live.dispose();
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
