import React from 'react';
import { Power } from 'lucide-react';
import { FlapsAndSpeedbrakeLevers, ThrustQuadrant } from '../CockpitLevers';
import { McduSimulator } from '../McduSimulator';
import { PanelBox, RotaryKnob } from './AirbusControls';
import { SvgLowerEcam } from './AvionicsDisplays';
import type { EcamPage, EngMode, SimState } from './simTypes';

interface Props {
  sim: SimState;
  setSim: React.Dispatch<React.SetStateAction<SimState>>;
  hasPower: boolean;
  fltCtlLaw: string;
  apuAvail: boolean;
  eng1Running: boolean;
  eng2Running: boolean;
}

const SidestickModule: React.FC<{ side: 'CAPT' | 'F.O.' }> = ({ side }) => {
  const [tilt, setTilt] = React.useState({ x: 0, y: 0 });
  const [priority, setPriority] = React.useState(false);

  return (
    <div className="w-36 rounded-lg bg-[#273441] border-2 border-[#4d6277] p-2.5 flex flex-col items-center gap-2 shadow-2xl select-none">
      <span className="text-[9px] font-bold uppercase text-slate-300">{side} SIDESTICK</span>
      <div
        data-lever-drag
        style={{ touchAction: 'none' }}
        onPointerDown={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 0 && e.pointerType === 'mouse') return;
          const r = e.currentTarget.getBoundingClientRect();
          const dx = Math.max(-18, Math.min(18, ((e.clientX - r.left) / r.width - 0.5) * 36));
          const dy = Math.max(-18, Math.min(18, ((e.clientY - r.top) / r.height - 0.5) * 36));
          setTilt({ x: dx, y: dy });
        }}
        onPointerUp={() => setTilt({ x: 0, y: 0 })}
        onPointerCancel={() => setTilt({ x: 0, y: 0 })}
        className="w-24 h-24 rounded-xl bg-[#141b22] border border-slate-600 flex items-center justify-center relative cursor-move"
        title="Drag sidestick"
      >
        {/* Rubber gaiter rings */}
        <div className="w-16 h-16 rounded-full border-4 border-slate-700/80 flex items-center justify-center">
          <div
            style={{ transform: `translate(${tilt.x}px, ${tilt.y}px)` }}
            className="w-10 h-10 rounded-full bg-gradient-to-b from-slate-700 to-slate-950 border-2 border-slate-500 shadow-xl flex items-center justify-center transition-transform duration-75"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPriority((p) => !p);
              }}
              className={`w-3.5 h-3.5 rounded-full ${
                priority ? 'bg-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.9)]' : 'bg-rose-600'
              } border border-rose-300 cursor-pointer`}
              title="AP Instinctive Disconnect / Priority"
            />
          </div>
        </div>
      </div>

      {/* Nosewheel Steering Tiller */}
      <div className="w-full p-1.5 rounded bg-[#1b242d] border border-slate-600/60 flex items-center justify-between">
        <span className="text-[8px] font-bold text-slate-300">TILLER</span>
        <div className="w-7 h-7 rounded-full bg-slate-900 border-2 border-slate-500 flex items-center justify-center">
          <div className="w-4 h-1.5 rounded bg-slate-300" />
        </div>
      </div>
    </div>
  );
};

