import React from 'react';
import type { SimState } from './simTypes';
import { getEcamActions } from './typeRatingLogic';

export interface FlightDynamics {
  ias: number;
  alt: number;
  vs: number;
  hdg: number;
  pitch: number;
  roll: number;
  fob: number;
}

export const SvgPfd: React.FC<{
  sim: SimState;
  dyn: FlightDynamics;
  hasAcPower: boolean;
  fltCtlLaw: string;
}> = ({ sim, dyn, hasAcPower, fltCtlLaw }) => {
  if (!hasAcPower || !sim.irAligned) {
    return (
      <div className="w-full h-52 rounded-lg bg-[#05070a] border-4 border-[#1b222a] flex items-center justify-center font-mono text-[10px] text-amber-400">
        {hasAcPower ? 'ATT / HDG ALIGNING...' : 'PFD OFF'}
      </div>
    );
  }

  const pitchOffset = dyn.pitch * 3.2;
  const spdTarget = sim.machMode ? Math.round(sim.spdVal * 3.2) : sim.spdVal;

  return (
    <div className="w-full h-52 rounded-lg bg-black border-4 border-[#1b222a] p-1 flex flex-col justify-between font-mono overflow-hidden shadow-inner">
      {/* 5-Column FMA with Airbus White Mode Boxes */}
      <div className="grid grid-cols-5 gap-0.5 text-center text-[7.5px] leading-tight border-b border-slate-700 pb-0.5">
        <span className="text-emerald-400 font-bold border border-white/60 rounded-[1px] px-0.5">
          {sim.thrust1 === 'TOGA' ? 'MAN TOGA' : sim.thrust1 === 'FLX' ? 'MAN FLX' : sim.athr ? 'THR CLB' : 'SPEED'}
        </span>
        <span className="text-emerald-400 font-bold border border-white/60 rounded-[1px] px-0.5">
          {sim.altManaged ? 'CLB' : 'ALT'}
        </span>
        <span className="text-emerald-400 font-bold border border-white/60 rounded-[1px] px-0.5">
          {sim.hdgManaged ? 'NAV' : 'HDG'}
        </span>
        <span className="text-sky-400 border-r border-slate-800">{sim.appr ? 'CAT3' : ''}</span>
        <span className="text-white font-bold">
          {sim.ap1 ? 'AP1' : sim.ap2 ? 'AP2' : ''} {sim.fd ? '1FD2' : ''}
        </span>
      </div>

      {/* Main PFD SVG */}
      <svg viewBox="0 0 220 155" className="w-full flex-1">
        <defs>
          <clipPath id="attClip">
            <rect x="46" y="10" width="112" height="114" rx="14" />
          </clipPath>
          <clipPath id="spdClip">
            <rect x="4" y="10" width="34" height="114" />
          </clipPath>
          <clipPath id="altClip">
            <rect x="166" y="10" width="38" height="114" />
          </clipPath>
        </defs>

        {/* Attitude Sphere */}
        <g clipPath="url(#attClip)">
          <g transform={`translate(102, 67) rotate(${-dyn.roll}) translate(0, ${pitchOffset})`}>
            <rect x="-120" y="-160" width="240" height="160" fill="#0d6ec4" />
            <rect x="-120" y="0" width="240" height="160" fill="#7a4a1d" />
            <line x1="-120" y1="0" x2="120" y2="0" stroke="#ffffff" strokeWidth="1.5" />
            {[-20, -10, 10, 20].map((deg) => (
              <g key={deg} transform={`translate(0, ${-deg * 3.2})`}>
                <line x1="-18" y1="0" x2="18" y2="0" stroke="#ffffff" strokeWidth="1" />
                <text x="-28" y="3" fill="#ffffff" fontSize="6">
                  {Math.abs(deg)}
                </text>
              </g>
            ))}
          </g>
          {/* Roll scale arc */}
          <path d="M 68 25 A 42 42 0 0 1 136 25" fill="none" stroke="#ffffff" strokeWidth="1" />
          {/* Flight Director Crossbars */}
          {sim.fd && (
            <g stroke="#34d399" strokeWidth="1.8">
              <line x1="102" y1="36" x2="102" y2="98" />
              <line x1="72" y1="67" x2="132" y2="67" />
            </g>
          )}
          {/* Fixed Yellow Aircraft Symbol */}
          <g stroke="#fbbf24" strokeWidth="2.2" fill="none">
            <path d="M 76 67 L 90 67 L 90 72" />
            <path d="M 128 67 L 114 67 L 114 72" />
            <rect x="100" y="65" width="4" height="4" fill="#fbbf24" />
          </g>
          <text
            x="52"
            y="120"
            fill={fltCtlLaw === 'NORMAL LAW' ? '#34d399' : '#fbbf24'}
            fontSize="6"
            fontWeight="bold"
          >
            {fltCtlLaw === 'DIRECT LAW' ? 'DIRECT LAW · USE MAN PITCH TRIM' : fltCtlLaw}
          </text>
          {!sim.adr1 && sim.swAirData === 'NORM' && (
            <text x="102" y="28" fill="#ef4444" fontSize="8" textAnchor="middle" fontWeight="bold">
              SPD / ALT SEL FAULT
            </text>
          )}
        </g>

        {/* Speed Tape */}
        <g clipPath="url(#spdClip)">
          <rect x="4" y="10" width="34" height="114" fill="#27303a" />
          {Array.from({ length: 11 }).map((_, idx) => {
            const val = Math.round(dyn.ias / 10) * 10 + (5 - idx) * 10;
            const y = 67 - (val - dyn.ias) * 1.4;
            if (val < 0) return null;
            return (
              <g key={idx}>
                <line x1="30" y1={y} x2="38" y2={y} stroke="#ffffff" strokeWidth="1" />
                {val % 20 === 0 && (
                  <text x="8" y={y + 2.5} fill="#ffffff" fontSize="7.5">
                    {val}
                  </text>
                )}
              </g>
            );
          })}
          {/* Target Speed Bug */}
          <polygon
            points={`34,${67 - (spdTarget - dyn.ias) * 1.4} 40,${63 - (spdTarget - dyn.ias) * 1.4} 40,${71 - (spdTarget - dyn.ias) * 1.4}`}
            fill="#e879f9"
          />
        </g>
        <rect x="2" y="59" width="38" height="16" fill="#000000" stroke="#fbbf24" strokeWidth="1.2" />
        <text x="8" y="70" fill="#34d399" fontSize="9" fontWeight="bold">
          {Math.round(dyn.ias)}
        </text>
        <text x="6" y="135" fill="#38bdf8" fontSize="8" fontWeight="bold">
          {sim.spdManaged ? '---' : spdTarget}
        </text>

        {/* Altitude Tape */}
        <g clipPath="url(#altClip)">
          <rect x="166" y="10" width="38" height="114" fill="#27303a" />
          {Array.from({ length: 11 }).map((_, idx) => {
            const val = Math.round(dyn.alt / 200) * 200 + (5 - idx) * 200;
            const y = 67 - (val - dyn.alt) * 0.12;
            if (val < 0) return null;
            return (
              <g key={idx}>
                <line x1="166" y1={y} x2="173" y2={y} stroke="#ffffff" strokeWidth="1" />
                <text x="175" y={y + 2.5} fill="#ffffff" fontSize="7">
                  {String(Math.round(val / 100)).padStart(3, '0')}
                </text>
              </g>
            );
          })}
        </g>
        <rect x="164" y="59" width="42" height="16" fill="#000000" stroke="#fbbf24" strokeWidth="1.2" />
        <text x="168" y="70" fill="#34d399" fontSize="8.5" fontWeight="bold">
          {Math.round(dyn.alt)}
        </text>
        <text x="166" y="135" fill="#38bdf8" fontSize="8" fontWeight="bold">
          {sim.altVal}
        </text>
        <text x="102" y="135" fill="#fbbf24" fontSize="8" textAnchor="middle" fontWeight="bold">
          {sim.qnhStd ? 'STD' : `${sim.qnhVal} hPa`}
        </text>

        {/* Heading Tape Bottom */}
        <rect x="46" y="139" width="112" height="13" fill="#27303a" />
        <polygon points="102,139 99,134 105,134" fill="#fbbf24" />
        <text x="102" y="149" fill="#ffffff" fontSize="8" textAnchor="middle" fontWeight="bold">
          {String(Math.round(dyn.hdg)).padStart(3, '0')}°
        </text>
      </svg>
    </div>
  );
};

