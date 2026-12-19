import React from 'react';
import { cockpitAudio } from './cockpitAudio';

export const KorrySwitch: React.FC<{
  label: string;
  top?: string;
  bottom?: string;
  topColor?: 'amber' | 'green' | 'cyan' | 'rose' | 'white';
  bottomColor?: 'white' | 'green' | 'cyan' | 'amber';
  active?: boolean;
  annTest?: boolean;
  onClick: () => void;
}> = ({
  label,
  top,
  bottom,
  topColor = 'amber',
  bottomColor = 'white',
  active = false,
  annTest = false,
  onClick,
}) => {
  const effectiveTop = annTest ? 'FAULT' : top;
  const effectiveBottom = annTest ? 'ON' : bottom;
  const effTopColor = annTest ? 'amber' : topColor;
  const effBotColor = annTest ? 'cyan' : bottomColor;

  const cTop = {
    amber: 'text-amber-400 drop-shadow-[0_0_5px_rgba(251,191,36,0.85)]',
    green: 'text-emerald-400 drop-shadow-[0_0_5px_rgba(52,211,153,0.85)]',
    cyan: 'text-sky-300 drop-shadow-[0_0_5px_rgba(56,189,248,0.85)]',
    rose: 'text-rose-400 drop-shadow-[0_0_5px_rgba(244,63,94,0.85)]',
    white: 'text-slate-100 drop-shadow-[0_0_4px_rgba(255,255,255,0.6)]',
  }[effTopColor];

  const cBot = {
    white: 'text-slate-100 drop-shadow-[0_0_4px_rgba(255,255,255,0.6)]',
    green: 'text-emerald-400 drop-shadow-[0_0_5px_rgba(52,211,153,0.85)]',
    cyan: 'text-sky-300 drop-shadow-[0_0_5px_rgba(56,189,248,0.85)]',
    amber: 'text-amber-400 drop-shadow-[0_0_5px_rgba(251,191,36,0.85)]',
  }[effBotColor];

  return (
    <div className="flex flex-col items-center gap-0.5 select-none">
      <span className="text-[7px] font-bold tracking-tight text-slate-200 uppercase text-center leading-none">
        {label}
      </span>
      <button
        type="button"
        onClick={() => {
          cockpitAudio.playKorryClick();
          onClick();
        }}
        className={`korry-squash w-8 h-8 rounded-[3px] bg-[#0e1318] border-2 ${
          active ? 'border-slate-500' : 'border-slate-700'
        } shadow-[inset_0_2px_4px_rgba(0,0,0,0.95)] flex flex-col items-center justify-center p-0.5 transition cursor-pointer`}
      >
        {effectiveTop && (
          <span className={`text-[6.5px] font-mono font-extrabold leading-none ${cTop}`}>
            {effectiveTop}
          </span>
        )}
        {effectiveBottom && (
          <span className={`text-[6.5px] font-mono font-extrabold leading-none mt-0.5 ${cBot}`}>
            {effectiveBottom}
          </span>
        )}
      </button>
    </div>
  );
};

export const RotaryKnob: React.FC<{
  label: string;
  options: string[];
  value: string;
  onChange: (next: string) => void;
  size?: 'sm' | 'md';
}> = ({ label, options, value, onChange, size = 'md' }) => {
  const idx = Math.max(0, options.indexOf(value));
  const angle = -45 + (options.length > 1 ? (idx / (options.length - 1)) * 90 : 0);

  return (
    <div className="flex flex-col items-center gap-0.5 select-none">
      <span className="text-[7px] font-bold text-slate-200 uppercase leading-none">{label}</span>
      <button
        type="button"
        onClick={() => {
          cockpitAudio.playRotaryDetent();
          onChange(options[(idx + 1) % options.length]);
        }}
        className={`korry-squash ${
          size === 'sm' ? 'w-7 h-7' : 'w-9 h-9'
        } rounded-full bg-gradient-to-b from-slate-200 to-slate-400 border-2 border-slate-700 shadow-lg flex items-center justify-center relative cursor-pointer`}
        title={`${label}: ${value} (Tap to rotate)`}
      >
        <div
          style={{ transform: `rotate(${angle}deg)` }}
          className="w-full h-full flex items-start justify-center pt-1 transition-transform duration-150"
        >
          <div className="w-1 h-2.5 rounded-full bg-slate-900" />
        </div>
      </button>
      <span className="text-[7px] font-mono font-bold text-sky-300 leading-none">{value}</span>
    </div>
  );
};

export const AirbusToggle: React.FC<{
  label: string;
  options: string[];
  value: string;
  onChange: (next: string) => void;
}> = ({ label, options, value, onChange }) => {
  const idx = Math.max(0, options.indexOf(value));
  return (
    <div className="flex flex-col items-center gap-0.5 select-none">
      <span className="text-[7px] font-bold text-slate-200 uppercase leading-none">{label}</span>
      <button
        type="button"
        onClick={() => {
          cockpitAudio.playKorryClick();
          onChange(options[(idx + 1) % options.length]);
        }}
        className="korry-squash w-7 h-8 rounded bg-[#141b23] border border-slate-600 flex flex-col items-center justify-between py-0.5 cursor-pointer"
      >
        <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-b from-slate-200 to-slate-400 border border-slate-600 shadow" />
        <span className="text-[6.5px] font-mono font-bold text-sky-300 leading-none">{value}</span>
      </button>
    </div>
  );
};

export const PanelBox: React.FC<{
  title: string;
  children: React.ReactNode;
  className?: string;
}> = ({ title, children, className = '' }) => (
  <div
    className={`rounded-md bg-[#344656] border border-[#52687d] p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] relative ${className}`}
  >
    <div className="flex items-center justify-between mb-1 border-b border-slate-400/25 pb-0.5">
      <span className="w-1.5 h-1.5 rounded-full bg-slate-600 border border-slate-800" />
      <span className="text-[8px] font-bold tracking-wider uppercase text-slate-100">{title}</span>
      <span className="w-1.5 h-1.5 rounded-full bg-slate-600 border border-slate-800" />
    </div>
    {children}
  </div>
);
