import { BOARD_HEIGHT, BOARD_WIDTH, PALETTE, WORLD_MAX, WORLD_MIN } from './constants.js';

export const FONT_FAMILY = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", system-ui, sans-serif';

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
}

export function cssColor(element, name, fallback) {
  if (!element || typeof getComputedStyle !== 'function') return fallback;
  const value = getComputedStyle(element).getPropertyValue(name).trim();
  return value || fallback;
}

export function readTheme(stage) {
  return {
    ink: cssColor(stage, '--dsw-alias-label-primary', '#0f172a'),
    secondary: cssColor(stage, '--dsw-alias-label-secondary', '#64748b'),
    brand: cssColor(stage, '--dsw-alias-brand-primary', '#3b82f6'),
    paper: cssColor(stage, '--dsw-alias-bg-layer-1', '#ffffff'),
    border: cssColor(stage, '--dsw-alias-border-l2', '#cbd5e1'),
    grid: cssColor(stage, '--dsw-alias-border-l2', '#cbd5e1'),
  };
}

export function strokeColor(theme, color) {
  if (color === 'ink') return theme.ink;
  return PALETTE[color]?.hex ?? PALETTE.blue.hex;
}

export function roundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(Math.max(0, r), w / 2, h / 2);
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, radius);
    return;
  }
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function wrapText(ctx, text, maxWidth) {
  const lines = [];
  for (const paragraph of String(text ?? '').split('\n')) {
    if (paragraph === '') {
      lines.push('');
      continue;
    }
    let line = '';
    for (const char of Array.from(paragraph)) {
      const candidate = line + char;
      if (line && ctx.measureText(candidate).width > maxWidth) {
        lines.push(line);
        line = char;
      } else {
        line = candidate;
      }
    }
    lines.push(line);
  }
  return lines;
}

/** Estimate the box height needed to show all wrapped text at the current width. */
export function estimateTextHeight(element, text) {
  const fontSize = element.fontSize || 24;
  const padding = element.type === 'sticky' ? 18 : 4;
  const innerW = Math.max(20, element.w - padding * 2);
  if (typeof document === 'undefined') return element.h;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return element.h;
  if (element.lesson) return clamp(lessonLayout(ctx, { ...element, text }).height, 48, BOARD_HEIGHT);
  ctx.font = `${element.type === 'sticky' ? 600 : 500} ${fontSize}px ${FONT_FAMILY}`;
  const lines = wrapText(ctx, text, innerW);
  return clamp(Math.ceil(lines.length * fontSize * 1.34 + padding * 2 + 8), 24, BOARD_HEIGHT);
}

function layoutTextBlock(ctx, content, innerW, fontSize, align) {
  ctx.font = `${align === 'center' ? 600 : 500} ${fontSize}px ${FONT_FAMILY}`;
  ctx.textAlign = align === 'center' ? 'center' : 'left';
  return { lines: wrapText(ctx, content, innerW), lineHeight: fontSize * 1.34 };
}

// Plain text has a resizable editing area. Its unused space should not decide
// page orientation or shrink the printed drawing. Keep the original wrap width.
export function printedTextBounds(ctx, element) {
  const { x, y, w, h, text, align } = element;
  const { lines, lineHeight } = layoutTextBlock(ctx, text, Math.max(1, w - 8), element.fontSize || 24, align);
  const origin = x + (align === 'center' ? w / 2 : 4);
  let left = x + w;
  let right = x;
  for (const line of lines) {
    const metrics = ctx.measureText(line);
    left = Math.min(left, origin - metrics.actualBoundingBoxLeft);
    right = Math.max(right, origin + metrics.actualBoundingBoxRight);
  }
  if (!(right > left)) return element;
  return { x: left, y, w: right - left, h: Math.min(h, lines.length * lineHeight + 8) };
}

function drawTextBlock(ctx, text, x, y, w, h, fontSize, color, align, theme, { padding = 10, valign = 'center', placeholder = '', placeholderOpacity = 0.45, opacity = 1 } = {}) {
  const innerX = x + padding;
  const innerY = y + padding;
  const innerW = Math.max(1, w - padding * 2);
  const innerH = Math.max(1, h - padding * 2);
  const content = text && text.length > 0 ? text : placeholder;
  if (!content) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(innerX - 2, innerY - 2, innerW + 4, innerH + 4);
  ctx.clip();
  const { lines, lineHeight } = layoutTextBlock(ctx, content, innerW, fontSize, align);
  ctx.textBaseline = 'alphabetic';
  const totalHeight = lines.length * lineHeight;
  const startY = valign === 'top' ? innerY + fontSize : innerY + Math.max(fontSize, (innerH - totalHeight) / 2 + fontSize * 0.86);
  ctx.fillStyle = color;
  ctx.globalAlpha = (text && text.length > 0 ? 1 : placeholderOpacity) * opacity;
  lines.forEach((line, index) => {
    const tx = align === 'center' ? innerX + innerW / 2 : innerX;
    ctx.fillText(line, tx, startY + index * lineHeight, innerW);
  });
  ctx.restore();
}