export const SvgNd: React.FC<{
  sim: SimState;
  dyn: FlightDynamics;
  hasAcPower: boolean;
}> = ({ sim, dyn, hasAcPower }) => {
  if (!hasAcPower || !sim.irAligned) {
    return (
      <div className="w-full h-52 rounded-lg bg-[#05070a] border-4 border-[#1b222a] flex items-center justify-center font-mono text-[10px] text-amber-400">
        {hasAcPower ? 'MAP NOT AVAIL' : 'ND OFF'}
      </div>
    );
  }

  const [dep, arr] = sim.mcdu.fromTo.split('/');

  return (
    <div className="w-full h-52 rounded-lg bg-black border-4 border-[#1b222a] p-1.5 flex flex-col justify-between font-mono overflow-hidden shadow-inner">
      <div className="flex justify-between text-[7.5px]">
        <span className="text-emerald-400">
          GS {Math.round(dyn.ias + 12)} TAS {Math.round(dyn.ias + 18)}
        </span>
        <span className="text-sky-300">
          {sim.ndMode} · {sim.ndRange} NM
        </span>
      </div>

      <svg viewBox="0 0 200 140" className="w-full flex-1">
        {/* Range Rings */}
        <circle cx="100" cy="118" r="95" fill="none" stroke="#475569" strokeWidth="1" />
        <circle cx="100" cy="118" r="65" fill="none" stroke="#334155" strokeDasharray="3 3" strokeWidth="1" />
        <circle cx="100" cy="118" r="35" fill="none" stroke="#334155" strokeDasharray="3 3" strokeWidth="1" />

        {/* Compass Ticks */}
        {[-60, -30, 0, 30, 60].map((offset) => {
          const rad = ((offset - 90) * Math.PI) / 180;
          const tx = 100 + Math.cos(rad) * 103;
          const ty = 118 + Math.sin(rad) * 103;
          const deg = ((Math.round(dyn.hdg / 10) * 10 + offset + 360) % 360) / 10;
          return (
            <text
              key={offset}
              x={tx}
              y={ty}
              fill="#e2e8f0"
              fontSize="7"
              textAnchor="middle"
              fontWeight="bold"
            >
              {String(Math.round(deg)).padStart(2, '0')}
            </text>
          );
        })}

        {/* Active Route Line */}
        <polyline
          points="100,118 100,76 132,48 118,22"
          fill="none"
          stroke="#34d399"
          strokeWidth="1.8"
        />
        {sim.wpt && (
          <>
            <polygon points="100,72 103,76 100,80 97,76" fill="#e879f9" />
            <text x="106" y="78" fill="#e879f9" fontSize="7">
              KIXAT
            </text>
            <polygon points="132,44 135,48 132,52 129,48" fill="#34d399" />
            <text x="138" y="50" fill="#34d399" fontSize="7">
              TIMBA
            </text>
          </>
        )}
        {sim.arpt && (
          <text x="118" y="18" fill="#38bdf8" fontSize="7.5" fontWeight="bold">
            ⊕ {arr || 'EGLL'}
          </text>
        )}
        {sim.cstr && (
          <text x="64" y="78" fill="#e879f9" fontSize="7">
            FL{sim.mcdu.crzFl}
          </text>
        )}

        {/* Fixed Yellow Aircraft Triangle */}
        <polygon points="100,110 95,122 105,122" fill="#fbbf24" />
        {/* Lubber Line */}
        <line x1="100" y1="18" x2="100" y2="27" stroke="#fbbf24" strokeWidth="2" />
      </svg>

      <div className="flex justify-between text-[7.5px] text-slate-400">
        <span className="text-sky-300">{dep || 'LFBO'} → {arr || 'EGLL'}</span>
        <span>270°/14KT</span>
      </div>
    </div>
  );
};

