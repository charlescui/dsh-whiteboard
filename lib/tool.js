import {
  BOARD_HEIGHT, BOARD_WIDTH, COLORS, ELEMENT_TYPES, WORLD_MIN, WORLD_MAX, isRecord,
  contentBounds, layoutReport, nextBlankArea,
} from './board.js';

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
    type: { type: 'string', enum: ELEMENT_TYPES, description: 'Element kind: text, sticky, rect, ellipse, diamond, line, arrow, or draw (freehand).' },
    text: { type: 'string', description: 'Text content. Keep labels short; use short lines for notes and shapes.' },
    x: { type: 'number', description: `Left edge in world units (${WORLD_MIN}–${WORLD_MAX}). The canvas is continuous and infinite with no pages; use nextBlankArea or layout to pick empty space instead of stacking on existing content.` },
    y: { type: 'number', description: `Top edge in world units (${WORLD_MIN}–${WORLD_MAX}).` },
    w: { type: 'number', description: `Width in world units (max ${BOARD_WIDTH}).` },
    h: { type: 'number', description: `Height in world units (max ${BOARD_HEIGHT}).` },
    color: { type: 'string', enum: COLORS, description: 'Palette name: ink, blue, green, amber, red, purple, or gray.' },
    fontSize: { type: 'number', description: 'Font size in board units (10–96); defaults fit the element type.' },
    align: { type: 'string', enum: ['left', 'center'], description: 'Text alignment.' },
    style: { type: 'string', enum: ['solid', 'dashed'], description: 'Stroke style for shapes and connectors.' },
    from: { ...POINT_SCHEMA, description: 'Line/arrow start in absolute board coordinates. Preferred over points for connectors.' },
    to: { ...POINT_SCHEMA, description: 'Line/arrow end in absolute board coordinates. Preferred over points for connectors.' },
    points: {
      type: 'array',
      items: { type: 'number' },
      description: 'Absolute flat coordinates [x1,y1,x2,y2,…] for a freehand `draw` stroke, or [x1,y1,x2,y2] for line/arrow. Coordinates are converted into element-relative geometry.',
    },
  },
};

const UPDATE_INPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['id'],
  properties: {
    id: { type: 'string', description: 'Existing element id from get, an add result, or the live snapshot in context.' },
    text: { type: 'string', description: 'Replacement text.' },
    x: { type: 'number', description: 'New left edge (board units).' },
    y: { type: 'number', description: 'New top edge (board units).' },
    w: { type: 'number', description: 'New width (board units).' },
    h: { type: 'number', description: 'New height (board units).' },
    color: { type: 'string', enum: COLORS, description: 'New palette name.' },
    fontSize: { type: 'number', description: 'New font size (10–96).' },
    align: { type: 'string', enum: ['left', 'center'], description: 'New text alignment.' },
    style: { type: 'string', enum: ['solid', 'dashed'], description: 'New stroke style.' },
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
  createdBy: element.createdBy,
  createdAt: element.createdAt,
  updatedAt: element.updatedAt,
});

