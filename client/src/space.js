import { BLANK_AREA_GAP, BLANK_AREA_HEIGHT, BLANK_AREA_WIDTH, BOARD_HEIGHT, BOARD_WIDTH } from './constants.js';

/** Keep the same world point at the center of a manually positioned viewport. */
export function resizeView(view, before, after) {
  return {
    ...view,
    tx: view.tx + (after.width - before.width) / 2,
    ty: view.ty + (after.height - before.height) / 2,
  };
}

/** Bounding box of all elements, or null for an empty board. */
export function contentBounds(elements) {
  const list = Array.isArray(elements) ? elements : [];
  if (list.length === 0) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const element of list) {
    minX = Math.min(minX, element.x);
    minY = Math.min(minY, element.y);
    maxX = Math.max(maxX, element.x + element.w);
    maxY = Math.max(maxY, element.y + element.h);
  }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

/** Candidate empty areas around existing content on the continuous canvas. */
export function blankAreas(elements, options = {}) {
  const width = Number.isFinite(options.width) ? options.width : BLANK_AREA_WIDTH;
  const height = Number.isFinite(options.height) ? options.height : BLANK_AREA_HEIGHT;
  const gap = Number.isFinite(options.gap) ? options.gap : BLANK_AREA_GAP;
  const bounds = contentBounds(elements);
  const candidates = bounds ? [
    { id: 'right', label: '内容右侧', x: bounds.x + bounds.w + gap, y: bounds.y },
    { id: 'below', label: '内容下方', x: bounds.x, y: bounds.y + bounds.h + gap },
    { id: 'left', label: '内容左侧', x: bounds.x - gap - width, y: bounds.y },
    { id: 'above', label: '内容上方', x: bounds.x, y: bounds.y - gap - height },
  ] : [{ id: 'center', label: '画布中央', x: 0, y: 0 }];
  return candidates.map(area => ({ ...area, w: width, h: height }));
}

export function nextBlankArea(elements, options = {}) {
  return blankAreas(elements, options)[0];
}

export function fallbackBounds() {
  return { x: 0, y: 0, w: BOARD_WIDTH, h: BOARD_HEIGHT };
}
