// A figure has its own coordinate space. The browser only needs ordinary
// drawing primitives, never an expression interpreter or a layout engine.
export function check(condition, message) {
  if (!condition) throw new Error('精确绘图：' + message);
}

export function number(n, what) {
  check(Number.isFinite(n) && Math.abs(n) <= 1e9, what + ' 须为有限数值，绝对值不超过 10⁹');
  return n;
}

export function labelWidth(text, size) {
  return (
    Math.ceil(
      Array.from(text).reduce(
        (n, ch) => n + (/[il.,\s:|]/.test(ch) ? 0.43 : /[a-z0-9()=+-]/.test(ch) ? 0.69 : 1.06),
        0,
      ) * size,
    ) + 14
  );
}

const overlaps = (a, b) =>
  a.x < b.x + b.w + 4 && b.x < a.x + a.w + 4 && a.y < b.y + b.h + 4 && b.y < a.y + a.h + 4;

// Clip a segment against a rectangle. Both data plotting and the label
// collision test need true segment intersections, not just bounding boxes.
export function clip(a, b, { x, y, w, h }) {
  let lo = 0,
    hi = 1;
  const dx = b[0] - a[0],
    dy = b[1] - a[1];
  for (const [p, q] of [
    [-dx, a[0] - x],
    [dx, x + w - a[0]],
    [-dy, a[1] - y],
    [dy, y + h - a[1]],
  ]) {
    if (p === 0) {
      if (q < 0) return null;
      continue;
    }
    if (p < 0) lo = Math.max(lo, q / p);
    else hi = Math.min(hi, q / p);
    if (lo > hi) return null;
  }
  return [lo, hi].map((t) => [a[0] + dx * t, a[1] + dy * t]);
}

export function scene(width, height, title) {
  const parts = [],
    labels = [],
    obstacles = [],
    segments = [],
    notes = [],
    facts = [];
  function line(points, color = 'blue', style = 'solid', arrow = false, weight = 3.6) {
    const path = points.filter(([x, y], i) => !i || x !== points[i - 1][0] || y !== points[i - 1][1]);
    if (path.length < 2) return;
    const xs = path.map((p) => p[0]),
      ys = path.map((p) => p[1]);
    const x = Math.min(...xs),
      y = Math.min(...ys);
    const w = Math.max(1, Math.max(...xs) - x),
      h = Math.max(1, Math.max(...ys) - y);
    const coords = path.flatMap(([px, py]) => [(px - x) / w, (py - y) / h]);
    parts.push({ type: arrow ? 'arrow' : 'line', color, style, weight, x, y, w, h, points: coords });
    if (weight > 1.5) for (let i = 1; i < path.length; i++) segments.push([path[i - 1], path[i]]);
    check(parts.length <= 240, '图形过于复杂，请分图或缩小函数定义域');
  }
  function shape(type, box, color, text = '', fontSize = 22, extra = {}) {
    const item = { type, ...box, color, text, fontSize, ...extra };
    parts.push(item);
    if (!extra.outline) obstacles.push(item);
  }
  function label(text, cx, cy, size = 21, color = 'ink', halo = false, align = 'center') {
    if (!text) return;
    check(!/[\n\r]/.test(text), '标题和标注请使用单行文字');
    const w = labelWidth(text, size),
      h = Math.ceil(size * 1.45) + 8;
    const x = align === 'left' ? cx : cx - w / 2;
    const item = { type: 'text', text, x, y: cy - h / 2, w, h, fontSize: size, align, color, halo };
    labels.push(item);
    obstacles.push(item);
  }
  function annotate(text, targets, color, size = 21) {
    if (!text) return;
    const w = labelWidth(text, size),
      h = Math.ceil(size * 1.45) + 8;
    let best;
    for (const [cx, cy] of targets) {
      const x = Math.max(0, Math.min(width - w, cx - w / 2));
      const y = Math.max(0, Math.min(height - h, cy - h / 2));
      const box = { x, y, w, h };
      let score = obstacles.filter((a) => overlaps(a, box)).length * 100;
      if (segments.some(([a, b]) => clip(a, b, box))) score += 5;
      if (!best || score < best.score) best = { score, x, y };
      if (!score) break;
    }
    if (best.score >= 100) notes.push('检查标签间距：' + text);
    label(text, best.x + w / 2, best.y + h / 2, size, color, true);
  }
  function finish() {
    const items = [...parts, ...labels];
    check(items.length <= 280, '标注过多，请分图');
    for (const item of items) {
      check([item.x, item.y, item.w, item.h, ...(item.points ?? [])].every(Number.isFinite), '无法计算图形坐标');
      check(
        item.x >= -1 && item.y >= -1 && item.x + item.w <= width + 1 && item.y + item.h <= height + 1,
        '标注或图形超出区域，请缩短文字或扩大坐标范围',
      );
    }
    return { width, height, parts: items, notes: [...new Set(notes)].slice(0, 6), facts };
  }
  if (title) label(title, 28, 32, 27, 'ink', false, 'left');
  return { width, height, line, shape, label, annotate, finish, notes, facts };
}
