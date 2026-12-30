import assert from 'node:assert/strict';
import test from 'node:test';
import { inflateSync } from 'node:zlib';
import {
  a4Pdf, cropBounds, downloadExport, exportBounds, exportPlan, hasInk, paintExport,
} from '../client/src/board-export.js';

test('whole board export includes negative coordinates, offscreen objects and arrowheads', () => {
  assert.equal(exportBounds([]), null);
  const box = exportBounds([
    { type: 'rect', x: -500, y: -10, w: 80, h: 40 },
    { type: 'arrow', x: 300, y: 40, w: 110, h: 1 },
  ]);
  assert.deepEqual(box, { x: -516, y: -26, w: 942, h: 83 });
});

test('unused text-box width and empty hints never force a narrow column onto a landscape page', () => {
  const measure = {
    measureText(line) {
      const width = line.length * 10;
      const left = this.textAlign === 'center' ? width / 2 : 0;
      return { width, actualBoundingBoxLeft: left, actualBoundingBoxRight: width - left };
    },
  };
  const formula = { type: 'text', x: 50, y: 100, w: 600, h: 90, fontSize: 20, text: 'V=IR\nI=V/R' };
  const box = exportBounds([formula, { ...formula, x: -1000, text: '' }], measure);
  assert.equal(box.x, 49);
  assert.equal(box.w, 60);
  assert.equal(exportPlan(box).landscape, false);
  const centered = exportBounds([{ ...formula, align: 'center' }], measure);
  assert.equal(centered.x + centered.w / 2, formula.x + formula.w / 2);
  assert.equal(formula.w, 600);
});

test('crop in either direction maps the preview back to board coordinates and clips outside drags', () => {
  const source = { x: -200, y: 30, w: 1000, h: 800 };
  const start = { x: 0.25, y: 0.5 };
  const end = { x: 0.75, y: 1.3 };
  const expected = { x: 50, y: 430, w: 500, h: 400 };
  assert.deepEqual(cropBounds(source, start, end), expected);
  assert.deepEqual(cropBounds(source, end, start), expected);
  assert.deepEqual(cropBounds(source, { x: -1, y: -1 }, { x: 2, y: 2 }), source);
  assert.equal(cropBounds(source, start, { ...end, x: start.x }), null);
});

test('A4 fits without stretching, honors overrides and limits even world-size exports to 300 ppi', () => {
  for (const box of [{ w: 1000, h: 300 }, { w: 15, h: 45 }, { w: 30, h: 30 }, { w: 1e6, h: 1 }]) {
    for (const direction of ['auto', 'portrait', 'landscape']) {
      const plan = exportPlan(box, direction);
      const landscape = direction === 'auto' ? box.w > box.h : direction === 'landscape';
      assert.deepEqual([plan.pageW, plan.pageH], landscape ? [297, 210] : [210, 297]);
      const margin = Math.min(plan.pageW - plan.w, plan.pageH - plan.h) / 2;
      assert.ok(Math.abs(margin - 10) < 1e-8);
      assert.ok(Math.abs(plan.w * box.h - plan.h * box.w) < 1e-8);
      assert.equal(plan.width, Math.max(1, Math.round(plan.w * 300 / 25.4)));
      assert.equal(plan.height, Math.max(1, Math.round(plan.h * 300 / 25.4)));
      assert.ok(Math.max(plan.width, plan.height) <= 3272);
    }
  }
});

test('print rendering starts with white paper, skips empty text hints and uses the crop origin', () => {
  const calls = [];
  const ctx = {
    fillRect(...args) { calls.push([this.fillStyle, ...args]); },
    setTransform(...args) { calls.push(args); },
  };
  const canvas = { getContext: () => ctx };
  const box = { x: 20, y: -10, w: 100, h: 50 };
  paintExport(canvas, [{ ...box, type: 'text', text: '' }], box, { width: 300, height: 150 });
  assert.deepEqual(calls, [['#ffffff', 0, 0, 300, 150], [3, 0, 0, 3, -60, 30]]);
});

function testCanvas(ink) {
  const pixels = new Uint8ClampedArray(2 * 129 * 4).fill(255);
  if (ink) pixels.set([12, 90, 200, 255], pixels.length - 4);
  return {
    width: 2, height: 129,
    getContext: () => ({
      getImageData(_x, y, w, h) { return { data: pixels.slice(4 * w * y, 4 * w * (y + h)) }; },
    }),
  };
}

test('blank region detection checks the last partial strip for ink', () => {
  assert.equal(hasInk(testCanvas(false)), false);
  assert.equal(hasInk(testCanvas(true)), true);
});

test('one A4 PDF page has valid object offsets and preserves RGB exactly across strips', async () => {
  const pdf = await a4Pdf(testCanvas(true), exportPlan({ w: 2, h: 129 }));
  assert.equal(pdf.type, 'application/pdf');
  const bytes = Buffer.from(await pdf.arrayBuffer());
  const body = bytes.toString('latin1');
  assert.match(body, /^%PDF-1\.4/);
  assert.match(body, /\/MediaBox \[0 0 595\.2756 841\.8898\]/);
  assert.match(body, /\/Kids \[3 0 R\] \/Count 1/);
  const xref = Number(body.match(/startxref\n(\d+)\n%%EOF/)[1]);
  const entries = body.slice(xref).split('\n');
  assert.deepEqual(entries.slice(0, 2), ['xref', '0 6']);
  for (let i = 1; i <= 5; i++) {
    const offset = Number(entries[2 + i].slice(0, 10));
    assert.ok(body.startsWith(i + ' 0 obj\n', offset));
  }
  const match = /\/FlateDecode \/Length (\d+) >>\nstream\n/.exec(body);
  const start = match.index + match[0].length;
  const rgb = inflateSync(bytes.subarray(start, start + Number(match[1])));
  const expected = Buffer.alloc(2 * 129 * 3, 255);
  expected.set([12, 90, 200], expected.length - 3);
  assert.deepEqual(rgb, expected);
});

test('DSH receives the generated bytes, MIME type and filename, and returns the actual save result', async () => {
  const canvas = testCanvas(true);
  const plan = exportPlan({ w: 2, h: 129 });
  canvas.toBlob = (done, type) => done(new Blob(['sample'], { type }));
  for (const format of ['png', 'pdf']) {
    const filename = '白板.' + format;
    const result = format === 'pdf' ? { status: 'saved', path: filename } : { status: 'requested' };
    const files = { async save(source, mode) {
      assert.equal(mode, 'download');
      assert.equal(source.name, filename);
      const blob = await source.read();
      assert.equal(source.mediaType, format === 'png' ? 'image/png' : 'application/pdf');
      assert.equal(blob.type, source.mediaType);
      assert.ok(blob.size > 0);
      return result;
    } };
    assert.equal(await downloadExport(canvas, plan, format, filename, files), result);
  }
  canvas.toBlob = done => done(null);
  await assert.rejects(downloadExport(canvas, plan, 'png', 'x.png'), /encoding failed/);
});
