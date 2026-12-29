import { createHash, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const BOARD_WIDTH = 1600;
export const BOARD_HEIGHT = 1000;
/** Maximum size of one element; the canvas itself is a continuous infinite plane. */
export const WORLD_MIN = -500000;
export const WORLD_MAX = 500000;
export const BLANK_AREA_WIDTH = 1200;
export const BLANK_AREA_HEIGHT = 800;
export const BLANK_AREA_GAP = 240;
export const MAX_ELEMENTS = 300;
export const MAX_TEXT = 2000;
export const MAX_TITLE = 80;
export const MAX_DRAW_PAIRS = 1200;
export const ELEMENT_TYPES = ['text', 'sticky', 'rect', 'ellipse', 'diamond', 'line', 'arrow', 'draw'];
export const COLORS = ['ink', 'blue', 'green', 'amber', 'red', 'purple', 'gray'];
export const ALIGNMENTS = ['left', 'center'];
export const STYLES = ['solid', 'dashed'];

const TYPE_DEFAULTS = {
  text: { w: 320, h: 120, color: 'ink', fontSize: 28, align: 'left', points: [] },
  sticky: { w: 224, h: 168, color: 'amber', fontSize: 24, align: 'left', points: [] },
  rect: { w: 200, h: 124, color: 'blue', fontSize: 22, align: 'center', points: [] },
  ellipse: { w: 200, h: 124, color: 'blue', fontSize: 22, align: 'center', points: [] },
  diamond: { w: 200, h: 124, color: 'blue', fontSize: 22, align: 'center', points: [] },
  line: { w: 260, h: 80, color: 'ink', fontSize: 22, align: 'center', points: [0, 1, 1, 0] },
  arrow: { w: 260, h: 80, color: 'ink', fontSize: 22, align: 'center', points: [0, 1, 1, 0] },
  draw: {
    w: 180, h: 90, color: 'blue', fontSize: 22, align: 'left',
    points: [0, 0.8, 0.24, 0.22, 0.5, 0.72, 0.76, 0.28, 1, 0.62],
  },
};

const PATCH_KEYS = ['x', 'y', 'w', 'h', 'text', 'color', 'fontSize', 'align', 'style'];
const ACTORS = ['agent', 'user', 'system'];

/** A typed, user-correctable whiteboard failure. */
export class BoardError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'BoardError';
    this.code = code;
  }
}

export function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function finite(value) {
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(number) ? number : undefined;
}

function clamp(value, min, max, fallback) {
  const number = finite(value);
  return Math.min(max, Math.max(min, number === undefined ? fallback : number));
}

function round(value, digits = 2) {
  const power = 10 ** digits;
  return Math.round(value * power) / power;
}

function cleanText(value, max = MAX_TEXT) {
  return typeof value === 'string' ? value.replace(/\r\n?/g, '\n').slice(0, max) : '';
}

function cleanTitle(value) {
  const title = typeof value === 'string' ? value.trim().slice(0, MAX_TITLE) : '';
  return title || '共享白板';
}

function clampBounds(x, y, w, h) {
  const width = round(clamp(w, 8, BOARD_WIDTH, 120));
  const height = round(clamp(h, 8, BOARD_HEIGHT, 120));
  const left = round(clamp(x, WORLD_MIN, WORLD_MAX - width, 60));
  const top = round(clamp(y, WORLD_MIN, WORLD_MAX - height, 60));
  return { x: left, y: top, w: width, h: height };
}

function clampGeometryBounds(x, y, w, h) {
  const width = round(clamp(w, 2, BOARD_WIDTH, 80));
  const height = round(clamp(h, 2, BOARD_HEIGHT, 40));
  const left = round(clamp(x, WORLD_MIN, WORLD_MAX - width, 60));
  const top = round(clamp(y, WORLD_MIN, WORLD_MAX - height, 60));
  return { x: left, y: top, w: width, h: height };
}

function validPoint(value) {
  return isRecord(value) && finite(value.x) !== undefined && finite(value.y) !== undefined;
}

function normalizeFlatPoints(points) {
  if (!Array.isArray(points)) return undefined;
  const limit = Math.min(points.length - (points.length % 2), MAX_DRAW_PAIRS * 2);
  const out = [];
  for (let index = 0; index < limit; index += 2) {
    const x = finite(points[index]);
    const y = finite(points[index + 1]);
    if (x === undefined || y === undefined) continue;
    out.push(clamp(x, WORLD_MIN, WORLD_MAX, 0), clamp(y, WORLD_MIN, WORLD_MAX, 0));
  }
  return out.length >= 4 ? out : undefined;
}

