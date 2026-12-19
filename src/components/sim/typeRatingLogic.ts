import type { SimState } from './simTypes';

export interface EcamActionLine {
  text: string;
  color: 'red' | 'amber' | 'cyan' | 'green';
}

export interface FlowStep {
  id: string;
  label: string;
  hint: string;
  check: (sim: SimState) => boolean;
}

export interface TrainingFlow {
  id: string;
  title: string;
  steps: FlowStep[];
}

export function getEcamActions(sim: SimState): EcamActionLine[] {
  const lines: EcamActionLine[] = [];

  if (sim.activeFailures.includes('ENG_1_FIRE')) {
    lines.push({ text: 'ENG 1 FIRE', color: 'red' });
    if (sim.thrust1 !== 'IDLE') lines.push({ text: ' -THR LEVER 1.....IDLE', color: 'cyan' });
    if (sim.eng1Master) lines.push({ text: ' -ENG MASTER 1.....OFF', color: 'cyan' });
    if (!sim.fireEng1) lines.push({ text: ' -ENG 1 FIRE PB...PUSH', color: 'cyan' });
    if (sim.fireEng1 && !sim.fireEng1Agent1) {
      lines.push({ text: ' -AGENT 1........DISCH', color: 'cyan' });
    }
    if (!sim.eng1Master && sim.fireEng1 && sim.fireEng1Agent1) {
      lines.push({ text: ' -FIRE EXTINGUISHED', color: 'green' });
    }
  }

  if (sim.activeFailures.includes('GEN_1_FAULT')) {
    lines.push({ text: 'ELEC GEN 1 FAULT', color: 'amber' });
    if (sim.gen1) lines.push({ text: ' -GEN 1............OFF', color: 'cyan' });
    if (!sim.gen1) lines.push({ text: ' -APU GEN / BUS TIE OK', color: 'green' });
  }

  if (sim.activeFailures.includes('HYD_G_Y_LO_PR')) {
    lines.push({ text: 'HYD G + Y SYS LO PR', color: 'amber' });
    if (!sim.ratManOn) lines.push({ text: ' -RAT MAN ON......PRESS', color: 'cyan' });
    if (sim.hydPtu) lines.push({ text: ' -PTU..............OFF', color: 'cyan' });
    if (!sim.hydEng1 || !sim.hydEng2) lines.push({ text: ' -ENG 1+2 PUMPS....OFF', color: 'green' });
  }

  if (sim.activeFailures.includes('PACK_1_2_FAULT')) {
    lines.push({ text: 'AIR PACK 1+2 FAULT', color: 'amber' });
    if (sim.pack1) lines.push({ text: ' -PACK 1...........OFF', color: 'cyan' });
    if (sim.pack2) lines.push({ text: ' -PACK 2...........OFF', color: 'cyan' });
  }

  if (sim.activeFailures.includes('CAB_PR_EXCESS_ALT')) {
    lines.push({ text: 'CAB PR EXCESS CAB ALT', color: 'red' });
    if (sim.crewSupply) lines.push({ text: ' -CREW OXY MASKS....ON', color: 'cyan' });
    if (sim.altVal > 10000) lines.push({ text: ' -FCU ALT.......10000', color: 'cyan' });
    if (sim.speedbrake !== 'FULL') lines.push({ text: ' -SPD BRK........FULL', color: 'cyan' });
  }

  if (sim.activeFailures.includes('ADR_1_FAULT')) {
    lines.push({ text: 'NAV ADR 1 FAULT', color: 'amber' });
    if (sim.adr1) lines.push({ text: ' -ADR 1............OFF', color: 'cyan' });
    if (sim.swAirData === 'NORM') lines.push({ text: ' -AIR DATA SW.....F/O', color: 'cyan' });
  }

  return lines;
}

export interface EcamStepItem {
  id: string;
  label: string;
  hint: string;
  done: boolean;
}