// Wrap the complete row once so letters do not jump while the pen advances.
const rowLayouts = new WeakMap();

function lessonLayout(ctx, element) {
  if (rowLayouts.has(element)) return rowLayouts.get(element);
  const [work, ...notes] = element.text.split('\n');
  const size = element.fontSize;
  const noteSize = Math.round(size * 0.7);
  const width = Math.max(20, element.w - 70);
  const mainFont = `600 ${size}px ${FONT_FAMILY}`;
  const noteFont = `500 ${noteSize}px ${FONT_FAMILY}`;
  ctx.font = mainFont;
  const main = wrapText(ctx, work, width);
  ctx.font = noteFont;
  const why = notes.length ? wrapText(ctx, notes.join('\n'), width) : [];
  const height = Math.ceil(19 + (main.length * size + why.length * noteSize) * 1.34);
  const layout = { main, why, mainFont, noteFont, noteSize, height };
  rowLayouts.set(element, layout);
  return layout;
}

function drawLesson(ctx, element, theme, color, reveal) {
  const { x, y, w, h, fontSize } = element;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const { main, why, mainFont, noteFont, noteSize } = lessonLayout(ctx, element);
  const number = String(element.lesson.number).padStart(2, '0');
  ctx.font = `600 19px ${FONT_FAMILY}`;
  ctx.textBaseline = 'top';
  ctx.fillStyle = theme.brand;
  ctx.fillText(number, x + 4, y + 13, 34);
  ctx.fillStyle = theme.border;
  ctx.fillRect(x + 15, y + 42, 2, Math.max(0, h - 53));
  let top = y + 6;
  const paint = (lines, font, size, ink, fraction) => {
    ctx.font = font;
    ctx.fillStyle = ink;
    let remaining = Math.ceil(lines.join('').length * clamp(fraction, 0, 1));
    for (const line of lines) {
      const text = remaining >= line.length ? line : Array.from(line).slice(0, Math.max(0, remaining)).join('');
      if (text) ctx.fillText(text, x + 56, top);
      remaining -= line.length;
      top += size * 1.34;
    }
  };
  paint(main, mainFont, fontSize, color, reveal / 0.5);
  top += 6;
  paint(why, noteFont, noteSize, theme.secondary, (reveal - 0.5) / 0.5);
  ctx.restore();
}

export function absolutePoints(element) {
  const points = element.points?.length ? element.points : [0, 1, 1, 0];
  const out = [];
  for (let index = 0; index + 1 < points.length; index += 2) {
    out.push([element.x + element.w * points[index], element.y + element.h * points[index + 1]]);
  }
  return out;
}