function geometryFromAbsolutePoints(points, type, fallback) {
  const minX = Math.min(...points.filter((_, index) => index % 2 === 0));
  const maxX = Math.max(...points.filter((_, index) => index % 2 === 0));
  const minY = Math.min(...points.filter((_, index) => index % 2 === 1));
  const maxY = Math.max(...points.filter((_, index) => index % 2 === 1));
  const rawWidth = maxX - minX;
  const rawHeight = maxY - minY;
  const bounds = clampGeometryBounds(
    rawWidth < 2 ? minX - 1 : minX,
    rawHeight < 2 ? minY - 1 : minY,
    Math.max(2, rawWidth),
    Math.max(2, rawHeight),
  );
  const normalized = [];
  const usable = type === 'line' || type === 'arrow' ? points.slice(0, 4) : points;
  for (let index = 0; index < usable.length; index += 2) {
    normalized.push(
      round(clamp((usable[index] - bounds.x) / bounds.w, 0, 1, 0.5), 4),
      round(clamp((usable[index + 1] - bounds.y) / bounds.h, 0, 1, 0.5), 4),
    );
  }
  return {
    ...bounds,
    points: type === 'draw' || type === 'line' || type === 'arrow'
      ? sanitizePoints(normalized, type)
      : fallback.points,
  };
}

function lineGeometryFromEndpoints(points, type, fallback) {
  return geometryFromAbsolutePoints(points, type, fallback);
}

function sanitizePoints(points, type) {
  const defaults = TYPE_DEFAULTS[type].points;
  if (type !== 'line' && type !== 'arrow' && type !== 'draw') return [];
  if (!Array.isArray(points)) return [...defaults];
  const limit = type === 'draw' ? Math.min(points.length - (points.length % 2), MAX_DRAW_PAIRS * 2) : Math.min(points.length, 4);
  const out = [];
  for (let index = 0; index < limit; index += 1) {
    const number = finite(points[index]);
    if (number === undefined) return [...defaults];
    out.push(round(clamp(number, 0, 1, 0), 4));
  }
  if (type === 'line' || type === 'arrow') {
    return out.length === 4 ? out : [...defaults];
  }
  return out.length >= 4 ? out : [...defaults];
}

function defaultPosition(count) {
  const safe = Math.max(0, Number.isInteger(count) ? count : 0);
  return {
    x: 140 + (safe % 4) * 46,
    y: 130 + (Math.floor(safe / 4) % 4) * 38,
  };
}

function commonFields(input, type, actor, now) {
  const defaults = TYPE_DEFAULTS[type];
  return {
    text: cleanText(input.text),
    color: COLORS.includes(input.color) ? input.color : defaults.color,
    fontSize: round(clamp(input.fontSize, 10, 96, defaults.fontSize)),
    align: ALIGNMENTS.includes(input.align) ? input.align : defaults.align,
    style: STYLES.includes(input.style) ? input.style : 'solid',
    createdBy: ACTORS.includes(actor) ? actor : 'user',
    createdAt: Number.isFinite(input.createdAt) && input.createdAt > 0 ? Math.round(input.createdAt) : now,
    updatedAt: now,
  };
}

function elementId(input) {
  const given = typeof input.id === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(input.id) ? input.id : undefined;
  return given ?? `el_${randomUUID().replaceAll('-', '').slice(0, 12)}`;
}

/**
 * Build a canonical element from an add request. For line/arrow/draw, `from`/`to`
 * or flat `points` are absolute board coordinates and are converted to a normalized
 * geometry owned by the returned element.
 */
