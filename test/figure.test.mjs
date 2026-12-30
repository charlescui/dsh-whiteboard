import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  createBoardService,
  makeElement,
  patchElement,
  sanitizeCanonicalElement,
  summarizeElement,
} from '../lib/board.js';
import { createWhiteboardTools } from '../lib/tool.js';
import { compileFigure } from '../lib/figures/index.js';
import { clip } from '../lib/figures/scene.js';
import { drawingWarnings } from '../lib/drawing-checks.js';
import { parseFunction } from '../lib/expression.js';
import { absolutePoints, drawElement, readTheme, resizeBox } from '../client/src/canvas-model.js';

const near = (actual, expected, eps = 1e-4) =>
  assert.ok(Math.abs(actual - expected) < eps, actual + ' ≠ ' + expected);
const point = (id, x, y) => ({ id, x, y });
const triangle = (x = 3) => ({
  kind: 'geometry',
  id: 'tri',
  title: '三角形的高',
  points: [point('A', 0, 0), point('B', 8, 0), point('C', x, 5), { id: 'H', op: 'foot', refs: ['C', 'A', 'B'] }],
  marks: [
    { type: 'line', refs: ['A', 'B', 'C', 'A'] },
    { type: 'line', refs: ['C', 'H'], style: 'dashed' },
    { type: 'right', refs: ['A', 'H', 'C'] },
  ],
});
const plot = (expr, range = [-5, 5, -5, 5]) => ({
  kind: 'plot',
  id: 'chart',
  range,
  marks: [{ type: 'function', expr }],
});
const workflow = {
  kind: 'flow',
  id: 'work',
  title: '审核流程',
  nodes: [
    { id: 'apply' },
    { id: 'review', type: 'diamond' },
    { id: 'yes' },
    { id: 'no' },
    { id: 'done', type: 'ellipse' },
  ],
  edges: [
    { from: 'apply', to: 'review' },
    { from: 'review', to: 'yes', text: '通过' },
    { from: 'review', to: 'no', text: '退回' },
    { from: 'yes', to: 'done' },
    { from: 'no', to: 'apply', text: '重填' },
  ],
};

test('polylines preserve all vertices through storage, style changes, drawing and snapshots', () => {
  const points = [-32, 50, 0, 50, 12, 38, 24, 62, 36, 38, 48, 62, 60, 50, 100, 50, 100, 100];
  const arrow = makeElement({ type: 'arrow', points });
  const next = patchElement(sanitizeCanonicalElement(arrow), { color: 'green' });
  absolutePoints(next)
    .flat()
    .forEach((v, i) => near(v, points[i]));
  assert.match(summarizeElement(next), /vertices=9.*to=\(100,100\)/);
  const path = [];
  const ctx = new Proxy(
    { moveTo: (...p) => path.push(p), lineTo: (...p) => path.push(p) },
    { get: (o, k) => o[k] ?? (() => {}) },
  );
  drawElement(ctx, next, readTheme(null));
  assert.equal(path.length, 12);
  path
    .slice(0, 9)
    .flat()
    .forEach((v, i) => near(v, points[i]));
  assert.ok(path[9][1] < 100 && path[11][1] < 100);
  for (const flat of [
    [-40, 30, 50, 30],
    [40, -50, 40, 60],
  ]) {
    const thin = makeElement({ type: 'line', points: flat });
    assert.deepEqual(absolutePoints(patchElement(thin, { style: 'dashed' })).flat(), flat);
  }
});

test('malformed, ambiguous and oversize lines fail without a misleading fallback', () => {
  for (const points of [[1, 2, 3], [2, 3, 2, 3], [0, 0, 1601, 0], Array(2402).fill(0), [0, 0, 1, NaN]]) {
    assert.throws(() => makeElement({ type: 'line', points }), /坐标|重合|超出/);
  }
  assert.throws(() => makeElement({ type: 'line', from: { x: 0, y: 0 } }), /from/);
  assert.throws(
    () => makeElement({ type: 'line', from: { x: 0, y: 0 }, to: { x: 10, y: 10 }, points: [1, 2, 3, 4] }),
    /同时/,
  );
});

test('geometry preserves the metric, derives a foot and checks angles', () => {
  const g = compileFigure(triangle());
  assert.deepEqual(g.facts, ['H≈(3,0)']);
  const [[a, b, c], [p, q]] = g.parts.filter((e) => e.type === 'line').map(absolutePoints);
  assert.deepEqual(c, p);
  near(q[0], p[0]);
  near(q[1], a[1]);
  near((b[0] - a[0]) / (q[1] - p[1]), 8 / 5);
  const wrong = triangle();
  wrong.marks.at(-1).refs = ['A', 'C', 'B'];
  assert.throws(() => compileFigure(wrong), /不垂直/);
  const circle = compileFigure({ ...triangle(), marks: [{ type: 'circle', refs: ['H', 'A'] }] });
  const ring = circle.parts.find((e) => e.outline);
  near(ring.w, ring.h);
  assert.throws(
    () => compileFigure({ ...triangle(), marks: [{ type: 'circle', refs: ['C'], radius: -1 }] }),
    /半径/,
  );
});

