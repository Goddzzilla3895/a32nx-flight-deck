import React from 'react';
import { GearLever } from '../CockpitLevers';
import { RotaryKnob } from './AirbusControls';
import { SvgNd, SvgPfd, SvgUpperEcam, type FlightDynamics } from './AvionicsDisplays';
import { cockpitAudio } from './cockpitAudio';
import type { NDMode, SimState } from './simTypes';

interface Props {
  sim: SimState;
  dyn: FlightDynamics;
  setSim: React.Dispatch<React.SetStateAction<SimState>>;
  hasDcPower: boolean;
  hasAcPower: boolean;
  apuAvail: boolean;
  fltCtlLaw: string;
}

export const MainAndGlareshield: React.FC<Props> = ({
  sim,
  dyn,
  setSim,
  hasDcPower,
  hasAcPower,
  apuAvail,
  fltCtlLaw,
}) => {
  return (
    <div className="w-[1160px] mx-auto space-y-1.5 select-none">
      {/* GLARESHIELD (EFIS CAPT + FCU + EFIS F.O.) */}
      <div className="rounded-t-xl bg-[#273441] border-2 border-[#4d6277] p-2.5 shadow-2xl">
        <div className="grid grid-cols-12 gap-2 items-center">
          {/* Capt Warning + EFIS */}
          <div className="col-span-4 flex items-center gap-2 bg-[#1e2833] p-2 rounded border border-slate-600/60">
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => {
                  cockpitAudio.playKorryClick();
                  setSim((s) => ({ ...s, masterWarn: false }));
                }}
                className={`korry-squash px-1.5 py-1 rounded border text-[7px] font-bold text-center cursor-pointer ${
                  sim.masterWarn
                    ? 'animate-pulse bg-red-600 text-white border-red-300 shadow-[0_0_16px_rgba(239,68,68,0.95)]'
                    : 'bg-rose-950/60 border-rose-500/50 text-rose-300/70'
                }`}
                title="Master Warning (Click to cancel)"
              >
                WARN
              </button>
              <button
                type="button"
                onClick={() => {
                  cockpitAudio.playKorryClick();
                  setSim((s) => ({ ...s, masterCaut: false }));
                }}
                className={`korry-squash px-1.5 py-1 rounded border text-[7px] font-bold text-center cursor-pointer ${
                  sim.masterCaut
                    ? 'animate-pulse bg-amber-500 text-slate-950 border-amber-200 shadow-[0_0_14px_rgba(245,158,11,0.9)]'
                    : 'bg-amber-950/60 border-amber-500/50 text-amber-300/70'
                }`}
                title="Master Caution (Click to cancel)"
              >
                CAUT
              </button>
            </div>

            <div className="flex flex-col items-center gap-1">
              <button
                type="button"
                onClick={() => setSim((s) => ({ ...s, qnhStd: !s.qnhStd }))}
                className="px-2 py-0.5 rounded bg-black border border-slate-600 font-mono text-[10px] font-bold text-amber-400 cursor-pointer"
              >
                {sim.qnhStd ? 'STD' : sim.qnhVal}
              </button>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setSim((s) => ({ ...s, fd: !s.fd }))}
                  className={`px-1.5 py-0.5 rounded text-[8px] font-bold border cursor-pointer ${
                    sim.fd ? 'bg-emerald-500/30 text-emerald-300 border-emerald-400' : 'bg-black text-slate-400 border-slate-700'
                  }`}
                >
                  FD
                </button>
                <button
                  type="button"
                  onClick={() => setSim((s) => ({ ...s, ls: !s.ls }))}
                  className={`px-1.5 py-0.5 rounded text-[8px] font-bold border cursor-pointer ${
                    sim.ls ? 'bg-emerald-500/30 text-emerald-300 border-emerald-400' : 'bg-black text-slate-400 border-slate-700'
                  }`}
                >
                  LS
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <RotaryKnob
                label="MODE"
                options={['LS', 'VOR', 'NAV', 'ARC', 'PLAN']}
                value={sim.ndMode}
                onChange={(v) => setSim((s) => ({ ...s, ndMode: v as NDMode }))}
                size="sm"
              />
              <RotaryKnob
                label="RANGE"
                options={['10', '20', '40', '80', '160', '320']}
                value={String(sim.ndRange)}
                onChange={(v) => setSim((s) => ({ ...s, ndRange: parseInt(v, 10) }))}
                size="sm"
              />
            </div>
          </div>

          {/* CENTER FCU */}
          <div className="col-span-5 bg-[#1b242d] p-2 rounded border border-slate-600/60">
            <div className="grid grid-cols-5 gap-1.5 items-center text-center">
              {/* SPD */}
              <div className="space-y-1">
                <div className="font-mono text-xs font-bold text-amber-400 bg-black py-0.5 rounded border border-slate-700">
                  {hasAcPower ? (sim.spdManaged ? '---●' : sim.spdVal) : ''}
                </div>
                <div className="flex justify-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => setSim((s) => ({ ...s, spdManaged: false, spdVal: s.spdVal - 5 }))}
                    className="w-5 h-5 rounded bg-slate-700 text-[10px] font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => setSim((s) => ({ ...s, spdManaged: !s.spdManaged }))}
                    className="px-1 h-5 rounded-full bg-slate-300 text-slate-900 text-[8px] font-extrabold cursor-pointer"
                    title="Push/Pull SPD"
                  >
                    {sim.spdManaged ? 'PL' : 'PS'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSim((s) => ({ ...s, spdManaged: false, spdVal: s.spdVal + 5 }))}
                    className="w-5 h-5 rounded bg-slate-700 text-[10px] font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* HDG */}
              <div className="space-y-1">
                <div className="font-mono text-xs font-bold text-amber-400 bg-black py-0.5 rounded border border-slate-700">
                  {hasAcPower ? (sim.hdgManaged ? '---●' : String(sim.hdgVal).padStart(3, '0')) : ''}
                </div>
                <div className="flex justify-center gap-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSim((s) => ({ ...s, hdgManaged: false, hdgVal: (s.hdgVal - 5 + 360) % 360 }))
                    }
                    className="w-5 h-5 rounded bg-slate-700 text-[10px] font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => setSim((s) => ({ ...s, hdgManaged: !s.hdgManaged }))}
                    className="px-1 h-5 rounded-full bg-slate-300 text-slate-900 text-[8px] font-extrabold cursor-pointer"
                    title="Push/Pull HDG"
                  >
                    {sim.hdgManaged ? 'PL' : 'PS'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSim((s) => ({ ...s, hdgManaged: false, hdgVal: (s.hdgVal + 5) % 360 }))
                    }
                    className="w-5 h-5 rounded bg-slate-700 text-[10px] font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* AP1 / AP2 / ATHR */}
              <div className="flex flex-col gap-1 items-center">
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setSim((s) => ({ ...s, ap1: hasAcPower && !s.ap1 }))}
                    className={`px-1.5 py-0.5 rounded font-mono text-[8px] font-bold border cursor-pointer ${
                      sim.ap1 && hasAcPower ? 'bg-emerald-500/35 text-emerald-300 border-emerald-400' : 'bg-black text-slate-400 border-slate-700'
                    }`}
                  >
                    AP1
                  </button>
                  <button
                    type="button"
                    onClick={() => setSim((s) => ({ ...s, ap2: hasAcPower && !s.ap2 }))}
                    className={`px-1.5 py-0.5 rounded font-mono text-[8px] font-bold border cursor-pointer ${
                      sim.ap2 && hasAcPower ? 'bg-emerald-500/35 text-emerald-300 border-emerald-400' : 'bg-black text-slate-400 border-slate-700'
                    }`}
                  >
                    AP2
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setSim((s) => ({ ...s, athr: hasAcPower && !s.athr }))}
                  className={`px-2 py-0.5 rounded font-mono text-[8px] font-bold border cursor-pointer ${
                    sim.athr && hasAcPower ? 'bg-emerald-500/35 text-emerald-300 border-emerald-400' : 'bg-black text-slate-400 border-slate-700'
                  }`}
                >
                  A/THR
                </button>
              </div>

              {/* ALT */}
              <div className="space-y-1">
                <div className="font-mono text-xs font-bold text-amber-400 bg-black py-0.5 rounded border border-slate-700">
                  {hasAcPower ? sim.altVal : ''}
                </div>
                <div className="flex justify-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => setSim((s) => ({ ...s, altVal: Math.max(100, s.altVal - 1000) }))}
                    className="w-5 h-5 rounded bg-slate-700 text-[10px] font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => setSim((s) => ({ ...s, altManaged: !s.altManaged }))}
                    className="px-1 h-5 rounded-full bg-slate-300 text-slate-900 text-[8px] font-extrabold cursor-pointer"
                  >
                    {sim.altManaged ? 'PL' : 'PS'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSim((s) => ({ ...s, altVal: Math.min(39000, s.altVal + 1000) }))}
                    className="w-5 h-5 rounded bg-slate-700 text-[10px] font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* V/S */}
              <div className="space-y-1">
                <div className="font-mono text-xs font-bold text-amber-400 bg-black py-0.5 rounded border border-slate-700">
                  {hasAcPower ? (sim.vsManaged ? '----' : sim.vsVal) : ''}
                </div>
                <div className="flex justify-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => setSim((s) => ({ ...s, vsManaged: false, vsVal: s.vsVal - 200 }))}
                    className="w-5 h-5 rounded bg-slate-700 text-[10px] font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => setSim((s) => ({ ...s, vsManaged: true, vsVal: 0 }))}
                    className="px-1 h-5 rounded-full bg-slate-300 text-slate-900 text-[8px] font-extrabold cursor-pointer"
                  >
                    LVL
                  </button>
                  <button
                    type="button"
                    onClick={() => setSim((s) => ({ ...s, vsManaged: false, vsVal: s.vsVal + 200 }))}
                    className="w-5 h-5 rounded bg-slate-700 text-[10px] font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* F.O. EFIS */}
          <div className="col-span-3 flex items-center justify-between bg-[#1e2833] p-2 rounded border border-slate-600/60">
            <div className="flex gap-1">
              {(
                [
                  ['cstr', 'CSTR'],
                  ['wpt', 'WPT'],
                  ['arpt', 'ARPT'],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSim((s) => ({ ...s, [k]: !s[k] }))}
                  className={`px-1.5 py-1 rounded text-[8px] font-bold border cursor-pointer ${
                    sim[k] ? 'bg-emerald-500/30 text-emerald-300 border-emerald-400' : 'bg-black text-slate-400 border-slate-700'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => {
                  cockpitAudio.playKorryClick();
                  setSim((s) => ({ ...s, masterWarn: false }));
                }}
                className={`korry-squash px-1.5 py-1 rounded border text-[7px] font-bold text-center cursor-pointer ${
                  sim.masterWarn
                    ? 'animate-pulse bg-red-600 text-white border-red-300 shadow-[0_0_16px_rgba(239,68,68,0.95)]'
                    : 'bg-rose-950/60 border-rose-500/50 text-rose-300/70'
                }`}
                title="Master Warning (Click to cancel)"
              >
                WARN
              </button>
              <button
                type="button"
                onClick={() => {
                  cockpitAudio.playKorryClick();
                  setSim((s) => ({ ...s, masterCaut: false }));
                }}
                className={`korry-squash px-1.5 py-1 rounded border text-[7px] font-bold text-center cursor-pointer ${
                  sim.masterCaut
                    ? 'animate-pulse bg-amber-500 text-slate-950 border-amber-200 shadow-[0_0_14px_rgba(245,158,11,0.9)]'
                    : 'bg-amber-950/60 border-amber-500/50 text-amber-300/70'
                }`}
                title="Master Caution (Click to cancel)"
              >
                CAUT
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN INSTRUMENT PANEL (CAPT PFD | CAPT ND | ISIS | UPPER/LOWER ECAM | GEAR | F.O. ND | F.O. PFD) */}
      <div className="rounded-b-xl bg-[#435669] border-2 border-[#5c738a] p-3 shadow-2xl">
        <div className="grid grid-cols-12 gap-2.5 items-start">
          <div className="col-span-2">
            <SvgPfd sim={sim} dyn={dyn} hasAcPower={hasAcPower} fltCtlLaw={fltCtlLaw} />
          </div>
          <div className="col-span-2">
            <SvgNd sim={sim} dyn={dyn} hasAcPower={hasAcPower} />
          </div>

          {/* ISIS + Clock */}
          <div className="col-span-1 space-y-2">
            <div className="h-28 rounded-lg bg-black border-2 border-[#1f2933] p-1 flex flex-col justify-between font-mono text-[8px] text-center">
              <span className="text-slate-400">ISIS</span>
              {hasDcPower ? (
                <div className="flex-1 my-1 rounded overflow-hidden flex flex-col border border-slate-700">
                  <div className="flex-1 bg-[#0b68b8]" />
                  <div className="h-px bg-white" />
                  <div className="flex-1 bg-[#73471e]" />
                </div>
              ) : null}
              <span className="text-amber-300">{sim.qnhStd ? 'STD' : sim.qnhVal}</span>
            </div>
            <div className="h-20 rounded-lg bg-black border-2 border-[#1f2933] p-1 flex flex-col items-center justify-center font-mono text-[9px] text-amber-300">
              <span className="text-[7px] text-slate-400">CHRONO</span>
              <span>13:15</span>
            </div>
          </div>

          {/* UPPER ECAM (E/WD) */}
          <div className="col-span-2">
            <SvgUpperEcam sim={sim} dyn={dyn} hasDcPower={hasDcPower} apuAvail={apuAvail} />
          </div>

          {/* GEAR & AUTOBRAKE */}
          <div className="col-span-1 space-y-2 flex flex-col items-center">
            <div className="w-full p-1.5 rounded bg-[#324252] border border-slate-500/50 text-center space-y-1">
              <div className="text-[8px] font-bold text-slate-200">AUTOBRK</div>
              <div className="grid grid-cols-3 gap-0.5">
                {(['LO', 'MED', 'MAX'] as const).map((ab) => (
                  <button
                    key={ab}
                    type="button"
                    onClick={() =>
                      setSim((s) => ({ ...s, autobrake: s.autobrake === ab ? 'OFF' : ab }))
                    }
                    className={`py-1 rounded font-mono text-[7px] font-bold border cursor-pointer ${
                      sim.autobrake === ab
                        ? 'bg-sky-500/30 text-sky-200 border-sky-400'
                        : 'bg-black text-slate-400 border-slate-700'
                    }`}
                  >
                    {ab}
                  </button>
                ))}
              </div>
            </div>
            <GearLever
              gearDown={sim.gearDown}
              onToggle={() => setSim((s) => ({ ...s, gearDown: !s.gearDown }))}
            />
          </div>

          <div className="col-span-2">
            <SvgNd sim={sim} dyn={dyn} hasAcPower={hasAcPower} />
          </div>
          <div className="col-span-2">
            <SvgPfd sim={sim} dyn={dyn} hasAcPower={hasAcPower} fltCtlLaw={fltCtlLaw} />
          </div>
        </div>
      </div>
    </div>
  );
};
