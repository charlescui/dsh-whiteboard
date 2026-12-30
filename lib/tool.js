import {
  BOARD_HEIGHT, BOARD_WIDTH, MAX_BATCH, MAX_ELEMENTS, COLORS, ELEMENT_TYPES, WORLD_MIN, WORLD_MAX, isRecord,
  contentBounds, layoutReport, nextBlankArea, blankAreas, makeElement,
} from './board.js';
import { figureSchema } from './figures/index.js';
import { drawingWarnings } from './drawing-checks.js';
import { planLesson } from './lesson.js';

const ACTION_PATCH_KEYS = ['text', 'x', 'y', 'w', 'h', 'color', 'fontSize', 'align', 'style'];

const POINT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['x', 'y'],
  properties: {
    x: { type: 'number', description: `World X coordinate on the continuous canvas (${WORLD_MIN}–${WORLD_MAX}); negative values are allowed.` },
    y: { type: 'number', description: `World Y coordinate on the continuous canvas (${WORLD_MIN}–${WORLD_MAX}); negative values are allowed.` },
  },
};

const ELEMENT_INPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['type'],
  properties: {
    id: { type: 'string', description: '可选的唯一短名，限英文、数字、下划线和短横线。' },
    type: { type: 'string', enum: ELEMENT_TYPES.filter(type => type !== 'figure') },
    text: { type: 'string', description: '简短标签。' },
    x: { type: 'number', description: `Left edge (${WORLD_MIN}–${WORLD_MAX}).` },
    y: { type: 'number', description: `Top edge in world units (${WORLD_MIN}–${WORLD_MAX}).` },
    w: { type: 'number', description: `Width in world units (max ${BOARD_WIDTH}).` },
    h: { type: 'number', description: `Height in world units (max ${BOARD_HEIGHT}).` },
    color: { type: 'string', enum: COLORS },
    fontSize: { type: 'number', description: 'Font size in board units (10–96); defaults fit the element type.' },
    align: { type: 'string', enum: ['left', 'center'], description: 'Text alignment.' },
    style: { type: 'string', enum: ['solid', 'dashed'], description: 'Stroke style for shapes and connectors.' },
    from: { ...POINT_SCHEMA, description: 'Line/arrow start in absolute board coordinates. Preferred over points for connectors.' },
    to: { ...POINT_SCHEMA, description: 'Line/arrow end in absolute board coordinates. Preferred over points for connectors.' },
    points: {
      type: 'array',
      items: { type: 'number' },
      description: '绝对坐标 [x1,y1,x2,y2,…]，y 向下。line/arrow 依次连接所有点，draw 为平滑笔迹。',
    },
  },
};

const UPDATE_INPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['id'],
  properties: {
    id: { type: 'string', description: '快照中的元素 id。' },
    ...Object.fromEntries(ACTION_PATCH_KEYS.map(key => [key, ELEMENT_INPUT_SCHEMA.properties[key]])),
  },
};

const OUTPUT_ELEMENT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['id', 'type', 'x', 'y', 'w', 'h', 'text', 'color', 'fontSize', 'align', 'style', 'points', 'createdBy', 'createdAt', 'updatedAt'],
  properties: {
    id: { type: 'string' },
    type: { type: 'string', enum: ELEMENT_TYPES },
    x: { type: 'number' },
    y: { type: 'number' },
    w: { type: 'number' },
    h: { type: 'number' },
    text: { type: 'string' },
    color: { type: 'string' },
    fontSize: { type: 'number' },
    align: { type: 'string' },
    style: { type: 'string' },
    points: { type: 'array', items: { type: 'number' } },
    figure: figureSchema,
    createdBy: { type: 'string' },
    createdAt: { type: 'number' },
    updatedAt: { type: 'number' },
  },
};

const OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['revision', 'title', 'total', 'lastActor', 'elements', 'truncated', 'message'],
  properties: {
    revision: { type: 'integer' },
    title: { type: 'string' },
    total: { type: 'integer' },
    lastActor: { type: 'string' },
    elements: { type: 'array', items: OUTPUT_ELEMENT_SCHEMA },
    truncated: { type: 'boolean' },
    message: { type: 'string' },
    bounds: {
      type: 'object',
      additionalProperties: true,
      description: 'Bounding box of all elements on the infinite canvas. Use it to judge what is already drawn and where empty space is.',
    },
    nextBlankArea: {
      type: 'object',
      additionalProperties: true,
      description: 'A suggested empty area to the right of all content; start new material here when the current area is full.',
    },
    blankAreas: {
      type: 'array',
      items: { type: 'object', additionalProperties: true },
      description: 'Several candidate empty areas (right, below, left, above) returned by the layout action.',
    },
    duplicates: {
      type: 'array',
      items: { type: 'object', additionalProperties: true },
      description: 'Exact duplicate text groups flagged by the layout action, useful for spotting a stale old copy beside its replacement.',
    },
    view: {
      type: 'object',
      additionalProperties: true,
      description: 'Browser viewport reported by the user: center (cx, cy) and visible width/height in world units.',
    },
  },
};

const cloneElement = element => ({
  id: element.id,
  type: element.type,
  x: element.x,
  y: element.y,
  w: element.w,
  h: element.h,
  text: element.text,
  color: element.color,
  fontSize: element.fontSize,
  align: element.align,
  style: element.style,
  points: [...element.points],
  ...(element.figure ? { figure: structuredClone(element.figure) } : {}),
  createdBy: element.createdBy,
  createdAt: element.createdAt,
  updatedAt: element.updatedAt,
});

function startCall(args) {
  const labels = {
    get: '读取白板', add: '在白板添加图形', update: '修改白板图形', delete: '删除白板图形',
    replace: '替换白板内容', layout: '检查白板布局', clear: '清空白板', set_title: '重命名白板',
    cue: '更新课堂思路', teach: '分步板书', figure: '绘制图表',
  };
  const action = isRecord(args) && typeof args.action === 'string' ? args.action : 'get';
  let detail = action;
  if (action === 'teach') detail = '';
  else if (action === 'figure') detail = args.figure?.title || args.figure?.id || '';
  else if (action === 'add' && Array.isArray(args.elements)) {
    const counts = new Map();
    for (const item of args.elements) counts.set(item?.type ?? 'element', (counts.get(item?.type ?? 'element') ?? 0) + 1);
    detail = [...counts].map(([type, count]) => `${count}×${type}`).join(', ');
  } else if (action === 'update' && Array.isArray(args.updates)) detail = `${args.updates.length} 项`;
  else if (action === 'replace') detail = `${Array.isArray(args.ids) ? args.ids.length : 0} 项 → ${Array.isArray(args.elements) ? args.elements.length : 0} 项`;
  else if (action === 'delete' && Array.isArray(args.ids)) detail = `${args.ids.length} 项`;
  else if (action === 'set_title') detail = typeof args.title === 'string' ? args.title : '';
  return {
    card: 'generic',
    title: `${labels[action] ?? '白板'}${detail && action !== 'get' ? ` · ${detail}` : ''}`,
    kind: 'other',
    ...(detail && action !== 'add' && action !== 'get' ? { rawInput: detail } : {}),
  };
}

const LIVE_KINDS = ['think', 'draw', 'explain', 'done'];
const LIVE_DRAW_ACTIONS = new Set(['add', 'update', 'replace', 'delete', 'clear', 'figure']);

/** Pull only the optional live-teaching fields from a tool call. */
function liveInput(args) {
  if (!isRecord(args)) return {};
  const out = {};
  if (typeof args.step === 'string' && args.step.trim()) out.step = args.step.trim().slice(0, 80);
  if (typeof args.say === 'string' && args.say.trim()) out.say = args.say.trim().slice(0, 500);
  if (Array.isArray(args.plan)) {
    const plan = args.plan
      .filter(item => typeof item === 'string' && item.trim())
      .map(item => item.trim().slice(0, 80))
      .slice(0, 14);
    if (plan.length > 0) out.plan = plan;
  }
  if (typeof args.question === 'string' && args.question.trim()) out.question = args.question.trim().slice(0, 100);
  if (LIVE_KINDS.includes(args.kind)) out.kind = args.kind;
  return out;
}

