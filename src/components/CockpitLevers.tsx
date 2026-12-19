import React, { useRef, useState } from 'react';
import { cockpitAudio } from './sim/cockpitAudio';

export type ThrustDetent = 'REV' | 'IDLE' | 'CL' | 'FLX' | 'TOGA';
export type FlapPos = '0' | '1' | '2' | '3' | 'FULL';
export type SpeedbrakePos = 'RET' | '1/4' | '1/2' | 'FULL';

const THRUST_DETENTS: ThrustDetent[] = ['TOGA', 'FLX', 'CL', 'IDLE', 'REV'];
const FLAP_DETENTS: FlapPos[] = ['0', '1', '2', '3', 'FULL'];
const SPDBRK_DETENTS: SpeedbrakePos[] = ['RET', '1/4', '1/2', 'FULL'];

function pickNearest<T>(items: T[], ratio: number): T {
  const clamped = Math.max(0, Math.min(1, ratio));
  const idx = Math.round(clamped * (items.length - 1));
  return items[idx];
}

// Single draggable vertical lever track
function useVerticalDrag<T>(items: T[], current: T, onSelect: (val: T) => void) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const updateFromClientY = (clientY: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = (clientY - rect.top) / rect.height;
    const next = pickNearest(items, ratio);
    if (next !== current) {
      cockpitAudio.playLeverClunk();
    }
    onSelect(next);
  };

  const handlers = {
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      setDragging(true);
      updateFromClientY(e.clientY);
    },
    onPointerMove: (e: React.PointerEvent) => {
      if (!dragging) return;
      updateFromClientY(e.clientY);
    },
    onPointerUp: () => setDragging(false),
    onPointerCancel: () => setDragging(false),
  };

  return { trackRef, dragging, handlers };
}

