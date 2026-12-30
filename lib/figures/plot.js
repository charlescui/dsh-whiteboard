import { check, clip, labelWidth } from './scene.js';
import { parseFunction } from '../expression.js';

function niceStep(span, count) {
  const target = span / count;
  const magnitude = 10 ** Math.floor(Math.log10(target));
  return [1, 2, 2.5, 5, 10].find((n) => n * magnitude >= target) * magnitude;
}
function autoRange(values, count) {
  const a = Math.min(...values),
    b = Math.max(...values);
  if (a === b) return [a - 1, a + 1];
  const step = niceStep(b - a, count);
  return [Math.floor(a / step) * step, Math.ceil(b / step) * step];
}
function ticks(a, b, count) {
  const step = niceStep(b - a, count);
  const start = Math.ceil(a / step - 1e-8);
  const out = [];
  for (let i = 0; i <= count + 1; i++) {
    const val = (start + i) * step;
    if (val > b + step * 1e-8) break;
    out.push(Number(val.toPrecision(12)));
  }
  return out;
}

// Clip segment-by-segment. A jump across a pole must not turn into a
// plausible-looking vertical line connecting separate function branches.
function plotPath(g, xy, box, m, color, range) {
  const fn = m.type === 'function' ? parseFunction(m.expr) : null;
  const [xmin, xmax, ymin, ymax] = range;
  let current = [],
    drawn = 0;
  const flush = () => {
    if (current.length >= 2) {
      g.line(current, color, m.style, m.type === 'arrow', 3.8);
      drawn++;
    }
    current = [];
  };
  function segment(a, b) {
    const pair = clip(a, b, box);
    if (!pair) {
      flush();
      return;
    }
    const [p, q] = pair;
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.0001) return;
    if (current.length && Math.hypot(current.at(-1)[0] - p[0], current.at(-1)[1] - p[1]) > 0.001) flush();
    if (!current.length) current.push(p);
    current.push(q);
  }
  if (fn) {
    check(!m.xy.length, '函数用 expr 表示，数据用 line 和 values 表示');
    const sample = (x) => {
      const y = fn(x);
      return Number.isFinite(y) && Math.abs(y) < 1e16 ? [x, y] : null;
    };
    let prev = sample(xmin);
    let gaps = 0;
    for (let i = 1; i <= 960; i++) {
      const next = sample(xmin + ((xmax - xmin) * i) / 960);
      if (prev && next) {
        const mid = sample((prev[0] + next[0]) / 2);
        const deviation = mid ? Math.abs(mid[1] - (prev[1] + next[1]) / 2) : Infinity;
        if (deviation > (ymax - ymin) * 0.04) {
          flush();
          gaps++;
        } else segment(xy(prev), xy(next));
      } else flush();
      prev = next;
    }
    if (gaps > 8) g.notes.push('函数局部变化剧烈，已断开可疑线段，请缩小横轴范围复核');
  } else {
    check(m.xy.length >= 2, '数据线至少要有两个点');
    for (let i = 1; i < m.xy.length; i++) segment(xy(m.xy[i - 1]), xy(m.xy[i]));
  }
  flush();
  check(drawn > 0, '曲线在范围内没有可见线段，请调整 range 或检查数据');
}

export function makePlot(g, spec, all, marks) {
  check(marks.length || all.length, '坐标图需要提供点、数据或函数');
  check(
    marks.every((m) => ['line', 'arrow', 'function'].includes(m.type)),
    'plot 支持 line、arrow 和 function',
  );
  check(!marks.some((m) => m.type === 'function') || spec.range, '函数图需要 range=[x最小,x最大,y最小,y最大]');
  const range = spec.range ?? [
    ...autoRange(
      all.map((p) => p[0]),
      8,
    ),
    ...autoRange(
      all.map((p) => p[1]),
      6,
    ),
  ];
  check(
    range.length === 4 && range.every((n) => Number.isFinite(n) && Math.abs(n) <= 1e9),
    'range 需要四个有限数值',
  );
  const [x0, x1, y0, y1] = range;
  check(x1 - x0 >= 1e-6 && y1 - y0 >= 1e-6, '横纵坐标范围须分别从小到大，跨度至少 0.000001');
  const box = { x: 112, y: 122, w: 944, h: 508 };
  const right = box.x + box.w,
    bottom = box.y + box.h;
  const xy = ([x, y]) => [box.x + (box.w * (x - x0)) / (x1 - x0), bottom - (box.h * (y - y0)) / (y1 - y0)];
  const [a, b] = xy([0, 0]);
  const xAxis = b < box.y || b > bottom ? bottom : b;
  const yAxis = a < box.x || a > right ? box.x : a;
  const grid = (p, q) => g.line([p, q], 'gray', 'solid', false, 1);
  let last = -1;
  for (const x of ticks(x0, x1, 9)) {
    const [u] = xy([x, 0]);
    grid([u, box.y], [u, bottom]);
    const text = String(x),
      w = labelWidth(text, 17);
    if (u - w / 2 >= last && u + w / 2 < g.width) {
      g.label(text, u, bottom + 27, 17, 'gray');
      last = u + w / 2 + 4;
    }
  }
  for (const y of ticks(y0, y1, 6)) {
    const [, v] = xy([0, y]);
    grid([box.x, v], [right, v]);
    const text = String(y);
    check(labelWidth(text, 17) <= 104, '纵轴数字太长，请换算单位');
    g.label(text, 56, v, 17, 'gray');
  }
  g.line(
    [
      [box.x, xAxis],
      [right + 18, xAxis],
    ],
    'ink',
    'solid',
    true,
    2.1,
  );
  g.line(
    [
      [yAxis, bottom],
      [yAxis, box.y - 15],
    ],
    'ink',
    'solid',
    true,
    2.1,
  );
  g.label(spec.xLabel || 'x', g.width / 2, 696, 19, 'ink');
  const yText = spec.yLabel || 'y';
  g.label(yText, 24, 83, 19, 'ink', false, 'left');
  let legendX = Math.max(268, 60 + labelWidth(yText, 19));
  const palette = ['blue', 'red', 'green', 'purple', 'amber'];
  for (const [i, m] of marks.entries()) {
    const color = m.color || palette[i % palette.length];
    plotPath(g, xy, box, m, color, range);
    const label = m.text ?? (m.expr ? 'y = ' + m.expr.replace(/^\s*y\s*=\s*/i, '') : '');
    if (label) {
      g.line(
        [
          [legendX, 83],
          [legendX + 33, 83],
        ],
        color,
        m.style,
      );
      g.label(label, legendX + 40, 83, 19, color, false, 'left');
      legendX += labelWidth(label, 19) + 65;
    }
    if (m.xy.some(([x, y]) => x < x0 || x > x1 || y < y0 || y > y1))
      g.notes.push('部分数据超出 range，已在坐标边界裁切');
  }
  g.facts.push('横轴 ' + x0 + '…' + x1 + '，纵轴 ' + y0 + '…' + y1);
  return (p) => {
    check(p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1, '标注点超出 range');
    return xy(p);
  };
}