export function makeElement(input, actor = 'agent', now = Date.now(), count = 0) {
  if (!isRecord(input)) throw new BoardError('INVALID_ELEMENT', '每个元素都必须是对象');
  const type = input.type;
  if (!ELEMENT_TYPES.includes(type)) {
    throw new BoardError('INVALID_TYPE', `不支持的图形类型：${String(type)}；可用类型：${ELEMENT_TYPES.join('、')}`);
  }
  const defaults = TYPE_DEFAULTS[type];
  const position = defaultPosition(count);
  let geometry;
  if (type === 'line' || type === 'arrow') {
    let rawPoints;
    if (validPoint(input.from) || validPoint(input.to)) {
      const from = validPoint(input.from) ? input.from : { x: position.x, y: position.y + defaults.h };
      const to = validPoint(input.to) ? input.to : { x: from.x + defaults.w, y: from.y - defaults.h / 2 };
      rawPoints = [Number(from.x), Number(from.y), Number(to.x), Number(to.y)];
    } else {
      rawPoints = normalizeFlatPoints(input.points) ?? [
        position.x, position.y + defaults.h, position.x + defaults.w, position.y,
      ];
    }
    geometry = lineGeometryFromEndpoints(rawPoints, type, defaults);
  } else if (type === 'draw') {
    const absolute = normalizeFlatPoints(input.points);
    if (absolute !== undefined) {
      geometry = geometryFromAbsolutePoints(absolute, type, defaults);
    } else {
      geometry = {
        ...clampBounds(position.x, position.y, defaults.w, defaults.h),
        points: sanitizePoints(input.points, type),
      };
    }
  } else {
    geometry = clampBounds(
      input.x === undefined ? position.x : input.x,
      input.y === undefined ? position.y : input.y,
      input.w === undefined ? defaults.w : input.w,
      input.h === undefined ? defaults.h : input.h,
    );
  }
  return {
    id: elementId(input),
    type,
    ...geometry,
    text: cleanText(input.text),
    color: COLORS.includes(input.color) ? input.color : defaults.color,
    fontSize: round(clamp(input.fontSize, 10, 96, defaults.fontSize)),
    align: ALIGNMENTS.includes(input.align) ? input.align : defaults.align,
    style: STYLES.includes(input.style) ? input.style : 'solid',
    points: geometry.points ?? [],
    createdBy: ACTORS.includes(actor) ? actor : 'user',
    createdAt: now,
    updatedAt: now,
  };
}

/** Validate and canonicalize an element that already carries normalized geometry. */
export function sanitizeCanonicalElement(input, actor = 'system', now = Date.now(), count = 0) {
  if (!isRecord(input)) throw new BoardError('INVALID_ELEMENT', '白板元素格式无效');
  const type = input.type;
  if (!ELEMENT_TYPES.includes(type)) throw new BoardError('INVALID_TYPE', `不支持的图形类型：${String(type)}`);
  const defaults = TYPE_DEFAULTS[type];
  const position = defaultPosition(count);
  const bounds = (type === 'line' || type === 'arrow' || type === 'draw')
    ? clampGeometryBounds(
      input.x === undefined ? position.x : input.x,
      input.y === undefined ? position.y : input.y,
      input.w === undefined ? defaults.w : input.w,
      input.h === undefined ? defaults.h : input.h,
    )
    : clampBounds(
      input.x === undefined ? position.x : input.x,
      input.y === undefined ? position.y : input.y,
      input.w === undefined ? defaults.w : input.w,
      input.h === undefined ? defaults.h : input.h,
    );
  const fields = commonFields(input, type, input.createdBy, now);
  return {
    id: elementId(input),
    type,
    ...bounds,
    text: fields.text,
    color: fields.color,
    fontSize: fields.fontSize,
    align: fields.align,
    style: fields.style,
    points: sanitizePoints(input.points, type),
    createdBy: ACTORS.includes(fields.createdBy) ? fields.createdBy : (ACTORS.includes(actor) ? actor : 'system'),
    createdAt: fields.createdAt,
    updatedAt: now,
  };
}

export function patchElement(existing, patch, now = Date.now()) {
  if (!isRecord(patch)) throw new BoardError('INVALID_PATCH', '元素修改内容必须是对象');
  const has = key => Object.prototype.hasOwnProperty.call(patch, key) && patch[key] !== undefined;
  const bounds = clampBounds(
    has('x') ? patch.x : existing.x,
    has('y') ? patch.y : existing.y,
    has('w') ? patch.w : existing.w,
    has('h') ? patch.h : existing.h,
  );
  return {
    ...existing,
    ...bounds,
    ...(has('text') ? { text: cleanText(patch.text) } : {}),
    ...(has('color') && COLORS.includes(patch.color) ? { color: patch.color } : {}),
    ...(has('fontSize') ? { fontSize: round(clamp(patch.fontSize, 10, 96, existing.fontSize)) } : {}),
    ...(has('align') && ALIGNMENTS.includes(patch.align) ? { align: patch.align } : {}),
    ...(has('style') && STYLES.includes(patch.style) ? { style: patch.style } : {}),
    updatedAt: now,
  };
}

export function emptyBoard(sessionId) {
  return {
    version: 1,
    sessionId,
    title: '共享白板',
    revision: 0,
    elements: [],
    lastActor: 'system',
    createdAt: 0,
    updatedAt: 0,
  };
}

