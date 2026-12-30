import {
  forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState, createElement as h,
} from 'react';
import {
  BLANK_AREA_GAP, BLANK_AREA_HEIGHT, BLANK_AREA_WIDTH, DEFAULT_SIZES, PALETTE,
  WORLD_MAX, WORLD_MIN, newId,
} from './constants.js';
import { contentBounds, fallbackBounds, resizeView } from './space.js';
import {
  clamp, draftConnector, draftDraw, drawElement, drawSelection, elementPatch, elementsIntersecting,
  estimateTextHeight, hitElement, hitHandle, moveBox, readTheme, resizeBox,
} from './canvas-model.js';

const DRAWABLE_HINT = '输入文字';

function isSpaceTarget(target) {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('input, textarea, select, button, a, [contenteditable="true"]'));
}

function createShapeDraft(inter, color, t) {
  const { tool, start, current, end, moved } = inter;
  if (tool === 'line' || tool === 'arrow') {
    const to = moved ? current : { x: clamp(start.x + 260, WORLD_MIN, WORLD_MAX), y: clamp(start.y - 80, WORLD_MIN, WORLD_MAX) };
    return draftConnector(tool, start, to);
  }
  let x;
  let y;
  let w;
  let h;
  if (moved) {
    x = Math.min(start.x, current.x);
    y = Math.min(start.y, current.y);
    w = Math.max(8, Math.abs(current.x - start.x));
    h = Math.max(8, Math.abs(current.y - start.y));
    x = clamp(x, WORLD_MIN, WORLD_MAX - w);
    y = clamp(y, WORLD_MIN, WORLD_MAX - h);
  } else {
    const [dw, dh] = DEFAULT_SIZES[tool] ?? [200, 124];
    w = dw;
    h = dh;
    x = clamp(start.x - w / 2, WORLD_MIN, WORLD_MAX - w);
    y = clamp(start.y - h / 2, WORLD_MIN, WORLD_MAX - h);
  }
  const isText = tool === 'text';
  const isSticky = tool === 'sticky';
  return {
    id: 'draft', type: tool, x, y, w, h, text: '',
    color,
    fontSize: isText ? 28 : isSticky ? 24 : 22,
    align: isText || isSticky ? 'left' : 'center',
    style: 'solid',
    points: [],
  };
}

