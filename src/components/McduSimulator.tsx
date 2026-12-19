import React, { useState } from 'react';
import { cockpitAudio } from './sim/cockpitAudio';

export interface McduData {
  fromTo: string;
  fltNbr: string;
  crzFl: string;
  ci: string;
  v1: string;
  vr: string;
  v2: string;
  flxTemp: string;
  ilsFreq: string;
  vor1Freq: string;
}

interface McduSimulatorProps {
  powered: boolean;
  data: McduData;
  onChange: (next: McduData) => void;
}

type McduPage =
  | 'MCDU MENU'
  | 'INIT'
  | 'F-PLN'
  | 'PERF'
  | 'PROG'
  | 'RAD NAV'
  | 'DIR'
  | 'DATA'
  | 'FUEL PRED'
  | 'SEC F-PLN'
  | 'ATC COMM'
  | 'AIRPORT';

export const McduSimulator: React.FC<McduSimulatorProps> = ({ powered, data, onChange }) => {
  const [page, setPage] = useState<McduPage>('INIT');
  const [scratchpad, setScratchpad] = useState('');
  const [bright, setBright] = useState(true);

  const appendChar = (ch: string) => {
    if (!powered) return;
    cockpitAudio.playKorryClick();
    setScratchpad((s) => (s.length < 18 ? s + ch : s));
  };

  const handleClr = () => {
    if (!powered) return;
    cockpitAudio.playKorryClick();
    setScratchpad((s) => (s.length > 0 ? s.slice(0, -1) : 'CLR'));
  };

  const assignField = (field: keyof McduData) => {
    if (!powered) return;
    cockpitAudio.playKorryClick();
    if (scratchpad === 'CLR') {
      setScratchpad('');
      return;
    }
    if (!scratchpad.trim()) {
      setScratchpad(data[field]);
      return;
    }
    onChange({ ...data, [field]: scratchpad.trim() });
    setScratchpad('');
  };

  const rows: {
    lLabel?: string;
    lVal?: string;
    lColor?: string;
    lAction?: () => void;
    rLabel?: string;
    rVal?: string;
    rColor?: string;
    rAction?: () => void;
  }[] = (() => {
    if (page === 'MCDU MENU') {
      return [
        { lVal: '<FMGC (REQ)', lColor: 'text-emerald-400', lAction: () => setPage('INIT'), rLabel: 'SELECT', rVal: 'NAV B/UP>', rColor: 'text-white' },
        { lVal: '<ATSU', lColor: 'text-white', lAction: () => setPage('ATC COMM') },
        { lVal: '<AIDS', lColor: 'text-white', lAction: () => setPage('DATA') },
        { lVal: '<CFDS', lColor: 'text-white', lAction: () => setPage('DATA') },
        { rVal: 'OPTIONS>', rColor: 'text-white' },
        { lLabel: 'FLT NBR IN USE', lVal: data.fltNbr, lColor: 'text-emerald-400', rVal: 'RETURN>', rAction: () => setPage('INIT') },
      ];
    }
    if (page === 'INIT') {
      return [
        { lLabel: 'CO RTE', lVal: '------', lColor: 'text-sky-300', rLabel: 'FROM/TO', rVal: data.fromTo, rColor: 'text-sky-300', rAction: () => assignField('fromTo') },
        { lLabel: 'ALTN/CO RTE', lVal: '----/------', lColor: 'text-sky-300', rLabel: 'INIT', rVal: 'REQUEST*', rColor: 'text-amber-300' },
        { lLabel: 'FLT NBR', lVal: data.fltNbr, lColor: 'text-sky-300', lAction: () => assignField('fltNbr'), rLabel: 'IRS', rVal: 'ALIGN IRS>', rColor: 'text-amber-300' },
        { lLabel: 'LAT', lVal: '4338.1N', lColor: 'text-emerald-400', rLabel: 'LONG', rVal: '00122.0E', rColor: 'text-emerald-400' },
        { lLabel: 'COST INDEX', lVal: data.ci, lColor: 'text-sky-300', lAction: () => assignField('ci'), rLabel: 'TROPO', rVal: '36090', rColor: 'text-sky-300' },
        { lLabel: 'CRZ FL/TEMP', lVal: `FL${data.crzFl}/-54°`, lColor: 'text-sky-300', lAction: () => assignField('crzFl'), rLabel: 'GND TEMP', rVal: '18°', rColor: 'text-sky-300' },
      ];
    }
    if (page === 'PERF') {
      return [
        { lLabel: 'V1', lVal: data.v1, lColor: 'text-sky-300', lAction: () => assignField('v1'), rLabel: 'FLP RETR', rVal: 'F=148', rColor: 'text-emerald-400' },
        { lLabel: 'VR', lVal: data.vr, lColor: 'text-sky-300', lAction: () => assignField('vr'), rLabel: 'SLT RETR', rVal: 'S=185', rColor: 'text-emerald-400' },
        { lLabel: 'V2', lVal: data.v2, lColor: 'text-sky-300', lAction: () => assignField('v2'), rLabel: 'CLEAN', rVal: 'O=210', rColor: 'text-emerald-400' },
        { lLabel: 'TRANS ALT', lVal: '5000', lColor: 'text-sky-300', rLabel: 'FLAPS/THS', rVal: '1/UP0.8', rColor: 'text-sky-300' },
        { lLabel: 'THR RED/ACC', lVal: '1980/1980', lColor: 'text-sky-300', rLabel: 'FLEX TO TEMP', rVal: `${data.flxTemp}°`, rColor: 'text-sky-300', rAction: () => assignField('flxTemp') },
        { lVal: '<TO DATA', lColor: 'text-white', rVal: 'NEXT PHASE>', rColor: 'text-white' },
      ];
    }
    if (page === 'F-PLN') {
      const [dep, arr] = data.fromTo.split('/');
      return [
        { lLabel: 'FROM', lVal: `${dep || 'LFBO'}32R`, lColor: 'text-emerald-400', rLabel: 'SPD/ALT', rVal: '148/ 499', rColor: 'text-emerald-400' },
        { lVal: 'KIXAT', lColor: 'text-emerald-400', rVal: '250/FL120', rColor: 'text-emerald-400' },
        { lVal: 'T/C', lColor: 'text-emerald-400', rVal: `.78/FL${data.crzFl}`, rColor: 'text-emerald-400' },
        { lVal: 'T/D', lColor: 'text-emerald-400', rVal: `.78/FL${data.crzFl}`, rColor: 'text-emerald-400' },
        { lLabel: 'DEST', lVal: `${arr || 'EGLL'}27L`, lColor: 'text-emerald-400', rVal: '138/ 80', rColor: 'text-emerald-400' },
        { lLabel: 'DIST', lVal: '482 NM', lColor: 'text-emerald-400', rLabel: 'EFOB', rVal: '3.2', rColor: 'text-emerald-400' },
      ];
    }
    if (page === 'RAD NAV') {
      return [
        { lLabel: 'VOR1/FREQ', lVal: data.vor1Freq, lColor: 'text-sky-300', lAction: () => assignField('vor1Freq'), rLabel: 'CRS', rVal: '270', rColor: 'text-sky-300' },
        { lLabel: 'CRS', lVal: '---', lColor: 'text-sky-300', rLabel: 'FREQ/VOR2', rVal: '115.10', rColor: 'text-sky-300' },
        { lLabel: 'ILS/FREQ', lVal: data.ilsFreq, lColor: 'text-sky-300', lAction: () => assignField('ilsFreq'), rLabel: 'CRS', rVal: '271', rColor: 'text-sky-300' },
        { lLabel: 'ADF1/FREQ', lVal: '382.0', lColor: 'text-sky-300' },
        { lLabel: '', lVal: '' },
        { lVal: '<RETURN', lColor: 'text-white', lAction: () => setPage('INIT') },
      ];
    }
    if (page === 'DIR') {
      return [
        { lLabel: 'DIR TO', lVal: '[     ]', lColor: 'text-amber-300', rLabel: 'DIRECT TO', rVal: 'KIXAT*', rColor: 'text-emerald-400', rAction: () => setPage('F-PLN') },
        { lVal: ' KIXAT', lColor: 'text-emerald-400', rVal: '320° / 18NM', rColor: 'text-emerald-400' },
        { lVal: ' TIMBA', lColor: 'text-emerald-400', rVal: '342° / 84NM', rColor: 'text-emerald-400' },
        { lVal: ' BIG', lColor: 'text-emerald-400', rVal: '355° / 112NM', rColor: 'text-emerald-400' },
        { lLabel: '', lVal: '' },
        { lVal: '<F-PLN', lColor: 'text-white', lAction: () => setPage('F-PLN') },
      ];
    }
    if (page === 'DATA') {
      return [
        { lVal: '<POSITION MONITOR', lColor: 'text-white' },
        { lVal: '<IRS MONITOR', lColor: 'text-white' },
        { lVal: '<GPS MONITOR', lColor: 'text-white' },
        { lLabel: 'A/C TYPE', lVal: 'A320-251N', lColor: 'text-emerald-400', rLabel: 'ENG', rVal: 'LEAP-1A26', rColor: 'text-emerald-400' },
        { lLabel: 'ACTIVE NAV DATA', lVal: 'AIRAC 2612', lColor: 'text-sky-300' },
        { lVal: '<A/C STATUS', lColor: 'text-white' },
      ];
    }
    if (page === 'FUEL PRED') {
      return [
        { lLabel: 'AT', lVal: data.fromTo.split('/')[1] || 'EGLL', lColor: 'text-emerald-400', rLabel: 'EFOB', rVal: '3.2', rColor: 'text-emerald-400' },
        { lLabel: 'RTE RSV/%', lVal: '0.4/5.0', lColor: 'text-sky-300', rLabel: 'GW / CG', rVal: '62.4/28.5', rColor: 'text-emerald-400' },
        { lLabel: 'ALTN', lVal: 'EGKK', lColor: 'text-sky-300', rLabel: 'FOB', rVal: '6.4', rColor: 'text-sky-300' },
        { lLabel: 'FINAL/TIME', lVal: '1.1/0030', lColor: 'text-sky-300', rLabel: 'EXTRA', rVal: '1.7/0045', rColor: 'text-emerald-400' },
        { lLabel: '', lVal: '' },
        { lVal: '<PERF', lColor: 'text-white', lAction: () => setPage('PERF') },
      ];
    }
    if (page === 'SEC F-PLN') {
      return [
        { lVal: '{COPY ACTIVE', lColor: 'text-sky-300', lAction: () => setPage('F-PLN') },
        { lVal: '<SEC F-PLN', lColor: 'text-white' },
        { lVal: '*ACTIVATE SEC', lColor: 'text-amber-300' },
        { lVal: '<DELETE SEC', lColor: 'text-white' },
        { lLabel: '', lVal: '' },
        { lVal: '<RETURN', lColor: 'text-white', lAction: () => setPage('INIT') },
      ];
    }
    if (page === 'ATC COMM') {
      return [
        { lLabel: 'ATC LOGON', lVal: 'CONNECTED: EGTT', lColor: 'text-emerald-400' },
        { lVal: '<REQUEST', lColor: 'text-sky-300' },
        { lVal: '<WHEN CAN WE', lColor: 'text-sky-300' },
        { lVal: '<REPORT', lColor: 'text-sky-300' },
        { lVal: '<MSG RECORD', lColor: 'text-white' },
        { lVal: '<D-ATIS', lColor: 'text-white' },
      ];
    }
    if (page === 'AIRPORT') {
      const [dep, arr] = data.fromTo.split('/');
      return [
        { lLabel: 'DEP ARPT', lVal: dep || 'LFBO', lColor: 'text-emerald-400', rLabel: 'ELEV', rVal: '499 FT', rColor: 'text-emerald-400' },
        { lLabel: 'DEST ARPT', lVal: arr || 'EGLL', lColor: 'text-emerald-400', rLabel: 'ELEV', rVal: '83 FT', rColor: 'text-emerald-400' },
        { lLabel: 'ALTN ARPT', lVal: 'EGKK', lColor: 'text-sky-300', rLabel: 'DIST', rVal: '24 NM', rColor: 'text-emerald-400' },
        { lLabel: 'NEAREST', lVal: 'LFBD / LFMT', lColor: 'text-emerald-400' },
        { lLabel: '', lVal: '' },
        { lVal: '<F-PLN', lColor: 'text-white', lAction: () => setPage('F-PLN') },
      ];
    }
    return [
      { lLabel: 'CRZ', lVal: `FL${data.crzFl}`, lColor: 'text-emerald-400', rLabel: 'OPT / REC MAX', rVal: 'FL372 / FL390', rColor: 'text-emerald-400' },
      { lLabel: 'GPS', lVal: 'GPS PRIMARY', lColor: 'text-emerald-400' },
      { lLabel: 'ACCUR', lVal: 'HIGH', lColor: 'text-emerald-400', rLabel: 'REQUIRED', rVal: '1.00NM', rColor: 'text-sky-300' },
      { lLabel: 'ESTIMATED', lVal: '0.02NM', lColor: 'text-emerald-400' },
      { lLabel: '', lVal: '' },
      { lVal: '<REPORT', lColor: 'text-white' },
    ];
  })();

  const fnKeys: { lbl: string; target: McduPage }[] = [
    { lbl: 'DIR', target: 'DIR' },
    { lbl: 'PROG', target: 'PROG' },
    { lbl: 'PERF', target: 'PERF' },
    { lbl: 'INIT', target: 'INIT' },
    { lbl: 'DATA', target: 'DATA' },
    { lbl: 'F-PLN', target: 'F-PLN' },
    { lbl: 'RAD\nNAV', target: 'RAD NAV' },
    { lbl: 'FUEL\nPRED', target: 'FUEL PRED' },
    { lbl: 'SEC\nF-PLN', target: 'SEC F-PLN' },
    { lbl: 'ATC\nCOMM', target: 'ATC COMM' },
    { lbl: 'MCDU\nMENU', target: 'MCDU MENU' },
    { lbl: 'AIR\nPORT', target: 'AIRPORT' },
  ];

  const alphaKeys = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ/ '.split('');

  return (
    <div className="rounded-md bg-[#344656] border-2 border-[#52687d] p-2 shadow-2xl select-none space-y-1.5">
      {/* Screen + 6L/6R LSKs */}
      <div className="flex items-stretch gap-1">
        <div className="flex flex-col justify-between py-4">
          {rows.map((r, i) => (
            <button
              key={i}
              type="button"
              onClick={r.lAction}
              className="w-4 h-2.5 rounded-[2px] bg-[#141920] border border-slate-500 hover:border-sky-400 active:scale-95 cursor-pointer flex items-center justify-center"
              title={`LSK ${i + 1}L`}
            >
              <span className="w-2.5 h-[1.5px] bg-slate-200" />
            </button>
          ))}
        </div>

        <div
          className={`flex-1 min-h-[154px] rounded bg-[#060a07] border-2 border-[#1b222a] p-1.5 flex flex-col justify-between font-mono ${
            bright ? 'opacity-100' : 'opacity-70'
          }`}
        >
          {powered ? (
            <>
              <div className="text-center text-[8px] font-bold text-white leading-none pb-0.5">
                {page}
              </div>
              <div className="flex-1 flex flex-col justify-between">
                {rows.map((r, i) => (
                  <div key={i} className="flex justify-between items-end leading-none min-h-[16px]">
                    <div>
                      {r.lLabel && <div className="text-[6px] text-slate-400">{r.lLabel}</div>}
                      {r.lVal && (
                        <div className={`text-[8px] font-bold ${r.lColor ?? 'text-white'}`}>
                          {r.lVal}
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      {r.rLabel && <div className="text-[6px] text-slate-400">{r.rLabel}</div>}
                      {r.rVal && (
                        <div className={`text-[8px] font-bold ${r.rColor ?? 'text-white'}`}>
                          {r.rVal}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-slate-800 pt-0.5 text-[8px] text-amber-300 h-3.5 truncate">
                {scratchpad || '_'}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-[9px] text-slate-700">
              OFF
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between py-4">
          {rows.map((r, i) => (
            <button
              key={i}
              type="button"
              onClick={r.rAction}
              className="w-4 h-2.5 rounded-[2px] bg-[#141920] border border-slate-500 hover:border-sky-400 active:scale-95 cursor-pointer flex items-center justify-center"
              title={`LSK ${i + 1}R`}
            >
              <span className="w-2.5 h-[1.5px] bg-slate-200" />
            </button>
          ))}
        </div>
      </div>

      {/* Function Keys + BRT/DIM */}
      <div className="flex gap-1 items-start">
        <div className="flex-1 grid grid-cols-6 gap-0.5">
          {fnKeys.map((fk) => (
            <button
              key={fk.lbl}
              type="button"
              onClick={() => {
                cockpitAudio.playKorryClick();
                setPage(fk.target);
              }}
              className={`korry-squash h-6 rounded-[2px] bg-[#141920] border ${
                fk.target === page ? 'border-sky-400 text-sky-300' : 'border-slate-600 text-slate-100'
              } text-[6px] font-mono font-bold leading-tight whitespace-pre-line cursor-pointer`}
            >
              {fk.lbl}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-0.5">
          <button
            type="button"
            onClick={() => setBright(true)}
            className="w-6 h-6 rounded-[2px] bg-[#141920] border border-slate-600 text-[6px] font-mono text-slate-200 cursor-pointer"
          >
            BRT
          </button>
          <button
            type="button"
            onClick={() => setBright(false)}
            className="w-6 h-6 rounded-[2px] bg-[#141920] border border-slate-600 text-[6px] font-mono text-slate-200 cursor-pointer"
          >
            DIM
          </button>
        </div>
      </div>

      {/* Bottom: Left Numpad + Right A-Z Alpha Grid */}
      <div className="grid grid-cols-12 gap-1 items-start">
        <div className="col-span-5 grid grid-cols-3 gap-0.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '+/-'].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => appendChar(n === '+/-' ? '-' : n)}
              className="korry-squash h-5 rounded-full bg-[#141920] border border-slate-600 text-[8px] font-mono font-bold text-slate-100 cursor-pointer"
            >
              {n}
            </button>
          ))}
        </div>

        <div className="col-span-7 grid grid-cols-5 gap-0.5">
          {alphaKeys.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => appendChar(k)}
              className="korry-squash h-4 rounded-[2px] bg-[#141920] border border-slate-600 text-[7px] font-mono font-bold text-slate-100 cursor-pointer"
            >
              {k === ' ' ? 'SP' : k}
            </button>
          ))}
          <button
            type="button"
            onClick={handleClr}
            className="korry-squash col-span-2 h-4 rounded-[2px] bg-[#141920] border border-amber-500/70 text-[7px] font-mono font-bold text-amber-300 cursor-pointer"
          >
            CLR
          </button>
        </div>
      </div>
    </div>
  );
};
