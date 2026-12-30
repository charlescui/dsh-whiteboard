import { createElement as h } from 'react';
import { PALETTE } from './constants.js';
import { contentBounds, fallbackBounds } from './space.js';

function strokeOf(color) {
  return color === 'ink' ? 'var(--dsw-alias-label-primary, #334155)' : (PALETTE[color]?.hex ?? PALETTE.blue.hex);
}

function textOf(color) {
  return color === 'ink' ? 'var(--dsw-alias-label-primary, #334155)' : (PALETTE[color]?.text ?? PALETTE.blue.text);
}

function pointsPath(element) {
  const values = element.points?.length ? element.points : [0, 1, 1, 0];
  const parts = [];
  for (let index = 0; index + 1 < values.length; index += 2) {
    const x = element.x + element.w * values[index];
    const y = element.y + element.h * values[index + 1];
    parts.push(`${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return parts.join(' ');
}

function shortLines(text, first = 10, second = 8) {
  const cleaned = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  if (cleaned.length <= first) return [cleaned];
  return [cleaned.slice(0, first), cleaned.length > first ? `${cleaned.slice(first, first + second)}${cleaned.length > first + second ? '…' : ''}` : ''];
}

function PreviewText({ element, color, fill, size = 30, anchor = 'start', x, y }) {
  const lines = shortLines(element.text, 12, 10);
  return lines.map((line, index) => (
    <text
      key={`${element.id}-t${index}`}
      x={x}
      y={y + index * size * 1.35}
      fill={fill}
      fontSize={size}
      fontWeight="600"
      textAnchor={anchor}
      fontFamily="PingFang SC, Microsoft YaHei, system-ui, sans-serif"
    >
      {line}
    </text>
  ));
}

function previewParts(element) {
  if (!element.scene) return [element];
  const { width, height, parts } = element.scene;
  const k = Math.min(element.w / width, element.h / height);
  return parts.filter(part => part.weight !== 1).map((part, i) => ({
    ...part, id: element.id + ':' + i,
    x: element.x + part.x * k, y: element.y + part.y * k, w: part.w * k, h: part.h * k,
    fontSize: part.fontSize * k,
  }));
}

/** Render a bounded snapshot only when the dock preview is visible. */
export function MiniPreview({ board }) {
  const elements = Array.isArray(board?.elements) ? board.elements.slice(-80) : [];
  const bounds = contentBounds(elements) ?? fallbackBounds();
  const pad = 80;
  const viewX = Math.floor(bounds.x - pad);
  const viewY = Math.floor(bounds.y - pad);
  const viewW = Math.ceil(bounds.w + pad * 2);
  const viewH = Math.ceil(bounds.h + pad * 2);
  return (
    <svg className="dsh-wb-preview" viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <pattern id="dsh-wb-mini-grid" width="64" height="64" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="2.2" fill="var(--dsw-alias-border-l2, #cbd5e1)" opacity=".42" />
        </pattern>
      </defs>
      <rect x={viewX} y={viewY} width={viewW} height={viewH} rx="32" fill="var(--dsw-alias-bg-layer-2, #f8fafc)" />
      <rect x={viewX} y={viewY} width={viewW} height={viewH} rx="32" fill="url(#dsh-wb-mini-grid)" />
      {elements.flatMap(previewParts).map(element => {
        const stroke = strokeOf(element.color);
        const soft = PALETTE[element.color]?.soft ?? PALETTE.blue.soft;
        const sticky = PALETTE[element.color]?.sticky ?? PALETTE.amber.sticky;
        if (element.type === 'text') {
          return (
            <PreviewText
              key={element.id}
              element={element}
              color={element.color}
              fill={textOf(element.color)}
              size={element.fontSize || 28}
              x={element.x}
              y={element.y + (element.fontSize || 28)}
            />
          );
        }
        if (element.type === 'sticky') {
          return (
            <g key={element.id}>
              <rect x={element.x} y={element.y} width={element.w} height={element.h} rx="18" fill={sticky} />
              <PreviewText element={element} color={element.color} fill="#243041" size={element.fontSize || 24} x={element.x + 16} y={element.y + 52} />
            </g>
          );
        }
        if (element.type === 'rect') {
          return (
            <g key={element.id}>
              <rect x={element.x} y={element.y} width={element.w} height={element.h} rx="20" fill={soft} fillOpacity=".62" stroke={stroke} strokeWidth="8" />
              <PreviewText element={element} color={element.color} fill={textOf(element.color)} size={element.fontSize || 22} anchor="middle" x={element.x + element.w / 2} y={element.y + element.h / 2 + 8} />
            </g>
          );
        }
        if (element.type === 'ellipse') {
          return (
            <g key={element.id}>
              <ellipse cx={element.x + element.w / 2} cy={element.y + element.h / 2} rx={element.w / 2} ry={element.h / 2} fill={element.outline ? 'none' : soft} fillOpacity=".62" stroke={stroke} strokeWidth="8" />
              <PreviewText element={element} color={element.color} fill={textOf(element.color)} size={element.fontSize || 22} anchor="middle" x={element.x + element.w / 2} y={element.y + element.h / 2 + 8} />
            </g>
          );
        }
        if (element.type === 'diamond') {
          return (
            <g key={element.id}>
              <path d={`M${element.x + element.w / 2} ${element.y} L${element.x + element.w} ${element.y + element.h / 2} L${element.x + element.w / 2} ${element.y + element.h} L${element.x} ${element.y + element.h / 2} Z`} fill={soft} fillOpacity=".62" stroke={stroke} strokeWidth="8" strokeLinejoin="round" />
              <PreviewText element={element} color={element.color} fill={textOf(element.color)} size={element.fontSize || 22} anchor="middle" x={element.x + element.w / 2} y={element.y + element.h / 2 + 8} />
            </g>
          );
        }
        if (element.type === 'line' || element.type === 'arrow' || element.type === 'draw') {
          return (
            <path
              key={element.id}
              d={pointsPath(element)}
              fill="none"
              stroke={stroke}
              strokeWidth={element.type === 'draw' ? 10 : 12}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={element.style === 'dashed' ? '24 18' : undefined}
            />
          );
        }
        return null;
      })}
    </svg>
  );
}
