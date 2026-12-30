import { flow } from './flow.js';
import { coordinates } from './coordinates.js';
import { check } from './scene.js';

const str = { type: 'string' },
  num = { type: 'number' };
const object = (properties, required = []) => ({
  type: 'object',
  properties,
  additionalProperties: false,
  required,
});
const list = (items, description) => ({ type: 'array', items, ...(description ? { description } : {}) });
const choice = (...values) => ({ type: 'string', enum: values });
const color = choice('ink', 'blue', 'red', 'green', 'gray', 'purple', 'amber');
const style = choice('solid', 'dashed');
const refs = list(str);
const directions = {
  id: { ...str, description: '整图唯一英文短名。同 id 重画整图，沿用位置。' },
  kind: choice('geometry', 'plot', 'flow'),
  title: str,
  points: list(
    object(
      {
        id: str,
        x: num,
        y: num,
        label: str,
        hidden: { type: 'boolean' },
        color,
        op: choice('midpoint', 'foot', 'intersection', 'rotate', 'translate', 'onFunction'),
        refs,
        degrees: num,
        curve: num,
      },
      ['id'],
    ),
    '命名点，y 向上。给 x,y 或用 op+refs 点名数组依次构造：中点 AB、垂足 PAB、直线交点 ABCD、P 绕 O 逆时针 degrees 度、P 平移向量 AB。plot 用 op=onFunction、x、curve（第几条函数，默认1）计算 y。默认标点名，hidden 隐藏辅助点。',
  ),
  marks: list(
    object(
      {
        type: choice('line', 'arrow', 'circle', 'right', 'function'),
        refs,
        values: list(num),
        radius: num,
        expr: str,
        color,
        style,
        text: str,
      },
      ['type'],
    ),
    'line/arrow 依次连接 refs 点名或 values 平铺的 x,y 数据对，闭合时重复首点。几何 circle 用 refs=[圆心,圆周点] 或 [圆心]+radius，right 用 [A,B,C] 标 ∠ABC 直角。plot 的 function 用 expr 如 x^2-2*x、sin(x)，支持 +-*/^、sqrt/abs/sin/cos/tan/exp/log/log10、pi。text 为图例。',
  ),
  range: list(num, 'plot 的 [xmin,xmax,ymin,ymax]，函数必填，数据可自动定标。'),
  xLabel: str,
  yLabel: str,
  direction: choice('LR', 'TB'),
  nodes: list(
    object({ id: str, text: str, type: choice('rect', 'diamond', 'ellipse'), color }, ['id']),
    'flow 最多 24 个节点，text 为短标签，自动排版。',
  ),
  edges: list(
    object({ from: str, to: str, text: str, color, style }, ['from', 'to']),
    '按节点 id 连线，可带短标签。',
  ),
};

export const figureSchema = object(directions, ['id', 'kind']);

// The host and persisted snapshots both use this boundary. A browser can
// supply an old object on undo, but cannot supply trusted rendered parts.
function validate(value, schema, key) {
  const bad = key + ' 格式不正确';
  if (schema.type === 'array') {
    const limit = { values: 2000, marks: 32, points: 48, refs: 100, edges: 36, nodes: 24, range: 4 }[key];
    check(Array.isArray(value) && value.length <= limit, key + ' 应为数组且不超过 ' + limit + ' 项');
    for (const child of value) validate(child, schema.items, key + '[]');
  } else if (schema.type === 'object') {
    check(value && typeof value === 'object' && !Array.isArray(value), bad);
    for (const k of schema.required) check(Object.hasOwn(value, k), key + ' 缺少 ' + k);
    for (const [k, field] of Object.entries(value)) {
      check(Object.hasOwn(schema.properties, k), key + ' 不支持字段 ' + k);
      validate(field, schema.properties[k], k);
    }
  } else {
    check(typeof value === schema.type, bad);
    if (schema.type === 'string') {
      check(value.length <= (key === 'expr' ? 160 : key === 'id' ? 48 : 64), key + ' 太长');
      if (schema.enum) check(schema.enum.includes(value), bad + '，可选 ' + schema.enum.join('/'));
      if (key === 'id') check(value.trim() && !/\s/.test(value), 'id 不可留空或包含空格');
    }
    if (schema.type === 'number') check(Number.isFinite(value) && Math.abs(value) <= 1e9, bad);
  }
}

export function compileFigure(spec) {
  validate(spec, figureSchema, 'figure');
  check(/^[A-Za-z0-9_-]+$/.test(spec.id), '整图 id 请使用英文字母、数字、下划线或短横线');
  check(JSON.stringify(spec).length <= 24000, '数据过多，请分图');
  const layout = spec.kind === 'flow';
  const allowed = layout
    ? ['nodes', 'edges', 'direction']
    : ['points', 'marks', ...(spec.kind === 'plot' ? ['range', 'xLabel', 'yLabel'] : [])];
  for (const k of Object.keys(spec))
    check(['id', 'title', 'kind', ...allowed].includes(k), spec.kind + ' 不支持字段 ' + k);
  for (const p of spec.points ?? []) {
    check(p.op === 'rotate' || p.degrees === undefined, 'degrees 只用于 rotate');
    if (p.op === 'onFunction') {
      check(
        spec.kind === 'plot' && p.x !== undefined && p.y === undefined && !p.refs,
        'onFunction 仅用于 plot，请指定 x，y 由函数计算',
      );
      check(p.curve === undefined || (Number.isInteger(p.curve) && p.curve >= 1), 'curve 从 1 开始编号');
    } else {
      check(p.curve === undefined, 'curve 只用于 onFunction');
      check(
        p.op ? p.x === undefined && p.y === undefined : p.x !== undefined && p.y !== undefined && !p.refs,
        '点 ' + p.id + ' 应使用 x,y 或 op 和 refs',
      );
    }
  }
  for (const m of spec.marks ?? []) {
    check(m.type === 'function' || !m.expr, 'expr 只适用于 function');
    check(m.type === 'circle' || m.radius === undefined, 'radius 只适用于 circle');
    check(!m.text || spec.kind === 'plot', '几何标注使用命名点的 label');
    if (m.type === 'circle')
      check(
        m.radius === undefined || (m.refs?.length ?? m.values?.length / 2) === 1,
        '圆心加 radius 时不应再指定圆周点',
      );
  }
  return layout ? flow(spec) : coordinates(spec);
}