export const ThrustQuadrant: React.FC<{
  thrust1: ThrustDetent;
  thrust2: ThrustDetent;
  pitchTrim: number;
  onChangeThrust1: (d: ThrustDetent) => void;
  onChangeThrust2: (d: ThrustDetent) => void;
  onChangePitchTrim: (val: number) => void;
  onDisconnectAthr: () => void;
}> = ({
  thrust1,
  thrust2,
  pitchTrim,
  onChangeThrust1,
  onChangeThrust2,
  onChangePitchTrim,
  onDisconnectAthr,
}) => {
  const [syncLevers, setSyncLevers] = useState(true);

  const set1 = (d: ThrustDetent) => {
    onChangeThrust1(d);
    if (syncLevers) onChangeThrust2(d);
  };
  const set2 = (d: ThrustDetent) => {
    onChangeThrust2(d);
    if (syncLevers) onChangeThrust1(d);
  };

  const drag1 = useVerticalDrag(THRUST_DETENTS, thrust1, set1);
  const drag2 = useVerticalDrag(THRUST_DETENTS, thrust2, set2);

  // Pitch trim wheel drag
  const trimStartRef = useRef<{ y: number; startTrim: number } | null>(null);
  const [wheelOffset, setWheelOffset] = useState(0);

  const idx1 = THRUST_DETENTS.indexOf(thrust1);
  const idx2 = THRUST_DETENTS.indexOf(thrust2);
  const pct1 = (idx1 / (THRUST_DETENTS.length - 1)) * 100;
  const pct2 = (idx2 / (THRUST_DETENTS.length - 1)) * 100;

  return (
    <div className="p-3 rounded-xl bg-[#1b232d] border border-slate-600/70 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
          Thrust Quadrant &amp; Trim Wheel
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSyncLevers((v) => !v)}
            className={`px-2 py-0.5 rounded text-[9px] font-bold border active:scale-95 ${
              syncLevers
                ? 'bg-sky-500/20 text-sky-300 border-sky-400/60'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            {syncLevers ? 'SYNC 1+2' : 'INDEP'}
          </button>
          <button
            type="button"
            onClick={onDisconnectAthr}
            className="px-2 py-0.5 rounded bg-rose-600/30 text-rose-300 border border-rose-500/50 text-[9px] font-bold active:scale-95"
            title="A/THR Instinctive Disconnect"
          >
            A/THR DISC
          </button>
        </div>
      </div>

      {/* Quadrant Housing */}
      <div className="flex items-stretch justify-between gap-3 p-3 rounded-xl bg-gradient-to-b from-[#25303c] to-[#171e26] border border-slate-600/60 shadow-inner">
        {/* Left Pitch Trim Wheel */}
        <div className="flex flex-col items-center justify-between w-14">
          <span className="text-[8px] font-mono font-bold text-slate-400">NOSE DN</span>
          <div
            data-lever-drag
            style={{ touchAction: 'none' }}
            onPointerDown={(e) => {
              e.preventDefault();
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              trimStartRef.current = { y: e.clientY, startTrim: pitchTrim };
            }}
            onPointerMove={(e) => {
              if (!trimStartRef.current) return;
              const dy = e.clientY - trimStartRef.current.y;
              setWheelOffset(dy);
              // Dragging down = Nose Up (+), dragging up = Nose Down (-)
              const next = Math.max(
                -4.0,
                Math.min(13.5, Number((trimStartRef.current.startTrim + dy * 0.06).toFixed(1)))
              );
              onChangePitchTrim(next);
            }}
            onPointerUp={() => {
              trimStartRef.current = null;
            }}
            onPointerCancel={() => {
              trimStartRef.current = null;
            }}
            className="relative w-10 h-36 rounded-lg bg-[#0d1117] border-2 border-slate-600 overflow-hidden cursor-ns-resize select-none shadow-inner"
            title="Drag wheel up/down to trim"
          >
            {/* Animated knurled wheel stripes */}
            <div
              style={{
                backgroundImage:
                  'repeating-linear-gradient(to bottom, #1e293b 0px, #1e293b 8px, #e2e8f0 8px, #e2e8f0 11px)',
                transform: `translateY(${((wheelOffset % 19) + 19) % 19 - 19}px)`,
              }}
              className="absolute inset-x-0 -top-6 -bottom-6 opacity-80"
            />
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-5 bg-black/80 border-y border-amber-400/60 flex items-center justify-center font-mono text-[9px] font-bold text-amber-300">
              {pitchTrim >= 0 ? `UP ${pitchTrim.toFixed(1)}` : `DN ${Math.abs(pitchTrim).toFixed(1)}`}
            </div>
          </div>
          <span className="text-[8px] font-mono font-bold text-slate-400">NOSE UP</span>
        </div>

        {/* Detent Scale Labels */}
        <div className="flex flex-col justify-between py-2 text-[9px] font-mono font-bold text-slate-300 select-none">
          <span className="text-amber-400">TO/GA</span>
          <span className="text-sky-300">FLX/MCT</span>
          <span className="text-emerald-400">CL</span>
          <span className="text-slate-300">IDLE</span>
          <span className="text-rose-400">REV</span>
        </div>

        {/* Lever 1 & Lever 2 Tracks */}
        <div className="flex-1 flex items-center justify-around gap-3">
          {[
            { label: '1', drag: drag1, pct: pct1, val: thrust1 },
            { label: '2', drag: drag2, pct: pct2, val: thrust2 },
          ].map((lv) => (
            <div
              key={lv.label}
              className="flex flex-col items-center gap-1"
            >
              <div
                ref={lv.drag.trackRef}
                data-lever-drag
                {...lv.drag.handlers}
                style={{ touchAction: 'none' }}
                className="relative w-12 h-40 rounded-lg bg-[#090d12] border border-slate-700 cursor-ns-resize select-none flex justify-center py-3"
              >
                {/* Vertical Slot */}
                <div className="w-2 h-full rounded-full bg-black border border-slate-800 relative">
                  {/* Detent tick marks */}
                  {THRUST_DETENTS.map((det, i) => (
                    <div
                      key={det}
                      style={{ top: `${(i / (THRUST_DETENTS.length - 1)) * 100}%` }}
                      className="absolute -left-2.5 w-7 h-0.5 bg-slate-600/70 -translate-y-1/2"
                    />
                  ))}
                </div>

                {/* Realistic Airbus Thrust Lever Handle (Drag Lift!) */}
                <div
                  style={{ top: `calc(12px + ${(lv.pct / 100)} * (100% - 24px))` }}
                  className={`absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-9 rounded-md bg-gradient-to-b from-slate-600 via-slate-700 to-slate-800 border-2 border-slate-400/80 flex items-center justify-center pointer-events-none transition-all duration-75 ${
                    lv.drag.dragging
                      ? 'scale-110 shadow-[0_14px_24px_rgba(0,0,0,0.95)] border-sky-300'
                      : 'shadow-[0_6px_14px_rgba(0,0,0,0.85)]'
                  }`}
                >
                  <span className="font-mono text-xs font-extrabold text-white drop-shadow">
                    {lv.label}
                  </span>
                  {/* Red A/THR Disc cap on side */}
                  <span
                    className={`absolute ${
                      lv.label === '1' ? '-left-1.5' : '-right-1.5'
                    } w-2 h-4 rounded-sm bg-rose-500 border border-rose-300/60`}
                  />
                </div>
              </div>
              <span className="text-[9px] font-mono font-bold text-sky-300">{lv.val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const FlapsAndSpeedbrakeLevers: React.FC<{
  flaps: FlapPos;
  speedbrake: SpeedbrakePos;
  onChangeFlaps: (f: FlapPos) => void;
  onChangeSpeedbrake: (sb: SpeedbrakePos) => void;
}> = ({ flaps, speedbrake, onChangeFlaps, onChangeSpeedbrake }) => {
  const dragSb = useVerticalDrag(SPDBRK_DETENTS, speedbrake, onChangeSpeedbrake);
  const dragFlaps = useVerticalDrag(FLAP_DETENTS, flaps, onChangeFlaps);

  const sbPct = (SPDBRK_DETENTS.indexOf(speedbrake) / (SPDBRK_DETENTS.length - 1)) * 100;
  const flpPct = (FLAP_DETENTS.indexOf(flaps) / (FLAP_DETENTS.length - 1)) * 100;

  return (
    <div className="p-3 rounded-xl bg-[#1b232d] border border-slate-600/70">
      <div className="grid grid-cols-2 gap-3">
        {/* Speedbrake Lever */}
        <div className="flex flex-col items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase text-slate-300">SPD BRK</span>
          <div className="flex items-center gap-2">
            <div className="flex flex-col justify-between h-32 py-2 text-[9px] font-mono text-slate-400">
              {SPDBRK_DETENTS.map((d) => (
                <span key={d} className={speedbrake === d ? 'text-amber-300 font-bold' : ''}>
                  {d}
                </span>
              ))}
            </div>
            <div
              ref={dragSb.trackRef}
              data-lever-drag
              {...dragSb.handlers}
              style={{ touchAction: 'none' }}
              className="relative w-10 h-32 rounded-lg bg-[#090d12] border border-slate-700 cursor-ns-resize select-none flex justify-center py-3"
            >
              <div className="w-1.5 h-full rounded-full bg-black border border-slate-800" />
              <div
                style={{ top: `calc(12px + ${(sbPct / 100)} * (100% - 24px))` }}
                className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-6 rounded-full bg-gradient-to-b from-slate-200 to-slate-400 border-2 border-slate-600 shadow-lg pointer-events-none transition-[top] duration-75"
              />
            </div>
          </div>
        </div>

        {/* Flaps Lever */}
        <div className="flex flex-col items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase text-slate-300">FLAPS</span>
          <div className="flex items-center gap-2">
            <div
              ref={dragFlaps.trackRef}
              data-lever-drag
              {...dragFlaps.handlers}
              style={{ touchAction: 'none' }}
              className="relative w-10 h-32 rounded-lg bg-[#090d12] border border-slate-700 cursor-ns-resize select-none flex justify-center py-3"
            >
              <div className="w-1.5 h-full rounded-full bg-black border border-slate-800" />
              <div
                style={{ top: `calc(12px + ${(flpPct / 100)} * (100% - 24px))` }}
                className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-6 rounded bg-gradient-to-b from-slate-200 to-slate-400 border-2 border-slate-600 shadow-lg flex items-center justify-center pointer-events-none transition-[top] duration-75"
              >
                <span className="font-mono text-[9px] font-extrabold text-slate-900">{flaps}</span>
              </div>
            </div>
            <div className="flex flex-col justify-between h-32 py-2 text-[9px] font-mono text-slate-400">
              {FLAP_DETENTS.map((d) => (
                <span key={d} className={flaps === d ? 'text-sky-300 font-bold' : ''}>
                  {d}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const GearLever: React.FC<{
  gearDown: boolean;
  onToggle: () => void;
}> = ({ gearDown, onToggle }) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg bg-[#141b23] border border-slate-600/70 active:scale-95 cursor-pointer"
      title="Tap to toggle Landing Gear Lever UP / DOWN"
    >
      <div className="relative w-5 h-10 rounded bg-black border border-slate-700 flex justify-center">
        <div
          className={`absolute left-1/2 -translate-x-1/2 w-6 h-4 rounded-full bg-white border-2 border-slate-500 shadow transition-all duration-150 ${
            gearDown ? 'bottom-0.5' : 'top-0.5'
          }`}
        />
      </div>
      <div className="text-left font-mono">
        <div className="text-[9px] text-slate-400">LDG GEAR</div>
        <div className={`text-[11px] font-bold ${gearDown ? 'text-emerald-400' : 'text-slate-300'}`}>
          {gearDown ? 'DOWN ▼▼▼' : 'UP'}
        </div>
      </div>
    </button>
  );
};
