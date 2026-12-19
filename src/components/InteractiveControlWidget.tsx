import React, { useMemo, useState } from 'react';
import { Minus, Plus, RotateCw, ShieldAlert } from 'lucide-react';
import type { ControlItem } from '../types/flightDeck';

interface InteractiveControlWidgetProps {
  control: ControlItem;
  onInteract?: () => void;
}

type ControlKind = 'fcu-knob' | 'guarded-pb' | 'pushbutton' | 'lever' | 'rotary';

function detectControlKind(title: string, text: string): ControlKind {
  const t = title.toLowerCase();
  const body = text.toLowerCase();

  if (
    t.includes('knob') &&
    (t.includes('spd') || t.includes('hdg') || t.includes('altitude') || t.includes('v/s'))
  ) {
    return 'fcu-knob';
  }
  if (t.includes('guard') || body.includes('guarded') || t.includes('fire') || t.includes('evac')) {
    return 'guarded-pb';
  }
  if (
    t.includes('lever') ||
    t.includes('flaps') ||
    t.includes('speedbrake') ||
    t.includes('speed brake') ||
    t.includes('gear') ||
    t.includes('parking brake') ||
    t.includes('thrust')
  ) {
    return 'lever';
  }
  if (t.includes('knob') || t.includes('selector') || t.includes('switch')) {
    return 'rotary';
  }
  return 'pushbutton';
}

function getLeverPositions(title: string): string[] {
  const t = title.toLowerCase();
  if (t.includes('flap')) return ['0', '1', '2', '3', 'FULL'];
  if (t.includes('thrust')) return ['REV', 'IDLE', 'CL', 'FLX/MCT', 'TOGA'];
  if (t.includes('speed')) return ['RET', '1/4', '1/2', 'FULL'];
  if (t.includes('gear')) return ['UP', 'DOWN'];
  if (t.includes('brake')) return ['OFF', 'ON'];
  return ['OFF', 'AUTO', 'ON'];
}

function getRotaryPositions(title: string, text: string): string[] {
  const t = title.toLowerCase();
  const body = text.toLowerCase();
  if (t.includes('adirs') || body.includes('nav') && body.includes('att')) {
    return ['OFF', 'NAV', 'ATT'];
  }
  if (t.includes('mode') || t.includes('nd')) {
    return ['LS', 'VOR', 'NAV', 'ARC', 'PLAN'];
  }
  if (t.includes('range')) {
    return ['10', '20', '40', '80', '160', '320'];
  }
  if (t.includes('wiper')) return ['OFF', 'SLOW', 'FAST'];
  if (t.includes('pack') || t.includes('flow')) return ['LO', 'NORM', 'HI'];
  if (body.includes('auto') && body.includes('off')) return ['OFF', 'AUTO', 'ON'];
  return ['MIN', '50%', 'MAX'];
}

function getFcuDefaults(title: string): { value: number; step: number; unit: string; min: number; max: number } {
  const t = title.toLowerCase();
  if (t.includes('spd')) return { value: 250, step: 5, unit: 'KT', min: 100, max: 350 };
  if (t.includes('hdg')) return { value: 270, step: 5, unit: '°', min: 0, max: 359 };
  if (t.includes('altitude')) return { value: 10000, step: 1000, unit: 'FT', min: 100, max: 39000 };
  return { value: 1200, step: 200, unit: 'FPM', min: -6000, max: 6000 };
}

