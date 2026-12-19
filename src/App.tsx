import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Cpu,
  HelpCircle,
  Plane,
  Search,
  Trophy,
  X,
} from 'lucide-react';
import rawData from './data/flightDeckData.json';
import { SECTION_ORDER, SECTIONS } from './data/sections';
import { CockpitViewport } from './components/CockpitViewport';
import { LiveCockpitSim } from './components/LiveCockpitSim';
import { PanelDrawer } from './components/PanelDrawer';
import { SearchModal } from './components/SearchModal';
import type { FlightDeckData, Panel } from './types/flightDeck';

const data = rawData as FlightDeckData;
const STORAGE_KEY = 'a32nx_studied_panels_v1';

export function App() {
  const allPanels = useMemo<Panel[]>(() => {
    const orderMap = new Map(SECTION_ORDER.map((s, i) => [s, i]));
    return Object.values(data.panels).sort((a, b) => {
      const sa = orderMap.get(a.section as (typeof SECTION_ORDER)[number]) ?? 99;
      const sb = orderMap.get(b.section as (typeof SECTION_ORDER)[number]) ?? 99;
      if (sa !== sb) return sa - sb;
      return a.title.localeCompare(b.title);
    });
  }, []);

  const [mode, setMode] = useState<'explorer' | 'sim'>('explorer');
  const [simFullscreen, setSimFullscreen] = useState(false);
  const [selectedPanelId, setSelectedPanelId] = useState<string | null>(null);
  const [focusedControlId, setFocusedControlId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [showAllZones, setShowAllZones] = useState<boolean>(false);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [focusRequest, setFocusRequest] = useState<{
    panelId?: string;
    section?: string;
    ts: number;
  } | null>(null);

  // Study progress persisted in localStorage
  const [studiedPanels, setStudiedPanels] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  // Interactive Quiz ("Test Me") state
  const [quizTargetId, setQuizTargetId] = useState<string | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0 });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(studiedPanels)));
    } catch {
      // Ignore storage quota errors
    }
  }, [studiedPanels]);

  // Global keyboard shortcuts (Cmd/Ctrl+K for search, Esc to close)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (searchOpen) setSearchOpen(false);
        else if (quizTargetId) setQuizTargetId(null);
        else if (selectedPanelId) setSelectedPanelId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, selectedPanelId, quizTargetId]);

  const toggleStudied = useCallback((panelId: string) => {
    setStudiedPanels((prev) => {
      const next = new Set(prev);
      if (next.has(panelId)) next.delete(panelId);
      else next.add(panelId);
      return next;
    });
  }, []);

  const pickRandomQuizPanel = useCallback(() => {
    const pool = allPanels;
    const next = pool[Math.floor(Math.random() * pool.length)];
    setQuizTargetId(next.id);
    setQuizFeedback(null);
    setSelectedPanelId(null);
    setActiveSection(null);
    setFocusRequest({ ts: Date.now() });
  }, [allPanels]);

  const handleSelectPanel = useCallback(
    (panelId: string, controlId?: string) => {
      if (quizTargetId) {
        const target = data.panels[quizTargetId];
        const clicked = data.panels[panelId];
        if (panelId === quizTargetId) {
          setQuizScore((s) => ({ correct: s.correct + 1, total: s.total + 1 }));
          setQuizFeedback({
            correct: true,
            message: `Correct! That is the ${target?.title ?? panelId}.`,
          });
          setStudiedPanels((prev) => new Set(prev).add(panelId));
          setTimeout(() => {
            pickRandomQuizPanel();
          }, 1200);
        } else {
          setQuizScore((s) => ({ ...s, total: s.total + 1 }));
          setQuizFeedback({
            correct: false,
            message: `That was ${clicked?.title ?? panelId}. Try finding ${target?.title ?? quizTargetId}!`,
          });
        }
        return;
      }

      setSelectedPanelId(panelId);
      setFocusedControlId(controlId ?? null);
    },
    [quizTargetId, pickRandomQuizPanel]
  );

  const handleSectionClick = (secId: string | null) => {
    setActiveSection(secId);
    setFocusRequest({ section: secId ?? undefined, ts: Date.now() });
  };

  const handleLocatePanel = (panelId: string) => {
    setFocusRequest({ panelId, ts: Date.now() });
  };

  const selectedPanel = selectedPanelId ? data.panels[selectedPanelId] ?? null : null;
  const quizTargetPanel = quizTargetId ? data.panels[quizTargetId] ?? null : null;

  return (
    <div className="flex flex-col h-full w-full overflow-hidden bg-[#0b111a] text-slate-100">
      {/* Top Bar (hidden when SIM is in Fullscreen mode) */}
      {!(mode === 'sim' && simFullscreen) && (
        <header className="shrink-0 z-30 border-b border-slate-800/90 bg-slate-900/95 backdrop-blur-md">
        <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-2.5">
          {/* Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-500/40 flex items-center justify-center shrink-0">
              <Plane className="w-5 h-5 text-sky-400" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-white truncate leading-tight">
                A320neo Flight Deck
              </h1>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Interactive Cockpit Briefing · {data.hotspots.length} Zones · {allPanels.length} Panels
              </p>
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Mode Switcher: Explorer vs Live Sim */}
            <div className="inline-flex p-0.5 rounded-xl bg-slate-800/90 border border-slate-700/80">
              <button
                type="button"
                onClick={() => setMode('explorer')}
                className={`h-8 px-2.5 sm:px-3 inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold transition active:scale-95 ${
                  mode === 'explorer'
                    ? 'bg-sky-500/25 text-sky-200 border border-sky-400/50'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Explorer</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('sim');
                  setQuizTargetId(null);
                }}
                className={`h-8 px-2.5 sm:px-3 inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold transition active:scale-95 ${
                  mode === 'sim'
                    ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/50'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>Live Sim</span>
              </button>
            </div>

            {/* Study Progress Pill */}
            <div
              title="Panels marked as reviewed"
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/70 text-xs font-medium text-slate-300"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                {studiedPanels.size}/{allPanels.length}
              </span>
            </div>

            {/* Quiz / Test Me Button */}
            {mode === 'explorer' && (
              <button
                type="button"
                onClick={() => (quizTargetId ? setQuizTargetId(null) : pickRandomQuizPanel())}
                className={`h-9 px-3 inline-flex items-center gap-1.5 rounded-xl text-xs font-semibold border transition active:scale-95 ${
                  quizTargetId
                    ? 'bg-amber-500/20 text-amber-300 border-amber-400/60'
                    : 'bg-slate-800/90 text-slate-200 border-slate-700 hover:border-slate-600'
                }`}
              >
                {quizTargetId ? <X className="w-3.5 h-3.5" /> : <HelpCircle className="w-3.5 h-3.5 text-amber-400" />}
                <span>{quizTargetId ? 'Exit Quiz' : 'Quiz Me'}</span>
              </button>
            )}

            {/* Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="h-9 px-3 inline-flex items-center gap-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 border border-sky-500/40 text-xs font-semibold transition active:scale-95"
            >
              <Search className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-slate-900/90 text-slate-400 rounded border border-slate-700">
                ⌘K
              </kbd>
            </button>
          </div>
        </div>

        {/* Zone Quick-Jump Pills (Explorer mode only) */}
        {mode === 'explorer' && (
          <div className="flex items-center gap-1.5 px-3 sm:px-4 pb-2.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => handleSectionClick(null)}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition active:scale-95 ${
              activeSection === null
                ? 'bg-sky-500/25 text-sky-200 border-sky-400/60'
                : 'bg-slate-800/70 text-slate-300 border-slate-700/70 hover:text-white'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            All Zones
          </button>

          {SECTION_ORDER.map((secId) => {
            const meta = SECTIONS[secId];
            const isActive = activeSection === secId;
            return (
              <button
                key={secId}
                type="button"
                onClick={() => handleSectionClick(isActive ? null : secId)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition active:scale-95 ${
                  isActive
                    ? meta.badgeClass
                    : 'bg-slate-800/70 text-slate-300 border-slate-700/70 hover:text-white'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: meta.color }}
                />
                <span className="sm:hidden">{meta.shortLabel}</span>
                <span className="hidden sm:inline">{meta.label}</span>
              </button>
            );
          })}
          </div>
        )}
        </header>
      )}

      {/* Quiz Banner */}
      {quizTargetPanel && (
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-amber-500/15 border-b border-amber-500/30 text-sm">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-slate-200">
              Find &amp; tap:{' '}
              <strong className="text-amber-300">{quizTargetPanel.title}</strong>
            </span>
            {quizFeedback && (
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  quizFeedback.correct
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                {quizFeedback.message}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-300">
            <span>
              Score: <strong>{quizScore.correct}</strong>/{quizScore.total}
            </span>
            <button
              type="button"
              onClick={pickRandomQuizPanel}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium"
            >
              Skip
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <main className="flex-1 flex min-h-0 relative overflow-hidden">
        {mode === 'sim' ? (
          <div className={simFullscreen ? 'fixed inset-0 z-50 bg-[#06090f]' : 'w-full h-full'}>
            <LiveCockpitSim
              isFullscreen={simFullscreen}
              onToggleFullscreen={() => setSimFullscreen((prev) => !prev)}
            />
          </div>
        ) : (
          <>
            <div className="flex-1 min-w-0 h-full relative">
              <CockpitViewport
                hotspots={data.hotspots}
                panels={data.panels}
                selectedPanelId={selectedPanelId}
                activeSection={activeSection}
                showAllZones={showAllZones}
                onToggleShowAllZones={() => setShowAllZones((v) => !v)}
                studiedPanels={studiedPanels}
                focusRequest={focusRequest}
                quizTargetId={quizTargetId}
                onSelectPanel={(id) => handleSelectPanel(id)}
              />
            </div>

            <PanelDrawer
              panel={selectedPanel}
              allPanels={allPanels}
              focusedControlId={focusedControlId}
              isStudied={selectedPanelId ? studiedPanels.has(selectedPanelId) : false}
              onToggleStudied={toggleStudied}
              onSelectPanel={(id) => {
                setSelectedPanelId(id);
                setFocusedControlId(null);
                setFocusRequest({ panelId: id, ts: Date.now() });
              }}
              onLocatePanel={handleLocatePanel}
              onClose={() => {
                setSelectedPanelId(null);
                setFocusedControlId(null);
              }}
            />
          </>
        )}
      </main>

      {/* Search Command Palette */}
      <SearchModal
        isOpen={searchOpen}
        panels={allPanels}
        onSelectResult={(panelId, controlId) => {
          setMode('explorer');
          setQuizTargetId(null);
          setSelectedPanelId(panelId);
          setFocusedControlId(controlId ?? null);
          setFocusRequest({ panelId, ts: Date.now() });
        }}
        onClose={() => setSearchOpen(false)}
      />
    </div>
  );
}

export default App;