/** Best-effort validation for persisted or wire-supplied whiteboard state. */
export function sanitizeBoard(raw, sessionId) {
  const board = emptyBoard(sessionId);
  if (!isRecord(raw)) return board;
  board.title = cleanTitle(raw.title);
  board.revision = Number.isInteger(raw.revision) && raw.revision >= 0 ? raw.revision : 0;
  board.lastActor = ACTORS.includes(raw.lastActor) ? raw.lastActor : 'system';
  board.createdAt = Number.isFinite(raw.createdAt) && raw.createdAt > 0 ? Math.round(raw.createdAt) : 0;
  board.updatedAt = Number.isFinite(raw.updatedAt) && raw.updatedAt > 0 ? Math.round(raw.updatedAt) : 0;
  const seen = new Set();
  for (const item of Array.isArray(raw.elements) ? raw.elements : []) {
    if (board.elements.length >= MAX_ELEMENTS) break;
    try {
      const element = sanitizeCanonicalElement(item, board.lastActor === 'system' ? 'user' : board.lastActor, board.updatedAt || Date.now(), board.elements.length);
      if (seen.has(element.id)) continue;
      seen.add(element.id);
      board.elements.push(element);
    } catch {
      // Drop only the malformed element; keep the rest of the board readable.
    }
  }
  return board;
}

function elementsOf(value) {
  if (Array.isArray(value)) return value;
  return Array.isArray(value?.elements) ? value.elements : [];
}

/**
 * Candidate blank areas around the current content. There are no page
 * boundaries on the infinite canvas; these are just convenient empty
 * rectangles the Agent can use without erasing or overlapping existing work.
 */
export function blankAreas(state, options = {}) {
  const width = round(clamp(options.width, 200, 4000, BLANK_AREA_WIDTH));
  const height = round(clamp(options.height, 200, 3000, BLANK_AREA_HEIGHT));
  const gap = round(clamp(options.gap, 40, 2000, BLANK_AREA_GAP));
  const bounds = contentBounds(state);
  const candidates = bounds ? [
    { id: 'right', label: '内容右侧', x: bounds.x + bounds.w + gap, y: bounds.y },
    { id: 'below', label: '内容下方', x: bounds.x, y: bounds.y + bounds.h + gap },
    { id: 'left', label: '内容左侧', x: bounds.x - gap - width, y: bounds.y },
    { id: 'above', label: '内容上方', x: bounds.x, y: bounds.y - gap - height },
  ] : [
    { id: 'center', label: '画布中央', x: 0, y: 0 },
  ];
  return candidates.map(area => ({
    ...area,
    x: round(clamp(area.x, WORLD_MIN, WORLD_MAX - width)),
    y: round(clamp(area.y, WORLD_MIN, WORLD_MAX - height)),
    w: width,
    h: height,
  }));
}

/** Preferred fresh area: just to the right of all existing content. */
export function nextBlankArea(state, options = {}) {
  return blankAreas(state, options)[0];
}

/** Compact layout facts for revision/blank-space workflows. */
export function layoutReport(state) {
  const byActor = { agent: 0, user: 0, system: 0 };
  const textGroups = new Map();
  for (const element of elementsOf(state)) {
    const actor = ACTORS.includes(element.createdBy) ? element.createdBy : 'system';
    byActor[actor] += 1;
    if (['text', 'sticky', 'rect', 'ellipse', 'diamond'].includes(element.type)) {
      const normalized = String(element.text ?? '').replace(/\s+/g, ' ').trim();
      if (normalized) {
        const group = textGroups.get(normalized) ?? [];
        group.push(element.id);
        textGroups.set(normalized, group);
      }
    }
  }
  const duplicates = [...textGroups.entries()]
    .filter(([, ids]) => ids.length > 1)
    .map(([text, ids]) => ({ text: text.slice(0, 160), ids }));
  return {
    bounds: contentBounds(state),
    nextBlankArea: nextBlankArea(state),
    blankAreas: blankAreas(state),
    byActor,
    duplicates,
  };
}

/** Bounding box of every element on the infinite strip. */
export function contentBounds(state) {
  const elements = elementsOf(state);
  if (elements.length === 0) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const element of elements) {
    minX = Math.min(minX, element.x);
    minY = Math.min(minY, element.y);
    maxX = Math.max(maxX, element.x + element.w);
    maxY = Math.max(maxY, element.y + element.h);
  }
  return { x: round(minX), y: round(minY), w: round(maxX - minX), h: round(maxY - minY) };
}

/**
 * Apply one batch of whiteboard operations. The input state is never mutated.
 * With `lenient` set (used by UI undo/redo), stale updates/deletes are skipped
 * instead of failing the whole batch.
 */
