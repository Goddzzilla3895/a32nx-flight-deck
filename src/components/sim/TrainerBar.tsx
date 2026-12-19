import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, ChevronDown, ClipboardList, GraduationCap, Timer, X } from 'lucide-react';
import { MEMORY_DRILLS, SOP_FLOWS } from './typeRatingLogic';
import type { FailureId, SimState } from './simTypes';

interface TrainerBarProps {
  sim: SimState;
  isMenuOpen: boolean;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
  onInjectFailure: (id: FailureId) => void;
  onClearFailures: () => void;
  onResetForDrill: (preset: 'cold' | 'cruise') => void;
}

type TrainerTab = 'flows' | 'ecam' | 'memory' | null;

const FAILURES: { id: FailureId; label: string; severity: 'red' | 'amber' }[] = [
  { id: 'ENG_1_FIRE', label: 'ENG 1 FIRE', severity: 'red' },
  { id: 'CAB_PR_EXCESS_ALT', label: 'CAB PR EXCESS ALT', severity: 'red' },
  { id: 'GEN_1_FAULT', label: 'ELEC GEN 1 FAULT', severity: 'amber' },
  { id: 'HYD_G_Y_LO_PR', label: 'HYD G + Y LO PR', severity: 'amber' },
  { id: 'PACK_1_2_FAULT', label: 'AIR PACK 1+2 FAULT', severity: 'amber' },
  { id: 'ADR_1_FAULT', label: 'NAV ADR 1 FAULT', severity: 'amber' },
];

