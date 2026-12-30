import { drawElement, printedTextBounds, readTheme } from './canvas-model.js';
import { contentBounds } from './space.js';

const DPI = 300;
const MARGIN_MM = 10;
const points = mm => Number((mm * 72 / 25.4).toFixed(4));

// Stroke widths and arrowheads extend beyond the stored object rectangles.
export function exportBounds(elements, measure) {
  const visible = elements.filter(e => e.type !== 'text' || e.text?.trim());
  const boxes = visible.map(e => measure && e.type === 'text' && !e.lesson ? printedTextBounds(measure, e) : e);
  // If all objects are empty placeholders, show a blank preview with saving disabled.
  const box = contentBounds(boxes.length ? boxes : elements);
  if (!box) return null;
  const pad = elements.some(e => e.type === 'arrow') ? 16 : 5;
  return { x: box.x - pad, y: box.y - pad, w: box.w + pad * 2, h: box.h + pad * 2 };
}

export function cropBounds(source, a, b) {
  const edge = value => Math.max(0, Math.min(1, value));
  const x = Math.min(edge(a.x), edge(b.x));
  const y = Math.min(edge(a.y), edge(b.y));
  const w = Math.max(edge(a.x), edge(b.x)) - x;
  const h = Math.max(edge(a.y), edge(b.y)) - y;
  if (!(w > 0 && h > 0)) return null;
  return { x: source.x + x * source.w, y: source.y + y * source.h, w: w * source.w, h: h * source.h };
}

// Keep the PNG tightly cropped. The PDF places those same pixels onto A4.
export function exportPlan(box, direction = 'auto') {
  const landscape = direction === 'auto' ? box.w > box.h : direction === 'landscape';
  const pageW = landscape ? 297 : 210;
  const pageH = landscape ? 210 : 297;
  const mmPerUnit = Math.min((pageW - 2 * MARGIN_MM) / box.w, (pageH - 2 * MARGIN_MM) / box.h);
  const w = box.w * mmPerUnit;
  const h = box.h * mmPerUnit;
  return {
    landscape, pageW, pageH, w, h,
    width: Math.max(1, Math.round(w * DPI / 25.4)),
    height: Math.max(1, Math.round(h * DPI / 25.4)),
  };
}

export function paintExport(canvas, elements, box, { width, height }) {
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
  const theme = readTheme(null);
  ctx.fillStyle = theme.paper;
  ctx.fillRect(0, 0, width, height);
  const sx = width / box.w;
  const sy = height / box.h;
  ctx.setTransform(sx, 0, 0, sy, -box.x * sx, -box.y * sy);
  for (const e of elements) {
    if (e.x + e.w + 16 < box.x || e.y + e.h + 16 < box.y
      || e.x - 16 > box.x + box.w || e.y - 16 > box.y + box.h) continue;
    drawElement(ctx, e, theme, { printing: true });
  }
}

// Limit temporary allocations when reading a 300 ppi print preview.
function* pixelStrips(canvas) {
  const { width, height } = canvas;
  const ctx = canvas.getContext('2d');
  for (let y = 0; y < height; y += 128) {
    yield ctx.getImageData(0, y, width, Math.min(128, height - y)).data;
  }
}

// An intersecting line's bounding box alone doesn't guarantee visible ink.
export function hasInk(canvas) {
  for (const data of pixelStrips(canvas)) {
    if (new Uint32Array(data.buffer, data.byteOffset, data.byteLength / 4).some(pixel => pixel !== 0xffffffff)) return true;
  }
  return false;
}

// Convert the opaque white-backed canvas to lossless RGB for the printer.
async function compressedPixels(canvas) {
  const compressor = new CompressionStream('deflate');
  const writer = compressor.writable.getWriter();
  const result = new Response(compressor.readable).blob();
  for (const data of pixelStrips(canvas)) {
    let offset = 0;
    for (let i = 0; i < data.length; i += 4) {
      data[offset++] = data[i];
      data[offset++] = data[i + 1];
      data[offset++] = data[i + 2];
    }
    await writer.write(data.subarray(0, offset));
  }
  await writer.close();
  return result;
}

// One image, one physical page. All PDF syntax is ASCII so offsets count
// bytes. Only compressed pixel data enters the document, never board metadata.
export async function a4Pdf(canvas, plan) {
  const image = await compressedPixels(canvas);
  const { pageW, pageH, w, h } = plan;
  const stream = `q\n${points(w)} 0 0 ${points(h)} ${points((pageW - w) / 2)} ${points((pageH - h) / 2)} cm\n/Board Do\nQ\n`;
  const parts = ['%PDF-1.4\n', new Uint8Array([37, 226, 227, 207, 211, 10])];
  let length = parts[0].length + parts[1].length;
  const offsets = [];
  function object(...body) {
    offsets.push(length);
    for (const part of [`${offsets.length} 0 obj\n`, ...body, '\nendobj\n']) {
      parts.push(part);
      length += typeof part === 'string' ? part.length : part.size;
    }
  }
  object('<< /Type /Catalog /Pages 2 0 R >>');
  object('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  object(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${points(pageW)} ${points(pageH)}] /Resources << /XObject << /Board 4 0 R >> >> /Contents 5 0 R >>`);
  object(`<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length ${image.size} >>\nstream\n`, image, '\nendstream');
  object(`<< /Length ${stream.length} >>\nstream\n${stream}endstream`);
  const size = offsets.length + 1;
  parts.push(`xref\n0 ${size}\n0000000000 65535 f\r\n`);
  for (const offset of offsets) parts.push(`${String(offset).padStart(10, '0')} 00000 n\r\n`);
  parts.push(`trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${length}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
}

export async function downloadExport(canvas, plan, format, name, fileActions) {
  const blob = format === 'pdf' ? await a4Pdf(canvas, plan)
    : await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Image encoding failed');
  const url = URL.createObjectURL(blob);
  if (fileActions?.save) {
    try {
      return await fileActions.save({ url, name, mediaType: blob.type, read: async () => blob }, 'download');
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return { status: 'requested' };
}