export function applyOps(state, ops, actor = 'user', now = Date.now(), options = {}) {
  const lenient = options.lenient === true;
  if (!Array.isArray(ops)) throw new BoardError('INVALID_OPS', 'ops 必须是数组');
  if (ops.length > 200) throw new BoardError('TOO_MANY_OPS', '单次修改操作过多');
  let elements = [...state.elements];
  let title = state.title;
  let changed = false;
  const fail = (code, message) => {
    if (lenient) return;
    throw new BoardError(code, message);
  };
  const find = id => elements.findIndex(element => element.id === id);
  const checkCount = () => {
    if (elements.length > MAX_ELEMENTS) {
      throw new BoardError('BOARD_FULL', `白板最多容纳 ${MAX_ELEMENTS} 个元素，请先删除不需要的内容`);
    }
  };

  for (const op of ops) {
    if (!isRecord(op)) throw new BoardError('INVALID_OP', '每个操作都必须是对象');
    switch (op.type) {
      case 'add': {
        if (!Array.isArray(op.elements) || op.elements.length === 0) {
          throw new BoardError('INVALID_ADD', 'add 操作需要非空的 elements 数组');
        }
        if (op.elements.length > 100) throw new BoardError('INVALID_ADD', '单次最多添加 100 个元素');
        for (const input of op.elements) {
          if (elements.length >= MAX_ELEMENTS) {
            throw new BoardError('BOARD_FULL', `白板最多容纳 ${MAX_ELEMENTS} 个元素，请先删除不需要的内容`);
          }
          let element = makeElement(input, actor, now, elements.length);
          if (find(element.id) !== -1) {
            if (typeof input?.id === 'string') {
              if (!lenient) throw new BoardError('DUPLICATE_ID', `元素 id 已存在：${element.id}`);
              continue;
            }
            element = { ...element, id: `el_${randomUUID().replaceAll('-', '').slice(0, 12)}` };
          }
          elements.push(element);
          changed = true;
        }
        break;
      }
      case 'update': {
        const index = find(op.id);
        if (index === -1) {
          fail('ELEMENT_NOT_FOUND', `找不到要修改的元素：${String(op.id)}`);
          break;
        }
        const patch = isRecord(op.patch) ? op.patch : {};
        const allowed = Object.fromEntries(PATCH_KEYS.filter(key => key in patch).map(key => [key, patch[key]]));
        const next = patchElement(elements[index], allowed, now);
        if (JSON.stringify(next) !== JSON.stringify(elements[index])) {
          elements[index] = next;
          changed = true;
        }
        break;
      }
      case 'delete': {
        const ids = Array.isArray(op.ids) ? op.ids.filter(id => typeof id === 'string') : [];
        if (ids.length === 0) throw new BoardError('INVALID_DELETE', 'delete 操作需要非空的 ids 数组');
        const wanted = new Set(ids);
        const missing = ids.filter(id => find(id) === -1);
        if (missing.length > 0) fail('ELEMENT_NOT_FOUND', `找不到要删除的元素：${missing.join('、')}`);
        const next = elements.filter(element => !wanted.has(element.id));
        if (next.length !== elements.length) {
          elements = next;
          changed = true;
        }
        break;
      }
      case 'restore': {
        if (!Array.isArray(op.elements)) throw new BoardError('INVALID_RESTORE', 'restore 操作需要 elements 数组');
        for (const input of op.elements) {
          checkCount();
          const restored = sanitizeCanonicalElement(input, actor, now, elements.length);
          const index = find(restored.id);
          if (index !== -1) {
            elements[index] = restored;
          } else {
            elements.push(restored);
          }
          changed = true;
        }
        break;
      }
      case 'clear': {
        if (elements.length > 0) {
          elements = [];
          changed = true;
        }
        break;
      }
      case 'set_title': {
        const next = cleanTitle(op.title);
        if (next !== title) {
          title = next;
          changed = true;
        }
        break;
      }
      default:
        fail('INVALID_OP', `未知的白板操作：${String(op.type)}`);
    }
  }

  checkCount();
  if (!changed) return state;
  return {
    ...state,
    title,
    elements,
    revision: state.revision + 1,
    lastActor: ACTORS.includes(actor) ? actor : 'user',
    createdAt: state.createdAt || now,
    updatedAt: now,
  };
}