export const TrainerBar: React.FC<TrainerBarProps> = ({
  sim,
  isMenuOpen,
  onToggleMenu,
  onCloseMenu,
  onInjectFailure,
  onClearFailures,
  onResetForDrill,
}) => {
  const [tab, setTab] = useState<TrainerTab>(null);
  const [flowId, setFlowId] = useState(SOP_FLOWS[0].id);
  const [soloExam, setSoloExam] = useState(false);

  const [drillId, setDrillId] = useState(MEMORY_DRILLS[0].id);
  const [drillElapsed, setDrillElapsed] = useState(0);
  const [drillRunning, setDrillRunning] = useState(false);

  const activeFlow = SOP_FLOWS.find((f) => f.id === flowId) ?? SOP_FLOWS[0];
  const activeDrill = MEMORY_DRILLS.find((d) => d.id === drillId) ?? MEMORY_DRILLS[0];
  const drillDone = activeDrill.steps.every((st) => st.check(sim));

  useEffect(() => {
    if (!drillRunning || drillDone) return;
    const t = setInterval(() => setDrillElapsed((e) => e + 0.1), 100);
    return () => clearInterval(t);
  }, [drillRunning, drillDone]);

  return (
    <>
      {/* Single Fixed-Width Training Submenu Trigger */}
      <div className="relative">
        <button
          type="button"
          onClick={onToggleMenu}
          className={`korry-squash h-8 px-2.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            sim.activeFailures.length > 0
              ? 'bg-rose-500/25 text-rose-200 border-rose-400'
              : tab
                ? 'bg-sky-500/25 text-sky-200 border-sky-400'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
          <span>Training</span>
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </button>

        {isMenuOpen && (
          <div className="animate-menu-in origin-top-right absolute right-0 top-10 w-52 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-1 z-50 space-y-0.5">
            <button
              type="button"
              onClick={() => {
                setTab('flows');
                onCloseMenu();
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-sky-500/20 cursor-pointer"
            >
              <ClipboardList className="w-3.5 h-3.5 text-sky-400" />
              <span>SOP Flows (Guided / Solo)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('ecam');
                onCloseMenu();
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-amber-500/20 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span>ECAM Failures</span>
              </span>
              <span className="font-mono text-[10px] text-amber-300 tabular-nums">{sim.activeFailures.length}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('memory');
                onCloseMenu();
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-violet-500/20 cursor-pointer"
            >
              <Timer className="w-3.5 h-3.5 text-violet-400" />
              <span>Timed Memory Drills</span>
            </button>
          </div>
        )}
      </div>

      {/* Floating Side/Bottom Trainer Card */}
      {tab && (
        <div
          data-hud
          className="fixed bottom-16 right-4 z-40 w-[330px] max-w-[calc(100vw-2rem)] max-h-[65vh] flex flex-col rounded-2xl bg-slate-900/95 border border-slate-700 shadow-2xl backdrop-blur-md overflow-hidden"
        >
          <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-slate-800">
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              {tab === 'flows'
                ? 'Type-Rating SOP Flows'
                : tab === 'ecam'
                  ? 'ECAM Failure Injector'
                  : 'Timed Memory Items'}
            </span>
            <button
              type="button"
              onClick={() => setTab(null)}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 overflow-y-auto space-y-2.5 text-xs">
            {tab === 'flows' && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <select
                    value={flowId}
                    onChange={(e) => setFlowId(e.target.value)}
                    className="flex-1 bg-slate-800 text-white rounded-lg px-2 py-1.5 border border-slate-700 text-xs"
                  >
                    {SOP_FLOWS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.title}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setSoloExam((v) => !v)}
                    className={`px-2 py-1.5 rounded-lg text-[10px] font-bold border ${
                      soloExam
                        ? 'bg-amber-500/20 text-amber-300 border-amber-400'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    {soloExam ? 'Solo Exam' : 'Guided'}
                  </button>
                </div>

                <div className="space-y-1.5">
                  {activeFlow.steps.map((st, idx) => {
                    const done = st.check(sim);
                    return (
                      <div
                        key={st.id}
                        className={`flex items-center justify-between gap-2 p-2 rounded-lg border ${
                          done
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                            : 'bg-slate-800/70 border-slate-700/80 text-slate-200'
                        }`}
                      >
                        <div>
                          <div className="font-semibold">
                            {idx + 1}. {st.label}
                          </div>
                          {!soloExam && (
                            <div className="text-[10px] text-slate-400">{st.hint}</div>
                          )}
                        </div>
                        {done && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {tab === 'ecam' && (
              <>
                <p className="text-[11px] text-slate-400">
                  Inject a failure, then execute the cyan ECAM action lines on the Upper ECAM (E/WD).
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {FAILURES.map((f) => {
                    const active = sim.activeFailures.includes(f.id);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => onInjectFailure(f.id)}
                        className={`flex items-center justify-between px-3 py-2 rounded-lg font-mono text-xs font-bold border active:scale-95 ${
                          active
                            ? f.severity === 'red'
                              ? 'bg-rose-600/30 text-rose-200 border-rose-400'
                              : 'bg-amber-500/25 text-amber-200 border-amber-400'
                            : 'bg-slate-800 text-slate-200 border-slate-700 hover:border-slate-500'
                        }`}
                      >
                        <span>{f.label}</span>
                        <span className="text-[10px]">{active ? 'ACTIVE' : 'INJECT'}</span>
                      </button>
                    );
                  })}
                </div>
                {sim.activeFailures.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearFailures}
                    className="w-full py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold border border-slate-600"
                  >
                    Clear All Failures
                  </button>
                )}
              </>
            )}

            {tab === 'memory' && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <select
                    value={drillId}
                    onChange={(e) => {
                      setDrillId(e.target.value);
                      setDrillElapsed(0);
                      setDrillRunning(false);
                    }}
                    className="flex-1 bg-slate-800 text-white rounded-lg px-2 py-1.5 border border-slate-700 text-xs"
                  >
                    {MEMORY_DRILLS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title}
                      </option>
                    ))}
                  </select>
                  <span className="font-mono text-sm font-bold text-amber-300">
                    {drillElapsed.toFixed(1)}s
                  </span>
                </div>

                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onResetForDrill('cruise');
                      setDrillElapsed(0);
                      setDrillRunning(true);
                    }}
                    className="flex-1 py-1.5 rounded-lg bg-violet-500/25 text-violet-200 border border-violet-400 font-bold"
                  >
                    {drillRunning ? 'Restart Drill' : 'Start Timed Drill'}
                  </button>
                </div>

                <div className="space-y-1.5">
                  {activeDrill.steps.map((st, idx) => {
                    const done = st.check(sim);
                    return (
                      <div
                        key={st.id}
                        className={`flex items-center justify-between p-2 rounded-lg border ${
                          done
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                            : 'bg-slate-800/70 border-slate-700 text-slate-200'
                        }`}
                      >
                        <span>
                          {idx + 1}. {st.label}
                        </span>
                        {done && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      </div>
                    );
                  })}
                </div>
                {drillDone && drillRunning && (
                  <div className="p-2 rounded-lg bg-emerald-500/20 border border-emerald-400 text-emerald-200 font-bold text-center">
                    Drill Complete in {drillElapsed.toFixed(1)}s!
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};
