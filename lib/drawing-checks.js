import { clip, labelWidth } from './figures/scene.js';

// Estimate only the occupied text, not the whole resizable editing box.
// These checks are hints. An intentional overlap must remain editable.
function textBox(e) {
  const size = e.fontSize;
  const lines = e.text.split('\n');
  const w = Math.min(e.w, Math.max(...lines.map((line) => labelWidth(line, size))));
  const h = Math.min(e.h, size * 1.34 * lines.length);
  return {
    x: e.align === 'center' ? e.x + (e.w - w) / 2 : e.x,
    y: e.type === 'text' ? e.y + 4 : e.y + (e.h - h) / 2,
    w,
    h,
  };
}

function crosses(line, box) {
  if (line.x > box.x + box.w || line.x + line.w < box.x || line.y > box.y + box.h || line.y + line.h < box.y)
    return false;
  let prev;
  for (let i = 0; i < line.points.length; i += 2) {
    const next = [line.x + line.w * line.points[i], line.y + line.h * line.points[i + 1]];
    if (prev && clip(prev, next, box)) return true;
    prev = next;
  }
  return false;
}

export function drawingWarnings(elements, changed = null) {
  const notes = [];
  const labels = [],
    lines = [];
  for (const e of elements) {
    if (e.type === 'figure') {
      if (!changed || changed.has(e.id)) {
        for (const note of e.scene.notes) notes.push(e.id + ' ' + note);
      }
    } else if (e.type === 'arrow' || e.type === 'line') lines.push(e);
    else if (e.text && !e.lesson) labels.push({ id: e.id, ...textBox(e) });
  }
  const relevant = (a, b) => !changed || changed.has(a.id) || changed.has(b.id);
  for (const [i, a] of labels.entries()) {
    for (const b of labels.slice(i + 1)) {
      if (!relevant(a, b)) continue;
      const dx = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const dy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (dx > 8 && dy > 5) notes.push(a.id + ' 与 ' + b.id + ' 文字可能重叠');
    }
    for (const line of lines) {
      if (relevant(a, line) && crosses(line, a)) notes.push(line.id + ' 可能穿过 ' + a.id + ' 的文字');
    }
    if (notes.length >= 5) break;
  }
  return notes.length ? ' 请核对布局。' + notes.slice(0, 5).join('。') + '。' : '';
}
