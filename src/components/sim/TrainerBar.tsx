import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  GraduationCap,
  Timer,
  X,
} from 'lucide-react';
import { getEcamStepList, MEMORY_DRILLS, SOP_FLOWS } from './typeRatingLogic';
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

  // Checkride Judging state for SOP Flows
  const [outOfOrderIds, setOutOfOrderIds] = useState<Set<string>>(new Set());
  const prevDoneRef = useRef<Set<string>>(new Set());

  const [drillId, setDrillId] = useState(MEMORY_DRILLS[0].id);
  const [drillElapsed, setDrillElapsed] = useState(0);
  const [drillRunning, setDrillRunning] = useState(false);

  const activeFlow = SOP_FLOWS.find((f) => f.id === flowId) ?? SOP_FLOWS[0];
  const activeDrill = MEMORY_DRILLS.find((d) => d.id === drillId) ?? MEMORY_DRILLS[0];
  const drillDone = activeDrill.steps.every((st) => st.check(sim));

  // Reset judging when flow changes
  useEffect(() => {
    setOutOfOrderIds(new Set());
    prevDoneRef.current = new Set(
      activeFlow.steps.filter((st) => st.check(sim)).map((st) => st.id)
    );
  }, [flowId]);

  // Real-time SOP sequence judge
  useEffect(() => {
    if (tab !== 'flows') return;
    const firstPendingIdx = activeFlow.steps.findIndex((st) => !st.check(sim));
    activeFlow.steps.forEach((st, idx) => {
      const isDone = st.check(sim);
      const wasDone = prevDoneRef.current.has(st.id);
      if (isDone && !wasDone && firstPendingIdx !== -1 && idx > firstPendingIdx) {
        setOutOfOrderIds((prev) => new Set(prev).add(st.id));
      }
      if (isDone) prevDoneRef.current.add(st.id);
      else prevDoneRef.current.delete(st.id);
    });
  }, [sim, tab, activeFlow]);

  useEffect(() => {
    if (!drillRunning || drillDone) return;
    const t = setInterval(() => setDrillElapsed((e) => e + 0.1), 100);
    return () => clearInterval(t);
  }, [drillRunning, drillDone]);

  const completedFlowSteps = activeFlow.steps.filter((st) => st.check(sim)).length;
  const flowAllDone = completedFlowSteps === activeFlow.steps.length;
  const flowScore = Math.max(0, 100 - outOfOrderIds.size * 15);

  const ecamSteps = getEcamStepList(sim);
  const currentEcamIdx = ecamSteps.findIndex((s) => !s.done);
  const ecamAllDone = ecamSteps.length > 0 && currentEcamIdx === -1;

  return (
    <>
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
              <span>SOP Flows &amp; Checkride</span>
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
              <span className="font-mono text-[10px] text-amber-300 tabular-nums">
                {sim.activeFailures.length}
              </span>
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

      {tab && (
        <div
          data-hud
          className="animate-menu-in fixed bottom-16 right-4 z-40 w-[340px] max-w-[calc(100vw-2rem)] max-h-[68vh] flex flex-col rounded-2xl bg-slate-900/95 border border-slate-700 shadow-2xl backdrop-blur-md overflow-hidden"
        >
          <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-slate-800">
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              {tab === 'flows'
                ? 'SOP Flow & Checkride Judge'
                : tab === 'ecam'
                  ? 'ECAM Failure & Discipline'
                  : 'Timed Memory Items'}
            </span>
            <button
              type="button"
              onClick={() => setTab(null)}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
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
                    className={`px-2 py-1.5 rounded-lg text-[10px] font-bold border cursor-pointer ${
                      soloExam
                        ? 'bg-amber-500/20 text-amber-300 border-amber-400'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    {soloExam ? 'Solo Exam' : 'Guided'}
                  </button>
                </div>

                {/* Live Checkride Scorecard */}
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950/90 border border-slate-800 font-mono text-[11px]">
                  <span className="text-slate-300">
                    Progress:{' '}
                    <strong className="text-sky-300 tabular-nums">
                      {completedFlowSteps}/{activeFlow.steps.length}
                    </strong>
                  </span>
                  <span className="flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-amber-400" />
                    <strong className={flowScore >= 85 ? 'text-emerald-400' : 'text-amber-300'}>
                      {flowScore}%
                    </strong>
                  </span>
                </div>

                <div className="space-y-1.5">
                  {activeFlow.steps.map((st, idx) => {
                    const done = st.check(sim);
                    const badSeq = outOfOrderIds.has(st.id);
                    return (
                      <div
                        key={st.id}
                        className={`flex items-center justify-between gap-2 p-2 rounded-lg border ${
                          done
                            ? badSeq
                              ? 'bg-amber-500/15 border-amber-500/50 text-amber-200'
                              : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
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
                          {badSeq && (
                            <div className="text-[10px] text-amber-300 font-semibold">
                              Out of sequence (-15%)
                            </div>
                          )}
                        </div>
                        {done && (
                          <CheckCircle2
                            className={`animate-check-draw w-4 h-4 shrink-0 ${
                              badSeq ? 'text-amber-400' : 'text-emerald-400'
                            }`}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>

                {flowAllDone && (
                  <div
                    className={`p-2.5 rounded-xl border text-center font-bold ${
                      flowScore >= 85
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-amber-500/20 border-amber-400 text-amber-200'
                    }`}
                  >
                    {flowScore >= 85
                      ? `CHECKRIDE PASS (${flowScore}%)`
                      : `NEEDS SEQUENCE REVIEW (${flowScore}%)`}
                  </div>
                )}
              </>
            )}

            {tab === 'ecam' && (
              <>
                {ecamSteps.length > 0 && (
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span className="text-slate-400 uppercase font-bold">
                        Sequential ECAM Checklist
                      </span>
                      <span className={ecamAllDone ? 'text-emerald-400 font-bold' : 'text-sky-300 font-bold'}>
                        {ecamSteps.filter((s) => s.done).length}/{ecamSteps.length}
                      </span>
                    </div>

                    <div className="space-y-1">
                      {ecamSteps.map((st, idx) => {
                        const isCurrent = idx === currentEcamIdx;
                        const isUpcoming = currentEcamIdx !== -1 && idx > currentEcamIdx && !st.done;
                        return (
                          <div
                            key={st.id}
                            className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-[11px] transition-all ${
                              st.done
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300/80'
                                : isCurrent
                                  ? 'bg-sky-500/20 border-sky-400 text-white shadow-[0_0_12px_rgba(56,189,248,0.25)]'
                                  : isUpcoming
                                    ? 'bg-slate-900/50 border-slate-800 text-slate-500'
                                    : 'bg-slate-900 border-slate-800 text-slate-300'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="font-mono font-bold flex items-center gap-1.5">
                                {isCurrent && <span className="text-sky-400 animate-pulse">▸</span>}
                                <span className={st.done ? 'line-through' : ''}>
                                  {idx + 1}. {st.label}
                                </span>
                              </div>
                              {isCurrent && (
                                <div className="text-[10px] text-sky-300 pl-3">{st.hint}</div>
                              )}
                            </div>
                            {st.done && (
                              <CheckCircle2 className="animate-check-draw w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {ecamAllDone && (
                      <div className="p-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400 text-emerald-200 font-bold text-center text-[11px]">
                        ECAM PROCEDURE COMPLETE ✓
                      </div>
                    )}
                  </div>
                )}
                <div className="grid grid-cols-1 gap-1.5">
                  {FAILURES.map((f) => {
                    const active = sim.activeFailures.includes(f.id);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => onInjectFailure(f.id)}
                        className={`korry-squash flex items-center justify-between px-3 py-2 rounded-lg font-mono text-xs font-bold border cursor-pointer ${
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
                    className="w-full py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold border border-slate-600 cursor-pointer"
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
                  <span className="font-mono text-sm font-bold text-amber-300 tabular-nums">
                    {drillElapsed.toFixed(1)}s
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onResetForDrill('cruise');
                    setDrillElapsed(0);
                    setDrillRunning(true);
                  }}
                  className="korry-squash w-full py-1.5 rounded-lg bg-violet-500/25 text-violet-200 border border-violet-400 font-bold cursor-pointer"
                >
                  {drillRunning ? 'Restart Drill' : 'Start Timed Drill'}
                </button>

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
                        {done && (
                          <CheckCircle2 className="animate-check-draw w-4 h-4 text-emerald-400 shrink-0" />
                        )}
                      </div>
                    );
                  })}
                </div>
                {drillDone && drillRunning && (
                  <div className="p-2 rounded-lg bg-emerald-500/20 border border-emerald-400 text-emerald-200 font-bold text-center">
                    {drillElapsed <= 15
                      ? `CHECKRIDE PASS in ${drillElapsed.toFixed(1)}s!`
                      : `COMPLETE (${drillElapsed.toFixed(1)}s — aim < 15s)`}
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
