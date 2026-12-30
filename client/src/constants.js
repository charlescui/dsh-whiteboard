export const BOARD_WIDTH = 1600;
export const BOARD_HEIGHT = 1000;
export const WORLD_MIN = -500000;
export const WORLD_MAX = 500000;
export const BLANK_AREA_WIDTH = 1200;
export const BLANK_AREA_HEIGHT = 800;
export const BLANK_AREA_GAP = 240;

export const PALETTE = {
  ink: { hex: '#475569', text: '#475569', soft: '#e2e8f0', sticky: '#e5e7eb', labelKey: 'color.ink' },
  blue: { hex: '#3b82f6', text: '#2563eb', soft: '#dbeafe', sticky: '#c7ddff', labelKey: 'color.blue' },
  green: { hex: '#10b981', text: '#047857', soft: '#d1fae5', sticky: '#c7f2df', labelKey: 'color.green' },
  amber: { hex: '#f59e0b', text: '#b45309', soft: '#fef3c7', sticky: '#ffe39a', labelKey: 'color.amber' },
  red: { hex: '#ef4444', text: '#dc2626', soft: '#fee2e2', sticky: '#ffc8c4', labelKey: 'color.red' },
  purple: { hex: '#8b5cf6', text: '#6d28d9', soft: '#ede9fe', sticky: '#ddd5ff', labelKey: 'color.purple' },
  gray: { hex: '#94a3b8', text: '#475569', soft: '#e2e8f0', sticky: '#e2e8f0', labelKey: 'color.gray' },
};

export const COLOR_KEYS = ['ink', 'blue', 'green', 'amber', 'red', 'purple'];

export const TOOLS = [
  { id: 'select', key: 'v', icon: 'select', labelKey: 'tool.select' },
  { id: 'hand', key: 'h', icon: 'hand', labelKey: 'tool.hand' },
  { id: 'text', key: 't', icon: 'text', labelKey: 'tool.text' },
  { id: 'sticky', key: 's', icon: 'sticky', labelKey: 'tool.sticky' },
  { id: 'rect', key: 'r', icon: 'rect', labelKey: 'tool.rect' },
  { id: 'ellipse', key: 'o', icon: 'ellipse', labelKey: 'tool.ellipse' },
  { id: 'diamond', key: 'd', icon: 'diamond', labelKey: 'tool.diamond' },
  { id: 'arrow', key: 'a', icon: 'arrow', labelKey: 'tool.arrow' },
  { id: 'line', key: 'l', icon: 'line', labelKey: 'tool.line' },
  { id: 'pen', key: 'p', icon: 'pen', labelKey: 'tool.pen' },
  { id: 'eraser', key: 'e', icon: 'eraser', labelKey: 'tool.eraser' },
];

export const TOOL_IDS = new Set(TOOLS.map(tool => tool.id));
export const DRAWING_TOOLS = new Set(['text', 'sticky', 'rect', 'ellipse', 'diamond', 'arrow', 'line', 'pen']);

export const DEFAULT_SIZES = {
  text: [320, 120],
  sticky: [224, 168],
  rect: [200, 124],
  ellipse: [200, 124],
  diamond: [200, 124],
};

export const SHAPE_LABELS = {
  figure: '图表',
  text: '文字', sticky: '便签', rect: '矩形', ellipse: '椭圆', diamond: '菱形', line: '直线', arrow: '箭头', draw: '笔迹',
};

export function newId(prefix = 'el') {
  const random = globalThis.crypto?.randomUUID?.().replaceAll('-', '').slice(0, 12)
    ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  return `${prefix}_${random}`;
}
