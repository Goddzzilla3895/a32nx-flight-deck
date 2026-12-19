import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ChevronDown,
  Compass,
  Gauge,
  HelpCircle,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  RotateCcw,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { cockpitAudio } from './sim/cockpitAudio';
import { LimitationsModal } from './sim/LimitationsModal';
import type { McduData } from './McduSimulator';
import type { ThrustDetent } from './CockpitLevers';
import { MainAndGlareshield } from './sim/MainAndGlareshield';
import { OverheadPanels } from './sim/OverheadPanels';
import { PedestalAndSidesticks } from './sim/PedestalAndSidesticks';
import { TrainerBar } from './sim/TrainerBar';
import type { FlightDynamics } from './sim/AvionicsDisplays';
import type { FailureId, SimState } from './sim/simTypes';

interface LiveCockpitSimProps {
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

const DEFAULT_MCDU: McduData = {
  fromTo: 'LFBO/EGLL',
  fltNbr: 'FBW320',
  crzFl: '360',
  ci: '35',
  v1: '142',
  vr: '145',
  v2: '148',
  flxTemp: '54',
  ilsFreq: '110.30',
  vor1Freq: '117.70',
};

const COLD_DARK: SimState = {
  bat1: false,
  bat2: false,
  extPwr: false,
  apuMaster: false,
  apuStart: false,
  apuN: 0,
  apuGen: true,
  gen1: true,
  gen2: true,
  idg1Disc: false,
  idg2Disc: false,
  busTie: true,
  acEssFeedAltn: false,
  galyCab: true,
  ir1: 'OFF',
  ir2: 'OFF',
  ir3: 'OFF',
  adr1: true,
  adr2: true,
  adr3: true,
  irAligned: false,
  elac1: true,
  sec1: true,
  fac1: true,
  elac2: true,
  sec2: true,
  sec3: true,
  fac2: true,
  hydEng1: true,
  hydBlueElec: true,
  hydPtu: true,
  hydEng2: true,
  hydYellowElec: false,
  pack1: true,
  pack2: true,
  packFlow: 'NORM',
  eng1Bleed: true,
  eng2Bleed: true,
  apuBleed: false,
  xBleed: 'AUTO',
  hotAir: true,
  ckptTemp: 22,
  fwdTemp: 22,
  aftTemp: 22,
  fireEng1: false,
  fireApu: false,
  fireEng2: false,
  fuelL1: false,
  fuelL2: false,
  fuelModeAuto: true,
  fuelCtr1: false,
  fuelCtr2: false,
  fuelXFeed: false,
  fuelR1: false,
  fuelR2: false,
  wingAntiIce: false,
  eng1AntiIce: false,
  eng2AntiIce: false,
  strobe: 'OFF',
  beacon: false,
  wingLt: false,
  navLogo: false,
  rwyTurnOff: false,
  landLt: false,
  noseLt: 'OFF',
  annLt: 'BRT',
  domeLt: 'DIM',
  seatBelts: false,
  noSmoking: false,
  emerExit: 'OFF',
  crewSupply: true,
  wiperCapt: 'OFF',
  gpwsTerr: true,
  gpwsSys: true,
  rcdrGndCtl: false,
  fd: false,
  ls: false,
  cstr: false,
  wpt: false,
  vorD: false,
  ndb: false,
  arpt: false,
  ndMode: 'ARC',
  ndRange: 40,
  qnhStd: false,
  qnhVal: 1013,
  spdManaged: true,
  spdVal: 250,
  machMode: false,
  hdgManaged: true,
  hdgVal: 270,
  trkFpa: false,
  altManaged: false,
  altVal: 5000,
  vsVal: 0,
  vsManaged: true,
  ap1: false,
  ap2: false,
  athr: false,
  loc: false,
  appr: false,
  exped: false,
  masterWarn: false,
  masterCaut: false,
  gearDown: true,
  autobrake: 'OFF',
  thrust1: 'IDLE',
  thrust2: 'IDLE',
  pitchTrim: 0.0,
  rudderTrim: 0.0,
  engMode: 'NORM',
  eng1Master: false,
  eng2Master: false,
  eng1N1: 0,
  eng2N1: 0,
  flaps: '0',
  speedbrake: 'RET',
  parkBrake: true,
  ecamPage: 'ELEC',
  vhf1Active: '118.100',
  vhf1Stby: '121.900',
  squawk: '2000',
  tcasMode: 'STBY',
  ratManOn: false,
  cabPressAuto: true,
  ldgElev: 'AUTO',
  ditching: false,
  evacCmd: false,
  cargoSmokeFwdDisch: false,
  cargoSmokeAftDisch: false,
  fireEng1Agent1: false,
  wxRadarSys: '1',
  wxRadarTilt: 0,
  swAttHdg: 'NORM',
  swAirData: 'NORM',
  swEisDmc: 'NORM',
  swEcamNd: 'NORM',
  activeFailures: [],
  ecamCleared: false,
  mcdu: DEFAULT_MCDU,
};

const TURNAROUND: SimState = {
  ...COLD_DARK,
  bat1: true,
  bat2: true,
  extPwr: true,
  ir1: 'NAV',
  ir2: 'NAV',
  ir3: 'NAV',
  irAligned: true,
  navLogo: true,
  seatBelts: true,
  noSmoking: true,
  emerExit: 'ARM',
  fd: true,
  wpt: true,
  altVal: 12000,
};

const READY_TAKEOFF: SimState = {
  ...TURNAROUND,
  extPwr: false,
  apuMaster: true,
  apuStart: true,
  apuN: 100,
  apuBleed: true,
  fuelL1: true,
  fuelL2: true,
  fuelR1: true,
  fuelR2: true,
  beacon: true,
  strobe: 'AUTO',
  landLt: true,
  noseLt: 'T.O',
  eng1Master: true,
  eng2Master: true,
  eng1N1: 19.8,
  eng2N1: 19.8,
  flaps: '1',
  pitchTrim: 0.8,
  autobrake: 'MAX',
  athr: true,
  tcasMode: 'TA/RA',
  ecamPage: 'ENG',
};

const CRUISE_STATE: SimState = {
  ...READY_TAKEOFF,
  apuMaster: false,
  apuStart: false,
  apuN: 0,
  apuBleed: false,
  landLt: false,
  noseLt: 'OFF',
  gearDown: false,
  flaps: '0',
  parkBrake: false,
  autobrake: 'OFF',
  thrust1: 'CL',
  thrust2: 'CL',
  eng1N1: 84.2,
  eng2N1: 84.2,
  ap1: true,
  athr: true,
  qnhStd: true,
  machMode: true,
  spdVal: 78,
  altVal: 36000,
  ecamPage: 'F/CTL',
};

const TAXI_OUT_STATE: SimState = {
  ...READY_TAKEOFF,
  parkBrake: false,
  landLt: false,
  noseLt: 'TAXI',
  strobe: 'AUTO',
  tcasMode: 'TA/RA',
  ecamPage: 'WHEEL',
};

const LINEUP_STATE: SimState = {
  ...READY_TAKEOFF,
  parkBrake: false,
  landLt: true,
  noseLt: 'T.O',
  strobe: 'ON',
  tcasMode: 'TA/RA',
  ecamPage: 'ENG',
};

const CLIMB_STATE: SimState = {
  ...CRUISE_STATE,
  machMode: false,
  spdVal: 290,
  altVal: 18000,
  ecamPage: 'ENG',
};

const APPROACH_STATE: SimState = {
  ...READY_TAKEOFF,
  apuMaster: false,
  apuStart: false,
  apuN: 0,
  apuBleed: false,
  parkBrake: false,
  gearDown: true,
  flaps: '3',
  autobrake: 'MED',
  ls: true,
  appr: true,
  ap1: true,
  athr: true,
  qnhStd: false,
  spdManaged: false,
  spdVal: 145,
  altVal: 2500,
  ecamPage: 'WHEEL',
};

const SCENARIOS: {
  label: string;
  sim: SimState;
  dyn: FlightDynamics;
}[] = [
  { label: 'Cold & Dark (Gate)', sim: COLD_DARK, dyn: { ias: 0, alt: 500, vs: 0, hdg: 270, pitch: 0, roll: 0, fob: 6400 } },
  { label: 'Turnaround (EXT PWR)', sim: TURNAROUND, dyn: { ias: 0, alt: 500, vs: 0, hdg: 270, pitch: 0, roll: 0, fob: 6400 } },
  { label: 'Taxi Out (Brakes Off)', sim: TAXI_OUT_STATE, dyn: { ias: 18, alt: 500, vs: 0, hdg: 270, pitch: 0, roll: 0, fob: 6350 } },
  { label: 'Takeoff Lineup (RWY)', sim: LINEUP_STATE, dyn: { ias: 0, alt: 500, vs: 0, hdg: 270, pitch: 0, roll: 0, fob: 6300 } },
  { label: 'Climb (FL180)', sim: CLIMB_STATE, dyn: { ias: 290, alt: 14200, vs: 2200, hdg: 270, pitch: 8, roll: 0, fob: 5900 } },
  { label: 'Cruise (FL360)', sim: CRUISE_STATE, dyn: { ias: 250, alt: 36000, vs: 0, hdg: 270, pitch: 2, roll: 0, fob: 4800 } },
  { label: 'ILS Approach (2500 FT)', sim: APPROACH_STATE, dyn: { ias: 145, alt: 2500, vs: -700, hdg: 270, pitch: -2.5, roll: 0, fob: 3200 } },
];

export const LiveCockpitSim: React.FC<LiveCockpitSimProps> = ({
  isFullscreen = false,
  onToggleFullscreen,
}) => {
  const [sim, setSim] = useState<SimState>(TURNAROUND);
  const [openMenu, setOpenMenu] = useState<'view' | 'state' | 'sys' | 'training' | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [nightMode, setNightMode] = useState(false);
  const [limitsOpen, setLimitsOpen] = useState(false);
  const [oralInfoOpen, setOralInfoOpen] = useState(false);
  const [toasts, setToasts] = useState<{ id: number; text: string; tone: 'sky' | 'emerald' | 'amber' | 'rose' }[]>([]);

  const pushToast = useCallback((text: string, tone: 'sky' | 'emerald' | 'amber' | 'rose' = 'sky') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);
  const [dyn, setDyn] = useState<FlightDynamics>({
    ias: 0,
    alt: 500,
    vs: 0,
    hdg: 270,
    pitch: 0,
    roll: 0,
    fob: 6400,
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const ovhdRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const pedRef = useRef<HTMLDivElement>(null);

  const [transform, setTransform] = useState({ scale: 0.75, x: 0, y: 0 });
  const [isAnimating, setIsAnimating] = useState(false);

  // Track all active pointers so 2-finger pinch on iPad works even if a finger starts on a button
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragRef = useRef<{
    x: number;
    y: number;
    tx: number;
    ty: number;
    moved: number;
    captured: boolean;
  } | null>(null);
  const pinchRef = useRef<{
    dist: number;
    midX: number;
    midY: number;
    scale: number;
    tx: number;
    ty: number;
  } | null>(null);

  // Derived Electrical, Bleed, Hydraulic & Flight Control States
  const hasDcPower = sim.bat1 || sim.bat2;
  const eng1Running = sim.eng1N1 >= 18;
  const eng2Running = sim.eng2N1 >= 18;
  const apuAvail = sim.apuN >= 98;
  const hasAcPower =
    sim.extPwr ||
    (apuAvail && sim.apuGen) ||
    (eng1Running && sim.gen1 && !sim.idg1Disc) ||
    (eng2Running && sim.gen2 && !sim.idg2Disc);

  const hasBleed1 =
    (eng1Running && sim.eng1Bleed) ||
    (apuAvail && sim.apuBleed) ||
    (eng2Running && sim.eng2Bleed && sim.xBleed !== 'SHUT');
  const hasBleed2 =
    (eng2Running && sim.eng2Bleed) ||
    (apuAvail && sim.apuBleed && sim.xBleed !== 'SHUT') ||
    (eng1Running && sim.eng1Bleed && sim.xBleed !== 'SHUT');

  const hydYellowPsi = (eng2Running && sim.hydEng2) || (hasAcPower && sim.hydYellowElec) ? 3000 : 0;
  const hydGreenPsi =
    (eng1Running && sim.hydEng1) || (sim.hydPtu && hydYellowPsi >= 3000) ? 3000 : 0;
  const hydBluePsi = hasAcPower && sim.hydBlueElec ? 3000 : 0;

  const fltCtlLaw = useMemo(() => {
    if (!sim.elac1 && !sim.elac2 && !sim.sec1 && !sim.sec2 && !sim.sec3) return 'DIRECT LAW';
    if ((!sim.elac1 && !sim.elac2) || (!sim.fac1 && !sim.fac2)) return 'ALT LAW';
    return 'NORMAL LAW';
  }, [sim.elac1, sim.elac2, sim.sec1, sim.sec2, sim.sec3, sim.fac1, sim.fac2]);

  // Interconnected Systems + Flight Physics Loop
  useEffect(() => {
    const timer = setInterval(() => {
      setSim((prev) => {
        let next = prev;
        let changed = false;

        // APU spool requires Master + Start + DC Power + no Fire
        const targetApu =
          prev.apuMaster && prev.apuStart && !prev.fireApu && (prev.bat1 || prev.bat2) ? 100 : 0;
        if (prev.apuN !== targetApu) {
          const step = targetApu > prev.apuN ? 8 : -10;
          const nextN = Math.max(0, Math.min(100, prev.apuN + step));
          if (nextN !== prev.apuN) {
            next = { ...next, apuN: nextN };
            changed = true;
          }
        }

        const n1For = (d: ThrustDetent) =>
          d === 'TOGA' ? 96.5 : d === 'FLX' ? 89.4 : d === 'CL' ? 84.2 : d === 'REV' ? 55.0 : 19.8;

        // Engine 1 requires: Master ON, Fuel (L1/L2 or X-Feed from R), Bleed (APU/ENG2), and IGN/START (or already running)
        const hasFuel1 = prev.fuelL1 || prev.fuelL2 || (prev.fuelXFeed && (prev.fuelR1 || prev.fuelR2));
        const hasStartBleed1 =
          (prev.apuBleed && prev.apuN >= 95) || (prev.eng2N1 >= 18 && prev.eng2Bleed && prev.xBleed !== 'SHUT');
        const canRun1 =
          prev.eng1Master &&
          !prev.fireEng1 &&
          hasFuel1 &&
          (prev.eng1N1 >= 18 || (prev.engMode === 'IGN/START' && hasStartBleed1) || (prev.eng1N1 > 0 && hasStartBleed1));
        const t1 = canRun1
          ? n1For(prev.thrust1)
          : prev.eng1Master && prev.engMode === 'CRANK' && hasStartBleed1
            ? 12.0
            : 0;

        if (Math.abs(prev.eng1N1 - t1) > 0.2) {
          const d = t1 - prev.eng1N1;
          next = {
            ...next,
            eng1N1: Number((Math.abs(d) < 1.5 ? t1 : prev.eng1N1 + Math.sign(d) * 2.4).toFixed(1)),
          };
          changed = true;
        }

        // Engine 2 requires: Master ON, Fuel (R1/R2 or X-Feed from L), Bleed (APU/ENG1), and IGN/START (or already running)
        const hasFuel2 = prev.fuelR1 || prev.fuelR2 || (prev.fuelXFeed && (prev.fuelL1 || prev.fuelL2));
        const hasStartBleed2 =
          (prev.apuBleed && prev.apuN >= 95 && prev.xBleed !== 'SHUT') || (prev.eng1N1 >= 18 && prev.eng1Bleed && prev.xBleed !== 'SHUT');
        const canRun2 =
          prev.eng2Master &&
          !prev.fireEng2 &&
          hasFuel2 &&
          (prev.eng2N1 >= 18 || (prev.engMode === 'IGN/START' && hasStartBleed2) || (prev.eng2N1 > 0 && hasStartBleed2));
        const t2 = canRun2
          ? n1For(prev.thrust2)
          : prev.eng2Master && prev.engMode === 'CRANK' && hasStartBleed2
            ? 12.0
            : 0;

        if (Math.abs(prev.eng2N1 - t2) > 0.2) {
          const d = t2 - prev.eng2N1;
          next = {
            ...next,
            eng2N1: Number((Math.abs(d) < 1.5 ? t2 : prev.eng2N1 + Math.sign(d) * 2.4).toFixed(1)),
          };
          changed = true;
        }

        // ADIRS Alignment
        const anyIr = prev.ir1 !== 'OFF' || prev.ir2 !== 'OFF' || prev.ir3 !== 'OFF';
        if (!anyIr && prev.irAligned) {
          next = { ...next, irAligned: false };
          changed = true;
        } else if (anyIr && hasDcPower && !prev.irAligned) {
          next = { ...next, irAligned: true };
          changed = true;
        }

        return changed ? next : prev;
      });

      setDyn((prev) => {
        const avgN1 = (sim.eng1N1 + sim.eng2N1) / 2;
        const moving = !sim.parkBrake && avgN1 > 20;
        const targetIas = !moving
          ? 0
          : sim.athr
            ? sim.machMode
              ? sim.spdVal * 3.2
              : sim.spdVal
            : sim.thrust1 === 'TOGA'
              ? 320
              : sim.thrust1 === 'FLX'
                ? 280
                : sim.thrust1 === 'CL'
                  ? 250
                  : 140;

        const nextIas = Math.max(0, prev.ias + (targetIas - prev.ias) * 0.06);
        const airborne = !sim.gearDown || nextIas > 145;
        const targetAlt = airborne ? sim.altVal : 500;
        const altDiff = targetAlt - prev.alt;
        const nextVs = airborne ? Math.max(-3000, Math.min(3000, altDiff * 1.5)) : 0;
        const nextAlt = Math.max(500, prev.alt + nextVs * (0.25 / 60));

        const targetHdg = sim.hdgManaged ? 270 : sim.hdgVal;
        const hdgDiff = ((targetHdg - prev.hdg + 540) % 360) - 180;
        const nextHdg = (prev.hdg + hdgDiff * 0.08 + 360) % 360;
        const nextRoll = Math.max(-25, Math.min(25, hdgDiff * 0.35));
        const nextPitch = airborne ? Math.max(-5, Math.min(15, nextVs / 220)) : 0;
        const fuelBurn = (sim.eng1N1 + sim.eng2N1) * 0.008;

        return {
          ias: nextIas,
          alt: nextAlt,
          vs: nextVs,
          hdg: nextHdg,
          pitch: nextPitch,
          roll: nextRoll,
          fob: Math.max(0, prev.fob - fuelBurn),
        };
      });
    }, 250);
    return () => clearInterval(timer);
  }, [
    hasDcPower,
    sim.eng1N1,
    sim.eng2N1,
    sim.parkBrake,
    sim.athr,
    sim.machMode,
    sim.spdVal,
    sim.thrust1,
    sim.gearDown,
    sim.altVal,
    sim.hdgManaged,
    sim.hdgVal,
  ]);

  const clampScale = (s: number) => Math.min(4.5, Math.max(0.25, s));

  const focusZone = useCallback(
    (zone: 'all' | 'ovhd' | 'main' | 'pedestal', animate = true) => {
      const c = containerRef.current;
      const stage = stageRef.current;
      if (!c || !stage) return;

      const cw = c.clientWidth;
      const ch = c.clientHeight;
      if (!cw || !ch) return;

      const targetEl =
        zone === 'ovhd'
          ? ovhdRef.current
          : zone === 'main'
            ? mainRef.current
            : zone === 'pedestal'
              ? pedRef.current
              : stage;

      if (!targetEl) return;

      const bx = targetEl === stage ? 0 : targetEl.offsetLeft;
      const by = targetEl === stage ? 0 : targetEl.offsetTop;
      const bw = targetEl.offsetWidth || 1200;
      const bh = targetEl.offsetHeight || 1600;

      const s = clampScale(Math.min((cw * 0.94) / bw, (ch * 0.9) / bh));
      setIsAnimating(animate);
      setTransform({
        scale: s,
        x: cw / 2 - (bx + bw / 2) * s,
        y: ch / 2 - (by + bh / 2) * s,
      });
    },
    []
  );

  const focusSubRect = useCallback(
    (bx: number, by: number, bw: number, bh: number) => {
      const c = containerRef.current;
      if (!c) return;
      const cw = c.clientWidth;
      const ch = c.clientHeight;
      if (!cw || !ch) return;
      const s = clampScale(Math.min((cw * 0.9) / bw, (ch * 0.85) / bh));
      setIsAnimating(true);
      setTransform({
        scale: s,
        x: cw / 2 - (bx + bw / 2) * s,
        y: ch / 2 - (by + bh / 2) * s,
      });
    },
    []
  );

  // Default to Glareshield & Main Panel on mount so buttons are immediately readable on iPad & laptop
  useEffect(() => {
    const id = requestAnimationFrame(() => focusZone('main', false));
    return () => cancelAnimationFrame(id);
  }, [focusZone]);

  const zoomAt = (factor: number, cx: number, cy: number, animate = false) => {
    const c = containerRef.current;
    if (!c) return;
    const r = c.getBoundingClientRect();
    const px = cx - r.left;
    const py = cy - r.top;
    setIsAnimating(animate);
    setTransform((prev) => {
      const ns = clampScale(prev.scale * factor);
      const ratio = ns / prev.scale;
      return { scale: ns, x: px - (px - prev.x) * ratio, y: py - (py - prev.y) * ratio };
    });
  };

  // Capture-phase / bubble-phase pointer handlers that NEVER block button taps or 2-finger iPad pinch
  const handlePointerDown = (e: React.PointerEvent) => {
    const target = e.target as HTMLElement;
    if (!target.closest('[data-menu-root]')) {
      setOpenMenu(null);
    }
    if (target.closest('[data-hud], [data-lever-drag]')) return;

    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setIsAnimating(false);

    if (pointersRef.current.size === 1) {
      dragRef.current = {
        x: e.clientX,
        y: e.clientY,
        tx: transform.x,
        ty: transform.y,
        moved: 0,
        captured: false,
      };
      pinchRef.current = null;
    } else if (pointersRef.current.size === 2) {
      dragRef.current = null;
      const pts = Array.from(pointersRef.current.values());
      const rect = containerRef.current?.getBoundingClientRect() ?? { left: 0, top: 0 };
      pinchRef.current = {
        dist: Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)),
        midX: (pts[0].x + pts[1].x) / 2 - rect.left,
        midY: (pts[0].y + pts[1].y) / 2 - rect.top,
        scale: transform.scale,
        tx: transform.x,
        ty: transform.y,
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      const rect = containerRef.current?.getBoundingClientRect() ?? { left: 0, top: 0 };
      const mx = (pts[0].x + pts[1].x) / 2 - rect.left;
      const my = (pts[0].y + pts[1].y) / 2 - rect.top;
      const p = pinchRef.current;
      const ns = clampScale(p.scale * (dist / p.dist));
      const r = ns / p.scale;
      setTransform({
        scale: ns,
        x: p.midX - (p.midX - p.tx) * r + (mx - p.midX),
        y: p.midY - (p.midY - p.ty) * r + (my - p.midY),
      });
    } else if (pointersRef.current.size === 1 && dragRef.current) {
      const d = dragRef.current;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      d.moved = Math.max(d.moved, Math.hypot(dx, dy));
      // Only start panning once finger/mouse moves > 8px so taps on buttons fire cleanly!
      if (d.moved > 8) {
        if (!d.captured) {
          d.captured = true;
          try {
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }
        setTransform((prev) => ({ ...prev, x: d.tx + dx, y: d.ty + dy }));
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) pinchRef.current = null;
    if (pointersRef.current.size === 0) dragRef.current = null;
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden bg-[#06090f]">
      {/* Stationary Single-Row Submenu Bar (fixed h-11, never wraps or jumps) */}
      <div
        data-menu-root
        className="h-11 shrink-0 flex items-center justify-between gap-2 px-3 bg-slate-900/95 border-b border-slate-800 z-30 select-none"
      >
        <div className="flex items-center gap-1.5">
          {/* View Submenu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'view' ? null : 'view'))}
              className="korry-squash h-8 px-2.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-sky-400" />
              <span>View</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
            {openMenu === 'view' && (
              <div className="animate-menu-in origin-top-left absolute left-0 top-10 w-48 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-1 z-50 space-y-0.5">
                {(
                  [
                    ['all', 'Full Cockpit'],
                    ['ovhd', 'Overhead Panel'],
                    ['main', 'Glareshield & Main'],
                    ['pedestal', 'Pedestal & Sidesticks'],
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      focusZone(id, true);
                      setOpenMenu(null);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-sky-500/20 hover:text-sky-200 cursor-pointer"
                  >
                    {lbl}
                  </button>
                ))}
                <div className="border-t border-slate-800 my-1" />
                <div className="px-3 py-1 text-[9px] font-bold uppercase text-slate-500">
                  1-Tap Panel Bookmarks
                </div>
                {(
                  [
                    ['ADIRS', 180, 140, 260, 220],
                    ['ELEC & FUEL', 380, 220, 440, 240],
                    ['FCU (Autopilot)', 340, 620, 520, 140],
                    ['PFD / ND / ECAM', 30, 740, 1140, 250],
                    ['MCDU & Throttles', 220, 1020, 760, 420],
                  ] as const
                ).map(([lbl, x, y, w, h]) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => {
                      focusSubRect(x, y, w, h);
                      setOpenMenu(null);
                    }}
                    className="w-full text-left px-3 py-1.5 rounded-lg text-[11px] font-medium text-sky-300 hover:bg-sky-500/20 cursor-pointer"
                  >
                    {lbl}
                  </button>
                ))}
                <div className="border-t border-slate-800 my-1" />
                <button
                  type="button"
                  onClick={() => {
                    setNightMode((n) => !n);
                    setOpenMenu(null);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                >
                  {nightMode ? '☀ Day Lighting' : '🌙 Night Storm Lighting'}
                </button>
              </div>
            )}
          </div>

          {/* Aircraft State Submenu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'state' ? null : 'state'))}
              className="h-8 px-2.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-emerald-400" />
              <span>State</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
            {openMenu === 'state' && (
              <div className="animate-menu-in origin-top-left absolute left-0 top-10 w-52 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-1 z-50 space-y-0.5">
                {SCENARIOS.map((sc) => (
                  <button
                    key={sc.label}
                    type="button"
                    onClick={() => {
                      cockpitAudio.playKorryClick();
                      setSim(sc.sim);
                      setDyn(sc.dyn);
                      pushToast(`Scenario: ${sc.label}`, 'emerald');
                      setOpenMenu(null);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-emerald-500/20 hover:text-emerald-200 cursor-pointer"
                  >
                    {sc.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Systems Health Submenu (fixed width, zero layout shift) */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'sys' ? null : 'sys'))}
              className="h-8 w-24 justify-center rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Activity className={`w-3.5 h-3.5 ${hasAcPower ? 'text-emerald-400' : 'text-amber-400'}`} />
              <span>Systems</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
            {openMenu === 'sys' && (
              <div className="animate-menu-in origin-top-left absolute left-0 top-10 w-56 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-3 z-50 font-mono text-[11px] space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-400">DC BUS:</span>
                  <span className={hasDcPower ? 'text-emerald-400' : 'text-rose-400'}>{hasDcPower ? '28V OK' : 'OFF'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">AC BUS:</span>
                  <span className={hasAcPower ? 'text-emerald-400' : 'text-amber-400'}>{hasAcPower ? '115V OK' : 'OFF'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">BLEED:</span>
                  <span className={hasBleed1 || hasBleed2 ? 'text-sky-300' : 'text-amber-400'}>
                    {hasBleed1 || hasBleed2 ? 'AVAIL' : 'NONE'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">HYD G/B/Y:</span>
                  <span className="text-emerald-400">{hydGreenPsi}/{hydBluePsi}/{hydYellowPsi}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Training Submenu, Sound & Fullscreen Toggle */}
        <div className="flex items-center gap-1.5">
          <TrainerBar
            sim={sim}
            isMenuOpen={openMenu === 'training'}
            onToggleMenu={() => setOpenMenu((m) => (m === 'training' ? null : 'training'))}
            onCloseMenu={() => setOpenMenu(null)}
            onInjectFailure={(id: FailureId) => {
              const adding = !sim.activeFailures.includes(id);
              const isWarn = id === 'ENG_1_FIRE' || id === 'CAB_PR_EXCESS_ALT';
              if (adding) {
                if (isWarn) {
                  cockpitAudio.playMasterWarning();
                  pushToast(`MASTER WARN: ${id.replace(/_/g, ' ')}`, 'rose');
                } else {
                  cockpitAudio.playSingleChime();
                  pushToast(`ECAM CAUTION: ${id.replace(/_/g, ' ')}`, 'amber');
                }
              }
              setSim((s) => ({
                ...s,
                ecamCleared: false,
                masterWarn: adding && isWarn ? true : s.masterWarn,
                masterCaut: adding && !isWarn ? true : s.masterCaut,
                activeFailures: adding
                  ? [...s.activeFailures, id]
                  : s.activeFailures.filter((x) => x !== id),
              }));
            }}
            onClearFailures={() => {
              setSim((s) => ({
                ...s,
                activeFailures: [],
                ecamCleared: false,
                masterWarn: false,
                masterCaut: false,
              }));
              pushToast('All ECAM failures cleared', 'emerald');
            }}
            onResetForDrill={(preset) => {
              const sc = preset === 'cruise' ? SCENARIOS[5] : SCENARIOS[0];
              setSim(sc.sim);
              setDyn(sc.dyn);
              pushToast(`Drill ready (${sc.label})`, 'sky');
            }}
          />

          <button
            type="button"
            onClick={() => setLimitsOpen(true)}
            className="korry-squash h-8 px-2.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
            title="A320neo Limitations & Speeds"
          >
            <Gauge className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Limits</span>
          </button>

          <button
            type="button"
            onClick={() => setOralInfoOpen((o) => !o)}
            className={`korry-squash h-8 w-8 rounded-lg border inline-flex items-center justify-center cursor-pointer ${
              oralInfoOpen
                ? 'bg-sky-500/25 text-sky-200 border-sky-400'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
            }`}
            title="Oral Exam Quick Notes"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !soundOn;
              setSoundOn(next);
              cockpitAudio.enabled = next;
              if (next) cockpitAudio.playKorryClick();
            }}
            className="korry-squash h-8 w-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 inline-flex items-center justify-center cursor-pointer"
            title={soundOn ? 'Mute Cockpit Audio' : 'Enable Cockpit Audio'}
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
          </button>

          {onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="korry-squash h-8 px-2.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Cockpit'}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 text-sky-400" /> : <Maximize2 className="w-3.5 h-3.5 text-sky-400" />}
              <span className="hidden md:inline">{isFullscreen ? 'Exit Full' : 'Fullscreen'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Scratch-built Pan & Zoom Cockpit Stage */}
      <div
        ref={containerRef}
        onWheel={(e) => {
          e.preventDefault();
          zoomAt(e.deltaY < 0 ? 1.16 : 1 / 1.16, e.clientX, e.clientY, false);
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ touchAction: 'none' }}
        className="relative flex-1 w-full overflow-hidden select-none cursor-grab active:cursor-grabbing"
      >
        <div
          ref={stageRef}
          style={{
            width: 1200,
            transformOrigin: '0 0',
            transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
            transition: isAnimating ? 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
          }}
          className={`space-y-4 p-4 will-change-transform transition-all duration-300 ${
            nightMode ? 'brightness-75 contrast-125 sepia-[0.25]' : ''
          }`}
        >
          <div ref={ovhdRef}>
            <OverheadPanels
              sim={sim}
              setSim={setSim}
              hasDcPower={hasDcPower}
              apuAvail={apuAvail}
              eng1Running={eng1Running}
              eng2Running={eng2Running}
            />
          </div>
          <div ref={mainRef}>
            <MainAndGlareshield
              sim={sim}
              dyn={dyn}
              setSim={setSim}
              hasDcPower={hasDcPower}
              hasAcPower={hasAcPower}
              apuAvail={apuAvail}
              fltCtlLaw={fltCtlLaw}
            />
          </div>
          <div ref={pedRef}>
            <PedestalAndSidesticks
              sim={sim}
              setSim={setSim}
              hasPower={hasAcPower || hasDcPower}
              fltCtlLaw={fltCtlLaw}
              apuAvail={apuAvail}
              eng1Running={eng1Running}
              eng2Running={eng2Running}
            />
          </div>
        </div>

        {/* Toast Stack (High-Craft Feedback) */}
        <div className="pointer-events-none fixed bottom-16 left-4 z-40 flex flex-col gap-1.5 max-w-[280px]">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`animate-toast-in px-3 py-2 rounded-xl border backdrop-blur-md shadow-xl font-mono text-[11px] font-semibold ${
                t.tone === 'rose'
                  ? 'bg-rose-950/90 border-rose-500/60 text-rose-200'
                  : t.tone === 'amber'
                    ? 'bg-amber-950/90 border-amber-500/60 text-amber-200'
                    : t.tone === 'emerald'
                      ? 'bg-emerald-950/90 border-emerald-500/60 text-emerald-200'
                      : 'bg-slate-900/95 border-sky-500/50 text-sky-200'
              }`}
            >
              {t.text}
            </div>
          ))}
        </div>

        {/* Floating Zoom HUD (44px+ iPad touch targets) */}
        <div
          data-hud
          className="absolute bottom-4 left-4 z-30 flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-900/95 border border-slate-700/80 shadow-xl backdrop-blur"
        >
          <button
            type="button"
            onClick={() => {
              const r = containerRef.current?.getBoundingClientRect();
              if (r) zoomAt(1 / 1.35, r.left + r.width / 2, r.top + r.height / 2, true);
            }}
            className="w-11 h-11 flex items-center justify-center rounded-xl text-slate-200 hover:bg-slate-800 active:scale-95"
          >
            <Minus className="w-5 h-5" />
          </button>
          <span className="min-w-[3.2rem] text-center font-mono text-xs font-bold text-slate-200">
            {Math.round(transform.scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => {
              const r = containerRef.current?.getBoundingClientRect();
              if (r) zoomAt(1.35, r.left + r.width / 2, r.top + r.height / 2, true);
            }}
            className="w-11 h-11 flex items-center justify-center rounded-xl text-slate-200 hover:bg-slate-800 active:scale-95"
          >
            <Plus className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => focusZone('all', true)}
            className="w-11 h-11 flex items-center justify-center rounded-xl text-slate-200 hover:bg-slate-800 active:scale-95"
            title="Fit Full Cockpit"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
      <LimitationsModal isOpen={limitsOpen} onClose={() => setLimitsOpen(false)} />

      {oralInfoOpen && (
        <div className="fixed top-14 right-4 z-40 w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-slate-900/95 border border-sky-500/50 p-3.5 shadow-2xl backdrop-blur-md space-y-2 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
            <span className="font-bold text-sky-300 uppercase tracking-wider text-[11px]">
              Oral Exam Quick Notes
            </span>
            <button
              type="button"
              onClick={() => setOralInfoOpen(false)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              ✕
            </button>
          </div>
          <ul className="space-y-1.5 text-slate-300 text-[11px] leading-snug">
            <li><strong className="text-white">Lights-Out Philosophy:</strong> Extinguished = Normal/Auto; White = Manual OFF; Blue = Crew ON; Amber = FAULT.</li>
            <li><strong className="text-white">Engine Start Interlocks:</strong> Requires Fuel Pumps, Bleed Air (APU/X-Bleed), &amp; ENG MODE at IGN/START.</li>
            <li><strong className="text-white">Hydraulics:</strong> Green (ENG 1 or PTU), Blue (AC Elec), Yellow (ENG 2 or Y Elec).</li>
            <li><strong className="text-white">Flight Laws:</strong> Normal Law → Alt Law (if ELAC 1+2 or FAC 1+2 lost) → Direct Law.</li>
          </ul>
        </div>
      )}
    </div>
  );
};
