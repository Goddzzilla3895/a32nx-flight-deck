import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Compass, Search, SlidersHorizontal, X } from 'lucide-react';
import { SECTIONS } from '../data/sections';
import type { Panel, SearchResult } from '../types/flightDeck';

interface SearchModalProps {
  isOpen: boolean;
  panels: Panel[];
  onSelectResult: (panelId: string, controlId?: string) => void;
  onClose: () => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  panels,
  onSelectResult,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    const out: SearchResult[] = [];

    if (!q) {
      // Show quick popular panels when empty
      return panels.slice(0, 12).map((p) => ({
        type: 'panel',
        panelId: p.id,
        panelTitle: p.title,
        section: p.section,
        snippet: p.summary,
      }));
    }

    for (const p of panels) {
      if (
        p.title.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        (SECTIONS[p.section]?.label.toLowerCase().includes(q) ?? false)
      ) {
        out.push({
          type: 'panel',
          panelId: p.id,
          panelTitle: p.title,
          section: p.section,
          snippet: p.summary,
        });
      }

      for (const c of p.controls) {
        if (c.title.toLowerCase().includes(q) || c.text.toLowerCase().includes(q)) {
          out.push({
            type: 'control',
            panelId: p.id,
            panelTitle: p.title,
            section: p.section,
            controlId: c.id,
            controlTitle: c.title,
            snippet: c.text.slice(0, 110),
          });
        }
      }
    }

    return out.slice(0, 30);
  }, [query, panels]);

  useEffect(() => {
    setActiveIndex(0);
  }, [results.length]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      const r = results[activeIndex];
      onSelectResult(r.panelId, r.controlId);
      onClose();
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-sm pt-12 sm:pt-20 px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        className="w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden"
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-800">
          <Search className="w-5 h-5 text-sky-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search panels or controls (e.g. EXPED, APU, ADIRS, TCAS)..."
            className="flex-1 bg-transparent text-white placeholder-slate-400 text-sm sm:text-base focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-800/60">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              No panels or controls matched &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((r, idx) => {
              const secMeta = SECTIONS[r.section];
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={`${r.panelId}-${r.controlId ?? 'panel'}-${idx}`}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    onSelectResult(r.panelId, r.controlId);
                    onClose();
                  }}
                  className={`w-full flex items-start gap-3 px-4 py-3 text-left transition ${
                    isSelected ? 'bg-sky-500/15' : 'hover:bg-slate-800/60'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {r.type === 'panel' ? (
                      <Compass className="w-4 h-4 text-sky-400" />
                    ) : (
                      <SlidersHorizontal className="w-4 h-4 text-amber-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-white">
                        {r.type === 'control' ? r.controlTitle : r.panelTitle}
                      </span>
                      {r.type === 'control' && (
                        <span className="text-xs text-slate-400">in {r.panelTitle}</span>
                      )}
                      <span
                        className={`ml-auto text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          secMeta?.badgeClass ?? 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                      >
                        {secMeta?.shortLabel ?? r.section}
                      </span>
                    </div>
                    {r.snippet && (
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{r.snippet}</p>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