function startCall(args) {
  const labels = {
    get: '读取白板', add: '在白板添加图形', update: '修改白板图形', delete: '删除白板图形',
    replace: '替换白板内容', layout: '检查白板布局', clear: '清空白板', set_title: '重命名白板',
    cue: '更新课堂思路',
  };
  const action = isRecord(args) && typeof args.action === 'string' ? args.action : 'get';
  let detail = action;
  if (action === 'add' && Array.isArray(args.elements)) {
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
const LIVE_DRAW_ACTIONS = new Set(['add', 'update', 'replace', 'delete', 'clear']);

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
  if (LIVE_KINDS.includes(args.kind)) out.kind = args.kind;
  return out;
}

/** Build the single Agent tool that reads and edits the shared whiteboard. */
export function createWhiteboardTools(board, live = null) {
  const tool = {
    name: 'whiteboard',
    host: 'independent',
    description:
      '读取和编辑当前对话的共享可视化白板。白板是一块连续无限大的平面，没有分页、分块或边框，世界坐标可以是负数或任意大小；内容会实时显示在用户的聊天界面中，用户也能直接用手、文字输入框或语音在同一块白板上写画。'
      + '当用户要求画图、做流程图/架构图/时间线/对比、贴便签、圈画重点，或提到“这个/这里/我刚画的”时使用本工具。'
      + '当前白板快照会在每轮对话开始时及每次改动后自动放进上下文，它是你在这场绘画会话中的记忆；每个元素都标注了 by=agent 或 by=user。不要声称自己看不到白板。只有需要完整几何信息、按 id 精确修改，或用户提到但快照中未列出的新内容时，才先调用 get。'
      + '修正错误时必须真的替换旧内容：用户指出错误、要求改写，或你发现自己之前画错时，先定位旧的错误元素 id，再用 update 原地修改，或用 replace 一次删除旧 id 并添加修正版；不要只追加正确的副本而把旧错误留在画面上。不要删除或改写 by=user 的元素，除非用户明确要求。'
      + '空间不够或要新增一组内容时，优先调用 layout 或使用快照里的 nextBlankArea / content bounds，在空白处继续画，避免压住旧内容；不要为了腾地方而清空已有元素。用户正在查看某个视野（快照的 User viewport）时，优先把新内容画在该视野内；视野满了就移到空白处并告诉用户。'
      + '新增元素用 add；修改用 update；替换错误内容用 replace；删除用 delete；清空用 clear；检查布局和空白区用 layout。保持布局整洁、留白充足、文字简短。'
      + '教学/讲题时，过程必须让用户看得见：先调用 cue（或给 add/update 等操作传 step、say、plan）说明当前思路和要做什么，再小步落笔。每次 add 建议只画 1–6 个元素，把坐标轴、曲线、标注、公式拆成多次调用，让图形一笔一笔出现；不要一次性把整张图或整道题塞进一个 add。plan 可一次列 3–6 个讲解步骤，之后用 step 标出当前步骤，用 say 写一句面向学生的旁白。纯推理步骤也先用 cue 说出来，再继续画。用户可以在你工作时随时插话或暂停：收到用户的新想法/疑问时，先回应并调整，再继续原来的讲解，不要忽略或抢话。'
      + '不要向用户朗读坐标、id 或原始 JSON，只简短说明画了什么。',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['action'],
      properties: {
        action: {
          type: 'string',
          enum: ['get', 'add', 'update', 'replace', 'delete', 'layout', 'clear', 'set_title', 'cue'],
          description: '要执行的白板操作。get/layout 只读；cue 只更新课堂直播（不修改画布）；其他操作会修改白板并同步给用户。',
        },
        step: {
          type: 'string',
          description: '可选：当前教学步骤的短标题（≤80 字），例如“① 画坐标轴”“② 认出四分之一圆”。传了它，直播面板会显示当前步骤。',
        },
        say: {
          type: 'string',
          description: '可选：一句面向学生的教学旁白/思路说明（≤500 字），会实时显示在课堂直播条上。建议每次落笔或推理前给出。',
        },
        plan: {
          type: 'array',
          items: { type: 'string' },
          description: '可选：完整讲解步骤标题列表（最多 14 步）。第一次调用时给出，之后直播面板会显示步骤进度。',
        },
        kind: {
          type: 'string',
          enum: LIVE_KINDS,
          description: '可选：直播阶段：think（思考/推理）、draw（画图）、explain（讲解）、done（本段完成）。',
        },
        elements: {
          type: 'array',
          description: 'action=add 或 replace 时必填：要添加的 1–40 个元素。教学时建议每次 1–6 个，分多次添加，让图形逐步出现；省略 x/y 时自动错开摆放；线条/箭头用 from+to 或 points；自由笔迹用绝对坐标 points。',
          items: ELEMENT_INPUT_SCHEMA,
        },
        updates: {
          type: 'array',
          description: 'action=update 时必填：每项用 id 指定元素，并给出要改的字段（text、x、y、w、h、color、fontSize、align、style 中至少一项）。',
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
      render: (_args, value) => [{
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
          bounds: contentBounds(state),
          nextBlankArea: nextBlankArea(state),
          ...(report ? { blankAreas: report.blankAreas, duplicates: report.duplicates } : {}),
          ...(view ? { view } : {}),
        };
      };
      const action = args?.action;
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
          message: `布局检查：${state.elements.length} 个元素（agent ${report.byActor.agent} / user ${report.byActor.user}）；内容范围：${range}。空白候选：${blank}。${report.duplicates.length > 0 ? `发现完全重复的文案：${report.duplicates.map(item => `「${item.text}」(${item.ids.join('、')})`).join('；')}；请判断是否旧版本残留，确认后用 delete/replace 清理。` : '未发现完全重复的文案。'}`,
          ...canvasMeta(state, { withBlankAreas: true }),
        };
      }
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
      if (action === 'add') {
        if (!Array.isArray(args.elements) || args.elements.length === 0) throw new Error('action=add 需要提供非空的 elements 数组');
        if (args.elements.length > 40) throw new Error('单次 add 最多添加 40 个元素，请分批调用');
        announce('add', `${args.elements.length} 个元素`);
        const result = await board.mutate(sessionId, [{ type: 'add', elements: args.elements }], 'agent');
        const ids = new Set(result.addedIds);
        const added = result.state.elements.filter(element => ids.has(element.id));
        return {
          revision: result.state.revision, title: result.state.title, total: result.state.elements.length, lastActor: result.state.lastActor,
          elements: added.map(cloneElement), truncated: false,
          message: `已添加 ${added.length} 个元素；白板现在共 ${result.state.elements.length} 个元素。`,
          ...canvasMeta(result.state),
        };
      }
      if (action === 'update') {
        if (!Array.isArray(args.updates) || args.updates.length === 0) throw new Error('action=update 需要提供非空的 updates 数组');
        if (args.updates.length > 50) throw new Error('单次 update 最多修改 50 个元素，请分批调用');
        const ops = [];
        for (const update of args.updates) {
          if (!isRecord(update) || typeof update.id !== 'string' || update.id.length === 0) throw new Error('updates 中每一项都必须带非空字符串 id');
          const patch = {};
          for (const key of ACTION_PATCH_KEYS) if (update[key] !== undefined) patch[key] = update[key];
          if (Object.keys(patch).length === 0) throw new Error(`更新 ${update.id} 时至少要提供一个可修改字段`);
          ops.push({ type: 'update', id: update.id, patch });
        }
        announce('update', `调整 ${ops.length} 处`);
        const result = await board.mutate(sessionId, ops, 'agent');
        const ids = new Set(result.updatedIds);
        const updated = result.state.elements.filter(element => ids.has(element.id));
        return {
          revision: result.state.revision, title: result.state.title, total: result.state.elements.length, lastActor: result.state.lastActor,
          elements: updated.map(cloneElement), truncated: false,
          message: `已更新 ${updated.length} 个元素；白板现在共 ${result.state.elements.length} 个元素。`,
          ...canvasMeta(result.state),
        };
      }
      if (action === 'replace') {
        if (!Array.isArray(args.ids) || args.ids.length === 0) throw new Error('action=replace 需要提供要移除的旧元素 ids');
        if (!Array.isArray(args.elements) || args.elements.length === 0) throw new Error('action=replace 需要提供修正后的 elements');
        if (args.ids.length > 100) throw new Error('单次 replace 最多移除 100 个元素，请分批调用');
        if (args.elements.length > 40) throw new Error('单次 replace 最多添加 40 个元素，请分批调用');
        announce('replace', `${args.ids.length} 项 → ${args.elements.length} 项`);
        const result = await board.mutate(sessionId, [
          { type: 'delete', ids: args.ids.map(String) },
          { type: 'add', elements: args.elements },
        ], 'agent');
        const ids = new Set(result.addedIds);
        const added = result.state.elements.filter(element => ids.has(element.id));
        return {
          revision: result.state.revision, title: result.state.title, total: result.state.elements.length, lastActor: result.state.lastActor,
          elements: added.map(cloneElement), truncated: false,
          message: `已替换：移除 ${result.removedIds.length} 个旧元素，添加 ${added.length} 个修正元素；白板现在共 ${result.state.elements.length} 个元素。`,
          ...canvasMeta(result.state),
        };
      }
      if (action === 'delete') {
        if (!Array.isArray(args.ids) || args.ids.length === 0) throw new Error('action=delete 需要提供非空的 ids 数组');
        if (args.ids.length > 100) throw new Error('单次 delete 最多删除 100 个元素，请分批调用');
        announce('delete', `${args.ids.length} 项`);
        const result = await board.mutate(sessionId, [{ type: 'delete', ids: args.ids.map(String) }], 'agent');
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
        const result = await board.mutate(sessionId, [{ type: 'clear' }], 'agent');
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
        const result = await board.mutate(sessionId, [{ type: 'set_title', title: args.title }], 'agent');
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
