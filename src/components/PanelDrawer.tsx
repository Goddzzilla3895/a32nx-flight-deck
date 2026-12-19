import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Crosshair,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react';
import { SECTIONS } from '../data/sections';
import { InteractiveControlWidget } from './InteractiveControlWidget';
import type { Panel } from '../types/flightDeck';

interface PanelDrawerProps {
  panel: Panel | null;
  allPanels: Panel[];
  focusedControlId: string | null;
  isStudied: boolean;
  onToggleStudied: (panelId: string) => void;
  onSelectPanel: (panelId: string) => void;
  onLocatePanel: (panelId: string) => void;
  onClose: () => void;
}

export const PanelDrawer: React.FC<PanelDrawerProps> = ({
  panel,
  allPanels,
  focusedControlId,
  isStudied,
  onToggleStudied,
  onSelectPanel,
  onLocatePanel,
  onClose,
}) => {
  const [expandedWidth, setExpandedWidth] = useState(false);
  const [openControls, setOpenControls] = useState<Set<string>>(new Set());
  const [activeControlHighlight, setActiveControlHighlight] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Expand all controls by default so full descriptions and uses are immediately visible
  useEffect(() => {
    if (!panel) return;
    setOpenControls(new Set(panel.controls.map((c) => c.id)));
    if (focusedControlId) {
      setActiveControlHighlight(focusedControlId);
      setTimeout(() => {
        const el = document.getElementById(`ctrl-${focusedControlId}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    } else {
      setActiveControlHighlight(null);
      scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [panel, focusedControlId]);

  const { prevPanel, nextPanel } = useMemo(() => {
    if (!panel) return { prevPanel: null, nextPanel: null };
    const idx = allPanels.findIndex((p) => p.id === panel.id);
    return {
      prevPanel: idx > 0 ? allPanels[idx - 1] : null,
      nextPanel: idx >= 0 && idx < allPanels.length - 1 ? allPanels[idx + 1] : null,
    };
  }, [panel, allPanels]);

  if (!panel) return null;

  const secMeta = SECTIONS[panel.section];

  const toggleControl = (id: string) => {
    setOpenControls((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const jumpToControl = (id: string) => {
    setOpenControls((prev) => new Set(prev).add(id));
    setActiveControlHighlight(id);
    setTimeout(() => {
      const el = document.getElementById(`ctrl-${id}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const allExpanded = panel.controls.length > 0 && openControls.size === panel.controls.length;

  const toggleAllControls = () => {
    if (allExpanded) setOpenControls(new Set());
    else setOpenControls(new Set(panel.controls.map((c) => c.id)));
  };

  return (
    <>
      <aside
        className={`fixed md:relative inset-0 md:inset-auto z-40 flex flex-col bg-[#0f172a] border-l border-slate-800 shadow-2xl transition-all duration-200 ${
          expandedWidth ? 'md:w-[760px] lg:w-[860px]' : 'md:w-[440px] lg:w-[510px]'
        } h-full shrink-0`}
      >
        {/* Sticky Header */}
        <div className="flex items-start justify-between gap-3 px-4 py-3.5 border-b border-slate-800 bg-slate-900/95 backdrop-blur">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                  secMeta?.badgeClass ?? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                }`}
              >
                {secMeta?.label ?? panel.section}
              </span>
              {panel.controls.length > 0 && (
                <span className="text-[11px] text-slate-400">
                  {panel.controls.length} control{panel.controls.length === 1 ? '' : 's'}
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold text-white leading-tight truncate">{panel.title}</h2>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onLocatePanel(panel.id)}
              title="Locate on Cockpit"
              className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-300 hover:text-sky-300 hover:bg-slate-800 active:scale-95 transition"
            >
              <Crosshair className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setExpandedWidth((v) => !v)}
              title={expandedWidth ? 'Normal Width' : 'Expand Panel'}
              className="hidden md:flex w-9 h-9 items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 active:scale-95 transition"
            >
              {expandedWidth ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              title="Close Panel"
              className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 active:scale-95 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Action Strip */}
        <div className="flex items-center justify-between gap-2 px-4 py-2 bg-slate-900/60 border-b border-slate-800/80">
          <button
            type="button"
            onClick={() => onToggleStudied(panel.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition active:scale-95 ${
              isStudied
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-600'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {isStudied ? 'Reviewed' : 'Mark Reviewed'}
          </button>
        </div>

        {/* Scrollable Content */}
        <div
          ref={scrollRef}
          onClick={(e) => {
            const target = e.target as HTMLElement;
            const anchor = target.closest('a');
            if (anchor) {
              const href = anchor.getAttribute('href') || '';
              if (
                target.tagName === 'IMG' ||
                anchor.querySelector('img') ||
                /\.(png|jpe?g|gif|webp|svg)(\?.*)?$/i.test(href)
              ) {
                e.preventDefault();
              }
            }
          }}
          className="flex-1 overflow-y-auto px-4 py-4 space-y-5"
        >
          {/* Panel Images (non-clickable static display) */}
          {panel.images.length > 0 && (
            <div className="space-y-2">
              {panel.images.map((img, i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950"
                >
                  <img
                    src={img.src}
                    alt={img.alt}
                    draggable={false}
                    className="w-full h-auto max-h-64 object-contain mx-auto pointer-events-none select-none"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Quick Control Jump Chips */}
          {panel.controls.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Controls ({panel.controls.length})
                </span>
                <button
                  type="button"
                  onClick={toggleAllControls}
                  className="text-xs font-medium text-sky-400 hover:text-sky-300"
                >
                  {allExpanded ? 'Collapse all' : 'Expand all'}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {panel.controls.map((ctrl) => {
                  const isActive = activeControlHighlight === ctrl.id;
                  return (
                    <button
                      key={ctrl.id}
                      type="button"
                      onClick={() => jumpToControl(ctrl.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition active:scale-95 ${
                        isActive
                          ? 'bg-sky-500/25 text-sky-200 border-sky-400'
                          : 'bg-slate-800/80 text-slate-300 border-slate-700/80 hover:border-sky-500/50 hover:text-white'
                      }`}
                    >
                      {ctrl.title}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Overview / Description Blocks */}
          {panel.blocks.length > 0 && (
            <div className="doc-content text-sm space-y-2">
              {panel.blocks.map((blk, i) => {
                if (blk.type === 'heading') {
                  return (
                    <h3
                      key={i}
                      className="text-sm font-bold uppercase tracking-wider text-sky-400 pt-2 border-t border-slate-800/80 first:border-t-0 first:pt-0"
                    >
                      {blk.title}
                    </h3>
                  );
                }
                return (
                  <div
                    key={i}
                    dangerouslySetInnerHTML={{ __html: blk.html ?? '' }}
                  />
                );
              })}
            </div>
          )}

          {/* Interactive Collapsible Control Cards */}
          {panel.controls.length > 0 && (
            <div className="space-y-2.5 pt-2">
              {panel.controls.map((ctrl) => {
                const isOpen = openControls.has(ctrl.id);
                const isHighlighted = activeControlHighlight === ctrl.id;
                return (
                  <div
                    key={ctrl.id}
                    id={`ctrl-${ctrl.id}`}
                    className={`rounded-xl border transition-colors ${
                      isHighlighted
                        ? 'border-sky-400/70 bg-slate-900'
                        : 'border-slate-800 bg-slate-900/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleControl(ctrl.id)}
                      className="w-full flex items-center justify-between gap-3 px-3.5 py-3 text-left"
                    >
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                          {ctrl.group}
                        </span>
                        <span className="text-sm font-semibold text-white">{ctrl.title}</span>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-800/70 space-y-2.5">
                        {ctrl.group !== 'Detailed Chapters' && (
                          <InteractiveControlWidget
                            control={ctrl}
                            onInteract={() => setActiveControlHighlight(ctrl.id)}
                          />
                        )}
                        <div
                          className="doc-content text-sm"
                          dangerouslySetInnerHTML={{ __html: ctrl.html }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Prev / Next Panel Navigation */}
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-t border-slate-800 bg-slate-900/95">
          <button
            type="button"
            disabled={!prevPanel}
            onClick={() => prevPanel && onSelectPanel(prevPanel.id)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none active:scale-95 transition max-w-[46%]"
          >
            <ChevronLeft className="w-4 h-4 shrink-0" />
            <span className="truncate">{prevPanel?.title ?? 'Previous'}</span>
          </button>
          <button
            type="button"
            disabled={!nextPanel}
            onClick={() => nextPanel && onSelectPanel(nextPanel.id)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none active:scale-95 transition max-w-[46%]"
          >
            <span className="truncate">{nextPanel?.title ?? 'Next'}</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </aside>
    </>
  );
};