export const WhiteboardCanvas = forwardRef(function WhiteboardCanvas({
  board, preview, onInk, t, tool, color, selection, setSelection, editingId, setEditingId, onCommit, onToolChange, onZoomChange, onViewChange,
}, ref) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const textareaRef = useRef(null);
  const viewRef = useRef({ scale: 0.5, tx: 0, ty: 0 });
  const boardRef = useRef(board);
  boardRef.current = board;
  const previewRef = useRef(null);
  previewRef.current = preview;
  const previousDraft = useRef(null);
  const selectionRef = useRef(selection);
  selectionRef.current = selection;
  const editingRef = useRef(editingId);
  editingRef.current = editingId;
  const toolRef = useRef(tool);
  toolRef.current = tool;
  const colorRef = useRef(color);
  colorRef.current = color;
  const tRef = useRef(t);
  tRef.current = t;
  const callbacksRef = useRef({});
  callbacksRef.current = { onInk, setSelection, setEditingId, onCommit, onToolChange, onZoomChange, onViewChange };
  const interactionRef = useRef(null);
  const spaceRef = useRef(false);
  const userMovedRef = useRef(false);
  const renderStateRef = useRef({ previewMap: new Map(), erased: new Set(), draft: null, marquee: null });
  const revealRef = useRef({ items: new Map(), raf: 0 });
  const drawRef = useRef(null);
  const prevBoardRef = useRef(null);
  const [editText, setEditText] = useState('');
  const editTextRef = useRef('');
  const [, setViewVersion] = useState(0);

  const displayElements = useCallback(() => {
    const elements = boardRef.current?.elements ?? [];
    const renderState = renderStateRef.current;
    const out = [];
    for (const element of elements) {
      if (renderState.erased.has(element.id)) continue;
      out.push(renderState.previewMap.get(element.id) ?? element);
    }
    return out;
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const theme = readTheme(stage);
    const { scale, tx, ty } = viewRef.current;
    const transform = () => ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * tx, dpr * ty);
    const tr = tRef.current;

    // One continuous infinite surface: fill the whole viewport with paper and
    // draw a world-aligned dot grid. There are no page sheets or region borders.
    ctx.save();
    ctx.fillStyle = theme.paper;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();

    ctx.save();
    transform();
    if (scale >= 0.16) {
      const worldLeft = (0 - tx) / scale;
      const worldRight = (rect.width - tx) / scale;
      const worldTop = (0 - ty) / scale;
      const worldBottom = (rect.height - ty) / scale;
      const spacing = 48;
      const startX = Math.floor((worldLeft - 24) / spacing) * spacing + 24;
      const startY = Math.floor((worldTop - 24) / spacing) * spacing + 24;
      const dot = Math.max(1.25, 1.14 / scale);
      ctx.fillStyle = theme.grid;
      ctx.globalAlpha = 0.36;
      for (let gx = startX; gx <= worldRight; gx += spacing) {
        for (let gy = startY; gy <= worldBottom; gy += spacing) {
          ctx.fillRect(gx, gy, dot, dot);
        }
      }
    }
    ctx.restore();

    ctx.save();
    transform();

    const renderState = renderStateRef.current;
    const elements = displayElements();
    const frameNow = typeof performance !== 'undefined' ? performance.now() : 0;
    const markVisible = (element, draft) => {
      const left = element.x * scale + tx;
      const top = element.y * scale + ty;
      if (left < rect.width && top < rect.height && left + element.w * scale > 0 && top + element.h * scale > 0) {
        callbacksRef.current.onInk?.(element, draft);
      }
    };
    for (const element of elements) {
      if ((element.x + element.w) * scale + tx < -24 || element.x * scale + tx > rect.width + 24
        || (element.y + element.h) * scale + ty < -24 || element.y * scale + ty > rect.height + 24) continue;
      const isEditing = element.id === editingRef.current;
      let reveal = 1;
      const animation = revealRef.current.items.get(element.id);
      if (animation) {
        const raw = (frameNow - animation.startAt) / Math.max(1, animation.duration);
        if (raw <= 0) continue;
        const linear = clamp(raw, 0, 1);
        reveal = element.lesson ? linear : 1 - Math.pow(1 - linear, 3);
      }
      drawElement(ctx, element, theme, {
        placeholder: element.type === 'text' ? tr('board.placeholder.text') : tr('board.placeholder.sticky'),
        placeholderOpacity: 0.42,
        skipText: isEditing,
        reveal,
      });
      if (!isEditing && reveal > 0 && !renderState.previewMap.has(element.id)) markVisible(element, false);
    }
    if (previewRef.current) {
      // Streaming drafts are paint-only. They never participate in hit tests or undo.
      ctx.save();
      ctx.globalAlpha = 0.8;
      for (const element of previewRef.current.diagram ?? [previewRef.current]) {
        drawElement(ctx, element, theme);
        markVisible(element, true);
      }
      ctx.restore();
    }
    if (renderState.draft) {
      drawElement(ctx, renderState.draft, theme, { skipText: renderState.draft.id === editingRef.current });
    }
    if (renderState.marquee) {
      const { x1, x2, y1, y2 } = renderState.marquee;
      const left = Math.min(x1, x2);
      const top = Math.min(y1, y2);
      const mw = Math.abs(x2 - x1);
      const mh = Math.abs(y2 - y1);
      ctx.save();
      ctx.fillStyle = theme.brand;
      ctx.globalAlpha = 0.09;
      ctx.fillRect(left, top, mw, mh);
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = theme.brand;
      ctx.lineWidth = 1.4 / Math.max(scale, 0.2);
      ctx.setLineDash([7 / Math.max(scale, 0.2), 5 / Math.max(scale, 0.2)]);
      ctx.strokeRect(left, top, mw, mh);
      ctx.restore();
    }
    ctx.restore();

    ctx.save();
    transform();
    drawSelection(ctx, elements, selectionRef.current, theme, scale);
    ctx.restore();
  }, [displayElements]);
  drawRef.current = draw;

  // Agent additions are revealed element-by-element (and freehand strokes are
  // drawn progressively) instead of appearing as one finished block. User
  // edits, initial board loads, reloads and reduced-motion mode stay instant.
  useEffect(() => {
    if (preview) previousDraft.current = preview;
    const current = board;
    const previous = prevBoardRef.current;
    prevBoardRef.current = current;
    if (!current || !previous) return;
    if (!(current.revision > previous.revision)) return;
    const reduced = typeof window !== 'undefined'
      && typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const previousIds = new Map(previous.elements.map(element => [element.id, element]));
    const draft = previousDraft.current;
    previousDraft.current = null;
    const added = (current.elements ?? []).filter(
      element => current.lastActor === 'agent' && element.createdBy === 'agent'
        && (!previousIds.has(element.id) || (element.lesson && element.text !== previousIds.get(element.id).text))
        && !(draft && draft.revision === previous.revision && (draft.diagram
          ? draft.diagram.some(e => e.type === element.type && e.text === element.text && e.x === element.x && e.y === element.y)
          : draft.text === element.text)),
    );
    if (added.length === 0) return;
    const registry = revealRef.current;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    let latestEnd = now;
    for (const item of registry.items.values()) latestEnd = Math.max(latestEnd, item.startAt + item.duration);
    let cursor = latestEnd;
    const sequential = added.length <= 7;
    const durationFor = element => {
      if (element.type === 'draw') {
        const pairs = Array.isArray(element.points) ? Math.floor(element.points.length / 2) : 3;
        return Math.min(780, Math.max(220, 180 + pairs * 16));
      }
      if (element.type === 'line' || element.type === 'arrow') return 340;
      if (element.lesson) return clamp(390 + element.text.length * 16, 480, 1050);
      if (element.type === 'text') return 280;
      return 300;
    };
    for (const element of added) {
      if (registry.items.has(element.id)) continue;
      const duration = durationFor(element);
      registry.items.set(element.id, { startAt: cursor, duration });
      cursor += sequential ? duration + 55 : Math.min(duration, 110) + 40;
    }
    if (registry.raf) return;
    const tick = () => {
      const time = typeof performance !== 'undefined' ? performance.now() : Date.now();
      for (const [id, item] of [...registry.items.entries()]) {
        if (time >= item.startAt + item.duration) registry.items.delete(id);
      }
      drawRef.current?.();
      if (registry.items.size > 0) {
        registry.raf = requestAnimationFrame(tick);
      } else {
        registry.raf = 0;
      }
    };
    registry.raf = requestAnimationFrame(tick);
  }, [board?.revision, preview?.id]);

  useEffect(() => () => {
    if (revealRef.current.raf) cancelAnimationFrame(revealRef.current.raf);
    revealRef.current.raf = 0;
    revealRef.current.items.clear();
  }, []);

  const reportView = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const { scale, tx, ty } = viewRef.current;
    const cx = (rect.width / 2 - tx) / scale;
    const cy = (rect.height / 2 - ty) / scale;
    callbacksRef.current.onViewChange?.({
      cx: Math.round(cx * 100) / 100,
      cy: Math.round(cy * 100) / 100,
      width: Math.round(rect.width / scale),
      height: Math.round(rect.height / scale),
      scale,
    });
  }, []);

  const applyFit = useCallback((bounds, { userMoved = false } = {}) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const compact = rect.width < 760;
    const left = compact ? 16 : 86;
    const right = compact ? 16 : 26;
    const top = compact ? 94 : 24;
    const bottom = compact ? 118 : 84;
    const availW = Math.max(120, rect.width - left - right);
    const availH = Math.max(120, rect.height - top - bottom);
    const scale = clamp(Math.min(availW / Math.max(1, bounds.w), availH / Math.max(1, bounds.h)), 0.08, 1.22);
    const tx = left + (availW - bounds.w * scale) / 2 - bounds.x * scale;
    const ty = top + (availH - bounds.h * scale) / 2 - bounds.y * scale;
    viewRef.current = { scale, tx, ty };
    userMovedRef.current = userMoved;
    callbacksRef.current.onZoomChange?.(scale);
    draw();
    setViewVersion(value => value + 1);
    reportView();
  }, [draw, reportView]);

  const fitAll = useCallback(() => {
    const elements = boardRef.current?.elements ?? [];
    const bounds = contentBounds(elements) ?? fallbackBounds();
    const pad = elements.length === 0 ? 0 : 60;
    applyFit({
      x: bounds.x - pad,
      y: bounds.y - pad,
      w: bounds.w + pad * 2,
      h: bounds.h + pad * 2,
    }, { userMoved: false });
  }, [applyFit]);

  // Reserve a stable writing area instead of re-centering every line. On a
  // long lesson follow the current section until the student pans or zooms.
  const followLesson = useCallback(() => {
    const state = boardRef.current;
    const current = previewRef.current ?? state.elements.at(-1);
    if (userMovedRef.current || interactionRef.current || editingRef.current) return false;
    // Keep diagrams visible when the model adds a short derivation alongside
    // them. Only follow a single column for long text-only lessons.
    if (state.elements.some(e => !e.lesson && e.type !== 'text' && e.createdBy === 'agent')) {
      const bounds = contentBounds(previewRef.current?.lesson ? [...state.elements, current] : state.elements);
      if (bounds && bounds.w <= 3600 && bounds.h <= 2000) {
        applyFit({ x: bounds.x - 44, y: bounds.y - 44, w: bounds.w + 88, h: bounds.h + 88 });
        return true;
      }
    }
    if (!current?.lesson) return false;
    const group = state.elements.filter(row => row.lesson?.group === current.lesson.group);
    const startY = group[0]?.y ?? current.y;
    const height = Math.max(current.h, 480);
    applyFit({
      x: current.x - 12, y: Math.max(startY, current.y + current.h - height),
      w: current.w + 24, h: height,
    });
    return true;
  }, [applyFit]);

  useEffect(() => {
    if (!preview?.diagram && (preview || board.lastActor === 'agent')) {
      const followed = followLesson();
      if (!followed && !preview && !userMovedRef.current && !interactionRef.current && !editingRef.current
        && board.elements.length && !board.elements.some(e => e.lesson)) fitAll();
    }
    draw();
  }, [board, preview, followLesson, draw, fitAll]);

  const focusBlank = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const elements = boardRef.current?.elements ?? [];
    const bounds = contentBounds(elements);
    if (!bounds) {
      applyFit({ x: 0, y: 0, w: BLANK_AREA_WIDTH, h: BLANK_AREA_HEIGHT }, { userMoved: true });
      return;
    }
    const view = viewRef.current;
    const visibleLeft = (0 - view.tx) / view.scale;
    const visibleRight = (rect.width - view.tx) / view.scale;
    const contentRight = bounds.x + bounds.w;
    const alreadyInBlank = visibleLeft > contentRight + BLANK_AREA_GAP / 2;
    applyFit({
      x: alreadyInBlank ? visibleRight + BLANK_AREA_GAP : contentRight + BLANK_AREA_GAP,
      y: bounds.y,
      w: BLANK_AREA_WIDTH,
      h: BLANK_AREA_HEIGHT,
    }, { userMoved: true });
  }, [applyFit]);

  const zoomAt = useCallback((factor, screenX, screenY) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const cx = screenX ?? rect.width / 2;
    const cy = screenY ?? rect.height / 2;
    const view = viewRef.current;
    const nextScale = clamp(view.scale * factor, 0.08, 2.6);
    const ratio = nextScale / view.scale;
    viewRef.current = {
      scale: nextScale,
      tx: cx - (cx - view.tx) * ratio,
      ty: cy - (cy - view.ty) * ratio,
    };
    userMovedRef.current = true;
    callbacksRef.current.onZoomChange?.(nextScale);
    draw();
    setViewVersion(value => value + 1);
    reportView();
  }, [draw, reportView]);

  useImperativeHandle(ref, () => ({
    zoomIn: () => zoomAt(1.18),
    zoomOut: () => zoomAt(1 / 1.18),
    fit: () => { fitAll(); },
    focusBlank: () => { focusBlank(); },
  }), [fitAll, focusBlank, zoomAt]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    let previous = stage.getBoundingClientRect();
    const observer = new ResizeObserver(([entry]) => {
      const next = entry.contentRect;
      if (next.width < 2 || next.height < 2) return;
      if (userMovedRef.current || editingRef.current || interactionRef.current) {
        if (!interactionRef.current) viewRef.current = resizeView(viewRef.current, previous, next);
        draw();
        setViewVersion(value => value + 1);
        reportView();
      } else if (!followLesson()) fitAll();
      previous = next;
    });
    observer.observe(stage);
    const frame = requestAnimationFrame(() => {
      if (!followLesson()) fitAll();
    });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [draw, fitAll, followLesson, reportView]);

  useEffect(() => {
    const observer = new MutationObserver(() => draw());
    const observe = element => observer.observe(element, {
      attributes: true, attributeFilter: ['class', 'style', 'data-theme', 'data-color-scheme'],
    });
    observe(document.documentElement);
    if (document.body) observe(document.body);
    return () => observer.disconnect();
  }, [draw]);

  useEffect(() => {
    draw();
  }, [selection, editingId, draw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const onWheel = event => {
      event.preventDefault();
      const rect = canvas.getBoundingClientRect();
      userMovedRef.current = true;
      if (event.ctrlKey || event.metaKey) {
        zoomAt(event.deltaY < 0 ? 1.1 : 1 / 1.1, event.clientX - rect.left, event.clientY - rect.top);
      } else {
        const view = viewRef.current;
        viewRef.current = { ...view, tx: view.tx - event.deltaX, ty: view.ty - event.deltaY };
        draw();
        setViewVersion(value => value + 1);
        reportView();
      }
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, [draw, zoomAt, reportView]);

  useEffect(() => {
    const down = event => {
      if (event.code !== 'Space' || isSpaceTarget(event.target) || isSpaceTarget(document.activeElement)) return;
      event.preventDefault();
      spaceRef.current = true;
      canvasRef.current?.classList.add('is-space');
    };
    const up = event => {
      if (event.type === 'keyup' && event.code !== 'Space') return;
      spaceRef.current = false;
      canvasRef.current?.classList.remove('is-space');
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', up);
    };
  }, []);

  useEffect(() => {
    if (!editingId) {
      setEditText('');
      editTextRef.current = '';
      return undefined;
    }
    const element = boardRef.current?.elements?.find(item => item.id === editingId);
    const text = element?.text ?? '';
    setEditText(text);
    editTextRef.current = text;
    const frame = requestAnimationFrame(() => {
      textareaRef.current?.focus({ preventScroll: true });
      textareaRef.current?.select();
    });
    return () => cancelAnimationFrame(frame);
  }, [editingId]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea || !editingId) return;
    const element = boardRef.current?.elements?.find(item => item.id === editingId);
    const minimum = element ? Math.max(36, element.h * viewRef.current.scale) : 36;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.max(minimum, textarea.scrollHeight)}px`;
  }, [editText, editingId, board?.revision]);

  const pointFromEvent = event => {
    const rect = canvasRef.current.getBoundingClientRect();
    const sx = event.clientX - rect.left;
    const sy = event.clientY - rect.top;
    const view = viewRef.current;
    return { sx, sy, x: (sx - view.tx) / view.scale, y: (sy - view.ty) / view.scale };
  };

  const startCapture = (event, interaction) => {
    interaction.pointerId = event.pointerId;
    interactionRef.current = interaction;
    try { canvasRef.current.setPointerCapture(event.pointerId); } catch { /* Synthetic pointers have no capture. */ }
    event.preventDefault();
  };

  const handlePointerDown = event => {
    if (event.button !== 0 && event.button !== 1) return;
    const canvas = canvasRef.current;
    canvas?.focus({ preventScroll: true });
    if (editingRef.current) {
      textareaRef.current?.blur();
      return;
    }
    const view = viewRef.current;
    const point = pointFromEvent(event);
    const activeTool = toolRef.current;
    const elements = displayElements();
    const additive = event.shiftKey;
    const currentSelection = selectionRef.current;

    if (event.button === 1 || spaceRef.current || activeTool === 'hand') {
      startCapture(event, {
        mode: 'pan', sx: point.sx, sy: point.sy, tx: view.tx, ty: view.ty, scale: view.scale,
      });
      canvas?.classList.add('is-grabbing');
      return;
    }

    if (activeTool === 'select') {
      if (currentSelection.length === 1) {
        const single = elements.find(element => element.id === currentSelection[0]);
        const handle = single ? hitHandle(single, point.x, point.y, view.scale) : null;
        if (single && handle) {
          startCapture(event, { mode: 'resize', handle, original: { ...single }, start: point, changed: false });
          return;
        }
      }
      const hit = hitElement(elements, point.x, point.y, 10 / view.scale);
      if (hit) {
        let nextSelection;
        if (additive) {
          nextSelection = currentSelection.includes(hit.id)
            ? currentSelection.filter(id => id !== hit.id)
            : [...currentSelection, hit.id];
        } else {
          nextSelection = currentSelection.includes(hit.id) ? currentSelection : [hit.id];
        }
        callbacksRef.current.setSelection(nextSelection);
        if (!nextSelection.includes(hit.id)) return;
        const originals = elements.filter(element => nextSelection.includes(element.id)).map(element => ({ ...element }));
        startCapture(event, { mode: 'move', start: point, originals, moved: false });
        return;
      }
      if (currentSelection.length > 0 && !additive) callbacksRef.current.setSelection([]);
      startCapture(event, { mode: 'marquee', start: point, current: point, additive, before: currentSelection });
      return;
    }

    if (activeTool === 'eraser') {
      const hit = hitElement(elements, point.x, point.y, 12 / view.scale);
      const ids = new Set(hit ? [hit.id] : []);
      if (hit) renderStateRef.current.erased = new Set(ids);
      startCapture(event, { mode: 'erase', ids });
      draw();
      return;
    }

    const clamped = {
      x: clamp(point.x, WORLD_MIN, WORLD_MAX), y: clamp(point.y, WORLD_MIN, WORLD_MAX),
    };
    if (activeTool === 'pen') {
      const points = [clamped.x, clamped.y];
      renderStateRef.current.draft = draftDraw(points, colorRef.current);
      startCapture(event, { mode: 'pen', points });
      draw();
      return;
    }
    if (['text', 'sticky', 'rect', 'ellipse', 'diamond', 'arrow', 'line'].includes(activeTool)) {
      const interaction = { mode: 'create', tool: activeTool, start: clamped, current: clamped, moved: false };
      renderStateRef.current.draft = createShapeDraft(interaction, colorRef.current, tRef.current);
      startCapture(event, interaction);
      draw();
    }
  };

  const handlePointerMove = event => {
    const interaction = interactionRef.current;
    if (!interaction) return;
    const view = viewRef.current;
    const point = pointFromEvent(event);
    const renderState = renderStateRef.current;
    if (interaction.mode === 'pan') {
      viewRef.current = {
        scale: interaction.scale,
        tx: interaction.tx + (point.sx - interaction.sx),
        ty: interaction.ty + (point.sy - interaction.sy),
      };
      userMovedRef.current = true;
      draw();
      reportView();
      return;
    }
    if (interaction.mode === 'move') {
      const dx = point.x - interaction.start.x;
      const dy = point.y - interaction.start.y;
      if (Math.abs(dx) + Math.abs(dy) > 1) interaction.moved = true;
      const preview = new Map();
      for (const original of interaction.originals) {
        preview.set(original.id, { ...original, ...moveBox(original, dx, dy) });
      }
      renderState.previewMap = preview;
      draw();
      return;
    }
    if (interaction.mode === 'resize') {
      const box = resizeBox(interaction.original, interaction.handle, {
        x: clamp(point.x, WORLD_MIN, WORLD_MAX), y: clamp(point.y, WORLD_MIN, WORLD_MAX),
      });
      renderState.previewMap = new Map([[interaction.original.id, { ...interaction.original, ...box }]]);
      interaction.changed = true;
      draw();
      return;
    }
    if (interaction.mode === 'marquee') {
      interaction.current = point;
      renderState.marquee = { x1: interaction.start.x, y1: interaction.start.y, x2: point.x, y2: point.y };
      const hits = elementsIntersecting(boardRef.current?.elements ?? [], renderState.marquee);
      const next = interaction.additive ? [...new Set([...interaction.before, ...hits])] : hits;
      callbacksRef.current.setSelection(next);
      draw();
      return;
    }
    if (interaction.mode === 'erase') {
      const hit = hitElement(displayElements(), point.x, point.y, 12 / view.scale);
      if (hit && !interaction.ids.has(hit.id)) {
        interaction.ids.add(hit.id);
        renderState.erased = new Set(interaction.ids);
        draw();
      }
      return;
    }
    if (interaction.mode === 'pen') {
      const x = clamp(point.x, WORLD_MIN, WORLD_MAX);
      const y = clamp(point.y, WORLD_MIN, WORLD_MAX);
      const lastX = interaction.points[interaction.points.length - 2];
      const lastY = interaction.points[interaction.points.length - 1];
      if (Math.hypot(x - lastX, y - lastY) >= 2) {
        interaction.points.push(x, y);
        renderState.draft = draftDraw(interaction.points, colorRef.current);
        draw();
      }
      return;
    }
    if (interaction.mode === 'create') {
      interaction.current = {
        x: clamp(point.x, WORLD_MIN, WORLD_MAX), y: clamp(point.y, WORLD_MIN, WORLD_MAX),
      };
      if (Math.hypot(interaction.current.x - interaction.start.x, interaction.current.y - interaction.start.y) > 6) interaction.moved = true;
      renderState.draft = createShapeDraft(interaction, colorRef.current, tRef.current);
      draw();
    }
  };

  const handlePointerUp = event => {
    const interaction = interactionRef.current;
    if (!interaction) return;
    interactionRef.current = null;
    try { canvasRef.current?.releasePointerCapture(event.pointerId); } catch { /* Pointer capture already ended. */ }
    canvasRef.current?.classList.remove('is-grabbing');
    const renderState = renderStateRef.current;
    const preview = renderState.previewMap;
    const commit = callbacksRef.current.onCommit;
    const callbacks = callbacksRef.current;
    const view = viewRef.current;
    const point = pointFromEvent(event);
    const finish = () => {
      renderStateRef.current = { previewMap: new Map(), erased: new Set(), draft: null, marquee: null };
      draw();
    };

    if (interaction.mode === 'move') {
      if (interaction.moved && preview.size > 0) {
        const ops = [];
        const undos = [];
        const redos = [];
        for (const original of interaction.originals) {
          const next = preview.get(original.id);
          if (!next || (next.x === original.x && next.y === original.y)) continue;
          ops.push({ type: 'update', id: original.id, patch: { x: next.x, y: next.y } });
          undos.push({ type: 'update', id: original.id, patch: { x: original.x, y: original.y } });
          redos.push({ type: 'update', id: original.id, patch: { x: next.x, y: next.y } });
        }
        finish();
        if (ops.length > 0) void commit(ops, undos, redos);
        return;
      }
      finish();
      return;
    }
    if (interaction.mode === 'resize') {
      const original = interaction.original;
      const next = preview.get(original.id);
      if (next && interaction.changed) {
        const oldPatch = { x: original.x, y: original.y, w: original.w, h: original.h };
        const newPatch = { x: next.x, y: next.y, w: next.w, h: next.h };
        finish();
        void commit(
          [{ type: 'update', id: original.id, patch: newPatch }],
          [{ type: 'update', id: original.id, patch: oldPatch }],
          [{ type: 'update', id: original.id, patch: newPatch }],
        );
        return;
      }
      finish();
      return;
    }
    if (interaction.mode === 'erase') {
      const ids = [...interaction.ids];
      if (ids.length > 0) {
        const idSet = new Set(ids);
        const removed = (boardRef.current?.elements ?? []).filter(element => idSet.has(element.id));
        finish();
        if (removed.length > 0) {
          void commit(
            [{ type: 'delete', ids }],
            [{ type: 'restore', elements: removed }],
            [{ type: 'delete', ids }],
          );
        }
        return;
      }
      finish();
      return;
    }
    if (interaction.mode === 'pen') {
      if (interaction.points.length >= 4) {
        const id = newId('st');
        const input = { id, type: 'draw', points: [...interaction.points], color: colorRef.current };
        finish();
        // Stay in pen mode between strokes, without selection handles on the ink.
        callbacks.setSelection([]);
        void commit([{ type: 'add', elements: [input] }], [{ type: 'delete', ids: [id] }], [{ type: 'add', elements: [input] }]);
        return;
      }
      finish();
      return;
    }
    if (interaction.mode === 'create') {
      const activeTool = interaction.tool;
      const start = interaction.start;
      const current = interaction.current;
      const moved = interaction.moved;
      let input;
      let id = newId('el');
      if (activeTool === 'line' || activeTool === 'arrow') {
        const to = moved ? current : {
          x: clamp(start.x + 260, WORLD_MIN, WORLD_MAX), y: clamp(start.y - 80, WORLD_MIN, WORLD_MAX),
        };
        input = { id, type: activeTool, from: { ...start }, to, color: colorRef.current };
      } else {
        let x;
        let y;
        let w;
        let h;
        if (moved) {
          x = Math.min(start.x, current.x);
          y = Math.min(start.y, current.y);
          w = Math.max(8, Math.abs(current.x - start.x));
          h = Math.max(8, Math.abs(current.y - start.y));
          x = clamp(x, WORLD_MIN, WORLD_MAX - w);
          y = clamp(y, WORLD_MIN, WORLD_MAX - h);
        } else {
          const [dw, dh] = DEFAULT_SIZES[activeTool] ?? [200, 124];
          w = dw;
          h = dh;
          x = clamp(start.x - w / 2, WORLD_MIN, WORLD_MAX - w);
          y = clamp(start.y - h / 2, WORLD_MIN, WORLD_MAX - h);
        }
        const isText = activeTool === 'text';
        const isSticky = activeTool === 'sticky';
        input = {
          id, type: activeTool, x, y, w, h, text: '',
          color: colorRef.current,
          fontSize: isText ? 28 : isSticky ? 24 : 22,
          align: isText || isSticky ? 'left' : 'center',
        };
      }
      finish();
      callbacks.setSelection([id]);
      callbacks.onToolChange?.('select');
      const committed = commit(
        [{ type: 'add', elements: [input] }],
        [{ type: 'delete', ids: [id] }],
        [{ type: 'add', elements: [input] }],
      );
      if (activeTool === 'text' || activeTool === 'sticky') {
        Promise.resolve(committed).then(ok => {
          if (ok) callbacksRef.current.setEditingId?.(id);
        });
      }
      return;
    }
    finish();
  };

  const handleDoubleClick = event => {
    if (editingRef.current) return;
    const point = pointFromEvent(event);
    const hit = hitElement(boardRef.current?.elements ?? [], point.x, point.y, 10 / viewRef.current.scale);
    if (!hit || ['line','arrow','draw','figure'].includes(hit.type)) return;
    callbacksRef.current.setSelection([hit.id]);
    callbacksRef.current.setEditingId?.(hit.id);
  };

  const editing = editingId ? (board?.elements ?? []).find(element => element.id === editingId) : null;
  const view = viewRef.current;
  const editStyle = editing ? {
    left: `${editing.x * view.scale + view.tx}px`,
    top: `${editing.y * view.scale + view.ty}px`,
    width: `${Math.max(72, editing.w * view.scale)}px`,
    minHeight: `${Math.max(36, editing.h * view.scale)}px`,
    fontSize: `${Math.max(12, Math.min(40, (editing.fontSize || 24) * view.scale))}px`,
    lineHeight: 1.34,
  } : undefined;

  const commitEdit = () => {
    const id = editingRef.current;
    if (!id) return;
    const element = boardRef.current?.elements?.find(item => item.id === id);
    const nextText = editTextRef.current;
    callbacksRef.current.setEditingId?.(null);
    if (element && nextText !== element.text) {
      const patch = { text: nextText };
      const undoPatch = { text: element.text };
      const redoPatch = { text: nextText };
      if (element.type === 'text' || element.type === 'sticky') {
        const needed = estimateTextHeight(element, nextText);
        const nextHeight = Math.max(element.h, Math.min(1000, needed));
        if (nextHeight > element.h + 0.5) {
          const nextY = Math.max(WORLD_MIN, Math.min(element.y, WORLD_MAX - nextHeight));
          patch.h = nextHeight;
          patch.y = nextY;
          undoPatch.h = element.h;
          undoPatch.y = element.y;
          redoPatch.h = nextHeight;
          redoPatch.y = nextY;
        }
      }
      void callbacksRef.current.onCommit(
        [{ type: 'update', id, patch }],
        [{ type: 'update', id, patch: undoPatch }],
        [{ type: 'update', id, patch: redoPatch }],
      );
    }
  };

  const cancelEdit = () => {
    const id = editingRef.current;
    const element = boardRef.current?.elements?.find(item => item.id === id);
    const text = element?.text ?? '';
    editTextRef.current = text;
    setEditText(text);
    callbacksRef.current.setEditingId?.(null);
  };

  return (
    <div className="dsh-wb-canvas-wrap" ref={stageRef}>
      <canvas
        ref={canvasRef}
        className="dsh-wb-canvas"
        data-tool={tool}
        tabIndex={0}
        role="application"
        aria-label={t('board.canvas.aria')}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={handleDoubleClick}
        onContextMenu={event => event.preventDefault()}
      />
      {editing && (
        <textarea
          ref={textareaRef}
          className="dsh-wb-text-editor"
          style={editStyle}
          value={editText}
          aria-label={t('board.textarea.aria')}
          spellCheck={false}
          onChange={event => {
            const value = event.target.value.slice(0, 2000);
            editTextRef.current = value;
            setEditText(value);
          }}
          onBlur={commitEdit}
          onFocus={event => event.currentTarget.select()}
          onPointerDown={event => event.stopPropagation()}
          onKeyDown={event => {
            event.stopPropagation();
            if (event.key === 'Escape') {
              event.preventDefault();
              cancelEdit();
            } else if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
              event.preventDefault();
              textareaRef.current?.blur();
            }
          }}
        />
      )}
    </div>
  );
});
