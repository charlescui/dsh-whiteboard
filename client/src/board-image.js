import { drawElement, readTheme } from './canvas-model.js';
import { contentBounds } from './space.js';

// Only rasterize board objects in the viewport. Never capture the app,
// composer, live transcript, or another window on the user's desktop.
export function boardImagePlan(board, view, mode, sent) {
  if (!board?.elements.length || mode === 'off' || !view?.width || !view.height) return null;
  const left = view.cx - view.width / 2;
  const top = view.cy - view.height / 2;
  const elements = board.elements.filter(e => e.x < left + view.width && e.x + e.w > left
    && e.y < top + view.height && e.y + e.h > top);
  if (!elements.length) return null;
  const signature = elements.filter(e => e.createdBy === 'user' || e.lesson?.edited)
    .map(e => e.id + ':' + e.updatedAt).join('|');
  if (mode !== 'always' && (!signature || signature === sent)) return null;
  // Crop empty margins without clipping annotations at the edge of the drawing.
  const bounds = contentBounds(elements);
  const x = Math.max(left, bounds.x - 36);
  const y = Math.max(top, bounds.y - 36);
  const w = Math.min(left + view.width, bounds.x + bounds.w + 36) - x;
  const h = Math.min(top + view.height, bounds.y + bounds.h + 36) - y;
  const scale = Math.min(3, 1536 / Math.max(w, h));
  return { elements, signature, x, y, scale, width: Math.min(1536, Math.ceil(w * scale)), height: Math.min(1536, Math.ceil(h * scale)) };
}

export function renderBoardImage(plan, revision) {
  const { width, height, x, y, scale } = plan;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const theme = readTheme(null);
  ctx.fillStyle = theme.paper;
  ctx.fillRect(0, 0, width, height);
  ctx.setTransform(scale, 0, 0, scale, -x * scale, -y * scale);
  for (const element of plan.elements) drawElement(ctx, element, theme);
  const previewUrl = canvas.toDataURL('image/png');
  if (!previewUrl.startsWith('data:image/png;base64,')) throw new Error('白板附图生成失败，请重试或切换为不附图。');
  return { previewUrl, name: 'whiteboard-r' + revision + '.png', width, height };
}