export function getEcamStepList(sim: SimState): EcamStepItem[] {
  const steps: EcamStepItem[] = [];

  if (sim.activeFailures.includes('ENG_1_FIRE')) {
    steps.push(
      { id: 'f1-thr', label: 'THR LEVER 1 → IDLE', hint: 'Pedestal Thrust Quadrant', done: sim.thrust1 === 'IDLE' },
      { id: 'f1-mstr', label: 'ENG MASTER 1 → OFF', hint: 'Pedestal Engine Panel', done: !sim.eng1Master },
      { id: 'f1-pb', label: 'ENG 1 FIRE PB → PUSH', hint: 'Overhead FIRE Panel', done: sim.fireEng1 },
      { id: 'f1-agnt', label: 'AGENT 1 → DISCH', hint: 'Overhead FIRE (AGNT 1)', done: sim.fireEng1Agent1 }
    );
  }

  if (sim.activeFailures.includes('GEN_1_FAULT')) {
    steps.push({ id: 'g1-off', label: 'GEN 1 → OFF', hint: 'Overhead ELEC Panel', done: !sim.gen1 });
  }

  if (sim.activeFailures.includes('HYD_G_Y_LO_PR')) {
    steps.push(
      { id: 'hy-rat', label: 'RAT MAN ON → PRESS', hint: 'Overhead EMER ELEC', done: sim.ratManOn },
      { id: 'hy-ptu', label: 'PTU → OFF', hint: 'Overhead HYD Panel', done: !sim.hydPtu },
      { id: 'hy-p1', label: 'ENG 1 HYD PUMP → OFF', hint: 'Overhead HYD Panel', done: !sim.hydEng1 },
      { id: 'hy-p2', label: 'ENG 2 HYD PUMP → OFF', hint: 'Overhead HYD Panel', done: !sim.hydEng2 }
    );
  }

  if (sim.activeFailures.includes('PACK_1_2_FAULT')) {
    steps.push(
      { id: 'pk-1', label: 'PACK 1 → OFF', hint: 'Overhead AIR COND', done: !sim.pack1 },
      { id: 'pk-2', label: 'PACK 2 → OFF', hint: 'Overhead AIR COND', done: !sim.pack2 }
    );
  }

  if (sim.activeFailures.includes('CAB_PR_EXCESS_ALT')) {
    steps.push(
      { id: 'cp-oxy', label: 'CREW OXY MASKS → ON', hint: 'Overhead OXYGEN', done: !sim.crewSupply },
      { id: 'cp-alt', label: 'FCU ALT → 10,000 FT', hint: 'Glareshield FCU', done: sim.altVal <= 10000 },
      { id: 'cp-sb', label: 'SPEEDBRAKE → FULL', hint: 'Pedestal SPD BRK', done: sim.speedbrake === 'FULL' }
    );
  }

  if (sim.activeFailures.includes('ADR_1_FAULT')) {
    steps.push(
      { id: 'ad-off', label: 'ADR 1 → OFF', hint: 'Overhead ADIRS', done: !sim.adr1 },
      { id: 'ad-sw', label: 'AIR DATA → F/O', hint: 'Pedestal SWITCHING', done: sim.swAirData === 'F/O' }
    );
  }

  if (steps.length > 0) {
    const allActionsDone = steps.every((s) => s.done);
    steps.push({
      id: 'ecam-clr',
      label: 'ECAM CLR → PRESS',
      hint: 'Pedestal ECAM Control',
      done: allActionsDone && sim.ecamCleared,
    });
  }

  return steps;
}

