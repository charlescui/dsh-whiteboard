import { check, number, scene, labelWidth } from './scene.js';
import { makePlot } from './plot.js';
import { parseFunction } from '../expression.js';

const add = ([x, y], [u, v]) => [x + u, y + v];
const sub = ([x, y], [u, v]) => [x - u, y - v];
const times = ([x, y], k) => [x * k, y * k];
const dot = ([x, y], [u, v]) => x * u + y * v;
const cross = ([x, y], [u, v]) => x * v - y * u;
const length = (p) => Math.hypot(...p);
const unit = (p) => {
  const l = length(p);
  check(l > 1e-10, '构造方向需要两个不同的点');
  return times(p, 1 / l);
};

function construct(p, refs) {
  if (!p.op) return [p.x, p.y];
  const [a, b, c, d] = refs;
  const counts = { midpoint: 2, foot: 3, intersection: 4, rotate: 2, translate: 3 };
  check(refs.length === counts[p.op], p.op + ' 所需点数不正确');
  if (p.op === 'midpoint') return times(add(a, b), 0.5);
  if (p.op === 'foot') {
    const axis = unit(sub(c, b));
    return add(b, times(axis, dot(sub(a, b), axis)));
  }
  if (p.op === 'translate') return add(a, sub(c, b));
  if (p.op === 'rotate') {
    const [x, y] = sub(a, b),
      angle = number(p.degrees, '旋转角度') % 360;
    if (angle % 90 === 0)
      return add(
        b,
        [
          [x, y],
          [-y, x],
          [-x, -y],
          [y, -x],
        ][(angle / 90 + 4) % 4],
      );
    const theta = (angle * Math.PI) / 180;
    return add(b, [x * Math.cos(theta) - y * Math.sin(theta), x * Math.sin(theta) + y * Math.cos(theta)]);
  }
  const u = unit(sub(b, a)),
    v = unit(sub(d, c));
  const z = cross(u, v);
  check(Math.abs(z) > 1e-10, '平行或重合的直线没有唯一交点');
  return add(a, times(u, cross(sub(c, a), v) / z));
}

function geometry(g, all, marks, title) {
  const extents = [...all];
  for (const m of marks) {
    if (m.type === 'circle') {
      check(m.xy.length === 1 || m.xy.length === 2, 'circle 需要圆心和半径或圆周上一点');
      const [center, on] = m.xy;
      m.r = on ? length(sub(center, on)) : number(m.radius, '半径');
      check(m.r > 0, '圆的半径必须为正');
      extents.push(add(center, [m.r, m.r]), sub(center, [m.r, m.r]));
    } else check(['line', 'arrow', 'right'].includes(m.type), '几何图可用 line、arrow、circle、right');
  }
  check(extents.length, '几何图需要点或坐标');
  const xs = extents.map((p) => p[0]),
    ys = extents.map((p) => p[1]);
  const lo = Math.min(...xs),
    hi = Math.max(...xs),
    bottom = Math.min(...ys),
    top = Math.max(...ys);
  const pad = title ? 80 : 24;
  // One scale for both axes is essential for angles, lengths and circles.
  const scale = Math.min((g.width - 220) / (hi - lo), (g.height - pad - 130) / (top - bottom));
  const k = Number.isFinite(scale) ? scale : 1;
  const xy = ([x, y]) => [
    g.width / 2 + (x - (lo + hi) / 2) * k,
    (g.height + pad) / 2 - (y - (bottom + top) / 2) * k,
  ];
  for (const m of marks) {
    const [a, b, c] = m.xy;
    const color = m.color || 'blue';
    if (m.type === 'circle') {
      const [x, y] = xy(a),
        r = m.r * k;
      g.shape('ellipse', { x: x - r, y: y - r, w: r * 2, h: r * 2 }, color, '', 20, {
        outline: true,
        style: m.style,
      });
    } else if (m.type === 'right') {
      check(m.xy.length === 3, '直角标记需要三个点，中间一个为顶点');
      const u = unit(sub(a, b)),
        v = unit(sub(c, b));
      check(Math.abs(dot(u, v)) < 1e-6, '所给两线不垂直，不能标直角，请用 foot 构造垂足');
      const side = Math.min(18 / k, length(sub(a, b)) * 0.3, length(sub(c, b)) * 0.3);
      g.line(
        [u, add(u, v), v].map((p) => xy(add(b, times(p, side)))),
        m.color || 'green',
        'solid',
        false,
        2.6,
      );
    } else {
      check(m.xy.length >= 2, '线或箭头至少需要两个点');
      check(
        m.xy.some((p) => p[0] !== a[0] || p[1] !== a[1]),
        '线段端点不能全部重合',
      );
      g.line(m.xy.map(xy), color, m.style, m.type === 'arrow');
    }
  }
  return xy;
}

export function coordinates(spec) {
  const { kind, title, points = [], marks = [] } = spec;
  const g = scene(1120, 720, title);
  const names = new Map();
  function lookup(ids = []) {
    return ids.map((id) => {
      check(names.has(id), '请先定义点 ' + id);
      return names.get(id);
    });
  }
  function finite(xy) {
    return xy.map((n) => number(n, '坐标'));
  }
  for (const p of points) {
    check(!names.has(p.id), '点名重复：' + p.id);
    let pos;
    if (p.op === 'onFunction') {
      const mark = marks.filter((m) => m.type === 'function')[(p.curve ?? 1) - 1];
      check(mark, '请检查点 ' + p.id + ' 引用的函数编号');
      const y = parseFunction(mark.expr)(p.x);
      check(Number.isFinite(y), '函数在点 ' + p.id + ' 的 x 处没有有限值');
      pos = finite([p.x, y]);
    } else pos = finite(construct(p, lookup(p.refs)));
    names.set(p.id, pos);
    if (p.op) g.facts.push(p.id + '≈(' + pos.map((n) => Number(n.toPrecision(7))).join(',') + ')');
  }
  const paths = marks.map((m) => {
    check(!(m.refs && m.values), '请只用 refs 或 values 其中一种坐标来源');
    const xy = lookup(m.refs);
    if (m.values) {
      check(m.values.length % 2 === 0, 'values 需要成对的 x,y 坐标');
      for (let i = 0; i < m.values.length; i += 2) xy.push(finite(m.values.slice(i, i + 2)));
    }
    return { ...m, xy };
  });
  const all = [...points.filter((p) => !p.hidden).map((p) => names.get(p.id)), ...paths.flatMap((m) => m.xy)];
  const xy = kind === 'plot' ? makePlot(g, spec, all, paths) : geometry(g, all, paths, title);
  const captions = [];
  for (const p of points) {
    if (p.hidden) continue;
    const [x, y] = xy(names.get(p.id)),
      color = p.color || 'ink';
    check(x >= 0 && x <= g.width && y >= 0 && y <= g.height, '标注点超出图形范围');
    g.shape('ellipse', { x: x - 4.5, y: y - 4.5, w: 9, h: 9 }, color, '', 20, { dot: true });
    const text = p.label ?? p.id;
    const dx = labelWidth(text, 21) / 2 + 9;
    const targets = [
      [x, y - 30],
      [x + dx, y - 22],
      [x - dx, y - 22],
      [x, y + 30],
      [x + dx, y + 22],
      [x - dx, y + 22],
      [x + dx, y],
      [x - dx, y],
    ];
    captions.push([text, targets, color]);
  }
  for (const caption of captions) g.annotate(...caption);
  const result = g.finish();
  check(
    result.parts.some((p) => p.type !== 'text'),
    '图中没有可见点或线',
  );
  return result;
}
