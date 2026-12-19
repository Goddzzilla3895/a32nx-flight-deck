import React from 'react';
import { Gauge, X } from 'lucide-react';

export const LimitationsModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const groups = [
    {
      title: 'Airframe & Speed Limits',
      items: [
        ['VMO / MMO', '350 KT / M 0.82'],
        ['VLE (Gear Extended)', '280 KT / M 0.67'],
        ['VLO (Extend / Retract)', '250 KT / 220 KT'],
        ['Max Wiper Operation', '230 KT'],
        ['Max Tire Groundspeed', '195 KT'],
      ],
    },
    {
      title: 'Flap / Slat Speeds (VFE)',
      items: [
        ['CONF 1 (Slats Only)', '230 KT'],
        ['CONF 1+F (Takeoff)', '215 KT'],
        ['CONF 2', '200 KT'],
        ['CONF 3', '185 KT'],
        ['CONF FULL', '177 KT'],
      ],
    },
    {
      title: 'Engines (LEAP-1A26) & APU',
      items: [
        ['TOGA EGT Max (5 min)', '1060 °C'],
        ['MCT EGT Max (Cont)', '1025 °C'],
        ['Start EGT Limit', '725 °C'],
        ['APU Max Alt (Bleed)', '22,500 FT'],
        ['APU Max Alt (Elec)', '41,000 FT'],
      ],
    },
    {
      title: 'Weights & Wind',
      items: [
        ['Max Takeoff Weight', '79,000 KG'],
        ['Max Landing Weight', '67,400 KG'],
        ['Max Zero Fuel Weight', '64,300 KG'],
        ['Max Crosswind (T/O & Ldg)', '38 KT (incl. gusts)'],
        ['Max Tailwind', '10 KT (15 KT dry/wet)'],
      ],
    },
  ];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-menu-in w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-sky-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              A320neo Limitations &amp; Speeds (Type Rating Ref)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[75vh] overflow-y-auto">
          {groups.map((g) => (
            <div
              key={g.title}
              className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2"
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400 border-b border-slate-800 pb-1">
                {g.title}
              </div>
              <div className="space-y-1 font-mono text-xs">
                {g.items.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-2">
                    <span className="text-slate-400">{k}</span>
                    <span className="text-emerald-300 font-bold">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