export const SOP_FLOWS: TrainingFlow[] = [
  {
    id: 'prelim',
    title: '1. Preliminary Cockpit Prep',
    steps: [
      { id: 'bat1', label: 'BAT 1 → ON (Lights Out)', hint: 'Overhead ELEC', check: (s) => s.bat1 },
      { id: 'bat2', label: 'BAT 2 → ON (Lights Out)', hint: 'Overhead ELEC', check: (s) => s.bat2 },
      { id: 'ext', label: 'EXT PWR → ON (or APU)', hint: 'Overhead ELEC', check: (s) => s.extPwr || s.apuN >= 98 },
      { id: 'apum', label: 'APU MASTER SW → ON', hint: 'Overhead APU', check: (s) => s.apuMaster },
      { id: 'apus', label: 'APU START → ON', hint: 'Overhead APU', check: (s) => s.apuStart },
    ],
  },
  {
    id: 'prep',
    title: '2. Cockpit Prep (Overhead Scan)',
    steps: [
      { id: 'ir1', label: 'ADIRS IR 1 → NAV', hint: 'Overhead ADIRS', check: (s) => s.ir1 === 'NAV' },
      { id: 'ir2', label: 'ADIRS IR 2 → NAV', hint: 'Overhead ADIRS', check: (s) => s.ir2 === 'NAV' },
      { id: 'ir3', label: 'ADIRS IR 3 → NAV', hint: 'Overhead ADIRS', check: (s) => s.ir3 === 'NAV' },
      { id: 'oxy', label: 'CREW SUPPLY → ON', hint: 'Overhead OXYGEN', check: (s) => s.crewSupply },
      { id: 'belts', label: 'SEAT BELTS → ON', hint: 'Overhead SIGNS', check: (s) => s.seatBelts },
      { id: 'smok', label: 'NO SMOKING → ON', hint: 'Overhead SIGNS', check: (s) => s.noSmoking },
      { id: 'exit', label: 'EMER EXIT LT → ARM', hint: 'Overhead SIGNS', check: (s) => s.emerExit === 'ARM' },
      { id: 'fuel', label: 'FUEL PUMPS L1/L2/R1/R2 → ON', hint: 'Overhead FUEL', check: (s) => s.fuelL1 && s.fuelL2 && s.fuelR1 && s.fuelR2 },
    ],
  },
  {
    id: 'start',
    title: '3. Before & Engine Start',
    steps: [
      { id: 'bcn', label: 'BEACON LT → ON', hint: 'Overhead EXT LT', check: (s) => s.beacon },
      { id: 'bld', label: 'APU BLEED → ON', hint: 'Overhead AIR COND', check: (s) => s.apuBleed },
      { id: 'mode', label: 'ENG MODE → IGN/START', hint: 'Pedestal ENGINE', check: (s) => s.engMode === 'IGN/START' },
      { id: 'eng2', label: 'ENG 2 MASTER → ON', hint: 'Pedestal ENGINE', check: (s) => s.eng2Master },
      { id: 'eng1', label: 'ENG 1 MASTER → ON', hint: 'Pedestal ENGINE', check: (s) => s.eng1Master },
    ],
  },
  {
    id: 'takeoff',
    title: '4. After Start & Before Takeoff',
    steps: [
      { id: 'norm', label: 'ENG MODE → NORM', hint: 'Pedestal ENGINE', check: (s) => s.engMode === 'NORM' },
      { id: 'apubld', label: 'APU BLEED → OFF', hint: 'Overhead AIR COND', check: (s) => !s.apuBleed },
      { id: 'flp1', label: 'FLAPS → 1', hint: 'Pedestal FLAPS', check: (s) => s.flaps === '1' },
      { id: 'abrk', label: 'AUTOBRAKE → MAX', hint: 'Main Panel', check: (s) => s.autobrake === 'MAX' },
      { id: 'tcas', label: 'TCAS → TA/RA', hint: 'Pedestal ATC/TCAS', check: (s) => s.tcasMode === 'TA/RA' },
      { id: 'land', label: 'LANDING LIGHTS → ON', hint: 'Overhead EXT LT', check: (s) => s.landLt },
      { id: 'nose', label: 'NOSE LIGHT → T.O', hint: 'Overhead EXT LT', check: (s) => s.noseLt === 'T.O' },
      { id: 'strb', label: 'STROBE → AUTO or ON', hint: 'Overhead EXT LT', check: (s) => s.strobe !== 'OFF' },
    ],
  },
];

export const MEMORY_DRILLS: TrainingFlow[] = [
  {
    id: 'emer_desc',
    title: 'Emergency Descent (Memory)',
    steps: [
      { id: 'thr', label: 'THRUST LEVERS → IDLE', hint: 'Pedestal Quadrant', check: (s) => s.thrust1 === 'IDLE' && s.thrust2 === 'IDLE' },
      { id: 'alt', label: 'FCU ALT → 10,000 FT (PULL)', hint: 'Glareshield FCU', check: (s) => s.altVal <= 10000 && !s.altManaged },
      { id: 'hdg', label: 'FCU HDG → PULL (Selected)', hint: 'Glareshield FCU', check: (s) => !s.hdgManaged },
      { id: 'spdbrk', label: 'SPEEDBRAKE → FULL', hint: 'Pedestal SPD BRK', check: (s) => s.speedbrake === 'FULL' },
    ],
  },
  {
    id: 'unrel_ias',
    title: 'Unreliable Airspeed (Memory)',
    steps: [
      { id: 'ap1', label: 'AP 1 & AP 2 → OFF', hint: 'Glareshield FCU', check: (s) => !s.ap1 && !s.ap2 },
      { id: 'athr', label: 'A/THR → OFF', hint: 'Glareshield FCU', check: (s) => !s.athr },
      { id: 'fd', label: 'FD → OFF', hint: 'Glareshield EFIS', check: (s) => !s.fd },
    ],
  },
  {
    id: 'tcas_ra',
    title: 'TCAS RA (Memory)',
    steps: [
      { id: 'ap', label: 'AP 1 & AP 2 → OFF', hint: 'Glareshield FCU', check: (s) => !s.ap1 && !s.ap2 },
      { id: 'fd', label: 'FD → OFF', hint: 'Glareshield EFIS', check: (s) => !s.fd },
    ],
  },
];
