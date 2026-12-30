import { createElement as h, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './icons.jsx';
import { cropBounds, downloadExport, exportBounds, exportPlan, hasInk, paintExport } from './board-export.js';

function fitContent(elements) {
  return exportBounds(elements, document.createElement('canvas').getContext('2d'));
}

function point(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  return {
    x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
    y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
  };
}

// Drag on a clean, frozen copy. Pointer capture allows release outside the page.
function CropView({ board, view, t, onCrop, onCancel }) {
  const canvas = useRef(null);
  const [whole, setWhole] = useState(!view?.width);
  const [drag, setDrag] = useState(null);
  const source = useMemo(() => whole ? fitContent(board.elements) : {
    x: view.cx - view.width / 2, y: view.cy - view.height / 2, w: view.width, h: view.height,
  }, [whole, board, view]);

  useLayoutEffect(() => {
    const scale = 2400 / Math.max(source.w, source.h);
    paintExport(canvas.current, board.elements, source, {
      width: Math.max(1, Math.round(source.w * scale)),
      height: Math.max(1, Math.round(source.h * scale)),
    });
  }, [source, board]);

  const rect = drag && cropBounds({ x: 0, y: 0, w: 100, h: 100 }, drag.start, drag.end);
  const finish = event => {
    if (drag?.id !== event.pointerId) return;
    const end = point(event);
    setDrag(null);
    const bounds = event.currentTarget.getBoundingClientRect();
    if (Math.abs(end.x - drag.start.x) * bounds.width < 4 || Math.abs(end.y - drag.start.y) * bounds.height < 4) return;
    onCrop(cropBounds(source, drag.start, end));
  };
  return (
    <div className="dsh-wb-crop-view">
      <div className="dsh-wb-export-stage">
        <div
          className="dsh-wb-crop-surface"
          style={{ '--ratio': source.w / source.h }}
          onPointerDown={event => {
            if (drag || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            const start = point(event);
            setDrag({ id: event.pointerId, start, end: start });
          }}
          onPointerMove={event => {
            if (drag?.id === event.pointerId) setDrag({ ...drag, end: point(event) });
          }}
          onPointerUp={finish}
          onLostPointerCapture={() => setDrag(null)}
        >
          <canvas ref={canvas} aria-label={t('export.drag')} />
          {rect && <span style={{ left: rect.x + '%', top: rect.y + '%', width: rect.w + '%', height: rect.h + '%' }} />}
        </div>
      </div>
      <div className="dsh-wb-crop-tools">
        <span>{t('export.drag')}</span>
        {view?.width > 0 && (
          <button type="button" onClick={() => setWhole(!whole)}>
            {t(whole ? 'export.view' : 'export.overview')}
          </button>
        )}
        <button type="button" onClick={onCancel}>{t('export.back')}</button>
      </div>
    </div>
  );
}

export function BoardExport({ board, selection, view, fileActions, t, onClose }) {
  const dialog = useRef(null);
  const canvas = useRef(null);
  const selected = useMemo(() => board.elements.filter(e => selection.includes(e.id)), [board, selection]);
  const [scope, setScope] = useState(selected.length ? 'selected' : 'all');
  const [direction, setDirection] = useState('auto');
  const [cropping, setCropping] = useState(false);
  const [crop, setCrop] = useState(null);
  const [empty, setEmpty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const elements = scope === 'selected' ? selected : board.elements;
  const box = useMemo(() => scope === 'crop' ? crop : fitContent(elements), [scope, crop, elements]);
  const plan = useMemo(() => exportPlan(box, direction), [box, direction]);

  useLayoutEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);

  useLayoutEffect(() => {
    if (cropping) return;
    const page = canvas.current;
    paintExport(page, elements, box, plan);
    setEmpty(!hasInk(page));
    setMessage('');
  }, [cropping, elements, box, plan]);

  async function save(format) {
    setBusy(true);
    setMessage('');
    try {
      const name = (board.title || 'Whiteboard').replace(/[\\/:*?"><|\u0000-\u001f]/g, '-').slice(0, 60);
      const filename = name + '-r' + board.revision + (format === 'pdf' ? '-A4.pdf' : '.png');
      const result = await downloadExport(canvas.current, plan, format, filename, fileActions);
      if (result.status === 'saved') setMessage(t('export.saved').replace('{path}', result.path));
      if (result.status === 'requested') setMessage(t('export.requested'));
    } catch {
      setMessage(t('export.failed'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} className="dsh-wb-export" aria-label={t('export.title')}
      onCancel={event => {
        event.preventDefault();
        if (cropping) setCropping(false);
        else onClose();
      }}
    >
      <header>
        <strong>{t(cropping ? 'export.crop' : 'export.title')}</strong>
        <button type="button" className="dsh-wb-icon-btn" aria-label={t('board.dismiss')} onClick={onClose}>
          <Icon name="close" size={18} />
        </button>
      </header>
      {cropping ? (
        <CropView board={board} view={view} t={t} onCancel={() => setCropping(false)}
          onCrop={area => { setCrop(area); setScope('crop'); setCropping(false); }} />
      ) : (
        <div className="dsh-wb-export-layout">
          <div className="dsh-wb-export-preview">
            <div className="dsh-wb-export-stage">
              <div className="dsh-wb-export-paper" style={{ '--ratio': plan.pageW / plan.pageH }}>
                <canvas ref={canvas} aria-label={t('export.preview')}
                  style={{ width: 100 * plan.w / plan.pageW + '%', height: 100 * plan.h / plan.pageH + '%' }} />
              </div>
            </div>
            <span>{t('export.preview')} · {plan.pageW} × {plan.pageH} mm</span>
          </div>
          <div className="dsh-wb-export-options">
            <fieldset disabled={busy}>
              <legend>{t('export.scope')}</legend>
              <div className="dsh-wb-export-scopes">
                {['all', 'crop', ...(selected.length ? ['selected'] : [])].map(key => (
                  <button type="button" key={key} aria-pressed={scope === key}
                    onClick={() => key === 'crop' ? setCropping(true) : setScope(key)}>
                    {t(key === 'crop' && scope === 'crop' ? 'export.redraw' : 'export.' + key)}
                    {key === 'selected' ? ' (' + selected.length + ')' : ''}
                    {scope === key ? <Icon name="check" size={16} /> : key === 'crop' ? <Icon name="chevron" size={15} /> : null}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset disabled={busy}>
              <legend>{t('export.direction')}</legend>
              <div className="dsh-wb-export-directions">
                {['auto', 'landscape', 'portrait'].map(key => (
                  <button key={key} type="button" aria-pressed={direction === key}
                    onClick={() => setDirection(key)}>{t('export.' + key)}</button>
                ))}
              </div>
              <p>{t('export.margin')}</p>
            </fieldset>
            <div className="dsh-wb-export-results">
              <div role="status">{empty ? t('export.empty') : busy ? t('export.busy') : message}</div>
              <button type="button" className="dsh-wb-export-pdf" disabled={empty || busy} onClick={() => save('pdf')}>
                {t('export.pdf')}
              </button>
              <button type="button" disabled={empty || busy} onClick={() => save('png')}>
                {t('export.png')} <small>{plan.width} × {plan.height} px</small>
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