const EcamDial: React.FC<{
  label: string;
  value: number;
  max: number;
  unit: string;
  color: string;
}> = ({ label, value, max, unit, color }) => {
  const ratio = Math.max(0, Math.min(1, value / max));
  const angle = -135 + ratio * 225;
  return (
    <svg viewBox="0 0 70 52" className="w-full h-12">
      <path d="M 12 38 A 24 24 0 1 1 56 34" fill="none" stroke="#64748b" strokeWidth="2" />
      <g transform={`translate(35, 30) rotate(${angle})`}>
        <line x1="0" y1="0" x2="0" y2="-20" stroke="#34d399" strokeWidth="2" />
      </g>
      <rect x="20" y="29" width="32" height="12" fill="#000" stroke="#475569" strokeWidth="0.8" />
      <text x="36" y="38" fill={color} fontSize="8" textAnchor="middle" fontWeight="bold">
        {value.toFixed(label === 'N1' ? 1 : 0)}
      </text>
      <text x="35" y="49" fill="#94a3b8" fontSize="6.5" textAnchor="middle">
        {label} {unit}
      </text>
    </svg>
  );
};

export const SvgUpperEcam: React.FC<{
  sim: SimState;
  dyn: FlightDynamics;
  hasDcPower: boolean;
  apuAvail: boolean;
}> = ({ sim, dyn, hasDcPower, apuAvail }) => {
  if (!hasDcPower) {
    return (
      <div className="w-full h-52 rounded-lg bg-[#05070a] border-4 border-[#1b222a] flex items-center justify-center font-mono text-[10px] text-slate-600">
        E/WD OFF
      </div>
    );
  }

  const egt1 = sim.eng1N1 > 0 ? 370 + sim.eng1N1 * 4.6 : 22;
  const egt2 = sim.eng2N1 > 0 ? 370 + sim.eng2N1 * 4.6 : 22;

  return (
    <div className="w-full h-52 rounded-lg bg-black border-4 border-[#1b222a] p-1.5 flex flex-col justify-between font-mono overflow-hidden">
      <div className="flex justify-between text-[7.5px]">
        <span className="text-sky-300">
          {sim.thrust1} {(sim.thrust1 === 'TOGA' ? 96.5 : sim.thrust1 === 'FLX' ? 89.4 : 84.2).toFixed(1)}%
        </span>
        <span className="text-emerald-400">FOB: {Math.round(dyn.fob)} KG</span>
      </div>

      {/* 4 Analog Dial Gauges (N1 & EGT) */}
      <div className="grid grid-cols-2 gap-1">
        <EcamDial label="N1" value={sim.eng1N1} max={105} unit="%" color="#34d399" />
        <EcamDial label="N1" value={sim.eng2N1} max={105} unit="%" color="#34d399" />
        <EcamDial label="EGT" value={egt1} max={950} unit="°C" color={egt1 > 850 ? '#fbbf24' : '#34d399'} />
        <EcamDial label="EGT" value={egt2} max={950} unit="°C" color={egt2 > 850 ? '#fbbf24' : '#34d399'} />
      </div>

      {/* Flaps & Live ECAM Action / Memo Strip */}
      <div className="border-t border-slate-800 pt-0.5 flex justify-between gap-1 text-[7px]">
        <div className="text-sky-300 shrink-0">
          <div>FLAPS {sim.flaps}</div>
          <div className="text-emerald-400">GEAR {sim.gearDown ? 'DN' : 'UP'}</div>
        </div>
        <div className="text-right leading-tight overflow-hidden">
          {!sim.ecamCleared && getEcamActions(sim).length > 0 ? (
            getEcamActions(sim)
              .slice(0, 3)
              .map((act, idx) => (
                <div
                  key={idx}
                  className={
                    act.color === 'red'
                      ? 'text-rose-400 font-bold'
                      : act.color === 'amber'
                        ? 'text-amber-400 font-bold'
                        : act.color === 'cyan'
                          ? 'text-sky-300'
                          : 'text-emerald-400'
                  }
                >
                  {act.text}
                </div>
              ))
          ) : (
            <div className="text-emerald-400">
              {sim.parkBrake && <div>PARK BRK</div>}
              {apuAvail && <div>APU AVAIL</div>}
              {sim.apuBleed && apuAvail && <div>APU BLEED</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const SvgLowerEcam: React.FC<{
  sim: SimState;
  hasDcPower: boolean;
  apuAvail: boolean;
  eng1Running: boolean;
  eng2Running: boolean;
  fltCtlLaw: string;
}> = ({ sim, hasDcPower, apuAvail, eng1Running, eng2Running, fltCtlLaw }) => {
  if (!hasDcPower) {
    return (
      <div className="w-full h-44 rounded-lg bg-[#05070a] border-4 border-[#1b222a] flex items-center justify-center font-mono text-[10px] text-slate-600">
        SD OFF
      </div>
    );
  }

  return (
    <div className="w-full h-44 rounded-lg bg-black border-4 border-[#1b222a] p-2 flex flex-col justify-between font-mono overflow-hidden">
      <div className="flex justify-between text-[8px] border-b border-slate-800 pb-0.5">
        <span className="text-white font-bold underline">{sim.ecamPage}</span>
        <span className="text-emerald-400">TAT +18°C · CKPT {sim.ckptTemp}°C</span>
      </div>

      <svg viewBox="0 0 200 100" className="w-full flex-1">
        {sim.ecamPage === 'ELEC' && (
          <g fontSize="7" textAnchor="middle">
            {/* BAT 1 & 2 */}
            <rect x="18" y="6" width="38" height="20" fill="none" stroke="#64748b" />
            <text x="37" y="15" fill="#e2e8f0">BAT 1</text>
            <text x="37" y="23" fill={sim.bat1 ? '#34d399' : '#fbbf24'}>{sim.bat1 ? '28.1V' : 'OFF'}</text>

            <rect x="144" y="6" width="38" height="20" fill="none" stroke="#64748b" />
            <text x="163" y="15" fill="#e2e8f0">BAT 2</text>
            <text x="163" y="23" fill={sim.bat2 ? '#34d399' : '#fbbf24'}>{sim.bat2 ? '28.1V' : 'OFF'}</text>

            {/* AC BUS 1 & 2 */}
            <rect x="14" y="42" width="48" height="14" fill="#1e293b" stroke="#34d399" />
            <text x="38" y="51" fill="#34d399">AC BUS 1</text>
            <rect x="138" y="42" width="48" height="14" fill="#1e293b" stroke="#34d399" />
            <text x="162" y="51" fill="#34d399">AC BUS 2</text>

            {/* GEN 1, APU GEN, EXT PWR, GEN 2 */}
            <rect x="14" y="72" width="36" height="22" fill="none" stroke={eng1Running && sim.gen1 ? '#34d399' : '#fbbf24'} />
            <text x="32" y="81" fill="#e2e8f0">GEN 1</text>
            <text x="32" y="90" fill={eng1Running && sim.gen1 ? '#34d399' : '#fbbf24'}>{eng1Running && sim.gen1 ? '115V' : 'OFF'}</text>

            <rect x="58" y="72" width="38" height="22" fill="none" stroke={apuAvail ? '#34d399' : '#64748b'} />
            <text x="77" y="81" fill="#e2e8f0">APU</text>
            <text x="77" y="90" fill={apuAvail ? '#34d399' : '#94a3b8'}>{apuAvail ? '115V' : 'OFF'}</text>

            <rect x="104" y="72" width="38" height="22" fill="none" stroke={sim.extPwr ? '#34d399' : '#64748b'} />
            <text x="123" y="81" fill="#e2e8f0">EXT</text>
            <text x="123" y="90" fill={sim.extPwr ? '#34d399' : '#38bdf8'}>{sim.extPwr ? '115V' : 'AVAIL'}</text>

            <rect x="150" y="72" width="36" height="22" fill="none" stroke={eng2Running && sim.gen2 ? '#34d399' : '#fbbf24'} />
            <text x="168" y="81" fill="#e2e8f0">GEN 2</text>
            <text x="168" y="90" fill={eng2Running && sim.gen2 ? '#34d399' : '#fbbf24'}>{eng2Running && sim.gen2 ? '115V' : 'OFF'}</text>

            {/* Bus Flow Lines */}
            <line x1="38" y1="56" x2="32" y2="72" stroke="#34d399" strokeWidth="1.2" />
            <line x1="62" y1="49" x2="138" y2="49" stroke={sim.busTie ? '#34d399' : '#64748b'} strokeWidth="1.2" />
            <line x1="162" y1="56" x2="168" y2="72" stroke="#34d399" strokeWidth="1.2" />
          </g>
        )}

        {sim.ecamPage === 'HYD' && (
          <g fontSize="7.5" textAnchor="middle">
            {[
              { name: 'GREEN', x: 35, psi: eng1Running && sim.hydEng1 ? 3000 : 0 },
              { name: 'BLUE', x: 100, psi: sim.hydBlueElec ? 3000 : 0 },
              { name: 'YELLOW', x: 165, psi: eng2Running && sim.hydEng2 ? 3000 : 0 },
            ].map((h) => (
              <g key={h.name}>
                <text x={h.x} y="14" fill="#e2e8f0" fontWeight="bold">{h.name}</text>
                <text x={h.x} y="26" fill={h.psi > 0 ? '#34d399' : '#fbbf24'}>{h.psi} PSI</text>
                <line x1={h.x} y1="32" x2={h.x} y2="82" stroke={h.psi > 0 ? '#34d399' : '#fbbf24'} strokeWidth="2" />
                <rect x={h.x - 10} y="82" width="20" height="10" fill="none" stroke="#64748b" />
                <text x={h.x} y="89" fill="#34d399" fontSize="6">NORM</text>
              </g>
            ))}
          </g>
        )}

        {sim.ecamPage === 'F/CTL' && (
          <g fontSize="7.5">
            <text x="100" y="14" fill={fltCtlLaw === 'NORMAL LAW' ? '#34d399' : '#fbbf24'} textAnchor="middle" fontWeight="bold">
              {fltCtlLaw}
            </text>
            <text x="14" y="34" fill="#e2e8f0">ELAC1: <tspan fill={sim.elac1 ? '#34d399' : '#fbbf24'}>{sim.elac1 ? 'OK' : 'OFF'}</tspan></text>
            <text x="110" y="34" fill="#e2e8f0">ELAC2: <tspan fill={sim.elac2 ? '#34d399' : '#fbbf24'}>{sim.elac2 ? 'OK' : 'OFF'}</tspan></text>
            <text x="14" y="50" fill="#e2e8f0">SEC1: <tspan fill={sim.sec1 ? '#34d399' : '#fbbf24'}>{sim.sec1 ? 'OK' : 'OFF'}</tspan></text>
            <text x="110" y="50" fill="#e2e8f0">SEC2/3: <tspan fill={sim.sec2 && sim.sec3 ? '#34d399' : '#fbbf24'}>{sim.sec2 && sim.sec3 ? 'OK' : 'DEG'}</tspan></text>
            <text x="14" y="70" fill="#38bdf8">PITCH TRIM: {sim.pitchTrim >= 0 ? `UP ${sim.pitchTrim.toFixed(1)}` : `DN ${Math.abs(sim.pitchTrim).toFixed(1)}`}</text>
            <text x="14" y="84" fill="#38bdf8">RUD TRIM: {sim.rudderTrim.toFixed(1)}°</text>
          </g>
        )}

        {sim.ecamPage === 'STS' && (
          <g fontSize="7.5">
            <text x="100" y="14" fill="#e2e8f0" textAnchor="middle" fontWeight="bold">
              STATUS
            </text>
            {sim.activeFailures.length === 0 ? (
              <text x="100" y="52" fill="#34d399" textAnchor="middle" fontWeight="bold">
                NORMAL
              </text>
            ) : (
              <>
                <text x="14" y="34" fill="#fbbf24" fontWeight="bold">
                  INOP SYS:
                </text>
                {sim.activeFailures.map((f, i) => (
                  <text key={f} x="14" y={48 + i * 13} fill="#fbbf24">
                    • {f.replace(/_/g, ' ')}
                  </text>
                ))}
              </>
            )}
          </g>
        )}

        {!['ELEC', 'HYD', 'F/CTL', 'STS'].includes(sim.ecamPage) && (
          <g fontSize="8">
            <text x="14" y="24" fill="#34d399" fontWeight="bold">SYSTEM: {sim.ecamPage} NORMAL</text>
            <text x="14" y="42" fill="#e2e8f0">APU N: <tspan fill="#34d399">{sim.apuN}%</tspan></text>
            <text x="14" y="58" fill="#e2e8f0">BLEED: <tspan fill="#38bdf8">{sim.apuBleed && apuAvail ? '34 PSI' : '0 PSI'}</tspan></text>
            <text x="14" y="74" fill="#e2e8f0">FUEL X-FEED: <tspan fill="#34d399">{sim.fuelXFeed ? 'OPEN' : 'CLOSED'}</tspan></text>
          </g>
        )}
      </svg>

      <div className="flex justify-between text-[7.5px] text-slate-400 border-t border-slate-800 pt-0.5">
        <span>GW 62400 KG</span>
        <span className="text-emerald-400">UTC 13:15</span>
      </div>
    </div>
  );
};