function updateOps(updates) {
  if (!Array.isArray(updates) || updates.length === 0) throw new Error('action=update 需要提供非空的 updates 数组');
  if (updates.length > 50) throw new Error('单次 update 最多修改 50 个元素，请分批调用');
  const ops = [];
  for (const update of updates) {
    if (!isRecord(update) || typeof update.id !== 'string' || update.id.length === 0) throw new Error('updates 中每一项都必须带非空字符串 id');
    const patch = {};
    for (const key of ACTION_PATCH_KEYS) if (update[key] !== undefined) patch[key] = update[key];
    if (Object.keys(patch).length === 0) throw new Error(`更新 ${update.id} 时至少要提供一个可修改字段`);
    ops.push({ type: 'update', id: update.id, patch });
  }
  return ops;
}

/** Commit one visible inference at a time. Cancellation keeps only written rows. */
async function teach(board, live, sessionId, args, exec, signal) {
  let state = await board.get(sessionId);
  const { lines, elements, tail, question } = planLesson(state, args, board.getView(sessionId));
  if (state.elements.length - tail.length + lines.length > MAX_ELEMENTS) throw new Error('白板空间不足，请先整理已有内容');
  const preview = live?.get(sessionId).preview;
  const written = [];
  for (const [i, element] of elements.entries()) {
    signal?.throwIfAborted();
    const ops = [];
    // Drop obsolete dependent steps together with the first changed line.
    // Reinsert at the end with the same id and position so that further
    // calls keep following this problem even if it predates another one.
    if (!i && tail.length) ops.push({ type: 'delete', ids: tail.map(row => row.id) });
    ops.push({ type: 'add', elements: [element] });
    const result = await board.mutate(sessionId, ops, 'agent', { expectedRevision: state.revision, signal });
    state = result.state;
    const id = result.addedIds[0] ?? element.id;
    written.push(cloneElement(state.elements.find(row => row.id === id)));
    signal?.throwIfAborted();
    const { write, why } = lines[i];
    const last = i === lines.length - 1;
    live?.cue(sessionId, {
      action: 'teach', kind: 'draw', step: write, say: why,
      question: last ? question : '',
      row: element.lesson.number,
      history: state.elements.filter(row => row.lesson?.group === element.lesson.group)
        .sort((a, b) => a.lesson.number - b.lesson.number).slice(-14).map(row => row.text.split('\n')[0]),
    });
    if (!last && live) {
      const seen = !i && preview && preview.callId === exec.callId && preview.text === element.text;
      await live.readLine(sessionId, element.text, seen ? preview.started : null, signal);
    }
  }
  return {
    revision: state.revision, title: state.title, total: state.elements.length, lastActor: state.lastActor,
    elements: written, truncated: false,
    message: `已写 ${lines.length} 步。${question ? '现在结束本轮，只问学生「' + question + '」，等待回答，不揭晓后续。' : '不要复述板书。'}`,
  };
}

function planFigure(state, figure, view) {
  if (!isRecord(figure)) throw new Error('action=figure 需要提供完整的 figure 定义');
  const input = { id: figure.id, type: 'figure', figure };
  const old = state.elements.find(e => e.id === figure.id);
  if (old) {
    if (old.type !== 'figure' || old.createdBy !== 'agent') throw new Error('该 id 已被其他元素占用，请更换整图 id');
    // Preserve stacking order so handwritten annotations remain on top.
    return { type: 'restore', elements: [{ ...input, x: old.x, y: old.y, w: old.w, h: old.h,
      createdBy: 'agent', createdAt: old.createdAt }] };
  }
  const { w, h } = makeElement(input);
  const candidates = blankAreas(state, { width: w, height: h });
  if (view && view.width >= w && view.height >= h) {
    candidates.unshift({ x: view.cx - w / 2, y: view.cy - h / 2 });
  }
  const area = candidates.find(({ x, y }) => x >= WORLD_MIN && y >= WORLD_MIN
    && x + w <= WORLD_MAX && y + h <= WORLD_MAX
    && !state.elements.some(e => e.x < x + w && x < e.x + e.w && e.y < y + h && y < e.y + e.h));
  if (!area) throw new Error('画布边缘没有足够空白，请先整理已有图形');
  return { type: 'add', elements: [{ ...input, x: area.x, y: area.y }] };
}

