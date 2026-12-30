import { check, scene, labelWidth } from './scene.js';

// Remove DFS back edges only for ranking. They stay in the drawing and
// route through dedicated lanes outside the column grid.
export function flow({ nodes = [], edges = [], title, direction = 'LR' }) {
  check(nodes.length && nodes.length <= 24 && edges.length <= 36, '流程图需要 1–24 个节点，最多 36 条连线');
  const byId = new Map();
  for (const item of nodes) {
    check(item.id && !byId.has(item.id), '节点 id 不能为空或重复：' + item.id);
    byId.set(item.id, { ...item, rank: 0, out: [], into: [] });
  }
  const links = edges.map((edge) => {
    const a = byId.get(edge.from),
      b = byId.get(edge.to);
    check(a && b, '连线引用了不存在的节点：' + edge.from + ' → ' + edge.to);
    const link = { a, b, edge };
    a.out.push(link);
    b.into.push(link);
    return link;
  });
  const order = [];
  function visit(n) {
    if (n.visited) return;
    n.visited = true;
    n.busy = true;
    for (const link of n.out) {
      if (link.b.busy) link.back = true;
      else visit(link.b);
    }
    n.busy = false;
    order.push(n);
  }
  for (const n of byId.values()) if (!n.into.length) visit(n);
  for (const n of byId.values()) visit(n);
  for (const n of order.reverse()) {
    for (const { b, back } of n.out) if (!back) b.rank = Math.max(b.rank, n.rank + 1);
  }
  const cols = [];
  for (const n of byId.values()) (cols[n.rank] ??= []).push(n);
  const rows = Math.max(...cols.map((col) => col.length));
  for (const col of cols) {
    col.forEach((node, i) => {
      node.row = i + (rows - col.length) / 2;
    });
  }
  const vertical = direction === 'TB';
  const pt = (u, v) => (vertical ? [v, u] : [u, v]);
  const outside = links.filter((l) => l.b.rank !== l.a.rank + 1);
  // A return path on a lower branch should not cut through the upper branch.
  let upper = 0,
    lower = 0;
  for (const link of outside) {
    link.below = link.a.row + link.b.row > rows - 1;
    link.track = link.below ? lower++ : upper++;
  }
  const orderPort = (link, node) =>
    link.track === undefined ? node.row : link.below ? rows + link.track : -1 - link.track;
  for (const n of byId.values()) {
    n.out.sort((a, b) => orderPort(a, a.b) - orderPort(b, b.b));
    n.into.sort((a, b) => orderPort(a, a.a) - orderPort(b, b.a));
  }
  const gap = Math.max(vertical ? 100 : 112, ...edges.map((e) => labelWidth(e.text || '', 18) + 32));
  const dims = [...byId.values()].map((n) => {
    const text = n.text || n.id;
    const w = n.type === 'diamond' ? 228 : 200;
    const maxText = n.type === 'diamond' ? w * 0.64 - 8 : n.type === 'ellipse' ? w * 0.74 - 8 : w - 28;
    const lines = text
      .split('\n')
      .reduce((acc, t) => acc + Math.max(1, Math.ceil((labelWidth(t, 22) - 14) / (maxText - 18))), 0);
    const h = Math.max(n.type === 'diamond' ? 138 : 90, lines * 31 + 34);
    Object.assign(n, { w, h, text });
    return vertical ? [h, w] : [w, h];
  });
  const cell = Math.max(...dims.map((p) => p[0]));
  const lane = Math.max(...dims.map((p) => p[1]));
  const top = (vertical ? 32 : title ? 88 : 32) + upper * 52;
  const margin = outside.length ? gap / 2 + 24 : 30;
  const start = margin + (vertical && title ? 58 : 0);
  const width = start + cols.length * (cell + gap) - gap + margin;
  const bottom = top + rows * (lane + 66) - 66;
  const height = bottom + lower * 52 + 30;
  const [w, h] = pt(width, height);
  const g = scene(Math.max(w, labelWidth(title || '', 27) + 60), h, title);
  for (const [rank, col] of cols.entries()) {
    col.forEach((n) => {
      n.u = start + rank * (cell + gap) + cell / 2;
      n.v = top + lane / 2 + n.row * (lane + 66);
      const [cx, cy] = pt(n.u, n.v);
      g.shape(
        n.type || 'rect',
        { x: cx - n.w / 2, y: cy - n.h / 2, w: n.w, h: n.h },
        n.color || (n.type === 'diamond' ? 'amber' : 'blue'),
        n.text,
      );
    });
  }

  // Distribute ports along the actual outline, including rhombus and ellipse.
  function port(n, link, outgoing) {
    const group = outgoing ? n.out : n.into;
    const [du, dv] = pt(n.w / 2, n.h / 2);
    const t = group.length === 1 ? 0 : 0.94 * (group.indexOf(link) / (group.length - 1) - 0.5);
    const k = n.type === 'ellipse' ? Math.sqrt(1 - t * t) : n.type === 'diamond' ? 1 - Math.abs(t) : 1;
    return [n.u + (outgoing ? 1 : -1) * (du * k + 3), n.v + dv * t];
  }
  const labels = [];
  for (const link of links) {
    const { a, b, edge } = link;
    const [u, v] = port(a, link, true),
      [s, t] = port(b, link, false);
    let path, targets;
    if (link.track !== undefined) {
      const offset = 32 + link.track * 52;
      const y = link.below ? bottom + offset : top - offset;
      const x1 = a.u + (cell + gap) / 2 - 12;
      const x2 = b.u - (cell + gap) / 2 + 12;
      path = [
        [u, v],
        [x1, v],
        [x1, y],
        [x2, y],
        [x2, t],
        [s, t],
      ];
      targets = [pt((x1 + x2) / 2, y), pt(x1, y), pt(x2, y)];
    } else {
      const mid = (a.u + b.u) / 2;
      path = [
        [u, v],
        [mid, v],
        [mid, t],
        [s, t],
      ];
      targets = vertical
        ? [[t + 46, mid], [t - 46, mid], pt((u + s) / 2, (v + t) / 2)]
        : [
            [mid, t - 26],
            [mid, t + 26],
            [mid, (v + t) / 2],
          ];
    }
    const color = edge.color || (link.back ? 'amber' : 'gray');
    g.line(
      path.map((p) => pt(...p)),
      color,
      edge.style,
      true,
      3,
    );
    if (edge.text) labels.push([edge.text, targets, color, 18]);
  }
  for (const label of labels) g.annotate(...label);
  if (outside.length > 3 || cols.length > 7 || rows > 6) g.notes.push('流程较密，建议按阶段拆图');
  g.facts.push(nodes.length + ' 个节点，' + edges.length + ' 条有向连线');
  return g.finish();
}
