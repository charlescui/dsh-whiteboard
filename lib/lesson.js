import { randomUUID } from 'node:crypto';
import { isRecord, makeElement, nextBlankArea, MAX_BATCH, WORLD_MIN, WORLD_MAX } from './board.js';

const WIDTH = 680;
const GAP = 22;
const MAX_LINES = 3;

function sentence(value, limit, name) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text || text.length > limit || /[\r\n]/.test(text)) {
    throw new Error(`${name} 需要一句不超过 ${limit} 字的单行文字，请把推导拆成小步`);
  }
  return text;
}

export function readLesson(args) {
  if (!Array.isArray(args.lines) || !args.lines.length || args.lines.length > MAX_LINES) {
    throw new Error('teach 每次写 1–3 行，每行只讲一步');
  }
  const lines = args.lines.map(line => ({
    write: sentence(line?.write, 64, '板书 write'),
    why: sentence(line?.why, 100, '理由 why'),
  }));
  const question = args.question ? sentence(args.question, 100, '提问 question') : '';
  if (args.fromId !== undefined && (!args.fromId || typeof args.fromId !== 'string' || args.fresh)) {
    throw new Error('改题时用 fromId 指向第一行有变化的板书，不要同时传 fresh');
  }
  return { lines, question };
}

// Conservative line breaks for the browser's mixed Latin / CJK fonts.
function rows(text, size) {
  const units = Array.from(text).reduce((sum, c) => sum + (/[a-z0-9 .,+()=]/.test(c) ? 0.7 : 1.04), 0);
  return Math.ceil(units * size / (WIDTH - 82));
}

function intersects(a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/** A row remains a normal editable text object. Only its first newline separates work from rationale. */
export function planLesson(state, args, view) {
  const { lines, question } = readLesson(args);
  const old = state.elements.filter(item => item.lesson && item.createdBy === 'agent');
  const first = args.fromId ? old.find(item => item.id === args.fromId) : null;
  if (args.fromId && !first) throw new Error('fromId 必须指向已有的老师板书行，请核对白板快照');
  const last = args.fresh || first ? null : old.at(-1);
  const group = first?.lesson.group ?? last?.lesson.group ?? randomUUID().slice(0, 12);
  const start = first?.lesson.number ?? (last?.lesson.number ?? 0) + 1;
  const tail = first ? old.filter(item => item.lesson.group === group && item.lesson.number >= start) : [];
  if (tail.some(item => item.lesson.edited)) throw new Error('这段板书有学生的修改，请保留它，先询问学生或用 fresh 另起一题');
  const keep = state.elements.filter(item => !tail.includes(item)).sort((a, b) => a.y - b.y);
  const area = nextBlankArea(state);
  let x = first?.x ?? last?.x ?? area.x;
  let y = first?.y ?? (last ? last.y + last.h + GAP : area.y);
  if (!first && !last && Number.isFinite(view?.cx) && Number.isFinite(view?.cy)) {
    const box = { x: Math.round(view.cx - WIDTH / 2), y: Math.round(view.cy - 240), w: WIDTH, h: 520 };
    if (!keep.some(item => intersects(item, box))) ({ x, y } = box);
  }
  const elements = lines.map(({ write, why }, index) => {
    const h = 22 + rows(write, 34) * 46 + rows(why, 24) * 33;
    const box = { x, y, w: WIDTH, h };
    // A student's sketch may occupy the space just below the preceding step.
    for (const item of keep) {
      if (intersects(item, box)) box.y = item.y + item.h + GAP;
    }
    if (box.x < WORLD_MIN || box.y < WORLD_MIN || box.x + WIDTH > WORLD_MAX || box.y + h > WORLD_MAX) {
      throw new Error('板书超出画布范围，请移到空白处后另起一题');
    }
    y = box.y + h + GAP;
    return {
      ...box, type: 'text', id: tail[index]?.id, text: `${write}\n${why}`,
      fontSize: 34, color: start + index === 1 ? 'blue' : 'ink',
      lesson: { group, number: start + index },
    };
  });
  return { elements, tail, lines, question };
}

/**
 * Parse only a complete, bounded JSON prefix. Incomplete strings, nested
 * lookalike keys, and arguments of other tools can never become board ops.
 */
export function lessonPreview(buffer, state, view) {
  if (!state || buffer.length > 16384) return null;
  // The equation can be shown before the explanation is generated. Only
  // completed JSON strings are eligible; never invent missing content.
  const workOnly = buffer.endsWith('"');
  try {
    const args = JSON.parse(buffer + (workOnly ? '}]}' : ']}'));
    if (!workOnly && args?.action === 'add' && Array.isArray(args.elements) && args.elements.length <= MAX_BATCH) {
      // Complete elements only. Keep temporary IDs out of storage, selection and undo.
      const diagram = args.elements.map((item, i) => makeElement({ ...item, id: 'draft-' + i },
        'agent', Date.now(), state.elements.length + i));
      return { id: 'diagram', revision: state.revision, diagram };
    }
    if (!isRecord(args) || args.action !== 'teach' || args.fromId || args.lines?.length !== 1) return null;
    const first = args.lines[0];
    if (workOnly) {
      if (!first?.write || first.why !== undefined) return null;
      first.why = '…';
    }
    const [element] = planLesson(state, args, view).elements;
    if (workOnly) element.text = first.write.trim();
    return { ...makeElement(element), revision: state.revision };
  } catch {
    return null;
  }
}