export const InteractiveControlWidget: React.FC<InteractiveControlWidgetProps> = ({
  control,
  onInteract,
}) => {
  const kind = useMemo(() => detectControlKind(control.title, control.text), [control]);

  // Pushbutton state
  const [pbActive, setPbActive] = useState(false);
  const [guardOpen, setGuardOpen] = useState(false);

  // Lever / Rotary state
  const leverPositions = useMemo(() => getLeverPositions(control.title), [control.title]);
  const rotaryPositions = useMemo(
    () => getRotaryPositions(control.title, control.text),
    [control.title, control.text]
  );
  const [posIdx, setPosIdx] = useState(0);

  // FCU knob state
  const fcuCfg = useMemo(() => getFcuDefaults(control.title), [control.title]);
  const [fcuVal, setFcuVal] = useState(fcuCfg.value);
  const [fcuMode, setFcuMode] = useState<'MANAGED' | 'SELECTED'>('MANAGED');

  if (kind === 'fcu-knob') {
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80"
      >
        <div className="px-2.5 py-1 rounded-lg bg-black border border-slate-800 font-mono text-sm font-bold text-amber-400 min-w-[92px] text-center">
          {fcuMode === 'MANAGED' ? '--- ●' : `${fcuVal} ${fcuCfg.unit}`}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setFcuMode('SELECTED');
              setFcuVal((v) => Math.max(fcuCfg.min, v - fcuCfg.step));
              onInteract?.();
            }}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 active:scale-95"
            title="Decrease"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setFcuMode('SELECTED');
              setFcuVal((v) => Math.min(fcuCfg.max, v + fcuCfg.step));
              onInteract?.();
            }}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 active:scale-95"
            title="Increase"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            setFcuMode('MANAGED');
            onInteract?.();
          }}
          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition active:scale-95 ${
            fcuMode === 'MANAGED'
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/60'
              : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
          }`}
        >
          PUSH (Managed)
        </button>
        <button
          type="button"
          onClick={() => {
            setFcuMode('SELECTED');
            onInteract?.();
          }}
          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition active:scale-95 ${
            fcuMode === 'SELECTED'
              ? 'bg-sky-500/20 text-sky-300 border-sky-400/60'
              : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
          }`}
        >
          PULL (Selected)
        </button>
      </div>
    );
  }

  if (kind === 'guarded-pb') {
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80"
      >
        <button
          type="button"
          onClick={() => {
            setGuardOpen((g) => !g);
            onInteract?.();
          }}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition active:scale-95 ${
            guardOpen
              ? 'bg-amber-500/20 text-amber-300 border-amber-400/60'
              : 'bg-slate-800 text-slate-300 border-slate-700'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          {guardOpen ? 'Guard Open' : 'Lift Guard'}
        </button>
        <button
          type="button"
          disabled={!guardOpen}
          onClick={() => {
            setPbActive((a) => !a);
            onInteract?.();
          }}
          className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold border transition active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${
            pbActive
              ? 'bg-rose-500/25 text-rose-300 border-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.35)]'
              : 'bg-slate-800 text-slate-200 border-slate-600'
          }`}
        >
          {pbActive ? 'ACTIVE / DISCH' : 'PRESS'}
        </button>
      </div>
    );
  }

  if (kind === 'lever') {
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex flex-wrap items-center gap-1.5 p-2 rounded-xl bg-slate-950/90 border border-slate-700/80"
      >
        {leverPositions.map((pos, idx) => (
          <button
            key={pos}
            type="button"
            onClick={() => {
              setPosIdx(idx);
              onInteract?.();
            }}
            className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold border transition active:scale-95 ${
              posIdx === idx
                ? 'bg-sky-500/25 text-sky-200 border-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.25)]'
                : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-white'
            }`}
          >
            {pos}
          </button>
        ))}
      </div>
    );
  }

  if (kind === 'rotary') {
    const currentPos = rotaryPositions[posIdx % rotaryPositions.length];
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex flex-wrap items-center gap-2 p-2 rounded-xl bg-slate-950/90 border border-slate-700/80"
      >
        <button
          type="button"
          onClick={() => {
            setPosIdx((i) => (i + 1) % rotaryPositions.length);
            onInteract?.();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-600 font-mono text-xs font-bold transition active:scale-95"
        >
          <RotateCw
            className="w-3.5 h-3.5 transition-transform duration-200"
            style={{ transform: `rotate(${posIdx * 45}deg)` }}
          />
          <span>{currentPos}</span>
        </button>
        <span className="text-[11px] text-slate-400">
          Tap to cycle ({rotaryPositions.join(' / ')})
        </span>
      </div>
    );
  }

  // Default: Airbus Korry-style clickable Pushbutton
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-950/90 border border-slate-700/80"
    >
      <button
        type="button"
        onClick={() => {
          setPbActive((a) => !a);
          onInteract?.();
        }}
        className={`min-w-[76px] px-3 py-1.5 rounded-lg font-mono text-xs font-bold border-2 transition active:scale-95 ${
          pbActive
            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.35)]'
            : 'bg-slate-900 text-slate-300 border-slate-600 hover:border-slate-500'
        }`}
      >
        {pbActive ? 'ON' : 'OFF'}
      </button>
      <span className="text-[11px] text-slate-400">
        {pbActive ? 'Engaged / Active' : 'Tap pushbutton to toggle'}
      </span>
    </div>
  );
};