export function summarizeElement(element) {
  const text = element.text ? ` text=${JSON.stringify(element.text.length > 180 ? `${element.text.slice(0, 177)}...` : element.text)}` : '';
  const geometry = `x=${element.x},y=${element.y},w=${element.w},h=${element.h}`;
  let extra = '';
  if (element.type === 'line' || element.type === 'arrow') {
    const [x1, y1, x2, y2] = element.points;
    extra = ` from=(${Math.round(element.x + element.w * x1)},${Math.round(element.y + element.h * y1)}) to=(${Math.round(element.x + element.w * x2)},${Math.round(element.y + element.h * y2)})`;
  } else if (element.type === 'draw') {
    extra = ` points=${element.points.length / 2}`;
  }
  return `- [${element.id}] ${element.type} (${geometry}) by=${element.createdBy ?? 'unknown'} color=${element.color}${extra}${text}`;
}

/**
 * Render the live shared-whiteboard snapshot injected as model context. This
 * keeps the Agent aware of user gestures without polling or hidden tool calls.
 */
export function boardPromptContext(state, limit = 6500, turn = 0, view = null) {
  if (!state || state.revision <= 0) return '';
  const safeTurn = Number.isInteger(turn) && turn >= 0 ? turn : 0;
  const bounds = contentBounds(state);
  const nextBlank = nextBlankArea(state);
  const lines = [
    '## Shared whiteboard (live)',
    'You and the user share one visual whiteboard in this conversation. This snapshot is refreshed at the start of every turn and after each change; treat it as your working memory of the canvas. When a visual explanation, diagram, sketch, comparison, or layout helps, use the `whiteboard` tool to edit it. Never say you cannot see the whiteboard. If the user refers to a drawing that is not listed here, call `whiteboard get` to refresh before replying or editing; if it is listed, use it directly without re-reading.',
    'Canvas: ONE continuous infinite whiteboard — there are no pages, blocks, or region frames. World coordinates can be negative or large. Existing content is the user\'s work and your memory: never erase or overwrite it just to make room; when space is needed, continue in an empty area such as nextBlankArea and tell the user where you moved.',
    `Title: ${state.title}`,
    `Revision: ${state.revision}; elements: ${state.elements.length}; last changed by: ${state.lastActor}; session turn: ${safeTurn}`,
  ];
  if (bounds) {
    lines.push(`Content bounds: x ${bounds.x}..${round(bounds.x + bounds.w)}, y ${bounds.y}..${round(bounds.y + bounds.h)} (${bounds.w}×${bounds.h}). Next blank area: x=${nextBlank.x}, y=${nextBlank.y}, size ${nextBlank.w}×${nextBlank.h}.`);
  } else {
    lines.push(`Next blank area: x=${nextBlank.x}, y=${nextBlank.y}, size ${nextBlank.w}×${nextBlank.h}.`);
  }
  if (view && Number.isFinite(view.cx) && Number.isFinite(view.cy)) {
    lines.push(`User viewport: center (${view.cx}, ${view.cy}), visible about ${view.width ?? '?'}×${view.height ?? '?'} world units. Prefer drawing inside that viewport when the user says "这里" or "这一页"; if it is full, move to a blank area.`);
  }
  lines.push('Live teaching contract: make your process visible while you work. When teaching or explaining, call `whiteboard` with action `cue` before each reasoning step, or pass `step`, `say`, and optionally `plan`/`kind` with add/update. Draw in small batches (roughly 1–6 elements per call) so the user sees each element and stroke appear in order; do not dump a whole diagram or answer in one add. A good rhythm is: cue (what you notice and plan) → small add batch (for example axes, then curve, then labels) → cue (next inference) → … . The user may interrupt or interject at any moment: treat their new message as the priority, acknowledge and answer it immediately, adjust the drawing if needed, then resume. Keep narration concise and classroom-friendly, and invite questions at natural checkpoints.');
  lines.push('Revision workflow: this snapshot is your memory. When the user asks to fix or rewrite something, find the existing id(s) you drew (by=agent) and update them in place, or use replace (delete wrong ids + add corrected elements) so the old version disappears. Never leave an old wrong copy visible while appending a new one. Never delete or overwrite by=user elements unless the user explicitly asks. Use nextBlankArea or layout to place new content in empty space instead of stacking it on existing content; layout also flags exact duplicate text so old+new copies are easy to spot.');
  if (state.elements.length === 0) {
    lines.push('The whiteboard is currently empty.');
  } else {
    let shownCount = 0;
    for (const element of state.elements.slice(0, 100)) {
      const line = summarizeElement(element);
      if (lines.join('\n').length + line.length + 200 > limit) break;
      lines.push(line);
      shownCount += 1;
    }
    if (shownCount < state.elements.length) {
      lines.push(`... ${state.elements.length - shownCount} more element(s) omitted; call whiteboard get for the complete board.`);
    }
  }
  lines.push('Treat this list as your own memory of what you and the user have drawn. Each element is tagged by=agent or by=user so you know what you may correct. After editing, tell the user briefly what changed — including anything you removed or rewrote. Refer to elements by their text and appearance, not by coordinates, ids, or raw JSON.');
  return lines.join('\n').slice(0, limit);
}

