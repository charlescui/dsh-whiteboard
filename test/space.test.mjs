import assert from 'node:assert/strict';
import test from 'node:test';
import { contentBounds, fallbackBounds, nextBlankArea, resizeView } from '../client/src/space.js';

test('fullscreen keeps manual zoom and the same center through multiple resize events', () => {
  const small = { width: 1152, height: 660 };
  const wide = { width: 1712, height: 752 };
  const full = { width: 1920, height: 986 };
  const start = { scale: 1.45, tx: -620, ty: 331 };
  const end = resizeView(resizeView(start, small, wide), wide, full);
  const center = ({ tx, ty, scale }, { width, height }) => [(width / 2 - tx) / scale, (height / 2 - ty) / scale];
  assert.equal(end.scale, start.scale);
  assert.deepEqual(center(end, full), center(start, small));
  assert.deepEqual(resizeView(end, full, small), start);
});

test('client canvas helpers find content bounds and blank areas on a continuous plane', () => {
  assert.equal(contentBounds([]), null);
  const elements = [
    { x: 100, y: 50, w: 200, h: 80 },
    { x: 1800, y: 120, w: 320, h: 100 },
  ];
  assert.deepEqual(contentBounds(elements), { x: 100, y: 50, w: 2020, h: 170 });
  assert.deepEqual(nextBlankArea(elements), { id: 'right', label: '内容右侧', x: 2360, y: 50, w: 1200, h: 800 });
  assert.deepEqual(nextBlankArea([]), { id: 'center', label: '画布中央', x: 0, y: 0, w: 1200, h: 800 });
  assert.deepEqual(fallbackBounds(), { x: 0, y: 0, w: 1600, h: 1000 });
});