test('linked constructions support rotated and translated vectors, intersections and midpoints', () => {
  const points = [
    point('O', 0, 0),
    point('P', 4, 0),
    { id: 'Q', op: 'rotate', refs: ['P', 'O'], degrees: 90 },
    { id: 'R', op: 'translate', refs: ['P', 'O', 'Q'] },
    { id: 'M', op: 'midpoint', refs: ['O', 'R'] },
    { id: 'X', op: 'intersection', refs: ['O', 'R', 'P', 'Q'] },
  ];
  const definition = { kind: 'geometry', id: 'v', points, marks: [{ type: 'arrow', refs: ['O', 'R'] }] };
  assert.deepEqual(compileFigure(definition).facts.slice(-3), ['R≈(4,4)', 'M≈(2,2)', 'X≈(2,2)']);
  points.at(-1).refs = ['O', 'P', 'Q', 'R'];
  assert.throws(() => compileFigure(definition), /平行/);
  points.at(-1).refs = ['O', 'Z', 'Q', 'R'];
  assert.throws(() => compileFigure(definition), /先定义点/);
});

test('numeric grammar uses right-associative powers and rejects arbitrary source', () => {
  near(parseFunction('y = -x^2 + sin(π/2) + log10(100)')(4), -13);
  near(parseFunction('2^3^2 + 2^-1')(0), 512.5);
  for (const bad of [
    '2x',
    'x()',
    'x; 1',
    'unknown(x)',
    'Math.sin(x)',
    'x.constructor',
    'sin(',
    '',
    '1+'.repeat(60) + '0',
  ]) {
    assert.throws(() => parseFunction(bad), /函数/);
  }
});

test('plot splits discontinuities even between samples and locates a point by function number', () => {
  for (const [expr, pole] of [
    ['1/x', 0],
    ['1/(x-0.013)', 0.013],
  ]) {
    const g = compileFigure(plot(expr));
    const curves = g.parts.filter((e) => e.weight === 3.8);
    assert.equal(curves.length, 2);
    const px = 112 + (944 * (pole + 5)) / 10;
    assert.ok(curves[0].x + curves[0].w < px && curves[1].x > px);
  }
  const spec = plot('1/x');
  spec.marks.push({ type: 'function', expr: 'x^2-4*x+3' });
  spec.points = [{ id: 'P', op: 'onFunction', curve: 2, x: 2 }];
  assert.deepEqual(compileFigure(spec).facts[0], 'P≈(2,-1)');
  spec.points[0] = { id: 'P', op: 'onFunction', x: 0 };
  assert.throws(() => compileFigure(spec), /没有有限值/);
  assert.throws(() => compileFigure({ ...plot('x'), range: undefined }), /range/);
  assert.throws(() => compileFigure(plot('sqrt(x)', [-10, -1, 0, 2])), /没有可见/);
});

test('measured data honors unequal x intervals and signals clipping', () => {
  const spec = { id: 'sales', kind: 'plot', marks: [{ type: 'line', values: [0, 1, 1, 3, 4, 2] }] };
  const g = compileFigure(spec);
  const [a, b, c] = absolutePoints(g.parts.find((e) => e.weight === 3.8));
  near((b[0] - a[0]) / (c[0] - a[0]), 0.25);
  near((a[1] - c[1]) / (a[1] - b[1]), 0.5);
  assert.match(compileFigure({ ...spec, range: [1, 4, 0, 4] }).notes.join(''), /裁切/);
  assert.throws(() => compileFigure({ ...spec, range: [1, 1, -1, 5] }), /跨度/);
});

test('branch and return paths in both flow directions avoid unrelated nodes', () => {
  for (const direction of ['LR', 'TB']) {
    const g = compileFigure({ ...workflow, direction });
    const arrows = g.parts.filter((p) => p.type === 'arrow');
    const nodes = g.parts.filter((p) => ['rect', 'diamond', 'ellipse'].includes(p.type));
    assert.equal(nodes.length, workflow.nodes.length);
    assert.equal(arrows.length, workflow.edges.length);
    const loop = absolutePoints(arrows.at(-1));
    const axis = direction === 'LR' ? 1 : 0;
    assert.ok(loop[2][axis] > loop[0][axis], 'lower branch should return below the nodes');
    for (const [i, arrow] of arrows.entries()) {
      const path = absolutePoints(arrow),
        edge = workflow.edges[i];
      for (const [j, from] of path.slice(0, -1).entries()) {
        const to = path[j + 1];
        assert.ok(Math.abs(from[0] - to[0]) < 1e-6 || Math.abs(from[1] - to[1]) < 1e-6);
        for (const node of nodes)
          if (![edge.from, edge.to].includes(node.text)) assert.equal(clip(from, to, node), null);
      }
    }
  }
  assert.throws(() => compileFigure({ ...workflow, edges: [{ from: 'oops', to: 'done' }] }), /不存在/);
  assert.throws(() => compileFigure({ ...workflow, nodes: [{ id: 'A' }, { id: 'A' }] }), /重复/);
  assert.throws(() => compileFigure({ ...workflow, points: [] }), /不支持/);
});