function drawStroke(ctx, pts) {
  if (pts.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  if (pts.length === 2) {
    ctx.lineTo(pts[1][0], pts[1][1]);
  } else {
    for (let index = 1; index < pts.length - 1; index += 1) {
      const midX = (pts[index][0] + pts[index + 1][0]) / 2;
      const midY = (pts[index][1] + pts[index + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[index][0], pts[index][1], midX, midY);
    }
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  }
  ctx.stroke();
}

/** Return the leading fraction of a freehand polyline, interpolating the last segment. */
function partialStrokePoints(points, progress) {
  if (progress >= 1 || points.length < 2) return points;
  const lengths = [];
  let total = 0;
  for (let index = 1; index < points.length; index += 1) {
    const length = Math.hypot(points[index][0] - points[index - 1][0], points[index][1] - points[index - 1][1]);
    lengths.push(length);
    total += length;
  }
  if (total <= 0) return points.slice(0, 2);
  let remaining = total * Math.max(0, progress);
  const out = [points[0]];
  for (let index = 1; index < points.length; index += 1) {
    const length = lengths[index - 1];
    if (remaining >= length) {
      out.push(points[index]);
      remaining -= length;
      continue;
    }
    const fraction = length > 0 ? remaining / length : 0;
    out.push([
      points[index - 1][0] + (points[index][0] - points[index - 1][0]) * fraction,
      points[index - 1][1] + (points[index][1] - points[index - 1][1]) * fraction,
    ]);
    break;
  }
  return out;
}

/** Draw one canonical whiteboard element on a 2D canvas already scaled to board coordinates. */
export function drawElement(ctx, element, theme, { placeholder = '', placeholderOpacity = 0.45, skipText = false, reveal = 1, printing = false } = {}) {
  const opacity = clamp(Number.isFinite(reveal) ? reveal : 1, 0, 1);
  if (opacity <= 0) return;
  const color = strokeColor(theme, element.color);
  const textColor = element.color === 'ink' ? theme.ink : (PALETTE[element.color]?.text ?? color);
  const fontSize = element.fontSize || 24;
  if (printing && !element.text) skipText = true;
  const textOpts = {
    placeholder: element.type === 'text' ? (placeholder || 'Text') : element.type === 'sticky' ? (placeholder || 'Note') : '',
    placeholderOpacity,
    opacity,
  };
  switch (element.type) {
    case 'figure': {
      if (!element.scene) break;
      const { width, height, parts } = element.scene;
      const k = Math.min(element.w / width, element.h / height);
      ctx.save();
      ctx.translate(element.x, element.y);
      ctx.scale(k, k);
      for (const [i, part] of parts.entries()) {
        const progress = clamp(opacity * 1.35 - i / parts.length * .35, 0, 1);
        if (part.halo && progress > 0) {
          ctx.save();
          ctx.globalAlpha = .94 * progress;
          ctx.fillStyle = theme.paper;
          ctx.fillRect(part.x + 3, part.y + 5, part.w - 6, part.h - 10);
          ctx.restore();
        }
        drawElement(ctx, part, theme, { reveal: progress, printing: true });
      }
      ctx.restore();
      break;
    }
    case 'text': {
      if (element.lesson && !skipText) {
        drawLesson(ctx, element, theme, textColor, opacity);
        break;
      }
      if (!skipText) drawTextBlock(ctx, element.text, element.x, element.y, element.w, element.h, fontSize, textColor, element.align || 'left', theme, { padding: 4, valign: 'top', ...textOpts });
      break;
    }
    case 'sticky': {
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.save();
      ctx.shadowColor = printing ? 'transparent' : 'rgba(15, 23, 42, 0.16)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 7;
      roundedRect(ctx, element.x, element.y, element.w, element.h, 12);
      ctx.fillStyle = PALETTE[element.color]?.sticky ?? PALETTE.amber.sticky;
      ctx.fill();
      ctx.restore();
      ctx.save();
      roundedRect(ctx, element.x, element.y, element.w, element.h, 12);
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.10)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
      if (!skipText) drawTextBlock(ctx, element.text, element.x, element.y, element.w, element.h, fontSize, '#263241', element.align || 'left', theme, { padding: 18, valign: 'center', placeholder: textOpts.placeholder || 'Write an idea', placeholderOpacity: 0.42, opacity });
      ctx.restore();
      break;
    }
    case 'rect': {
      ctx.save();
      ctx.globalAlpha = opacity;
      roundedRect(ctx, element.x, element.y, element.w, element.h, 18);
      ctx.save();
      ctx.globalAlpha = 0.10 * opacity;
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.2;
      ctx.setLineDash(element.style === 'dashed' ? [12, 9] : []);
      ctx.stroke();
      ctx.restore();
      if (!skipText) drawTextBlock(ctx, element.text, element.x, element.y, element.w, element.h, fontSize, textColor, element.align || 'center', theme, { padding: 14, opacity });
      ctx.restore();
      break;
    }
    case 'ellipse': {
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.beginPath();
      ctx.ellipse(element.x + element.w / 2, element.y + element.h / 2, element.w / 2, element.h / 2, 0, 0, Math.PI * 2);
      ctx.save();
      ctx.globalAlpha = (element.dot ? 1 : 0.10) * opacity;
      ctx.fillStyle = color;
      if (!element.outline) ctx.fill();
      ctx.restore();
      if (element.dot) {
        ctx.restore();
        break;
      }
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.2;
      ctx.setLineDash(element.style === 'dashed' ? [12, 9] : []);
      ctx.stroke();
      ctx.restore();
      if (!skipText) drawTextBlock(ctx, element.text, element.x + element.w * 0.13, element.y, element.w * 0.74, element.h, fontSize, textColor, element.align || 'center', theme, { padding: 4, opacity });
      ctx.restore();
      break;
    }
    case 'diamond': {
      ctx.save();
      ctx.globalAlpha = opacity;
      const cx = element.x + element.w / 2;
      const cy = element.y + element.h / 2;
      ctx.beginPath();
      ctx.moveTo(cx, element.y);
      ctx.lineTo(element.x + element.w, cy);
      ctx.lineTo(cx, element.y + element.h);
      ctx.lineTo(element.x, cy);
      ctx.closePath();
      ctx.save();
      ctx.globalAlpha = 0.10 * opacity;
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.2;
      ctx.lineJoin = 'round';
      ctx.setLineDash(element.style === 'dashed' ? [12, 9] : []);
      ctx.stroke();
      ctx.restore();
      if (!skipText) drawTextBlock(ctx, element.text, element.x + element.w * 0.18, element.y, element.w * 0.64, element.h, fontSize, textColor, element.align || 'center', theme, { padding: 4, opacity });
      ctx.restore();
      break;
    }
    case 'line':
    case 'arrow': {
      const pts = partialStrokePoints(absolutePoints(element), opacity);
      if (pts.length < 2) break;
      const end = pts.at(-1);
      let last = pts.length - 2;
      while (last >= 0 && pts[last][0] === end[0] && pts[last][1] === end[1]) last--;
      if (last < 0) break;
      const start = pts[last];
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = element.weight ?? 3.6;
      if (element.weight === 1) ctx.globalAlpha = .32;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash(element.style === 'dashed' ? [12, 9] : []);
      ctx.beginPath();
      ctx.moveTo(...pts[0]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(...pts[i]);
      ctx.stroke();
      if (element.type === 'arrow' && opacity > 0.88) {
        ctx.globalAlpha = clamp((opacity - 0.88) / 0.12, 0, 1);
        ctx.setLineDash([]);
        const angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
        const head = Math.min(24, Math.max(12, Math.hypot(end[0] - start[0], end[1] - start[1]) * 0.22));
        ctx.beginPath();
        ctx.moveTo(end[0] - head * Math.cos(angle - 0.48), end[1] - head * Math.sin(angle - 0.48));
        ctx.lineTo(end[0], end[1]);
        ctx.lineTo(end[0] - head * Math.cos(angle + 0.48), end[1] - head * Math.sin(angle + 0.48));
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case 'draw': {
      if (opacity <= 0) break;
      const points = partialStrokePoints(absolutePoints(element), opacity);
      if (points.length < 2) break;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      drawStroke(ctx, points);
      ctx.restore();
      break;
    }
    default:
      break;
  }
}

export function drawSelection(ctx, elements, selectedIds, theme, scale) {
  const selected = elements.filter(element => selectedIds.includes(element.id));
  if (selected.length === 0) return;
  const pad = 8 / Math.max(scale, 0.25);
  const stroke = theme.brand;
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6 / Math.max(scale, 0.25);
  ctx.setLineDash([6 / Math.max(scale, 0.25), 5 / Math.max(scale, 0.25)]);
  for (const element of selected) {
    roundedRect(ctx, element.x - pad * 0.35, element.y - pad * 0.35, element.w + pad * 0.7, element.h + pad * 0.7, 8 / Math.max(scale, 0.25));
    ctx.stroke();
  }
  ctx.restore();
  if (selected.length === 1) {
    const box = selected[0];
    const handles = handlePoints(box, pad);
    const size = 9 / Math.max(scale, 0.25);
    ctx.save();
    for (const point of Object.values(handles)) {
      roundedRect(ctx, point.x - size / 2, point.y - size / 2, size, size, size * 0.28);
      ctx.fillStyle = theme.paper;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.8 / Math.max(scale, 0.25);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function handlePoints(element, pad = 10) {
  const left = element.x - pad * 0.35;
  const top = element.y - pad * 0.35;
  const right = element.x + element.w + pad * 0.35;
  const bottom = element.y + element.h + pad * 0.35;
  const cx = (left + right) / 2;
  const cy = (top + bottom) / 2;
  return {
    nw: { x: left, y: top }, n: { x: cx, y: top }, ne: { x: right, y: top },
    e: { x: right, y: cy }, se: { x: right, y: bottom }, s: { x: cx, y: bottom },
    sw: { x: left, y: bottom }, w: { x: left, y: cy },
  };
}

export function hitHandle(element, x, y, scale) {
  const radius = 11 / Math.max(scale, 0.25);
  const handles = handlePoints(element, 8 / Math.max(scale, 0.25));
  for (const [name, point] of Object.entries(handles)) {
    if (Math.hypot(point.x - x, point.y - y) <= radius) return name;
  }
  return null;
}

function distanceToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSq = dx * dx + dy * dy;
  if (lengthSq === 0) return Math.hypot(px - ax, py - ay);
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / lengthSq, 0, 1);
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function containsPoint(element, x, y, tolerance = 10) {
  if (element.type === 'line' || element.type === 'arrow' || element.type === 'draw') {
    const points = absolutePoints(element);
    const limit = Math.max(10, tolerance);
    for (let index = 0; index + 1 < points.length; index += 1) {
      if (distanceToSegment(x, y, points[index][0], points[index][1], points[index + 1][0], points[index + 1][1]) <= limit) return true;
    }
    return false;
  }
  const margin = Math.min(tolerance, 6);
  return x >= element.x - margin && x <= element.x + element.w + margin
    && y >= element.y - margin && y <= element.y + element.h + margin;
}

export function hitElement(elements, x, y, tolerance = 10) {
  for (let index = elements.length - 1; index >= 0; index -= 1) {
    if (containsPoint(elements[index], x, y, tolerance)) return elements[index];
  }
  return null;
}

export function elementsIntersecting(elements, rect) {
  const left = Math.min(rect.x1, rect.x2);
  const right = Math.max(rect.x1, rect.x2);
  const top = Math.min(rect.y1, rect.y2);
  const bottom = Math.max(rect.y1, rect.y2);
  return elements.filter(element => element.x <= right && element.x + element.w >= left && element.y <= bottom && element.y + element.h >= top).map(element => element.id);
}

export function resizeBox(original, handle, point) {
  let left = original.x;
  let top = original.y;
  let right = original.x + original.w;
  let bottom = original.y + original.h;
  const minW = 8;
  const minH = 8;
  if (handle.includes('w')) left = clamp(point.x, WORLD_MIN, right - minW);
  if (handle.includes('e')) right = clamp(point.x, left + minW, WORLD_MAX);
  if (handle.includes('n')) top = clamp(point.y, WORLD_MIN, bottom - minH);
  if (handle.includes('s')) bottom = clamp(point.y, top + minH, WORLD_MAX);
  if (original.type === 'figure') {
    const k = clamp(Math.min(/[ew]/.test(handle) ? (right - left) / original.w : Infinity,
      /[ns]/.test(handle) ? (bottom - top) / original.h : Infinity),
      Math.max(minW / original.w, minH / original.h), Math.min(BOARD_WIDTH / original.w, BOARD_HEIGHT / original.h));
    const w = original.w * k, h = original.h * k;
    return { x: handle.includes('w') ? right - w : left, y: handle.includes('n') ? bottom - h : top, w, h };
  }
  return { x: left, y: top, w: right - left, h: bottom - top };
}

export function moveBox(original, dx, dy) {
  return {
    x: clamp(original.x + dx, WORLD_MIN, WORLD_MAX - original.w),
    y: clamp(original.y + dy, WORLD_MIN, WORLD_MAX - original.h),
  };
}

export function draftConnector(type, from, to) {
  const minX = Math.min(from.x, to.x);
  const minY = Math.min(from.y, to.y);
  const rawW = Math.abs(to.x - from.x);
  const rawH = Math.abs(to.y - from.y);
  const x = rawW < 2 ? minX - 1 : minX;
  const y = rawH < 2 ? minY - 1 : minY;
  const w = Math.max(2, rawW);
  const h = Math.max(2, rawH);
  return {
    id: 'draft', type, x, y, w, h, text: '', color: 'ink', fontSize: 22, align: 'center', style: 'solid',
    points: [(from.x - x) / w, (from.y - y) / h, (to.x - x) / w, (to.y - y) / h],
  };
}

export function draftDraw(flatPoints, color) {
  const abs = [];
  for (let index = 0; index + 1 < flatPoints.length; index += 2) abs.push([flatPoints[index], flatPoints[index + 1]]);
  if (abs.length === 0) return null;
  const xs = abs.map(point => point[0]);
  const ys = abs.map(point => point[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const rawW = maxX - minX;
  const rawH = maxY - minY;
  const x = rawW < 2 ? minX - 1 : minX;
  const y = rawH < 2 ? minY - 1 : minY;
  const w = Math.max(2, rawW);
  const h = Math.max(2, rawH);
  const points = [];
  for (const [px, py] of abs) points.push((px - x) / w, (py - y) / h);
  return { id: 'draft', type: 'draw', x, y, w, h, text: '', color, fontSize: 22, align: 'left', style: 'solid', points };
}

export function elementPatch(element) {
  return {
    x: element.x, y: element.y, w: element.w, h: element.h, text: element.text,
    color: element.color, fontSize: element.fontSize, align: element.align, style: element.style,
  };
}