export const PedestalAndSidesticks: React.FC<Props> = ({
  sim,
  setSim,
  hasPower,
  fltCtlLaw,
  apuAvail,
  eng1Running,
  eng2Running,
}) => {
  return (
    <div className="w-[1160px] mx-auto flex items-start justify-center gap-6 select-none">
      {/* LEFT SIDESTICK */}
      <div className="pt-12">
        <SidestickModule side="CAPT" />
      </div>

      {/* CENTER PEDESTAL */}
      <div className="w-[740px] rounded-lg bg-[#2f4050] border-2 border-[#4d6277] p-2.5 shadow-2xl space-y-2">
        {/* TOP ROW: CAPT MCDU | ECAM CTL + LOWER ECAM | F.O. MCDU */}
        <div className="grid grid-cols-12 gap-2 items-start">
          <div className="col-span-4">
            <McduSimulator
              powered={hasPower}
              data={sim.mcdu}
              onChange={(mcdu) => setSim((s) => ({ ...s, mcdu }))}
            />
          </div>

          {/* Center: Lower ECAM SD + ECAM Control Panel */}
          <div className="col-span-4 space-y-2">
            <SvgLowerEcam
              sim={sim}
              hasDcPower={hasPower}
              apuAvail={apuAvail}
              eng1Running={eng1Running}
              eng2Running={eng2Running}
              fltCtlLaw={fltCtlLaw}
            />

            <PanelBox title="SWITCHING">
              <div className="grid grid-cols-4 gap-1 py-0.5">
                <RotaryKnob
                  label="ATT HDG"
                  options={['CAPT', 'NORM', 'F/O']}
                  value={sim.swAttHdg}
                  onChange={(v) => setSim((s) => ({ ...s, swAttHdg: v as SimState['swAttHdg'] }))}
                  size="sm"
                />
                <RotaryKnob
                  label="AIR DATA"
                  options={['CAPT', 'NORM', 'F/O']}
                  value={sim.swAirData}
                  onChange={(v) => setSim((s) => ({ ...s, swAirData: v as SimState['swAirData'] }))}
                  size="sm"
                />
                <RotaryKnob
                  label="EIS DMC"
                  options={['CAPT', 'NORM', 'F/O']}
                  value={sim.swEisDmc}
                  onChange={(v) => setSim((s) => ({ ...s, swEisDmc: v as SimState['swEisDmc'] }))}
                  size="sm"
                />
                <RotaryKnob
                  label="ECAM/ND"
                  options={['CAPT', 'NORM', 'F/O']}
                  value={sim.swEcamNd}
                  onChange={(v) => setSim((s) => ({ ...s, swEcamNd: v as SimState['swEcamNd'] }))}
                  size="sm"
                />
              </div>
            </PanelBox>

            <PanelBox title="ECAM CONTROL">
              <div className="grid grid-cols-4 gap-1">
                {(['ENG', 'BLEED', 'PRESS', 'ELEC', 'HYD', 'FUEL', 'APU', 'COND', 'DOOR', 'WHEEL', 'F/CTL', 'STS'] as EcamPage[]).map((pg) => (
                  <button
                    key={pg}
                    type="button"
                    onClick={() => setSim((s) => ({ ...s, ecamPage: pg }))}
                    className={`korry-squash py-1 rounded font-mono text-[8px] font-bold border cursor-pointer ${
                      sim.ecamPage === pg
                        ? 'bg-emerald-500/30 text-emerald-300 border-emerald-400'
                        : 'bg-black text-slate-300 border-slate-700'
                    }`}
                  >
                    {pg}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1 mt-1">
                <button
                  type="button"
                  onClick={() =>
                    setSim((s) => {
                      if (!s.ecamCleared && s.activeFailures.length > 0) {
                        return { ...s, ecamCleared: true, ecamPage: 'STS' };
                      }
                      if (s.ecamPage === 'STS') {
                        return { ...s, ecamPage: 'ENG' };
                      }
                      return s;
                    })
                  }
                  className="korry-squash py-1 rounded font-mono text-[8px] font-bold bg-[#141920] text-sky-300 border border-sky-500/50 cursor-pointer"
                >
                  CLR
                </button>
                <button
                  type="button"
                  onClick={() => setSim((s) => ({ ...s, ecamCleared: false }))}
                  className="korry-squash py-1 rounded font-mono text-[8px] font-bold bg-[#141920] text-amber-300 border border-amber-500/50 cursor-pointer"
                >
                  RCL
                </button>
              </div>
            </PanelBox>
          </div>

          {/* F.O. MCDU Mirror */}
          <div className="col-span-4">
            <McduSimulator
              powered={hasPower}
              data={sim.mcdu}
              onChange={(mcdu) => setSim((s) => ({ ...s, mcdu }))}
            />
          </div>
        </div>

        {/* MIDDLE ROW: RMP CAPT | THRUST QUADRANT & ENGINE | RMP F.O. & ATC/TCAS */}
        <div className="grid grid-cols-12 gap-2 items-start">
          {/* Left: Full RMP 1 & Audio Control Panel */}
          <div className="col-span-3 space-y-2">
            <PanelBox title="RMP 1">
              <div className="space-y-1.5 font-mono text-[9px]">
                <div className="flex justify-between items-center gap-1">
                  <span className="px-1.5 py-0.5 rounded bg-black text-amber-400 border border-slate-700">
                    {sim.vhf1Active}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSim((s) => ({ ...s, vhf1Active: s.vhf1Stby, vhf1Stby: s.vhf1Active }))
                    }
                    className="px-1.5 py-0.5 rounded bg-slate-700 text-white text-[9px] cursor-pointer"
                  >
                    ⇄
                  </button>
                  <span className="px-1.5 py-0.5 rounded bg-black text-amber-300/75 border border-slate-700">
                    {sim.vhf1Stby}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-0.5 text-[7px]">
                  {['VHF1', 'VHF2', 'VHF3', 'HF1', 'HF2', 'AM', 'VOR', 'ILS'].map((b, i) => (
                    <span
                      key={b}
                      className={`py-0.5 text-center rounded border ${
                        i === 0
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400'
                          : 'bg-[#141920] text-slate-300 border-slate-700'
                      }`}
                    >
                      {b}
                    </span>
                  ))}
                </div>
              </div>
            </PanelBox>
            <PanelBox title="ACP 1">
              <div className="grid grid-cols-4 gap-1 text-[6.5px] font-mono text-center">
                {['VHF1', 'VHF2', 'INT', 'CAB'].map((ch, i) => (
                  <div key={ch} className="flex flex-col items-center gap-0.5">
                    <span
                      className={`w-full py-0.5 rounded border ${
                        i === 0 ? 'bg-emerald-500/25 text-emerald-300 border-emerald-400' : 'bg-black text-slate-400 border-slate-700'
                      }`}
                    >
                      {ch}
                    </span>
                    <span className="w-3.5 h-3.5 rounded-full bg-slate-400 border border-slate-700" />
                  </div>
                ))}
              </div>
            </PanelBox>
          </div>

          {/* Center: Thrust Quadrant + Engine Start */}
          <div className="col-span-6 space-y-2">
            <ThrustQuadrant
              thrust1={sim.thrust1}
              thrust2={sim.thrust2}
              pitchTrim={sim.pitchTrim}
              onChangeThrust1={(d) => setSim((s) => ({ ...s, thrust1: d }))}
              onChangeThrust2={(d) => setSim((s) => ({ ...s, thrust2: d }))}
              onChangePitchTrim={(val) => setSim((s) => ({ ...s, pitchTrim: val }))}
              onDisconnectAthr={() => setSim((s) => ({ ...s, athr: false }))}
            />

            <PanelBox title="ENGINE">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSim((s) => ({ ...s, eng1Master: !s.eng1Master }))}
                  className={`flex-1 py-1.5 rounded font-mono text-[10px] font-bold border-2 flex items-center justify-center gap-1 cursor-pointer ${
                    sim.eng1Master
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400'
                      : 'bg-black text-slate-300 border-slate-700'
                  }`}
                >
                  <Power className="w-3 h-3" /> ENG 1 {sim.eng1Master ? 'ON' : 'OFF'}
                </button>
                <RotaryKnob
                  label="MODE"
                  options={['CRANK', 'NORM', 'IGN/START']}
                  value={sim.engMode}
                  onChange={(v) => setSim((s) => ({ ...s, engMode: v as EngMode }))}
                  size="sm"
                />
                <button
                  type="button"
                  onClick={() => setSim((s) => ({ ...s, eng2Master: !s.eng2Master }))}
                  className={`flex-1 py-1.5 rounded font-mono text-[10px] font-bold border-2 flex items-center justify-center gap-1 cursor-pointer ${
                    sim.eng2Master
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400'
                      : 'bg-black text-slate-300 border-slate-700'
                  }`}
                >
                  <Power className="w-3 h-3" /> ENG 2 {sim.eng2Master ? 'ON' : 'OFF'}
                </button>
              </div>
            </PanelBox>
          </div>

          {/* Right: ATC / TCAS Keypad & WX RADAR */}
          <div className="col-span-3 space-y-2">
            <PanelBox title="ATC / TCAS">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-1 rounded bg-black font-mono text-xs font-bold text-amber-400 border border-slate-700">
                    {sim.squawk || '----'}
                  </span>
                  <RotaryKnob
                    label="TCAS"
                    options={['STBY', 'TA', 'TA/RA']}
                    value={sim.tcasMode}
                    onChange={(v) => setSim((s) => ({ ...s, tcasMode: v as SimState['tcasMode'] }))}
                    size="sm"
                  />
                </div>
                <div className="grid grid-cols-5 gap-0.5 font-mono text-[8px]">
                  {['1', '2', '3', '4', '5', '6', '7', '0', 'CLR', 'IDNT'].map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() =>
                        setSim((s) => {
                          if (k === 'CLR') return { ...s, squawk: '' };
                          if (k === 'IDNT') return s;
                          return {
                            ...s,
                            squawk: s.squawk.length >= 4 ? k : s.squawk + k,
                          };
                        })
                      }
                      className="py-1 rounded bg-[#141920] border border-slate-600 text-slate-200 hover:border-sky-400 active:scale-95 cursor-pointer"
                    >
                      {k}
                    </button>
                  ))}
                </div>
              </div>
            </PanelBox>

            <PanelBox title="WX RADAR">
              <div className="flex items-center justify-around py-0.5">
                <RotaryKnob
                  label="SYS"
                  options={['1', 'OFF', '2']}
                  value={sim.wxRadarSys}
                  onChange={(v) => setSim((s) => ({ ...s, wxRadarSys: v as SimState['wxRadarSys'] }))}
                  size="sm"
                />
                <RotaryKnob
                  label="TILT"
                  options={['-5', '0', '+5', '+10']}
                  value={sim.wxRadarTilt >= 0 ? `+${sim.wxRadarTilt}` : `${sim.wxRadarTilt}`}
                  onChange={(v) => setSim((s) => ({ ...s, wxRadarTilt: parseInt(v, 10) }))}
                  size="sm"
                />
              </div>
            </PanelBox>
          </div>
        </div>

        {/* BOTTOM ROW: SPEEDBRAKE | RUDDER TRIM + PARKING BRAKE | FLAPS */}
        <div className="grid grid-cols-12 gap-2 items-center">
          <div className="col-span-4" />
          <div className="col-span-4 space-y-2">
            <FlapsAndSpeedbrakeLevers
              flaps={sim.flaps}
              speedbrake={sim.speedbrake}
              onChangeFlaps={(f) => setSim((s) => ({ ...s, flaps: f }))}
              onChangeSpeedbrake={(sb) => setSim((s) => ({ ...s, speedbrake: sb }))}
            />
            <PanelBox title="RUDDER TRIM & PARK BRK">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => setSim((s) => ({ ...s, rudderTrim: Number((s.rudderTrim - 0.5).toFixed(1)) }))}
                    className="px-2 py-1 rounded bg-slate-800 border border-slate-600 cursor-pointer"
                  >
                    L
                  </button>
                  <button
                    type="button"
                    onClick={() => setSim((s) => ({ ...s, rudderTrim: 0 }))}
                    className="px-2 py-1 rounded bg-black text-amber-300 border border-slate-700 cursor-pointer"
                  >
                    {sim.rudderTrim.toFixed(1)}°
                  </button>
                  <button
                    type="button"
                    onClick={() => setSim((s) => ({ ...s, rudderTrim: Number((s.rudderTrim + 0.5).toFixed(1)) }))}
                    className="px-2 py-1 rounded bg-slate-800 border border-slate-600 cursor-pointer"
                  >
                    R
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setSim((s) => ({ ...s, parkBrake: !s.parkBrake }))}
                  className={`px-2.5 py-1.5 rounded font-mono text-[10px] font-bold border cursor-pointer ${
                    sim.parkBrake
                      ? 'bg-amber-500/30 text-amber-300 border-amber-400'
                      : 'bg-black text-slate-300 border-slate-700'
                  }`}
                >
                  BRK: {sim.parkBrake ? 'ON' : 'OFF'}
                </button>
              </div>
            </PanelBox>
          </div>
          <div className="col-span-4" />
        </div>
      </div>

      {/* RIGHT SIDESTICK */}
      <div className="pt-12">
        <SidestickModule side="F.O." />
      </div>
    </div>
  );
};