/** Build the single Agent tool that reads and edits the shared whiteboard. */
export function createWhiteboardTools(board, live = null) {
  const tool = {
    name: 'whiteboard',
    host: 'independent',
    description:
      '与用户共享的可编辑白板。可直接从有用的图形或文字开始，边操作边用 say 说明依据。'
      + '精确图优先 action=figure，提供 figure 对象。按比例画示意图、几何或向量用 geometry，函数和真实数据用 plot，流程与依赖关系用 flow。给出关系让工具计算，核对返回的坐标与提示。修改先 get，再用同 id 提交完整定义。'
      + '其他图用 add 组合文字、形状和多点折线，layout 检查遮挡。按 id update 或 replace，保留用户标注。快照缺细节时 get。'
      + '需要分行推导时可选 teach，write 写关键关系，why 写依据，fromId 从变化处重写，fresh 另起。'
      + '依据用户目标和反馈自行把握节奏与深度。需要等对方回应时可在同次操作带 question，优先讨论值得判断的问题，不必逐项提问。用户插话优先。',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['action'],
      properties: {
        action: {
          type: 'string',
          enum: ['teach', 'figure', 'get', 'add', 'update', 'replace', 'delete', 'layout', 'clear', 'set_title', 'cue'],
          description: '要执行的白板操作。get/layout 只读；cue 只更新课堂直播（不修改画布）；其他操作会修改白板并同步给用户。',
        },
        figure: figureSchema,
        fromId: { type: 'string', description: 'teach 改题：从指定老师板书行开始改，自动移除同题后续旧推导。放在 lines 前。' },
        fresh: { type: 'boolean', description: 'teach 新题传 true 并放在 lines 前。默认接着上一题写。' },
        lines: {
          type: 'array',
          description: 'teach 必填，1–3 行。一行一个推导，自动编号排版。数学用可读符号，不用 LaTeX 源码。',
          items: {
            type: 'object', additionalProperties: false, required: ['write', 'why'],
            properties: {
              write: { type: 'string', description: '一行算式或观察，最多 64 字。' },
              why: { type: 'string', description: '一句理由，指出依据或目的，最好在 24 字内。' },
            },
          },
        },
        question: { type: 'string', description: '可选，最多 100 字。add/update/replace/teach/cue 完成后展示此问题并等待用户回答。' },
        step: {
          type: 'string',
          description: '绘图步骤标题，≤80 字。',
        },
        say: {
          type: 'string',
          description: '绘图时解释为什么这样画，≤500 字。',
        },
        plan: {
          type: 'array',
          items: { type: 'string' },
          description: '可选步骤标题，最多 14 项。',
        },
        kind: {
          type: 'string',
          enum: LIVE_KINDS,
          description: '可选直播阶段。',
        },
        elements: {
          type: 'array',
          description: 'action=add 或 replace 时必填：要添加的 1–100 个元素。按顺序流式绘制；省略 x/y 时自动错开摆放；线条/箭头用 from+to 或 points；自由笔迹用绝对坐标 points。',
          items: ELEMENT_INPUT_SCHEMA,
        },
        updates: {
          type: 'array',
          description: 'update 必填，add 可选。每项用 id 指定元素，并给出要改的字段（text、x、y、w、h、color、fontSize、align、style 中至少一项）。',
          items: UPDATE_INPUT_SCHEMA,
        },
        ids: {
          type: 'array',
          items: { type: 'string' },
          description: 'action=delete 或 replace 时必填：要删除的旧元素 id。action=get 时可选：只返回这些 id。replace 会先删除这些旧元素，再添加 elements 中的修正版，整批操作原子完成。',
        },
        title: { type: 'string', description: 'action=set_title 时必填：新的白板标题（最多 80 字）。' },
        limit: { type: 'integer', description: 'action=get 时每页最多返回的元素数量，1–120，默认 80。' },
        offset: { type: 'integer', description: 'action=get 的分页偏移，默认 0。' },
      },
    },
    output: {
      schema: OUTPUT_SCHEMA,
      render: (args, value) => args?.action && !['get', 'layout'].includes(args.action)
        ? [{ type: 'text', text: `${value.message}${args.question && args.action !== 'teach' ? ' 问题已显示，请结束本轮等待回应。' : ''} r${value.revision} ${value.elements.map(e => e.id).join(' ')}`.trim() }]
        : [{
        type: 'text',
        text: `${value.message}\n${JSON.stringify({
          revision: value.revision,
          title: value.title,
          total: value.total,
          elements: value.elements,
          ...(value.bounds ? { bounds: value.bounds } : {}),
          ...(value.nextBlankArea ? { nextBlankArea: value.nextBlankArea } : {}),
          ...(Array.isArray(value.blankAreas) ? { blankAreas: value.blankAreas } : {}),
          ...(Array.isArray(value.duplicates) ? { duplicates: value.duplicates } : {}),
          ...(value.view ? { view: value.view } : {}),
        })}`,
      }],
    },
    async execute(args, exec) {
      const sessionId = exec?.agent?.session?.id ?? exec?.agent?.id;
      if (typeof sessionId !== 'string' || sessionId.length === 0) throw new Error('whiteboard 只能在拥有会话的 Agent 中使用');
      const canvasMeta = (state, { withBlankAreas = false } = {}) => {
        const view = board.getView?.(sessionId);
        const report = withBlankAreas ? layoutReport(state) : null;
        return {
          ...(state.elements.length ? { bounds: contentBounds(state) } : {}),
          nextBlankArea: nextBlankArea(state),
          ...(report ? { blankAreas: report.blankAreas, duplicates: report.duplicates } : {}),
          ...(view ? { view } : {}),
        };
      };
      // A model may omit the new elements for an update-only add. Treat the
      // unambiguous case as an ordinary update, with identical validation.
      const action = args?.action === 'add' && args.updates?.length
        && (args.elements === undefined || (Array.isArray(args.elements) && !args.elements.length))
        ? 'update' : args?.action;
      if (action === 'get') {
        const state = await board.get(sessionId);
        let selected;
        let missing = [];
        if (Array.isArray(args.ids) && args.ids.length > 0) {
          const wanted = new Set(args.ids.map(String));
          selected = state.elements.filter(element => wanted.has(element.id));
          const found = new Set(selected.map(element => element.id));
          missing = [...wanted].filter(id => !found.has(id));
        } else {
          const offset = Math.min(Math.max(Number.isInteger(args.offset) ? args.offset : 0, 0), Math.max(0, state.elements.length - 1));
          const limit = Math.min(Math.max(Number.isInteger(args.limit) ? args.limit : 80, 1), 120);
          selected = state.elements.slice(offset, offset + limit);
        }
        const total = state.elements.length;
        let message;
        if (total === 0) message = '白板当前为空，共 0 个元素。';
        else if (missing.length > 0) message = `白板共 ${total} 个元素；未找到 id：${missing.join('、')}。`;
        else if (selected.length < total) message = `白板共 ${total} 个元素，本页返回 ${selected.length} 个。`;
        else message = `白板共 ${total} 个元素，已全部返回。`;
        if (total > 0) {
          const bounds = contentBounds(state);
          const next = nextBlankArea(state);
          message += ` 当前内容范围：x ${bounds.x}..${Math.round(bounds.x + bounds.w)}，y ${bounds.y}..${Math.round(bounds.y + bounds.h)}；建议空白区：x=${next.x}, y=${next.y}（${next.w}×${next.h}）。`;
        }
        return {
          revision: state.revision, title: state.title, total, lastActor: state.lastActor,
          elements: selected.map(cloneElement), truncated: selected.length < total, message,
          ...canvasMeta(state),
        };
      }
      if (action === 'layout') {
        const state = await board.get(sessionId);
        const report = layoutReport(state);
        const blank = report.blankAreas
          .map(area => `${area.label} x=${area.x}, y=${area.y}（${area.w}×${area.h}）`)
          .join('；');
        const range = report.bounds
          ? `x ${report.bounds.x}..${Math.round(report.bounds.x + report.bounds.w)}，y ${report.bounds.y}..${Math.round(report.bounds.y + report.bounds.h)}`
          : '空';
        return {
          revision: state.revision, title: state.title, total: state.elements.length, lastActor: state.lastActor,
          elements: [], truncated: false,
          message: `布局检查：${state.elements.length} 个元素（agent ${report.byActor.agent} / user ${report.byActor.user}）；内容范围：${range}。空白候选：${blank}。${report.duplicates.length > 0 ? `发现完全重复的文案：${report.duplicates.map(item => `「${item.text}」(${item.ids.join('、')})`).join('；')}；请判断是否旧版本残留，确认后用 delete/replace 清理。` : '未发现完全重复的文案。'}` + drawingWarnings(state.elements),
          ...canvasMeta(state, { withBlankAreas: true }),
        };
      }
      const signal = live?.toolSignal(sessionId, exec.signal) ?? exec.signal;
      signal?.throwIfAborted();
      if (action === 'teach') {
        try {
          return await teach(board, live, sessionId, args, exec, signal);
        } finally {
          live?.clearPreview(sessionId);
        }
      }
      const commit = async (ops, detail, expectedRevision) => {
        try {
          const result = await board.mutate(sessionId, ops, 'agent', { signal, expectedRevision });
          if (detail && !signal?.aborted) announce(action, detail);
          return result;
        } finally {
          live?.clearPreview(sessionId);
        }
      };
      if (action === 'cue') {
        const liveArgs = liveInput(args);
        if (Object.keys(liveArgs).length === 0) {
          throw new Error('action=cue 需要提供 step、say、plan 或 kind 中至少一项');
        }
        if (live?.cue) {
          live.cue(sessionId, {
            ...liveArgs,
            action: 'cue',
            kind: liveArgs.kind ?? 'think',
          });
        }
        const state = await board.get(sessionId);
        const step = liveArgs.step ? `当前步骤：${liveArgs.step}。` : '';
        return {
          revision: state.revision, title: state.title, total: state.elements.length, lastActor: state.lastActor,
          elements: [], truncated: false,
          message: `${step}课堂直播已更新；白板内容未改变。`,
          ...canvasMeta(state),
        };
      }
      const liveArgs = liveInput(args);
      const announce = (verb, detail) => {
        if (!live?.cue) return;
        live.cue(sessionId, {
          ...liveArgs,
          action: verb,
          detail,
          ...(liveArgs.kind === undefined && LIVE_DRAW_ACTIONS.has(verb) ? { kind: 'draw' } : {}),
        });
      };
      if (action === 'figure') {
        const before = await board.get(sessionId);
        const op = planFigure(before, args.figure, board.getView?.(sessionId));
        const { state } = await commit([op], args.figure.title || args.figure.id, before.revision);
        const element = state.elements.find(e => e.id === args.figure.id);
        const { facts, notes } = element.scene;
        const message = [op.type === 'add' ? '已绘制' : '已原位重绘',
          `图框 x=${element.x}, y=${element.y}, ${element.w}×${element.h}`,
          ...facts, ...notes.map(note => '请核对：' + note)].join('。');
        return {
          revision: state.revision, title: state.title, total: state.elements.length, lastActor: state.lastActor,
          elements: [cloneElement(element)], truncated: false, message, ...canvasMeta(state),
        };
      }
      if (action === 'add') {
        if (!Array.isArray(args.elements) || args.elements.length === 0) throw new Error('action=add 需要提供非空的 elements 数组');
        if (args.elements.length > MAX_BATCH) throw new Error(`单次 add 最多添加 ${MAX_BATCH} 个元素，请分批调用`);
        const result = await commit([...(args.updates ? updateOps(args.updates) : []), { type: 'add', elements: args.elements }], `${args.elements.length} 个元素`);
        const ids = new Set(result.addedIds);
        const added = result.state.elements.filter(element => ids.has(element.id));
        return {
          revision: result.state.revision, title: result.state.title, total: result.state.elements.length, lastActor: result.state.lastActor,
          elements: added.map(cloneElement), truncated: false,
          message: `已添加 ${added.length} 个元素；白板现在共 ${result.state.elements.length} 个元素。`
            + drawingWarnings(result.state.elements, new Set([...result.addedIds, ...result.updatedIds])),
          ...canvasMeta(result.state),
        };
      }
      if (action === 'update') {
        const ops = updateOps(args.updates);
        const result = await commit(ops, `调整 ${ops.length} 处`);
        const ids = new Set(result.updatedIds);
        const updated = result.state.elements.filter(element => ids.has(element.id));
        return {
          revision: result.state.revision, title: result.state.title, total: result.state.elements.length, lastActor: result.state.lastActor,
          elements: updated.map(cloneElement), truncated: false,
          message: `已更新 ${updated.length} 个元素；白板现在共 ${result.state.elements.length} 个元素。`
            + drawingWarnings(result.state.elements, new Set([...result.addedIds, ...result.updatedIds])),
          ...canvasMeta(result.state),
        };
      }
      if (action === 'replace') {
        if (!Array.isArray(args.ids) || args.ids.length === 0) throw new Error('action=replace 需要提供要移除的旧元素 ids');
        if (!Array.isArray(args.elements) || args.elements.length === 0) throw new Error('action=replace 需要提供修正后的 elements');
        if (args.ids.length > 100) throw new Error('单次 replace 最多移除 100 个元素，请分批调用');
        if (args.elements.length > MAX_BATCH) throw new Error(`单次 replace 最多添加 ${MAX_BATCH} 个元素，请分批调用`);
        const result = await commit([
          { type: 'delete', ids: args.ids.map(String) },
          { type: 'add', elements: args.elements },
        ], `${args.ids.length} 项 → ${args.elements.length} 项`);
        const ids = new Set(result.addedIds);
        const added = result.state.elements.filter(element => ids.has(element.id));
        return {
          revision: result.state.revision, title: result.state.title, total: result.state.elements.length, lastActor: result.state.lastActor,
          elements: added.map(cloneElement), truncated: false,
          message: `已替换：移除 ${result.removedIds.length} 个旧元素，添加 ${added.length} 个修正元素；白板现在共 ${result.state.elements.length} 个元素。`
            + drawingWarnings(result.state.elements, new Set([...result.addedIds, ...result.updatedIds])),
          ...canvasMeta(result.state),
        };
      }
      if (action === 'delete') {
        if (!Array.isArray(args.ids) || args.ids.length === 0) throw new Error('action=delete 需要提供非空的 ids 数组');
        if (args.ids.length > 100) throw new Error('单次 delete 最多删除 100 个元素，请分批调用');
        const result = await commit([{ type: 'delete', ids: args.ids.map(String) }], `${args.ids.length} 项`);
        return {
          revision: result.state.revision, title: result.state.title, total: result.state.elements.length, lastActor: result.state.lastActor,
          elements: [], truncated: false,
          message: `已删除 ${result.removedIds.length} 个元素；白板现在共 ${result.state.elements.length} 个元素。`,
          ...canvasMeta(result.state),
        };
      }
      if (action === 'clear') {
        const before = await board.get(sessionId);
        announce('clear', `${before.elements.length} 个元素`);
        const result = await commit([{ type: 'clear' }]);
        return {
          revision: result.state.revision, title: result.state.title, total: 0, lastActor: result.state.lastActor,
          elements: [], truncated: false,
          message: result.changed ? `已清空白板（移除了 ${before.elements.length} 个元素）。` : '白板已经是空的。',
          ...canvasMeta(result.state),
        };
      }
      if (action === 'set_title') {
        if (typeof args.title !== 'string' || args.title.trim().length === 0) throw new Error('action=set_title 需要提供非空 title');
        announce('set_title', args.title.trim().slice(0, 80));
        const result = await commit([{ type: 'set_title', title: args.title }]);
        return {
          revision: result.state.revision, title: result.state.title, total: result.state.elements.length, lastActor: result.state.lastActor,
          elements: [], truncated: false, message: `白板标题已设为“${result.state.title}”。`,
          ...canvasMeta(result.state),
        };
      }
      throw new Error(`未知的 whiteboard action：${String(action)}`);
    },
    presentCall: args => startCall(args),
    presentResult: (args, result) => ({ card: 'generic', content: result.content }),
  };
  return [tool];
}
