import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Maximize2, Minus, Plus, RotateCcw } from 'lucide-react';
import { SECTIONS } from '../data/sections';
import type { Hotspot, Panel } from '../types/flightDeck';

interface CockpitViewportProps {
  hotspots: Hotspot[];
  panels: Record<string, Panel>;
  selectedPanelId: string | null;
  activeSection: string | null;
  showAllZones: boolean;
  onToggleShowAllZones: () => void;
  studiedPanels: Set<string>;
  focusRequest: { panelId?: string; section?: string; ts: number } | null;
  quizTargetId: string | null;
  onSelectPanel: (panelId: string) => void;
}

interface Transform {
  scale: number;
  x: number;
  y: number;
}

const MIN_SCALE = 0.6;
const MAX_SCALE = 5.5;

export const CockpitViewport: React.FC<CockpitViewportProps> = ({
  hotspots,
  panels,
  selectedPanelId,
  activeSection,
  showAllZones,
  onToggleShowAllZones,
  studiedPanels,
  focusRequest,
  quizTargetId,
  onSelectPanel,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const [imgSize, setImgSize] = useState<{ w: number; h: number }>({ w: 1920, h: 1080 });
  const [transform, setTransform] = useState<Transform>({ scale: 1, x: 0, y: 0 });
  const [isAnimating, setIsAnimating] = useState(false);
  const [hoveredHotspot, setHoveredHotspot] = useState<Hotspot | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Pointer tracking for pan + pinch-to-zoom (iPad & trackpad/mouse)
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStartRef = useRef<{
    x: number;
    y: number;
    tx: number;
    ty: number;
    moved: number;
  } | null>(null);
  const pinchStartRef = useRef<{
    dist: number;
    midX: number;
    midY: number;
    scale: number;
    tx: number;
    ty: number;
  } | null>(null);
  const lastTapRef = useRef<number>(0);

  const clampScale = (s: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));

  const fitToContainer = useCallback(
    (animate = true) => {
      const container = containerRef.current;
      if (!container) return;
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (!cw || !ch || !imgSize.w || !imgSize.h) return;

      const pad = 16;
      const scale = Math.min((cw - pad * 2) / imgSize.w, (ch - pad * 2) / imgSize.h);
      const x = (cw - imgSize.w * scale) / 2;
      const y = (ch - imgSize.h * scale) / 2;

      setIsAnimating(animate);
      setTransform({ scale, x, y });
    },
    [imgSize]
  );

  // Fit on initial load and window resize
  useEffect(() => {
    fitToContainer(false);
    const onResize = () => fitToContainer(false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [fitToContainer]);

  // Focus on a specific panel or section when requested
  useEffect(() => {
    if (!focusRequest) return;
    const container = containerRef.current;
    if (!container) return;

    if (!focusRequest.panelId && !focusRequest.section) {
      fitToContainer(true);
      return;
    }

    const targets = hotspots.filter((h) =>
      focusRequest.panelId ? h.panelId === focusRequest.panelId : h.section === focusRequest.section
    );
    if (targets.length === 0) {
      fitToContainer(true);
      return;
    }

    const minL = Math.min(...targets.map((t) => t.left));
    const minT = Math.min(...targets.map((t) => t.top));
    const maxR = Math.max(...targets.map((t) => t.left + t.width));
    const maxB = Math.max(...targets.map((t) => t.top + t.height));

    const boxX = (minL / 100) * imgSize.w;
    const boxY = (minT / 100) * imgSize.h;
    const boxW = ((maxR - minL) / 100) * imgSize.w;
    const boxH = ((maxB - minT) / 100) * imgSize.h;

    const cw = container.clientWidth;
    const ch = container.clientHeight;
    const paddingFactor = focusRequest.panelId ? 0.45 : 0.82;
    const targetScale = clampScale(
      Math.min((cw * paddingFactor) / Math.max(boxW, 60), (ch * paddingFactor) / Math.max(boxH, 60))
    );

    const centerX = boxX + boxW / 2;
    const centerY = boxY + boxH / 2;
    const x = cw / 2 - centerX * targetScale;
    const y = ch / 2 - centerY * targetScale;

    setIsAnimating(true);
    setTransform({ scale: targetScale, x, y });
  }, [focusRequest, hotspots, imgSize, fitToContainer]);

  const zoomAtPoint = (factor: number, clientX: number, clientY: number, animate = false) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;

    setIsAnimating(animate);
    setTransform((prev) => {
      const nextScale = clampScale(prev.scale * factor);
      const ratio = nextScale / prev.scale;
      return {
        scale: nextScale,
        x: px - (px - prev.x) * ratio,
        y: py - (py - prev.y) * ratio,
      };
    });
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
    zoomAtPoint(factor, e.clientX, e.clientY, false);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    // Ignore HUD button clicks
    if ((e.target as HTMLElement).closest('[data-hud]')) return;

    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setIsAnimating(false);

    if (pointersRef.current.size === 1) {
      setIsDragging(true);
      dragStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        tx: transform.x,
        ty: transform.y,
        moved: 0,
      };
      pinchStartRef.current = null;
    } else if (pointersRef.current.size === 2) {
      setIsDragging(false);
      dragStartRef.current = null;
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const container = containerRef.current;
      const rect = container?.getBoundingClientRect() ?? { left: 0, top: 0 };
      const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
      const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
      pinchStartRef.current = {
        dist,
        midX,
        midY,
        scale: transform.scale,
        tx: transform.x,
        ty: transform.y,
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const container = containerRef.current;
      const rect = container?.getBoundingClientRect() ?? { left: 0, top: 0 };
      const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
      const midY = (pts[0].y + pts[1].y) / 2 - rect.top;

      const p = pinchStartRef.current;
      const nextScale = clampScale(p.scale * (dist / p.dist));
      const ratio = nextScale / p.scale;

      // Anchor zoom to initial midpoint + allow two-finger pan
      const dx = midX - p.midX;
      const dy = midY - p.midY;
      setTransform({
        scale: nextScale,
        x: p.midX - (p.midX - p.tx) * ratio + dx,
        y: p.midY - (p.midY - p.ty) * ratio + dy,
      });
    } else if (pointersRef.current.size === 1 && dragStartRef.current) {
      const d = dragStartRef.current;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      d.moved = Math.max(d.moved, Math.hypot(dx, dy));
      setTransform((prev) => ({
        ...prev,
        x: d.tx + dx,
        y: d.ty + dy,
      }));
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    const wasTap = dragStartRef.current && dragStartRef.current.moved < 7 && pointersRef.current.size === 1;
    pointersRef.current.delete(e.pointerId);

    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      setIsDragging(false);
      dragStartRef.current = null;
    }

    if (wasTap) {
      // setPointerCapture retargets e.target to containerRef, so use elementFromPoint
      const hitEl = document.elementFromPoint(e.clientX, e.clientY);
      const hotspotEl = hitEl?.closest('[data-hotspot-panel]');
      if (hotspotEl) {
        const panelId = hotspotEl.getAttribute('data-hotspot-panel');
        if (panelId) {
          onSelectPanel(panelId);
          return;
        }
      }
      // Double-tap empty background to reset zoom
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        fitToContainer(true);
      }
      lastTapRef.current = now;
    }
  };

  const zoomCenter = (factor: number) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    zoomAtPoint(factor, rect.left + rect.width / 2, rect.top + rect.height / 2, true);
  };

  const zoomPct = Math.round(transform.scale * 100);

  return (
    <div
      ref={containerRef}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative w-full h-full overflow-hidden select-none bg-[#070b12] ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      style={{ touchAction: 'none' }}
    >
      {/* Subtle cockpit grid backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(56,189,248,0.25) 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Transformed Cockpit Surface */}
      <div
        ref={contentRef}
        style={{
          width: imgSize.w,
          height: imgSize.h,
          transformOrigin: '0 0',
          transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
          transition: isAnimating ? 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
        }}
        className="relative will-change-transform"
      >
        <img
          ref={imgRef}
          src="/assets/Cockpit.png"
          alt="A320neo Flight Deck"
          draggable={false}
          onLoad={(e) => {
            const img = e.currentTarget;
            if (img.naturalWidth && img.naturalHeight) {
              setImgSize({ w: img.naturalWidth, h: img.naturalHeight });
            }
          }}
          className="block w-full h-full pointer-events-none"
        />

        {/* 81 Interactive Hotspots */}
        {hotspots.map((hs) => {
          const isSelected = selectedPanelId === hs.panelId;
          const isSectionFiltered = activeSection && hs.section !== activeSection;
          const isSectionHighlighted = activeSection && hs.section === activeSection;
          const isStudied = studiedPanels.has(hs.panelId);
          const secMeta = SECTIONS[hs.section];
          const accent = secMeta?.color ?? '#38bdf8';
          const isHovered = hoveredHotspot?.id === hs.id;

          const showOutline =
            isSelected || isHovered || showAllZones || isSectionHighlighted;

          return (
            <button
              key={hs.id}
              type="button"
              data-hotspot-panel={hs.panelId}
              aria-label={quizTargetId ? 'Flight deck panel' : hs.label}
              onMouseEnter={() => setHoveredHotspot(hs)}
              onMouseLeave={() => setHoveredHotspot((cur) => (cur?.id === hs.id ? null : cur))}
              style={{
                left: `${hs.left}%`,
                top: `${hs.top}%`,
                width: `${hs.width}%`,
                height: `${hs.height}%`,
                borderColor: showOutline ? accent : 'transparent',
                backgroundColor: isSelected
                  ? 'rgba(56, 189, 248, 0.34)'
                  : isHovered
                    ? secMeta?.bgTint ?? 'rgba(56, 189, 248, 0.25)'
                    : showAllZones || isSectionHighlighted
                      ? 'rgba(15, 23, 42, 0.22)'
                      : 'transparent',
                opacity: isSectionFiltered ? 0.25 : 1,
              }}
              className={`absolute border transition-colors duration-150 rounded-[3px] cursor-pointer focus:outline-none ${
                isSelected ? 'ring-2 ring-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.5)] z-20' : 'z-10'
              }`}
            >
              {/* Studied dot badge */}
              {isStudied && !quizTargetId && (showAllZones || isHovered || isSelected) && (
                <span
                  title="Reviewed"
                  className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-slate-950 shadow"
                />
              )}

              {/* Compact zone label when "Show Zones" is enabled and zoomed in enough */}
              {(showAllZones || isSectionHighlighted) && !quizTargetId && transform.scale >= 0.7 && (
                <span
                  style={{
                    fontSize: `${Math.max(8, Math.min(13, 10 / Math.sqrt(transform.scale)))}px`,
                  }}
                  className="pointer-events-none absolute inset-x-0.5 top-1/2 -translate-y-1/2 truncate text-center font-medium text-white/95 bg-slate-950/75 px-1 py-0.5 rounded shadow-sm"
                >
                  {hs.label}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Desktop Hover Tooltip (hidden in Quiz mode) */}
      {hoveredHotspot && !quizTargetId && (
        <div
          data-hud
          className="pointer-events-none hidden md:flex items-center gap-2.5 absolute top-3 left-1/2 -translate-x-1/2 z-30 px-3.5 py-2 rounded-xl bg-slate-900/95 border border-slate-700/80 shadow-2xl backdrop-blur-md"
        >
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: SECTIONS[hoveredHotspot.section]?.color ?? '#38bdf8' }}
          />
          <span className="text-sm font-semibold text-white">{hoveredHotspot.label}</span>
          <span className="text-xs text-slate-400">
            {SECTIONS[hoveredHotspot.section]?.label ?? hoveredHotspot.section}
          </span>
          {panels[hoveredHotspot.panelId]?.controls.length > 0 && (
            <span className="text-xs px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
              {panels[hoveredHotspot.panelId].controls.length} controls
            </span>
          )}
        </div>
      )}

      {/* Floating Zoom & Zone HUD (Touch-friendly 44px targets for iPad) */}
      <div
        data-hud
        className="absolute bottom-4 left-4 z-30 flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-900/90 border border-slate-700/80 shadow-xl backdrop-blur-md"
      >
        <button
          type="button"
          onClick={() => zoomCenter(1 / 1.28)}
          title="Zoom Out"
          className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-200 hover:bg-slate-800 active:scale-95 transition"
        >
          <Minus className="w-4 h-4" />
        </button>
        <span className="min-w-[3.2rem] text-center text-xs font-mono font-semibold text-slate-300">
          {zoomPct}%
        </span>
        <button
          type="button"
          onClick={() => zoomCenter(1.28)}
          title="Zoom In"
          className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-200 hover:bg-slate-800 active:scale-95 transition"
        >
          <Plus className="w-4 h-4" />
        </button>
        <div className="w-px h-6 bg-slate-700/80 mx-0.5" />
        <button
          type="button"
          onClick={() => fitToContainer(true)}
          title="Fit Cockpit to Screen"
          className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-200 hover:bg-slate-800 active:scale-95 transition"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onToggleShowAllZones}
          title={showAllZones ? 'Hide Zone Labels' : 'Show All 81 Zones'}
          className={`h-10 px-3 flex items-center gap-1.5 rounded-xl text-xs font-semibold transition active:scale-95 ${
            showAllZones
              ? 'bg-sky-500/25 text-sky-300 border border-sky-400/50'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          {showAllZones ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          <span className="hidden sm:inline">{showAllZones ? 'Zones On' : 'Show Zones'}</span>
        </button>
      </div>

      {/* Subtle iPad/Laptop interaction hint */}
      <div
        data-hud
        className="pointer-events-none hidden sm:flex items-center gap-2 absolute bottom-4 right-4 z-20 px-3 py-1.5 rounded-xl bg-slate-900/75 border border-slate-800 text-[11px] text-slate-400 backdrop-blur"
      >
        <Maximize2 className="w-3.5 h-3.5 text-sky-400" />
        <span>Pinch or scroll to zoom · Drag to pan · Tap any panel</span>
      </div>
    </div>
  );
};
