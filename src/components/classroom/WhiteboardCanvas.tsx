import React, { useEffect, useRef, useState } from 'react';
import Konva from 'konva';
import { Circle as CircleIcon, Download, Eraser, PenTool, Save, Square, Trash2, Type } from 'lucide-react';
import { OrbiConfirmInline } from '../ui/OrbiPrimitives.tsx';
import type { WhiteboardStroke } from '../../types/orbi.ts';

interface WhiteboardCanvasProps {
  strokes: WhiteboardStroke[];
  readOnly?: boolean;
  onAddStroke: (stroke: WhiteboardStroke) => void;
  onClear: () => void;
  onSaveToServer: () => Promise<void>;
}

const COLORS: Array<{ hex: string; label: string }> = [
  { hex: '#1A0B2E', label: 'Tinta oscura' },
  { hex: '#43076E', label: 'Morado ORBI' },
  { hex: '#8B6CE8', label: 'Lavanda' },
  { hex: '#EE922E', label: 'Ámbar' },
  { hex: '#059669', label: 'Verde' },
];

export function WhiteboardCanvas({
  strokes,
  readOnly = false,
  onAddStroke,
  onClear,
  onSaveToServer,
}: WhiteboardCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const layerRef = useRef<Konva.Layer | null>(null);
  const textInputRef = useRef<HTMLInputElement>(null);

  const [tool, setTool] = useState<'pen' | 'eraser' | 'rect' | 'circle' | 'text'>('pen');
  const [color, setColor] = useState('#1A0B2E');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [pendingTextPos, setPendingTextPos] = useState<{ x: number; y: number } | null>(null);
  const [textDraft, setTextDraft] = useState('');

  const toolRef = useRef(tool);
  const colorRef = useRef(color);
  const readOnlyRef = useRef(readOnly);
  const onAddStrokeRef = useRef(onAddStroke);

  toolRef.current = tool;
  colorRef.current = color;
  readOnlyRef.current = readOnly;
  onAddStrokeRef.current = onAddStroke;

  // Focus inline text input whenever opened
  useEffect(() => {
    if (pendingTextPos) {
      textInputRef.current?.focus();
    }
  }, [pendingTextPos]);

  // Clear pending text prompt when switching away from text tool
  useEffect(() => {
    if (tool !== 'text') {
      setPendingTextPos(null);
      setTextDraft('');
    }
  }, [tool]);

  // Initialize Konva Stage once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const getStageWidth = () => Math.max(container.clientWidth, 260);
    const getStageHeight = () => Math.max(container.clientHeight, 380);

    const stage = new Konva.Stage({
      container,
      width: getStageWidth(),
      height: getStageHeight(),
    });
    const layer = new Konva.Layer();
    stage.add(layer);

    stageRef.current = stage;
    layerRef.current = layer;

    let isDrawing = false;
    let activeShape: Konva.Line | Konva.Rect | Konva.Circle | null = null;
    let startPos = { x: 0, y: 0 };

    stage.on('pointerdown', () => {
      if (readOnlyRef.current) return;
      const pos = stage.getPointerPosition();
      if (!pos) return;

      const currentTool = toolRef.current;
      const currentColor = colorRef.current;

      if (currentTool === 'text') {
        setPendingTextPos({ x: pos.x, y: pos.y });
        setTextDraft('');
        return;
      }

      isDrawing = true;
      startPos = pos;

      if (currentTool === 'pen' || currentTool === 'eraser') {
        activeShape = new Konva.Line({
          stroke: currentTool === 'eraser' ? '#FFFFFF' : currentColor,
          strokeWidth: currentTool === 'eraser' ? 18 : 2.5,
          lineCap: 'round',
          lineJoin: 'round',
          points: [pos.x, pos.y],
        });
        layer.add(activeShape);
      } else if (currentTool === 'rect') {
        activeShape = new Konva.Rect({
          x: pos.x,
          y: pos.y,
          width: 0,
          height: 0,
          stroke: currentColor,
          strokeWidth: 2,
        });
        layer.add(activeShape);
      } else if (currentTool === 'circle') {
        activeShape = new Konva.Circle({
          x: pos.x,
          y: pos.y,
          radius: 0,
          stroke: currentColor,
          strokeWidth: 2,
        });
        layer.add(activeShape);
      }
    });

    stage.on('pointermove', () => {
      if (!isDrawing || !activeShape || readOnlyRef.current) return;
      const pos = stage.getPointerPosition();
      if (!pos) return;

      const currentTool = toolRef.current;
      if ((currentTool === 'pen' || currentTool === 'eraser') && activeShape instanceof Konva.Line) {
        const newPoints = activeShape.points().concat([pos.x, pos.y]);
        activeShape.points(newPoints);
      } else if (currentTool === 'rect' && activeShape instanceof Konva.Rect) {
        activeShape.width(pos.x - startPos.x);
        activeShape.height(pos.y - startPos.y);
      } else if (currentTool === 'circle' && activeShape instanceof Konva.Circle) {
        const dx = pos.x - startPos.x;
        const dy = pos.y - startPos.y;
        activeShape.radius(Math.sqrt(dx * dx + dy * dy));
      }
      layer.batchDraw();
    });

    const finishStroke = () => {
      if (!isDrawing || !activeShape) return;
      isDrawing = false;

      const currentTool = toolRef.current;
      const currentColor = colorRef.current;
      const id = `st-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      if ((currentTool === 'pen' || currentTool === 'eraser') && activeShape instanceof Konva.Line) {
        const pts = activeShape.points();
        activeShape.destroy();
        if (pts.length >= 2) {
          onAddStrokeRef.current({
            id,
            tool: currentTool,
            color: currentTool === 'eraser' ? '#FFFFFF' : currentColor,
            strokeWidth: currentTool === 'eraser' ? 18 : 2.5,
            points: pts,
          });
        }
      } else if (currentTool === 'rect' && activeShape instanceof Konva.Rect) {
        const rectData = {
          x: activeShape.x(),
          y: activeShape.y(),
          width: activeShape.width(),
          height: activeShape.height(),
        };
        activeShape.destroy();
        if (Math.abs(rectData.width) > 3 && Math.abs(rectData.height) > 3) {
          onAddStrokeRef.current({
            id,
            tool: 'rect',
            color: currentColor,
            strokeWidth: 2,
            ...rectData,
          });
        }
      } else if (currentTool === 'circle' && activeShape instanceof Konva.Circle) {
        const radius = activeShape.radius();
        const cx = activeShape.x();
        const cy = activeShape.y();
        activeShape.destroy();
        if (radius > 3) {
          onAddStrokeRef.current({
            id,
            tool: 'circle',
            color: currentColor,
            strokeWidth: 2,
            x: cx,
            y: cy,
            radius,
          });
        }
      }
      activeShape = null;
    };

    stage.on('pointerup', finishStroke);
    stage.on('pointerleave', finishStroke);

    const handleResize = () => {
      if (!containerRef.current || !stageRef.current) return;
      stageRef.current.width(Math.max(containerRef.current.clientWidth, 260));
      stageRef.current.height(Math.max(containerRef.current.clientHeight, 380));
    };

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(handleResize);
      observer.observe(container);
    }
    window.addEventListener('resize', handleResize);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', handleResize);
      stage.destroy();
      stageRef.current = null;
      layerRef.current = null;
    };
  }, []);

  // Render authoritative strokes from React state
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.destroyChildren();

    for (const st of strokes) {
      if ((st.tool === 'pen' || st.tool === 'eraser') && st.points) {
        layer.add(
          new Konva.Line({
            stroke: st.tool === 'eraser' ? '#FFFFFF' : st.color,
            strokeWidth: st.strokeWidth,
            lineCap: 'round',
            lineJoin: 'round',
            points: st.points,
          }),
        );
      } else if (st.tool === 'rect') {
        layer.add(
          new Konva.Rect({
            x: st.x ?? 0,
            y: st.y ?? 0,
            width: st.width ?? 0,
            height: st.height ?? 0,
            stroke: st.color,
            strokeWidth: st.strokeWidth,
          }),
        );
      } else if (st.tool === 'circle') {
        layer.add(
          new Konva.Circle({
            x: st.x ?? 0,
            y: st.y ?? 0,
            radius: st.radius ?? 10,
            stroke: st.color,
            strokeWidth: st.strokeWidth,
          }),
        );
      } else if (st.tool === 'text' && st.text) {
        layer.add(
          new Konva.Text({
            x: st.x ?? 20,
            y: st.y ?? 20,
            text: st.text,
            fontSize: 15,
            fontFamily: 'Manrope, sans-serif',
            fill: st.color,
          }),
        );
      }
    }
    layer.batchDraw();
  }, [strokes]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveToServer();
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2400);
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingTextPos || !textDraft.trim()) return;
    onAddStroke({
      id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      tool: 'text',
      color,
      strokeWidth: 16,
      x: pendingTextPos.x,
      y: pendingTextPos.y,
      text: textDraft.trim(),
    });
    setPendingTextPos(null);
    setTextDraft('');
  };

  const handleExportPng = () => {
    const stage = stageRef.current;
    if (!stage) return;
    const dataUrl = stage.toDataURL({ pixelRatio: 2 });
    const link = document.createElement('a');
    link.download = `pizarra-orbi-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  };

  const toolItems: Array<{
    id: 'pen' | 'rect' | 'circle' | 'text' | 'eraser';
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: 'pen', label: 'Lápiz', icon: <PenTool className="w-4 h-4" strokeWidth={1.65} /> },
    { id: 'rect', label: 'Rectángulo', icon: <Square className="w-4 h-4" strokeWidth={1.65} /> },
    { id: 'circle', label: 'Círculo', icon: <CircleIcon className="w-4 h-4" strokeWidth={1.65} /> },
    { id: 'text', label: 'Agregar texto', icon: <Type className="w-4 h-4" strokeWidth={1.65} /> },
    { id: 'eraser', label: 'Borrador', icon: <Eraser className="w-4 h-4" strokeWidth={1.65} /> },
  ];

  return (
    <div className="flex flex-col h-full bg-white rounded-md border border-[#E6DDF5] overflow-hidden">
      {/* Toolbar */}
      <div className="px-3 py-2.5 border-b border-[#E6DDF5] bg-[#F6F1FC] flex flex-wrap items-center justify-between gap-2">
        {!readOnly ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <div role="group" aria-label="Herramientas de pizarra" className="flex flex-wrap items-center gap-1">
              {toolItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTool(item.id)}
                  title={item.label}
                  aria-label={item.label}
                  aria-pressed={tool === item.id}
                  className={`p-2 rounded-[4px] text-xs transition-colors cursor-pointer ${
                    tool === item.id
                      ? 'bg-[#43076E] text-white'
                      : 'text-[#5B526B] hover:bg-white hover:text-[#1A0B2E]'
                  }`}
                >
                  {item.icon}
                </button>
              ))}
            </div>

            <div className="h-5 w-px bg-[#DFD5F0] mx-1 hidden sm:block" />

            <div role="group" aria-label="Colores de trazo" className="flex items-center gap-1.5">
              {COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  aria-label={c.label}
                  aria-pressed={color === c.hex}
                  title={c.label}
                  onClick={() => setColor(c.hex)}
                  className={`w-5 h-5 rounded-full border cursor-pointer transition-transform ${
                    color === c.hex
                      ? 'ring-2 ring-[#43076E] ring-offset-1 border-white scale-110'
                      : 'border-[#DFD5F0] hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>
        ) : (
          <span className="text-xs font-medium text-[#5B526B]">
            Pizarra guardada de la sesión (solo lectura)
          </span>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          {!readOnly && (
            <>
              <button
                type="button"
                disabled={strokes.length === 0 || confirmClear}
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#5B526B] hover:text-red-600 bg-white border border-[#E6DDF5] rounded-[4px] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.65} />
                Limpiar
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                aria-busy={saving || undefined}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-[#43076E] hover:bg-[#2B044F] rounded-[4px] transition-colors cursor-pointer disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" strokeWidth={1.65} />
                <span aria-live="polite">
                  {savedNotice ? 'Guardada' : saving ? 'Guardando...' : 'Guardar'}
                </span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleExportPng}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1A0B2E] bg-white border border-[#E6DDF5] hover:border-[#8B6CE8] rounded-[4px] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.65} />
            PNG
          </button>
        </div>
      </div>

      {/* Inline Clear Confirmation */}
      {confirmClear && (
        <div className="px-3 py-2 bg-white border-b border-[#EFE9F8]">
          <OrbiConfirmInline
            message="¿Vaciar todos los trazos de la pizarra?"
            confirmLabel="Vaciar pizarra"
            onConfirm={() => {
              onClear();
              setConfirmClear(false);
            }}
            onCancel={() => setConfirmClear(false)}
          />
        </div>
      )}

      {/* Inline Text Annotation Input (replaces window.prompt) */}
      {pendingTextPos && !readOnly && (
        <form
          onSubmit={handleSubmitText}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setPendingTextPos(null);
              setTextDraft('');
            }
          }}
          className="px-3 py-2.5 bg-[#FCF9FE] border-b border-[#E6DDF5] flex flex-wrap items-center gap-2"
        >
          <label htmlFor="board-text-draft" className="text-xs font-medium text-[#43076E] shrink-0">
            Anotación:
          </label>
          <input
            id="board-text-draft"
            ref={textInputRef}
            type="text"
            value={textDraft}
            onChange={(e) => setTextDraft(e.target.value)}
            placeholder="Escribe un concepto, artículo o esquema..."
            className="orbi-input flex-1 min-w-[180px] px-2.5 py-1.5 text-xs text-[#1A0B2E]"
          />
          <button
            type="submit"
            disabled={!textDraft.trim()}
            className="px-3 py-1.5 text-xs font-medium text-white bg-[#43076E] hover:bg-[#2B044F] rounded-[4px] transition-colors cursor-pointer disabled:opacity-45"
          >
            Insertar
          </button>
          <button
            type="button"
            onClick={() => {
              setPendingTextPos(null);
              setTextDraft('');
            }}
            className="px-2.5 py-1.5 text-xs font-medium text-[#5B526B] hover:text-[#1A0B2E] bg-white border border-[#E6DDF5] rounded-[4px] transition-colors cursor-pointer"
          >
            Cancelar
          </button>
        </form>
      )}

      {/* Canvas helper tip when text tool is selected without active input */}
      {tool === 'text' && !pendingTextPos && !readOnly && (
        <div className="px-3 py-1.5 bg-[#FCF9FE] border-b border-[#EFE9F8] text-xs text-[#5B526B]">
          Haz clic en cualquier punto de la pizarra para escribir una anotación.
        </div>
      )}

      {/* Canvas Stage */}
      <div
        ref={containerRef}
        className={`flex-1 min-h-[380px] w-full bg-white relative overflow-hidden ${
          readOnly ? 'cursor-default' : tool === 'text' ? 'cursor-text touch-none' : 'cursor-crosshair touch-none'
        }`}
        style={{
          backgroundImage: 'radial-gradient(#E7DFF4 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />
    </div>
  );
}