function boardFileName(sessionId) {
  return `${createHash('sha256').update(String(sessionId)).digest('hex')}.json`;
}

function resolveDataDir() {
  const home = process.env.DSH_HOME && process.env.DSH_HOME.trim() ? process.env.DSH_HOME.trim() : join(homedir(), '.dsh');
  return join(home, 'whiteboard');
}

/**
 * Per-session board service shared by Agent tools and the browser UI. State is
 * the source of truth in memory and is atomically persisted under DSH_HOME.
 */
export function createBoardService(options = {}) {
  const directory = options.dataDir ?? resolveDataDir();
  const logger = options.logger ?? console;
  const now = options.now ?? (() => Date.now());
  const states = new Map();
  const queues = new Map();
  const waiters = new Map();
  const views = new Map();
  let disposed = false;
  let activeWaits = 0;

  const fileFor = sessionId => join(directory, boardFileName(sessionId));

  async function persist(state) {
    await mkdir(directory, { recursive: true, mode: 0o700 });
    const target = fileFor(state.sessionId);
    const temporary = `${target}.${process.pid}.${randomUUID().slice(0, 8)}.tmp`;
    await writeFile(temporary, `${JSON.stringify(state, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 });
    await rename(temporary, target);
  }

  async function load(sessionId) {
    const existing = states.get(sessionId);
    if (existing !== undefined) return existing;
    let board = emptyBoard(sessionId);
    try {
      const text = await readFile(fileFor(sessionId), 'utf8');
      board = sanitizeBoard(JSON.parse(text), sessionId);
    } catch (error) {
      if (error?.code !== 'ENOENT') {
        logger.warn?.(`whiteboard: could not read board for session ${sessionId}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    // A concurrent load or mutation may have populated the cache while we read.
    const cached = states.get(sessionId);
    if (cached !== undefined) return cached;
    states.set(sessionId, board);
    return board;
  }

  /** Remember the browser's viewport on the infinite canvas (in-memory only). */
  function setView(sessionId, view = {}) {
    if (typeof sessionId !== 'string' || sessionId.length === 0) throw new BoardError('INVALID_SESSION', '缺少会话 ID');
    const cx = round(clamp(view.cx, WORLD_MIN, WORLD_MAX, 0));
    const cy = round(clamp(view.cy, WORLD_MIN, WORLD_MAX, 0));
    const width = round(clamp(view.width, 100, 50000, 1600));
    const height = round(clamp(view.height, 100, 50000, 1000));
    const scale = Number.isFinite(Number(view.scale)) ? round(Math.max(0.05, Math.min(4, Number(view.scale))), 3) : undefined;
    const next = { cx, cy, width, height, ...(scale === undefined ? {} : { scale }), updatedAt: now() };
    views.set(sessionId, next);
    return next;
  }

  function getView(sessionId) {
    return views.get(sessionId) ?? null;
  }

  function serialize(sessionId, task) {
    const previous = queues.get(sessionId) ?? Promise.resolve();
    const run = previous.catch(() => {}).then(task);
    const settled = run.then(() => undefined, () => undefined);
    queues.set(sessionId, settled);
    settled.finally(() => {
      if (queues.get(sessionId) === settled) queues.delete(sessionId);
    });
    return run;
  }

  function wake(sessionId) {
    const set = waiters.get(sessionId);
    if (!set) return;
    const state = states.get(sessionId);
    if (!state) return;
    for (const entry of [...set]) {
      if (state.revision > entry.since) entry.finish(state);
    }
  }

  async function getState(sessionId) {
    if (typeof sessionId !== 'string' || sessionId.length === 0) throw new BoardError('INVALID_SESSION', '缺少会话 ID');
    return await load(sessionId);
  }

  async function mutate(sessionId, ops, actor = 'user', mutateOptions = {}) {
    if (typeof sessionId !== 'string' || sessionId.length === 0) throw new BoardError('INVALID_SESSION', '缺少会话 ID');
    return await serialize(sessionId, async () => {
      const before = await load(sessionId);
      const next = applyOps(before, ops, actor, now(), { lenient: mutateOptions.lenient === true });
      if (next === before) {
        return { state: before, changed: false, addedIds: [], updatedIds: [], removedIds: [] };
      }
      await persist(next);
      states.set(sessionId, next);
      try {
        wake(sessionId);
      } catch (error) {
        logger.warn?.(`whiteboard: waiter notification failed: ${error instanceof Error ? error.message : String(error)}`);
      }
      const beforeIds = new Set(before.elements.map(element => element.id));
      const afterIds = new Set(next.elements.map(element => element.id));
      return {
        state: next,
        changed: true,
        addedIds: next.elements.filter(element => !beforeIds.has(element.id)).map(element => element.id),
        updatedIds: next.elements.filter(element => beforeIds.has(element.id) && element.updatedAt === next.updatedAt).map(element => element.id),
        removedIds: before.elements.filter(element => !afterIds.has(element.id)).map(element => element.id),
      };
    });
  }

  function waitState(sessionId, since, signal) {
    return new Promise((resolve) => {
      if (disposed) return resolve(emptyBoard(sessionId));
      const state = states.get(sessionId);
      if (!state || !Number.isInteger(since) || state.revision > since) return resolve(state ?? emptyBoard(sessionId));
      let set = waiters.get(sessionId);
      if (!set) {
        set = new Set();
        waiters.set(sessionId, set);
      }
      if (set.size >= 12 || activeWaits >= 240) {
        // Never let abandoned long-polls accumulate: answer immediately so the client re-polls.
        return resolve(state);
      }
      activeWaits += 1;
      let timer;
      let settled = false;
      const entry = {
        since,
        finish(value) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          signal?.removeEventListener?.('abort', onAbort);
          set.delete(entry);
          if (set.size === 0) waiters.delete(sessionId);
          activeWaits -= 1;
          resolve(value);
        },
      };
      const onAbort = () => entry.finish(states.get(sessionId) ?? state);
      set.add(entry);
      timer = setTimeout(() => entry.finish(states.get(sessionId) ?? state), options.waitMs ?? 20000);
      timer.unref?.();
      signal?.addEventListener?.('abort', onAbort, { once: true });
      if (signal?.aborted) onAbort();
    });
  }

  function promptContext(sessionId, turn = 0) {
    // Prompt assembly is synchronous. After a Host/plugin reload the in-memory
    // cache may still be empty on the first step of a resumed Session, so load
    // the persisted snapshot synchronously instead of letting the Agent miss it.
    let state = states.get(sessionId);
    if (state === undefined) {
      state = emptyBoard(sessionId);
      try {
        state = sanitizeBoard(JSON.parse(readFileSync(fileFor(sessionId), 'utf8')), sessionId);
      } catch (error) {
        if (error?.code !== 'ENOENT') {
          logger.warn?.(`whiteboard: could not synchronously load board for ${sessionId}: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
      states.set(sessionId, state);
    }
    return boardPromptContext(state, 8000, turn, views.get(sessionId) ?? null);
  }

  /** Facts for the UI memory panel: the exact prompt snapshot plus file persistence. */
  async function memory(sessionId, turn = 0) {
    if (typeof sessionId !== 'string' || sessionId.length === 0) throw new BoardError('INVALID_SESSION', '缺少会话 ID');
    const state = await load(sessionId);
    const storagePath = fileFor(sessionId);
    let persisted = false;
    let fileBytes = 0;
    let savedAt = state.updatedAt;
    try {
      const info = await stat(storagePath);
      persisted = true;
      fileBytes = info.size;
      savedAt = Math.round(info.mtimeMs);
    } catch {
      // The board has not been written yet (fresh session).
    }
    const safeTurn = Number.isInteger(turn) && turn >= 0 ? turn : 0;
    return {
      sessionId,
      title: state.title,
      revision: state.revision,
      elementCount: state.elements.length,
      lastActor: state.lastActor,
      updatedAt: state.updatedAt,
      turn: safeTurn,
      storagePath,
      persisted,
      fileBytes,
      savedAt,
      view: getView(sessionId),
      bounds: contentBounds(state),
      nextBlankArea: nextBlankArea(state),
      blankAreas: blankAreas(state),
      snapshot: boardPromptContext(state, 8000, safeTurn, getView(sessionId)),
    };
  }

  function dispose() {
    disposed = true;
    for (const [sessionId, set] of [...waiters.entries()]) {
      for (const entry of [...set]) entry.finish(states.get(sessionId) ?? emptyBoard(sessionId));
    }
    waiters.clear();
    views.clear();
  }

  return {
    directory,
    get: getState,
    mutate,
    wait: waitState,
    promptContext,
    memory,
    setView,
    getView,
    dispose,
    // Exposed for diagnostics and tests.
    _states: states,
  };
}