test('long horizontal and vertical workflows do not shrink on successive reloads', () => {
  const nodes = Array.from({ length: 9 }, (_, index) => ({ id: String(index) }));
  const edges = nodes.slice(1).map((n, j) => ({ from: String(j), to: n.id }));
  for (const direction of ['LR', 'TB']) {
    const item = makeElement({
      type: 'figure',
      id: 'flow',
      figure: { id: 'flow', kind: 'flow', direction, nodes, edges },
    });
    const reloaded = sanitizeCanonicalElement(item);
    assert.deepEqual([reloaded.w, reloaded.h], [item.w, item.h]);
  }
});

test('drawing hints use the actual polyline path and ignore unrelated changes', () => {
  const a = makeElement({ type: 'rect', text: '待审批', id: 'a', x: 30, y: 30, w: 120, h: 80 });
  const b = makeElement({ type: 'text', text: '重合', id: 'b', x: 63, y: 52, w: 100, h: 50 });
  const hit = makeElement({ type: 'arrow', id: 'c', points: [0, 20, 0, 70, 220, 70] });
  const miss = makeElement({ type: 'arrow', id: 'd', points: [0, 20, 0, 160, 220, 160] });
  assert.match(drawingWarnings([a, b, hit]), /文字可能重叠.*c 可能穿过 a/);
  assert.equal(drawingWarnings([a, miss]), '');
  assert.equal(drawingWarnings([a, b, hit, miss], new Set(['d'])), '');
});

test('figure patches and handles preserve proportions; restore recompiles instead of trusting render data', () => {
  const item = makeElement({ id: 'tri', type: 'figure', figure: triangle() });
  const resized = patchElement(item, { w: 560 });
  assert.equal(resized.h, 360);
  for (const handle of ['e', 's', 'se']) {
    const box = resizeBox(resized, handle, { x: item.x + 840, y: item.y + 540 });
    near(box.w, 840);
    near(box.h, 540);
  }
  assert.throws(() => patchElement(item, { text: 'new' }), /重绘/);
  const safe = sanitizeCanonicalElement({ ...item, scene: { parts: [] } });
  assert.deepEqual(safe.scene, item.scene);
  assert.throws(() => compileFigure({ ...triangle(), scene: {} }), /不支持/);
});

test('figure tool updates one definition in place, preserves annotations, and recovers from disk', async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), 'dsh-figure-'));
  const board = createBoardService({ dataDir });
  const reload = createBoardService({ dataDir });
  t.after(async () => {
    board.dispose();
    reload.dispose();
    await rm(dataDir, { recursive: true, force: true });
  });
  const [tool] = createWhiteboardTools(board);
  const run = (args) => tool.execute(args, { agent: { id: 'qa' } });
  const put = (figure) => run({ action: 'figure', figure });
  board.setView('qa', { cx: 200, cy: 10, width: 1300, height: 900 });
  const res = await put(triangle());
  assert.equal(res.elements[0].x, -360);
  assert.match(tool.output.render({ action: 'figure' }, res)[0].text, /H≈\(3,0\)/);
  const note = { id: 'note', type: 'text', text: '观察这里', x: 120, y: 80 };
  await board.mutate('qa', [{ type: 'add', elements: [note] }], 'user');
  const update = await put(triangle(6));
  assert.match(update.message, /H≈\(6,0\)/);
  assert.equal(update.elements[0].x, -360);
  const original = await board.get('qa');
  assert.deepEqual(
    original.elements.map((e) => e.id),
    ['tri', 'note'],
  );
  const got = await run({ action: 'get', ids: ['tri'] });
  assert.deepEqual(got.elements[0].figure, triangle(6));
  assert.ok(!('scene' in got.elements[0]));
  await assert.rejects(put({ ...triangle(), id: 'note' }), /占用/);
  await assert.rejects(put(triangle(0)), /不同的点/);
  assert.equal((await board.get('qa')).revision, original.revision);
  const newFig = await put(workflow);
  assert.ok(newFig.elements[0].x >= original.elements[0].x + original.elements[0].w);
  const [file] = await readdir(dataDir);
  assert.doesNotMatch(await readFile(join(dataDir, file), 'utf8'), /"scene":/);
  assert.deepEqual((await reload.get('qa')).elements, (await board.get('qa')).elements);
});
